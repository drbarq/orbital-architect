import React, { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useControls } from 'leva'

const COUNT = 1000000 // M4 Max Power
const DAMPING = 0.98

export function Particles({ attractors }) {
  const mesh = useRef()
  
  // Controls
  const { speed, particleSize, colorA, colorB } = useControls('Particles', {
    speed: { value: 1, min: 0.1, max: 5 },
    particleSize: { value: 0.05, min: 0.01, max: 0.2 },
    colorA: '#00ffff',
    colorB: '#ff00ff'
  })

  // Initialize particles using TypedArrays for memory efficiency
  const [positions, velocities, colors] = useMemo(() => {
    const pos = new Float32Array(COUNT * 3)
    const vel = new Float32Array(COUNT * 3)
    const col = new Float32Array(COUNT * 3)
    
    const cA = new THREE.Color(colorA)
    const cB = new THREE.Color(colorB)
    
    for (let i = 0; i < COUNT; i++) {
      const i3 = i * 3

      // eslint-disable-next-line react-hooks/purity
      pos[i3] = (Math.random() - 0.5) * 50
      // eslint-disable-next-line react-hooks/purity
      pos[i3 + 1] = (Math.random() - 0.5) * 50
      // eslint-disable-next-line react-hooks/purity
      pos[i3 + 2] = (Math.random() - 0.5) * 50
      
      vel[i3] = 0
      vel[i3 + 1] = 0
      vel[i3 + 2] = 0
      

      // eslint-disable-next-line react-hooks/purity
      const color = Math.random() > 0.5 ? cA : cB
      col[i3] = color.r
      col[i3 + 1] = color.g
      col[i3 + 2] = color.b
    }
    return [pos, vel, col]

  }, [])

  // Update colors if controls change
  useEffect(() => {
    if (!mesh.current) return
    const cA = new THREE.Color(colorA)
    const cB = new THREE.Color(colorB)
    
    for(let i=0; i<COUNT; i++) {
       const color = Math.random() > 0.5 ? cA : cB
       mesh.current.setColorAt(i, color)
    }
    mesh.current.instanceColor.needsUpdate = true
  }, [colorA, colorB])

  const dummy = new THREE.Object3D()
  const initialized = useRef(false)

  useFrame((state, delta) => {
    if (!mesh.current) return

    // Ensure colors are set on first render (fix for race condition)
    if (!initialized.current) {
      for(let i=0; i<COUNT; i++) {
         const i3 = i*3
         const c = new THREE.Color(colors[i3], colors[i3+1], colors[i3+2])
         mesh.current.setColorAt(i, c)
      }
      mesh.current.instanceColor.needsUpdate = true
      initialized.current = true
    }

    // Time step
    const dt = Math.min(delta, 0.1) * speed

    // Optimization: Cache attractor positions to avoid deep access in loop
    const attractorData = attractors.map(a => ({
      x: a.pos.x,
      y: a.pos.y,
      z: a.pos.z,
      strength: a.strength
    }))

    for (let i = 0; i < COUNT; i++) {
      const i3 = i * 3
      
      // Physics: Attraction to attractors
      for (let j = 0; j < attractorData.length; j++) {
        const attr = attractorData[j]
        const dx = attr.x - positions[i3]
        const dy = attr.y - positions[i3+1]
        const dz = attr.z - positions[i3+2]
        
        const distSq = dx*dx + dy*dy + dz*dz
        const dist = Math.sqrt(distSq)
        
        const f = attr.strength / (distSq + 0.1)
        const scale = (f * dt) / dist
        

        // eslint-disable-next-line react-hooks/immutability
        velocities[i3] += dx * scale
        velocities[i3+1] += dy * scale
        velocities[i3+2] += dz * scale
      }

      // Damping
      velocities[i3] *= DAMPING
      velocities[i3+1] *= DAMPING
      velocities[i3+2] *= DAMPING

      // Move

      // eslint-disable-next-line react-hooks/immutability
      positions[i3] += velocities[i3] * dt
      positions[i3+1] += velocities[i3+1] * dt
      positions[i3+2] += velocities[i3+2] * dt

      // Update Instance
      dummy.position.set(positions[i3], positions[i3+1], positions[i3+2])
      dummy.scale.setScalar(particleSize)
      dummy.updateMatrix()
      mesh.current.setMatrixAt(i, dummy.matrix)
    }

    mesh.current.instanceMatrix.needsUpdate = true
  })

  return (
    <instancedMesh ref={mesh} args={[null, null, COUNT]}>
      <sphereGeometry args={[1, 8, 8]} /> 
      <meshBasicMaterial 
        toneMapped={false}
        color="white"
      />
    </instancedMesh>
  )
}
