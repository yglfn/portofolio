import { OrbitControls } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

function TelemetryNodeField() {
  const groupRef = useRef<THREE.Group>(null)

  const pointGeometry = useMemo(() => {
    const count = 420
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      // Fibonacci sphere distribution for clean mathematical precision
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count)
      const theta = Math.PI * (1 + Math.sqrt(5)) * i
      const r = 1.65 + (i % 3) * 0.08
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      positions[i * 3 + 2] = r * Math.cos(phi)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    return geo
  }, [])

  useFrame(({ clock, pointer }) => {
    if (!groupRef.current) return
    const t = clock.getElapsedTime()
    groupRef.current.rotation.y = t * 0.14 + pointer.x * 0.35
    groupRef.current.rotation.x = Math.sin(t * 0.25) * 0.12 - pointer.y * 0.2
  })

  return (
    <group ref={groupRef}>
      {/* Subtle geometric lattice */}
      <mesh>
        <icosahedronGeometry args={[1.38, 1]} />
        <meshBasicMaterial color="#D4D4D4" wireframe transparent opacity={0.22} />
      </mesh>

      {/* Inner core ring */}
      <mesh rotation={[Math.PI / 3, 0.3, 0]}>
        <torusGeometry args={[1.9, 0.008, 8, 96]} />
        <meshBasicMaterial color="#8E8E8E" transparent opacity={0.28} />
      </mesh>

      {/* Precision telemetry point cloud */}
      <points geometry={pointGeometry}>
        <pointsMaterial
          color="#D4D4D4"
          size={0.032}
          sizeAttenuation
          transparent
          opacity={0.78}
        />
      </points>
    </group>
  )
}

export default function SpatialLatticeCanvas() {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 4.6], fov: 42 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
    >
      <TelemetryNodeField />
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate={false}
        rotateSpeed={0.5}
      />
    </Canvas>
  )
}
