"use client";

import { Suspense } from "react";
import { Canvas } from "@react-three/fiber";
import { Float, Sphere, MeshDistortMaterial, Sparkles } from "@react-three/drei";

function GlassGlobe() {
  return (
    <Float speed={1.4} rotationIntensity={0.6} floatIntensity={1.2}>
      <Sphere args={[1.4, 64, 64]}>
        <MeshDistortMaterial
          color="#c9a84c"
          attach="material"
          distort={0.35}
          speed={1.5}
          roughness={0.15}
          metalness={0.6}
          transparent
          opacity={0.35}
        />
      </Sphere>
    </Float>
  );
}

export default function HeroScene() {
  return (
    <div className="absolute inset-0 z-10 pointer-events-none">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 1.5]}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.6} />
          <pointLight position={[5, 5, 5]} intensity={1.2} color="#c9a84c" />
          <pointLight position={[-5, -3, -5]} intensity={0.6} color="#3a4a6b" />
          <GlassGlobe />
          <Sparkles count={60} scale={7} size={2} speed={0.3} color="#e2c987" />
        </Suspense>
      </Canvas>
    </div>
  );
}
