import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';

function ParticleField() {
  const ref = useRef<THREE.Points>(null!);
  
  const count = 2000;
  const positions = useMemo(() => {
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    return positions;
  }, [count]);

  useFrame((state, delta) => {
    if (ref.current) {
      ref.current.rotation.x -= delta / 10;
      ref.current.rotation.y -= delta / 15;
    }
  });

  return (
    <group rotation={[0, 0, Math.PI / 4]}>
      <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
        <PointMaterial
          transparent
          color="#88c0d0"
          size={0.02}
          sizeAttenuation={true}
          depthWrite={false}
        />
      </Points>
    </group>
  );
}

function FloatingShapes() {
    const group = useRef<THREE.Group>(null!);

    useFrame((state) => {
        const t = state.clock.getElapsedTime();
        if(group.current) {
            group.current.rotation.z = Math.sin(t / 4) / 2;
            group.current.rotation.y = Math.sin(t / 2) / 2;
            group.current.position.y = Math.sin(t / 1.5) / 5;
        }
    });

    return (
        <group ref={group}>
             <mesh position={[1.5, 0, 0]}>
                <icosahedronGeometry args={[0.8, 0]} />
                <meshStandardMaterial color="#5e81ac" wireframe />
            </mesh>
            <mesh position={[-1.5, -0.5, 0.5]}>
                <octahedronGeometry args={[0.6, 0]} />
                <meshStandardMaterial color="#bf616a" wireframe />
            </mesh>
             <mesh position={[0, 1.5, -0.5]}>
                <dodecahedronGeometry args={[0.5, 0]} />
                <meshStandardMaterial color="#a3be8c" wireframe />
            </mesh>
        </group>
    )
}

export const HeroScene: React.FC = () => {
  return (
    <div className="absolute inset-0 -z-10 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <Canvas camera={{ position: [0, 0, 5], fov: 60 }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} />
        <ParticleField />
        <FloatingShapes />
      </Canvas>
    </div>
  );
};
