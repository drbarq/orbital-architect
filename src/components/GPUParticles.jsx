import React, { useEffect, useRef, useMemo } from 'react'
import { useFrame, useThree, extend } from '@react-three/fiber'
import * as THREE from 'three'
import { GPUComputationRenderer } from 'three/examples/jsm/misc/GPUComputationRenderer.js'

// --- SHADERS ---

const fragmentSimulationVelocity = `
uniform float dt;
uniform vec4 attractors[20]; // x,y,z,strength
uniform int attractorCount;

void main() {
    vec2 uv = gl_FragCoord.xy / resolution.xy;
    vec3 pos = texture2D(texturePosition, uv).xyz;
    vec3 vel = texture2D(textureVelocity, uv).xyz;

    for(int i = 0; i < 20; i++) {
        if(i >= attractorCount) break;
        vec3 attrPos = attractors[i].xyz;
        float strength = attractors[i].w;
        
        vec3 dir = attrPos - pos;
        float distSq = dot(dir, dir);
        float dist = sqrt(distSq);
        
        // F = G * m1 * m2 / r^2
        if(dist > 0.1) {
            vec3 acc = (dir / dist) * (strength / (distSq + 0.1));
            vel += acc * dt;
        }
    }
    
    vel *= 0.98; // Damping
    
    gl_FragColor = vec4(vel, 1.0);
}
`

const fragmentSimulationPosition = `
uniform float dt;

void main() {
    vec2 uv = gl_FragCoord.xy / resolution.xy;
    vec3 pos = texture2D(texturePosition, uv).xyz;
    vec3 vel = texture2D(textureVelocity, uv).xyz;
    
    pos += vel * dt;
    
    gl_FragColor = vec4(pos, 1.0);
}
`

const vertexShader = `
uniform sampler2D texturePosition;
uniform sampler2D textureVelocity;
attribute vec2 reference;

varying vec3 vColor;

void main() {
    vec3 pos = texture2D(texturePosition, reference).xyz;
    vec3 vel = texture2D(textureVelocity, reference).xyz;
    
    float speed = length(vel);
    vColor = mix(vec3(0.0, 1.0, 1.0), vec3(1.0, 0.0, 1.0), min(speed * 0.2, 1.0));
    
    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = (1.0 / -mvPosition.z) * 100.0; // Size attenuation
}
`

const fragmentShader = `
varying vec3 vColor;

void main() {
    // Circular particle
    vec2 cxy = 2.0 * gl_PointCoord - 1.0;
    float r = dot(cxy, cxy);
    if (r > 1.0) discard;
    
    // Soft edge
    float alpha = 1.0 - r;
    
    gl_FragColor = vec4(vColor, alpha);
}
`

// --- COMPONENT ---

const WIDTH = 1024 // 1024 * 2048 = ~2M particles
const HEIGHT = 2048 

export function GPUParticles({ attractors }) {
  const { gl } = useThree()
  const gpuCompute = useRef()
  const velocityVariable = useRef()
  const positionVariable = useRef()
  const points = useRef()
  
  // Initialize GPU Compute
  useEffect(() => {
    const gpu = new GPUComputationRenderer(WIDTH, HEIGHT, gl)
    
    // Create textures
    const dtPosition = gpu.createTexture()
    const dtVelocity = gpu.createTexture()
    
    // Fill textures
    const posArray = dtPosition.image.data
    const velArray = dtVelocity.image.data
    
    for (let k = 0, kl = posArray.length; k < kl; k += 4) {
      // Position
      posArray[k + 0] = (Math.random() - 0.5) * 100
      posArray[k + 1] = (Math.random() - 0.5) * 100
      posArray[k + 2] = (Math.random() - 0.5) * 100
      posArray[k + 3] = 1
      
      // Velocity
      velArray[k + 0] = 0
      velArray[k + 1] = 0
      velArray[k + 2] = 0
      velArray[k + 3] = 1
    }
    
    // Add variables
    const velVar = gpu.addVariable('textureVelocity', fragmentSimulationVelocity, dtVelocity)
    const posVar = gpu.addVariable('texturePosition', fragmentSimulationPosition, dtPosition)
    
    // Dependencies
    gpu.setVariableDependencies(velVar, [posVar, velVar])
    gpu.setVariableDependencies(posVar, [posVar, velVar])
    
    // Uniforms
    velVar.material.uniforms.dt = { value: 0 }
    velVar.material.uniforms.attractors = { value: [] }
    velVar.material.uniforms.attractorCount = { value: 0 }
    posVar.material.uniforms.dt = { value: 0 }
    
    // Check for errors
    const error = gpu.init()
    if (error !== null) {
      console.error(error)
    }
    
    gpuCompute.current = gpu
    velocityVariable.current = velVar
    positionVariable.current = posVar
  }, [gl])

  // Geometry references (UVs)
  const references = useMemo(() => {
    const refs = new Float32Array(WIDTH * HEIGHT * 2)
    for (let i = 0; i < WIDTH * HEIGHT; i++) {
      const x = (i % WIDTH) / WIDTH
      const y = ~~(i / WIDTH) / HEIGHT
      refs[i * 2] = x
      refs[i * 2 + 1] = y
    }
    return refs
  }, [])

  // Update Loop
  useFrame((state, delta) => {
    if (!gpuCompute.current) return
    
    const dt = Math.min(delta, 0.1)
    
    // Update Uniforms
    const velUniforms = velocityVariable.current.material.uniforms
    const posUniforms = positionVariable.current.material.uniforms
    
    velUniforms.dt.value = dt
    posUniforms.dt.value = dt
    
    // Update Attractors
    // Flatten attractors to vec4 array [x, y, z, strength]
    const attractorArray = []
    attractors.forEach(a => {
        attractorArray.push(a.pos.x, a.pos.y, a.pos.z, a.strength)
    })
    // Pad with zeros if needed (though shader loop handles count)
    while(attractorArray.length < 20 * 4) attractorArray.push(0)
    
    velUniforms.attractors.value = attractorArray
    velUniforms.attractorCount.value = attractors.length
    
    // Compute
    gpuCompute.current.compute()
    
    // Update Render Material
    if (points.current) {
        points.current.material.uniforms.texturePosition.value = gpuCompute.current.getCurrentRenderTarget(positionVariable.current).texture
        points.current.material.uniforms.textureVelocity.value = gpuCompute.current.getCurrentRenderTarget(velocityVariable.current).texture
    }
  })

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={WIDTH * HEIGHT}
          array={new Float32Array(WIDTH * HEIGHT * 3)} // Dummy positions
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-reference"
          count={WIDTH * HEIGHT}
          array={references}
          itemSize={2}
        />
      </bufferGeometry>
      <shaderMaterial
        uniforms={{
            texturePosition: { value: null },
            textureVelocity: { value: null }
        }}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent={true}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}
