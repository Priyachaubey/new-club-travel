"use client";

import { useRef, useState, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Sphere, Html } from "@react-three/drei";
import * as THREE from "three";

// Approximate centroid coordinates for every country present in the property network —
// good enough for a stylized cluster map, not survey-grade geodata.
const COUNTRY_COORDS: Record<string, [number, number]> = {
  India: [22.9, 78.9], Indonesia: [-2.5, 118], Thailand: [15, 101], "Sri Lanka": [7.9, 80.7],
  Germany: [51, 10.5], UAE: [24, 54], Malaysia: [4, 102], Italy: [42.8, 12.5],
  France: [46.6, 2.2], Bhutan: [27.5, 90.4], Switzerland: [46.8, 8.2], Turkey: [39, 35],
  Singapore: [1.35, 103.8], Sweden: [62, 15], Austria: [47.5, 14.5], Vietnam: [14, 108],
};

type CountryPoint = { country: string; count: number };

function latLngToVector3(lat: number, lng: number, radius: number): [number, number, number] {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return [
    -(radius * Math.sin(phi) * Math.cos(theta)),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  ];
}

function Globe() {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.04;
  });
  return (
    <group ref={ref}>
      <Sphere args={[2, 64, 64]}>
        <meshStandardMaterial color="#0d1423" roughness={0.4} metalness={0.6} />
      </Sphere>
      <Sphere args={[2.005, 32, 32]}>
        <meshBasicMaterial color="#c9a84c" wireframe transparent opacity={0.12} />
      </Sphere>
    </group>
  );
}

function CountryMarker({
  point,
  maxCount,
  active,
  onSelect,
}: {
  point: CountryPoint;
  maxCount: number;
  active: boolean;
  onSelect: (country: string) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const coords = COUNTRY_COORDS[point.country];
  const position = useMemo(() => (coords ? latLngToVector3(coords[0], coords[1], 2.03) : null), [coords]);
  if (!position) return null;

  const scale = 0.03 + (point.count / maxCount) * 0.06;

  return (
    <group position={position}>
      <mesh
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
        onClick={() => onSelect(point.country)}
        scale={hovered || active ? scale * 1.5 : scale}
      >
        <sphereGeometry args={[1, 16, 16]} />
        <meshBasicMaterial color={active ? "#e2c987" : "#c9a84c"} transparent opacity={0.85} />
      </mesh>
      {(hovered || active) && (
        <Html distanceFactor={6} style={{ pointerEvents: "none" }}>
          <div className="whitespace-nowrap rounded-full bg-navy-950/90 border border-gold-500/40 px-3 py-1 text-xs text-gold-300 -translate-x-1/2 -translate-y-8">
            {point.country} · {point.count} propert{point.count === 1 ? "y" : "ies"}
          </div>
        </Html>
      )}
    </group>
  );
}

export default function PropertyWorldMap({
  countries,
  activeCountry,
  onSelectCountry,
}: {
  countries: CountryPoint[];
  activeCountry: string;
  onSelectCountry: (country: string) => void;
}) {
  const maxCount = Math.max(...countries.map((c) => c.count), 1);

  return (
    <div className="relative w-full aspect-[16/10] max-w-2xl mx-auto mb-4">
      <Canvas camera={{ position: [0, 0, 5.5], fov: 45 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.7} />
        <pointLight position={[5, 3, 5]} intensity={1.4} color="#c9a84c" />
        <pointLight position={[-5, -3, -5]} intensity={0.5} color="#3a4a6b" />
        <Globe />
        {countries.map((c) => (
          <CountryMarker
            key={c.country}
            point={c}
            maxCount={maxCount}
            active={activeCountry === c.country}
            onSelect={onSelectCountry}
          />
        ))}
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate={!activeCountry}
          autoRotateSpeed={0.5}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={(Math.PI * 2) / 3}
        />
      </Canvas>
      <p className="text-center text-white/40 text-xs -mt-2">
        Drag to explore · click a marker to filter by country
      </p>
    </div>
  );
}
