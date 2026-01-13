import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
import * as THREE from 'three';

function InteractiveParticles({ mouse }: { mouse: React.MutableRefObject<[number, number]> }) {
  const ref = useRef<THREE.Points>(null!);
  const count = 1000;
  
  const [positions, originalPositions] = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const originalPositions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 10;
      const y = (Math.random() - 0.5) * 10;
      const z = (Math.random() - 0.5) * 10;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      originalPositions[i * 3] = x;
      originalPositions[i * 3 + 1] = y;
      originalPositions[i * 3 + 2] = z;
    }
    return [positions, originalPositions];
  }, [count]);

  useFrame((state) => {
    if (!ref.current) return;

    const time = state.clock.getElapsedTime();
    const mouseX = (mouse.current[0] * state.viewport.width) / 2;
    const mouseY = (mouse.current[1] * state.viewport.height) / 2;

    const positionsArray = ref.current.geometry.attributes.position.array as Float32Array;

    for (let i = 0; i < count; i++) {
        const i3 = i * 3;
        const x = originalPositions[i3];
        const y = originalPositions[i3 + 1];
        const z = originalPositions[i3 + 2];

        // Basic wave movement
        positionsArray[i3 + 1] = y + Math.sin(time + x) * 0.1;

        // Mouse interaction
        const dx = mouseX - x;
        const dy = mouseY - y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < 2) {
            const force = (2 - dist) * 0.1;
            positionsArray[i3] -= dx * force;
            positionsArray[i3 + 1] -= dy * force;
        } else {
             // Return to original (mostly)
             positionsArray[i3] += (x - positionsArray[i3]) * 0.05;
             positionsArray[i3+1] += (y + Math.sin(time + x) * 0.1 - positionsArray[i3+1]) * 0.05;
        }
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color="#eceff4"
        size={0.03}
        sizeAttenuation={true}
        depthWrite={false}
      />
    </Points>
  );
}

export const LoginParticles: React.FC = () => {
  const mouse = useRef<[number, number]>([0, 0]);

  const handleMouseMove = (event: React.MouseEvent) => {
    mouse.current = [
      (event.clientX / window.innerWidth) * 2 - 1,
      -(event.clientY / window.innerHeight) * 2 + 1,
    ];
  };

  return (
    <div className="absolute inset-0 -z-10 bg-slate-900" onMouseMove={handleMouseMove}>
      <Canvas camera={{ position: [0, 0, 5], fov: 60 }}>
        <ambientLight intensity={0.5} />
        <InteractiveParticles mouse={mouse} />
      </Canvas>
    </div>
  );
};
