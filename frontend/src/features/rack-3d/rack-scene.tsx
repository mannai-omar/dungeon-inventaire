"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Html, OrbitControls } from "@react-three/drei";
import * as THREE from "three";

import { unitReference } from "@/lib/format";
import { RACK, UNIT_COLORS, UNIT_HEIGHT, unitCenterY } from "./rack-geometry";

export interface RackSceneProps {
  /** Positions occupées (1 à 42). */
  occupied: number[];
  /** Unité sélectionnée (surbrillance orange + étiquette). */
  selected: number | null;
  /** Position en aperçu (jaune) pendant l'ajout ou la modification d'une unité. */
  preview: number | null;
  /** Position sur laquelle zoomer ; null = vue globale. */
  focus: number | null;
  /** Incrémenté pour revenir à la vue globale. */
  resetKey: number;
  onSelect: (position: number) => void;
}

const FRONT_Z = RACK.depth / 2;
const SLOT_WIDTH = RACK.width - 0.06;
const DEFAULT_DIRECTION = new THREE.Vector3(-0.52, 0.42, 0.85).normalize();

/** Structure de l'armoire : montants, fond, flancs translucides, toit et socle. */
function RackFrame() {
  const { width: w, depth: d, height: h } = RACK;
  const post = 0.03;
  return (
    <group>
      {[
        [-w / 2 + post / 2, -d / 2 + post / 2],
        [w / 2 - post / 2, -d / 2 + post / 2],
        [-w / 2 + post / 2, d / 2 - post / 2],
        [w / 2 - post / 2, d / 2 - post / 2],
      ].map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x!, h / 2, z!]} castShadow>
          <boxGeometry args={[post, h, post]} />
          <meshStandardMaterial color="#14161e" metalness={0.4} roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[0, h / 2, -d / 2 + 0.01]} receiveShadow>
        <boxGeometry args={[w, h, 0.02]} />
        <meshStandardMaterial color="#2a2d38" />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (w / 2 - 0.01), h / 2, 0]}>
          <boxGeometry args={[0.02, h, d]} />
          <meshStandardMaterial color="#3d4152" transparent opacity={0.55} />
        </mesh>
      ))}
      <mesh position={[0, h - 0.015, 0]} castShadow>
        <boxGeometry args={[w, 0.03, d]} />
        <meshStandardMaterial color="#4a4f60" />
      </mesh>
      <mesh position={[0, 0.02, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, 0.04, d]} />
        <meshStandardMaterial color="#23262f" />
      </mesh>
    </group>
  );
}

function UnitSlot({
  position,
  occupied,
  selected,
  preview,
  onSelect,
}: {
  position: number;
  occupied: boolean;
  selected: boolean;
  preview: boolean;
  onSelect: (p: number) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const y = unitCenterY(position);

  const handlers = {
    onClick: (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      onSelect(position);
    },
    onPointerOver: (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      setHovered(true);
      document.body.style.cursor = "pointer";
    },
    onPointerOut: () => {
      setHovered(false);
      document.body.style.cursor = "";
    },
  };

  if (occupied || preview) {
    const color = preview ? UNIT_COLORS.preview : selected ? UNIT_COLORS.selected : hovered ? UNIT_COLORS.occupiedHover : UNIT_COLORS.occupied;
    const depth = RACK.depth * 0.8;
    return (
      <mesh position={[0, y, FRONT_Z - 0.01 - depth / 2]} castShadow {...handlers}>
        <boxGeometry args={[SLOT_WIDTH, UNIT_HEIGHT - 0.008, depth]} />
        <meshStandardMaterial color={color} metalness={0.25} roughness={0.45} emissive={color} emissiveIntensity={selected || preview ? 0.25 : 0.05} />
      </mesh>
    );
  }

  return (
    <mesh position={[0, y, FRONT_Z - 0.005]} {...handlers}>
      <planeGeometry args={[SLOT_WIDTH, UNIT_HEIGHT - 0.006]} />
      <meshStandardMaterial
        color={selected ? UNIT_COLORS.selected : UNIT_COLORS.free}
        transparent
        opacity={selected ? 0.7 : hovered ? 0.45 : 0.25}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}

/**
 * Anime la caméra vers la vue globale ou vers l'unité ciblée,
 * puis rend la main à l'utilisateur (rotation / zoom libres).
 */
function CameraRig({ focus, resetKey }: { focus: number | null; resetKey: number }) {
  const { camera, controls } = useThree() as unknown as { camera: THREE.PerspectiveCamera; controls: { target: THREE.Vector3; update: () => void } | null };
  const goal = useRef<{ target: THREE.Vector3; position: THREE.Vector3 } | null>(null);

  useEffect(() => {
    if (!controls) return;
    const target = new THREE.Vector3(0, focus ? unitCenterY(focus) : RACK.height / 2, 0);
    const distance = focus ? 1.1 : 4.2;
    const direction = focus ? new THREE.Vector3(-0.35, 0.25, 0.9).normalize() : DEFAULT_DIRECTION;
    goal.current = { target, position: target.clone().add(direction.clone().multiplyScalar(distance)) };
  }, [focus, resetKey, controls]);

  useFrame((_, delta) => {
    if (!goal.current || !controls) return;
    const t = 1 - Math.pow(0.001, delta);
    controls.target.lerp(goal.current.target, t);
    camera.position.lerp(goal.current.position, t);
    controls.update();
    if (camera.position.distanceTo(goal.current.position) < 0.005) goal.current = null;
  });

  return null;
}

export default function RackScene({ occupied, selected, preview, focus, resetKey, onSelect }: RackSceneProps) {
  const occupiedSet = useMemo(() => new Set(occupied), [occupied]);
  const positions = useMemo(() => Array.from({ length: RACK.units }, (_, i) => i + 1), []);

  return (
    <Canvas
      shadows
      camera={{ position: DEFAULT_DIRECTION.clone().multiplyScalar(4.2).add(new THREE.Vector3(0, RACK.height / 2, 0)).toArray(), fov: 40 }}
      style={{ background: "linear-gradient(#eceef3 0%, #d9dce4 55%, #9a9da6 56%, #7c7f88 100%)" }}
    >
      {/* Éclairage : ambiant, directionnel (ombres) et lumière d'appoint. */}
      <ambientLight intensity={0.55} />
      <directionalLight position={[3, 5, 4]} intensity={1.4} castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[-2.5, 1.5, 2]} intensity={0.6} />

      <RackFrame />
      {positions.map((p) => (
        <UnitSlot
          key={p}
          position={p}
          occupied={occupiedSet.has(p)}
          selected={selected === p}
          preview={preview === p}
          onSelect={onSelect}
        />
      ))}

      {selected && (
        <Html position={[RACK.width / 2 + 0.02, unitCenterY(selected), FRONT_Z]} style={{ pointerEvents: "none" }}>
          <div className="flex -translate-y-1/2 items-center">
            <span className="h-[2px] w-12 bg-brand" />
            <span className="rounded-md bg-brand px-3 py-1 text-sm font-bold text-white shadow">{unitReference(selected)}</span>
          </div>
        </Html>
      )}

      <ContactShadows position={[0, 0, 0]} opacity={0.35} scale={3} blur={2.4} far={1.5} />
      <OrbitControls makeDefault enablePan={false} minDistance={0.6} maxDistance={8} minPolarAngle={0.15} maxPolarAngle={Math.PI / 2 - 0.05} />
      <CameraRig focus={focus} resetKey={resetKey} />
    </Canvas>
  );
}
