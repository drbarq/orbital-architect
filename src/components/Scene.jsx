import React, { useState, useRef, useEffect } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import { OrbitControls, Stars, PerspectiveCamera, Stats } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import { Particles } from './Particles'
// import { GPUParticles } from './GPUParticles'
import * as THREE from 'three'
import { v4 as uuidv4 } from 'uuid'

function Attractors({ attractors }) {
  return (
    <>
      {attractors.map(a => (
        <mesh key={a.id} position={a.pos}>
          <sphereGeometry args={[0.5, 32, 32]} />
          <meshBasicMaterial color="white" toneMapped={false} />
          <pointLight intensity={10} distance={10} color="white" />
        </mesh>
      ))}
    </>
  )
}

function InteractionPlane({ onAddAttractor, height }) {
  return (
    <group>
      <gridHelper position={[0, height, 0]} args={[100, 20, '#444444', '#222222']} />
      <mesh 
        visible={false} 
        rotation={[-Math.PI / 2, 0, 0]} 
        position={[0, height, 0]}
        onPointerDown={(e) => {
          if (e.delta > 2) return
          e.stopPropagation()
          onAddAttractor(e.point)
        }}
      >
        <planeGeometry args={[100, 100]} />
        <meshBasicMaterial />
      </mesh>
    </group>
  )
}

export function Scene() {
  const [attractors, setAttractors] = useState([
    { id: '1', pos: new THREE.Vector3(0, 0, 0), strength: 5 }
  ])
  const [planeHeight, setPlaneHeight] = useState(0)

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key.toLowerCase() === 'e') setPlaneHeight(h => h + 1)
      if (e.key.toLowerCase() === 'q') setPlaneHeight(h => h - 1)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleAddAttractor = (point) => {
    setAttractors(prev => [
      ...prev,
      { id: uuidv4(), pos: point, strength: Math.random() * 5 + 2 }
    ])
  }

  return (
    <div className="w-full h-full bg-black">
      <Canvas dpr={[1, 2]}>
        <PerspectiveCamera makeDefault position={[0, 20, 20]} fov={50} />
        <OrbitControls makeDefault />
        
        <color attach="background" args={['#050510']} />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        
        <ambientLight intensity={0.5} />
        
        <Particles attractors={attractors} />
        <Attractors attractors={attractors} />
        <InteractionPlane onAddAttractor={handleAddAttractor} height={planeHeight} />
        <Stats />

        <EffectComposer disableNormalPass>
          <Bloom luminanceThreshold={0.2} mipmapBlur intensity={1.5} radius={0.4} />
          <Vignette eskil={false} offset={0.1} darkness={1.1} />
        </EffectComposer>
      </Canvas>
      
      <div className="absolute top-4 left-4 text-white pointer-events-none select-none">
        <h1 className="text-4xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-500">
          ORBITAL ARCHITECT
        </h1>
        <p className="text-sm opacity-70">Click to place gravity wells. Drag to rotate.</p>
        <div className="mt-2 text-xs opacity-50 space-y-1">
          <p>Attractors: {attractors.length}</p>
          <p className="text-cyan-400 font-mono">Placement Height: {planeHeight} (Use Q/E to move)</p>
        </div>
      </div>

      <div className="absolute bottom-4 right-4 pointer-events-auto">
        <button 
          className="px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 rounded hover:bg-white/20 transition text-white text-sm"
          onClick={() => setAttractors([])}
        >
          Clear Gravity
        </button>
      </div>
    </div>
  )
}
