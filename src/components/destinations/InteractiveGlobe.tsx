"use client";

import { useRef, useState, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Sphere, Html } from "@react-three/drei";
import * as THREE from "three";
import Link from "next/link";

type GlobeDestination = {
  slug: string;
  name: string;
  latitude: number;
  longitude: number;
};

/** Converts geographic lat/lng into a 3D position on a sphere of the given radius. */
function latLngToVector3(lat: number, lng: number, radius: number): [number, number, number] {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return [x, y, z];
}

function EarthMesh() {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (meshRef.current) meshRef.current.rotation.y += delta * 0.05;
  });

  return (
    <group ref={meshRef as never}>
      {/* Base sphere — deep navy, subtly translucent to feel premium rather than literal */}
      <Sphere args={[2, 64, 64]}>
        <meshStandardMaterial color="#0d1423" roughness={0.4} metalness={0.6} />
      </Sphere>
      {/* Wireframe overlay for a stylised "data globe" look instead of a literal texture */}
      <Sphere args={[2.005, 32, 32]}>
        <meshBasicMaterial color="#c9a84c" wireframe transparent opacity={0.15} />
      </Sphere>
    </group>
  );
}

function DestinationPin({
  destination,
  onHover,
}: {
  destination: GlobeDestination;
  onHover: (name: string | null) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const position = useMemo(
    () => latLngToVector3(destination.latitude, destination.longitude, 2.02),
    [destination.latitude, destination.longitude]
  );

  return (
    <group position={position}>
      <mesh
        onPointerOver={() => {
          setHovered(true);
          onHover(destination.name);
        }}
        onPointerOut={() => {
          setHovered(false);
          onHover(null);
        }}
        scale={hovered ? 1.6 : 1}
      >
        <sphereGeometry args={[0.035, 16, 16]} />
        <meshBasicMaterial color="#e2c987" />
      </mesh>
      {hovered && (
        <Html distanceFactor={6} style={{ pointerEvents: "none" }}>
          <div className="whitespace-nowrap rounded-full bg-navy-950/90 border border-gold-500/40 px-3 py-1 text-xs text-gold-300 -translate-x-1/2 -translate-y-8">
            {destination.name}
          </div>
        </Html>
      )}
    </group>
  );
}

export default function InteractiveGlobe({ destinations }: { destinations: GlobeDestination[] }) {
  const [hoveredName, setHoveredName] = useState<string | null>(null);

  return (
    <div className="relative w-full aspect-square max-w-lg mx-auto">
      <Canvas camera={{ position: [0, 0, 5.5], fov: 45 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.7} />
        <pointLight position={[5, 3, 5]} intensity={1.4} color="#c9a84c" />
        <pointLight position={[-5, -3, -5]} intensity={0.5} color="#3a4a6b" />

        <EarthMesh />
        {destinations.map((d) => (
          <DestinationPin key={d.slug} destination={d} onHover={setHoveredName} />
        ))}

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={0.6}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={(Math.PI * 2) / 3}
        />
      </Canvas>

      <div className="absolute bottom-0 left-0 right-0 text-center pointer-events-none">
        <p className="text-white/40 text-xs">
          {hoveredName ? `Exploring ${hoveredName}` : "Drag to explore our destinations"}
        </p>
      </div>
    </div>
  );
}
