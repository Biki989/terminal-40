"use client";

/**
 * The procedural architectural model of Terminal 40. Every dimension comes
 * from src/data/plan.ts, so the 3D model, the 2D map and the leasing data can
 * never disagree. Units are metres; origin is the south-west corner, x runs
 * west → east, z runs south → north, y is up. Coordinates are plan coordinates.
 */
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Html, Instance, Instances, Lightformer, Line } from "@react-three/drei";
import * as THREE from "three";
import { ACCESSIBLE_ROUTE, BUILDING, SEATING_BANDS, ZONES, levelBaseY, routeTo, type Zone } from "@/data/plan";
import { RESTAURANT_BY_SLUG } from "@/data/restaurants";
import { UNIT_BY_CODE } from "@/data/units";
import { cuisineName } from "@/data/cuisines";
import { useTerminal } from "./store";
import { PALETTE, makeLabelTexture, makeSignTexture } from "./materials";

const L2_Y = BUILDING.levels.l1Height + BUILDING.levels.slab; // 5.6
const ROOF_Y = L2_Y + BUILDING.levels.l2Height; // 10.1
const GLASS_H = { 1: 3.3, 2: 3.0 } as const;
const FASCIA_H = 1.1;
const CORE_H = ROOF_Y - 0.6;

type P3 = [number, number, number];

function useFontsReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    document.fonts?.ready.then(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);
  return ready;
}

/* -------------------------------------------------------------------------- */
/* Site                                                                       */
/* -------------------------------------------------------------------------- */

function pseudoRandom(seed: number) {
  let s = seed;
  return () => {
    s = (s * 48271) % 2147483647;
    return s / 2147483647;
  };
}

const TREES: P3[] = (() => {
  const rnd = pseudoRandom(7);
  const pts: P3[] = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 6; j++) pts.push([-46 + i * 8 + (rnd() - 0.5) * 2, 2 + j * 7 + (rnd() - 0.5) * 2, 0.8 + rnd() * 0.5]);
  for (let i = 0; i < 14; i++) pts.push([-10 + i * 13 + (rnd() - 0.5) * 2, -11 - rnd() * 2, 0.8 + rnd() * 0.5]);
  for (let i = 0; i < 12; i++) pts.push([2 + i * 14 + (rnd() - 0.5) * 2, 50 + rnd() * 3, 0.8 + rnd() * 0.5]);
  for (let j = 0; j < 5; j++) pts.push([168 + rnd() * 4, 4 + j * 8, 0.8 + rnd() * 0.5]);
  return pts;
})();

function Site({ detail }: { detail: "full" | "preview" }) {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[80, -0.32, 22]} receiveShadow>
        <planeGeometry args={[520, 320]} />
        <meshStandardMaterial color={PALETTE.plaza} roughness={0.95} />
      </mesh>
      {/* Meridian Boulevard (west) and the southern street */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-62, -0.31, 22]}>
        <planeGeometry args={[16, 320]} />
        <meshStandardMaterial color="#a9a6a1" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[80, -0.31, -40]}>
        <planeGeometry args={[520, 14]} />
        <meshStandardMaterial color="#a9a6a1" roughness={1} />
      </mesh>
      {/* Metro walkway to the east entrance */}
      <mesh position={[169, 1.8, 22]}>
        <boxGeometry args={[18, 3.6, 8]} />
        <meshPhysicalMaterial color={PALETTE.glass} transparent opacity={0.28} roughness={0.1} metalness={0} depthWrite={false} />
      </mesh>
      <mesh position={[169, 3.7, 22]} castShadow>
        <boxGeometry args={[18, 0.2, 8]} />
        <meshStandardMaterial color={PALETTE.steel} roughness={0.5} metalness={0.5} />
      </mesh>
      {detail === "full" && (
        <>
          <Instances limit={TREES.length} castShadow>
            <icosahedronGeometry args={[1, 1]} />
            <meshStandardMaterial color={PALETTE.green} roughness={0.9} flatShading />
            {TREES.map(([x, z, s], i) => (
              <Instance key={i} position={[x, 3.4 * s + 1.6, z]} scale={[2.1 * s, 2.4 * s, 2.1 * s]} rotation={[0, i, 0]} />
            ))}
          </Instances>
          <Instances limit={TREES.length} castShadow>
            <cylinderGeometry args={[0.14, 0.2, 3.2, 6]} />
            <meshStandardMaterial color={PALETTE.trunk} roughness={0.9} />
            {TREES.map(([x, z, s], i) => (
              <Instance key={i} position={[x, 1.6 * s, z]} scale={[1, s, 1]} />
            ))}
          </Instances>
        </>
      )}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Structure                                                                  */
/* -------------------------------------------------------------------------- */

const Box = ({ x, z, w, d, y, h, color, roughness = 0.9, metalness = 0, castShadow = true, receiveShadow = true, opacity = 1 }:
  { x: number; z: number; w: number; d: number; y: number; h: number; color: string; roughness?: number; metalness?: number; castShadow?: boolean; receiveShadow?: boolean; opacity?: number }) => (
  <mesh position={[x + w / 2, y + h / 2, z + d / 2]} castShadow={castShadow} receiveShadow={receiveShadow}>
    <boxGeometry args={[w, h, d]} />
    <meshStandardMaterial color={color} roughness={roughness} metalness={metalness} transparent={opacity < 1} opacity={opacity} />
  </mesh>
);

const L = BUILDING.length;
const D = BUILDING.depth;

const MULLIONS: P3[] = (() => {
  const pts: P3[] = [];
  for (let z = 0; z <= D + 0.01; z += 2.5) {
    pts.push([0, ROOF_Y / 2, z], [L, ROOF_Y / 2, z]);
  }
  return pts;
})();

const FINS: P3[] = (() => {
  const pts: P3[] = [];
  for (let x = -0.4; x <= L + 0.4; x += 1.2) pts.push([x, ROOF_Y / 2, -0.35], [x, ROOF_Y / 2, D + 0.35]);
  return pts;
})();

const ROOF_BEAMS: P3[] = (() => {
  const pts: P3[] = [];
  for (let x = 20; x <= 140; x += 5) pts.push([x, ROOF_Y + 0.45, 22]);
  return pts;
})();

const glassProps = { transparent: true, roughness: 0.08, metalness: 0, depthWrite: false } as const;

function StructureGround() {
  return (
    <group>
      {/* Plinth and floor plate */}
      <Box x={-3} z={-3} w={L + 6} d={D + 6} y={-0.3} h={0.3} color={PALETTE.concreteDark} />
      <Box x={0} z={0} w={L} d={D} y={0} h={0.02} color={PALETTE.floor} roughness={0.45} castShadow={false} />
      {/* Back-of-house strips along both long façades */}
      <Box x={0} z={0} w={L} d={4} y={0} h={ROOF_Y} color={PALETTE.concrete} />
      <Box x={0} z={40} w={L} d={4} y={0} h={ROOF_Y} color={PALETTE.concrete} />
      {/* Rhythmic timber fins */}
      <Instances limit={FINS.length} castShadow>
        <boxGeometry args={[0.22, ROOF_Y, 0.5]} />
        <meshStandardMaterial color={PALETTE.oak} roughness={0.75} />
        {FINS.map((p, i) => (
          <Instance key={i} position={p} />
        ))}
      </Instances>
      {/* End façades: curtain walls, mullions and transoms */}
      {[0, L].map((x) => (
        <mesh key={x} position={[x, ROOF_Y / 2, D / 2]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[D, ROOF_Y]} />
          <meshPhysicalMaterial color={PALETTE.glass} opacity={0.3} side={THREE.DoubleSide} {...glassProps} />
        </mesh>
      ))}
      <Instances limit={MULLIONS.length} castShadow>
        <boxGeometry args={[0.12, ROOF_Y, 0.12]} />
        <meshStandardMaterial color={PALETTE.steel} roughness={0.4} metalness={0.7} />
        {MULLIONS.map((p, i) => (
          <Instance key={i} position={p} />
        ))}
      </Instances>
      {[L2_Y, ROOF_Y].map((y) => (
        <group key={y}>
          {[0, L].map((x) => (
            <Box key={x} x={x - 0.07} z={0} w={0.14} d={D} y={y - 0.07} h={0.14} color={PALETTE.steel} metalness={0.7} roughness={0.4} />
          ))}
        </group>
      ))}
      {/* Vertical cores (escalators, lifts, stairs) rise through both levels */}
      {[
        [13, 30],
        [141, 30],
      ].map(([x, z]) => (
        <group key={`${x}-${z}`}>
          <mesh position={[x + 3, CORE_H / 2, z + 6]}>
            <boxGeometry args={[6, CORE_H, 12]} />
            <meshPhysicalMaterial color={PALETTE.glass} opacity={0.4} side={THREE.DoubleSide} {...glassProps} />
          </mesh>
          <Box x={x + 0.1} z={z + 0.1} w={5.8} d={0.2} y={0} h={CORE_H} color={PALETTE.charcoal} />
          <Box x={x + 1} z={z + 2} w={2.2} d={2.2} y={0} h={CORE_H} color={PALETTE.charcoal} metalness={0.3} roughness={0.5} />
          {/* Escalator flight */}
          <mesh position={[x + 4.3, (CORE_H - 0.6) / 4, z + 7]} rotation={[0, 0, 0]}>
            <boxGeometry args={[1.2, 0.3, 11]} />
            <meshStandardMaterial color={PALETTE.steel} metalness={0.6} roughness={0.4} />
          </mesh>
        </group>
      ))}
      {/* West entrance: vermilion portal, cantilevered canopy, doors */}
      <Box x={-0.5} z={16.5} w={0.5} d={11} y={0} h={L2_Y} color={PALETTE.vermilion} castShadow={false} />
      <Box x={0} z={17} w={0.2} d={10} y={0} h={4.2} color={PALETTE.steel} metalness={0.6} roughness={0.4} />
      <Box x={-11} z={14} w={11} d={16} y={5.2} h={0.35} color={PALETTE.steel} metalness={0.5} roughness={0.5} />
      <Box x={-11} z={14} w={11} d={16} y={5.12} h={0.08} color={PALETTE.oakLight} castShadow={false} />
      {[
        [14.6, 14.6],
        [29.4, 14.6],
        [14.6, 29.4],
        [29.4, 29.4],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 2.6, z]} castShadow>
          <cylinderGeometry args={[0.12, 0.12, 5.2, 10]} />
          <meshStandardMaterial color={PALETTE.steel} metalness={0.6} roughness={0.4} />
        </mesh>
      ))}
      {/* East entrance portal (metro side) */}
      <Box x={L} z={16.5} w={0.5} d={11} y={0} h={L2_Y} color={PALETTE.vermilion} castShadow={false} />
      <Box x={L - 0.2} z={17} w={0.2} d={10} y={0} h={4.2} color={PALETTE.steel} metalness={0.6} roughness={0.4} />
    </group>
  );
}

function StructureLevel2() {
  return (
    <group>
      {/* Slab over the halls, the unit bands and the walkways; the concourse void (z 18–26) stays open */}
      <Box x={0} z={0} w={13} d={D} y={L2_Y - 0.6} h={0.6} color={PALETTE.slab} />
      <Box x={19} z={0} w={1} d={D} y={L2_Y - 0.6} h={0.6} color={PALETTE.slab} />
      <Box x={13} z={0} w={6} d={30} y={L2_Y - 0.6} h={0.6} color={PALETTE.slab} />
      <Box x={147} z={0} w={13} d={D} y={L2_Y - 0.6} h={0.6} color={PALETTE.slab} />
      <Box x={140} z={0} w={1} d={D} y={L2_Y - 0.6} h={0.6} color={PALETTE.slab} />
      <Box x={141} z={0} w={6} d={30} y={L2_Y - 0.6} h={0.6} color={PALETTE.slab} />
      <Box x={20} z={0} w={120} d={18} y={L2_Y - 0.6} h={0.6} color={PALETTE.slab} />
      <Box x={20} z={26} w={120} d={18} y={L2_Y - 0.6} h={0.6} color={PALETTE.slab} />
      <Box x={77} z={18} w={6} d={8} y={L2_Y - 0.6} h={0.6} color={PALETTE.slab} />
      {/* Glass balustrades along the void and the bridge */}
      {[18, 26].map((z) => (
        <mesh key={z} position={[80, L2_Y + 0.55, z]}>
          <boxGeometry args={[120, 1.1, 0.05]} />
          <meshPhysicalMaterial color={PALETTE.glass} opacity={0.4} {...glassProps} />
        </mesh>
      ))}
      {[77, 83].map((x) => (
        <Box key={x} x={x - 0.03} z={18} w={0.06} d={8} y={L2_Y} h={1.1} color={PALETTE.steel} metalness={0.6} roughness={0.4} />
      ))}
      {/* Upper back-of-house */}
      <Box x={0} z={0} w={L} d={4} y={L2_Y} h={ROOF_Y - L2_Y} color={PALETTE.concrete} />
      <Box x={0} z={40} w={L} d={4} y={L2_Y} h={ROOF_Y - L2_Y} color={PALETTE.concrete} />
    </group>
  );
}

function Roof() {
  return (
    <group>
      <Box x={-0.6} z={-0.6} w={L + 1.2} d={18.6} y={ROOF_Y} h={0.5} color={PALETTE.roof} />
      <Box x={-0.6} z={26} w={L + 1.2} d={18.6} y={ROOF_Y} h={0.5} color={PALETTE.roof} />
      <Box x={-0.6} z={18} w={20.6} d={8} y={ROOF_Y} h={0.5} color={PALETTE.roof} />
      <Box x={140} z={18} w={20.6} d={8} y={ROOF_Y} h={0.5} color={PALETTE.roof} />
      {/* Continuous ridge skylight over the concourse */}
      <mesh position={[80, ROOF_Y + 0.3, 22]}>
        <boxGeometry args={[120, 0.06, 8]} />
        <meshPhysicalMaterial color="#d4e3ec" opacity={0.38} {...glassProps} />
      </mesh>
      <Box x={20} z={17.9} w={120} d={0.3} y={ROOF_Y} h={0.9} color={PALETTE.steel} metalness={0.6} roughness={0.4} />
      <Box x={20} z={25.8} w={120} d={0.3} y={ROOF_Y} h={0.9} color={PALETTE.steel} metalness={0.6} roughness={0.4} />
      <Instances limit={ROOF_BEAMS.length}>
        <boxGeometry args={[0.12, 0.9, 8]} />
        <meshStandardMaterial color={PALETTE.steel} metalness={0.6} roughness={0.4} />
        {ROOF_BEAMS.map((p, i) => (
          <Instance key={i} position={p} />
        ))}
      </Instances>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Concourse furniture and people                                             */
/* -------------------------------------------------------------------------- */

const TABLES = SEATING_BANDS.flatMap((b) => [0, 1, 2, 3].map((i) => ({ x: b.x + 5 + i * 12, z: b.z + b.d / 2 })));
const STOOLS = TABLES.flatMap((t) => [-0.85, 0.85].flatMap((dz) => [-3.2, -1.8, -0.4, 1, 2.4, 3.4].map((dx) => ({ x: t.x + dx, z: t.z + dz }))));
const PEOPLE: { x: number; z: number; y: number; c: string }[] = (() => {
  const rnd = pseudoRandom(11);
  const colours = ["#2b2b2b", "#6b6b66", "#a3a39f", "#c9463a", "#d9b36a", "#3b4a5a", "#efece4", "#4e5d4a"];
  const pick = () => colours[Math.floor(rnd() * colours.length)];
  const out: { x: number; z: number; y: number; c: string }[] = [];
  // Concourse
  for (let i = 0; i < 110; i++) out.push({ x: 22 + rnd() * 116, z: 14.5 + rnd() * 15, y: 0, c: pick() });
  // Halls
  for (let i = 0; i < 40; i++) out.push({ x: rnd() < 0.5 ? 2 + rnd() * 10 : 148 + rnd() * 10, z: 2 + rnd() * 40, y: 0, c: pick() });
  // Mezzanine walkways
  for (let i = 0; i < 30; i++) out.push({ x: 22 + rnd() * 116, z: rnd() < 0.5 ? 14.5 + rnd() * 3 : 26.5 + rnd() * 3, y: L2_Y, c: pick() });
  // Plaza
  for (let i = 0; i < 26; i++) out.push({ x: -30 + rnd() * 28, z: 4 + rnd() * 36, y: 0, c: pick() });
  return out;
})();

function Concourse() {
  const ground = PEOPLE.filter((p) => p.y === 0);
  return (
    <group>
      <Instances limit={TABLES.length} castShadow receiveShadow>
        <boxGeometry args={[8, 0.08, 0.9]} />
        <meshStandardMaterial color={PALETTE.oak} roughness={0.6} />
        {TABLES.map((t, i) => (
          <Instance key={i} position={[t.x, 0.76, t.z]} />
        ))}
      </Instances>
      <Instances limit={TABLES.length * 2} castShadow>
        <boxGeometry args={[0.08, 0.72, 0.8]} />
        <meshStandardMaterial color={PALETTE.steel} metalness={0.5} roughness={0.5} />
        {TABLES.flatMap((t, i) => [
          <Instance key={`${i}a`} position={[t.x - 3.4, 0.36, t.z]} />,
          <Instance key={`${i}b`} position={[t.x + 3.4, 0.36, t.z]} />,
        ])}
      </Instances>
      <Instances limit={STOOLS.length} castShadow>
        <cylinderGeometry args={[0.19, 0.19, 0.45, 10]} />
        <meshStandardMaterial color={PALETTE.charcoal} roughness={0.6} />
        {STOOLS.map((s, i) => (
          <Instance key={i} position={[s.x, 0.225, s.z]} />
        ))}
      </Instances>
      {/* People for scale (ground level) */}
      <Instances limit={ground.length} castShadow>
        <capsuleGeometry args={[0.2, 1.05, 4, 8]} />
        <meshStandardMaterial roughness={0.8} />
        {ground.map((p, i) => (
          <Instance key={i} position={[p.x, 0.78, p.z]} color={p.c} />
        ))}
      </Instances>
      <Instances limit={ground.length}>
        <sphereGeometry args={[0.17, 10, 10]} />
        <meshStandardMaterial color="#c9a68d" roughness={0.8} />
        {ground.map((p, i) => (
          <Instance key={i} position={[p.x, 1.56, p.z]} />
        ))}
      </Instances>
      {/* Planters between the seating bands */}
      {[19.5, 24.5].flatMap((z) => [50, 80, 110].map((x) => (
        <group key={`${x}-${z}`} position={[x, 0, z]}>
          <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
            <boxGeometry args={[4, 0.6, 1.2]} />
            <meshStandardMaterial color={PALETTE.concreteDark} roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.1, 0]} castShadow>
            <icosahedronGeometry args={[0.75, 1]} />
            <meshStandardMaterial color={PALETTE.green} roughness={0.9} flatShading />
          </mesh>
        </group>
      )))}
    </group>
  );
}

/** Visitors on the mezzanine walkways; rendered inside the level-2 group so they travel with it. */
function ConcourseUpper() {
  const upper = PEOPLE.filter((p) => p.y > 0);
  return (
    <group>
      <Instances limit={upper.length}>
        <capsuleGeometry args={[0.2, 1.05, 4, 8]} />
        <meshStandardMaterial roughness={0.8} />
        {upper.map((p, i) => (
          <Instance key={i} position={[p.x, L2_Y + 0.78, p.z]} color={p.c} />
        ))}
      </Instances>
      <Instances limit={upper.length}>
        <sphereGeometry args={[0.17, 10, 10]} />
        <meshStandardMaterial color="#c9a68d" roughness={0.8} />
        {upper.map((p, i) => (
          <Instance key={i} position={[p.x, L2_Y + 1.56, p.z]} />
        ))}
      </Instances>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Units                                                                      */
/* -------------------------------------------------------------------------- */

const CENTRE = new THREE.Vector3(80, 3, 22);

const Unit = memo(function Unit({ zone }: { zone: Zone }) {
  const selected = useTerminal((s) => s.selected === zone.code);
  const hovered = useTerminal((s) => s.hovered === zone.code);
  const select = useTerminal((s) => s.select);
  const hover = useTerminal((s) => s.hover);
  const cuisine = useTerminal((s) => s.cuisine);
  const query = useTerminal((s) => s.query);
  const anySelected = useTerminal((s) => s.selected !== null);
  const fontsReady = useFontsReady();
  const { camera } = useThree();
  const viewportHeight = useThree((s) => s.size.height);

  const restaurant = zone.slug ? RESTAURANT_BY_SLUG.get(zone.slug) : undefined;
  const vacant = !restaurant;
  const listing = vacant ? UNIT_BY_CODE.get(zone.code ?? "") : undefined;
  const base = levelBaseY(zone.floor);
  const glassH = GLASS_H[zone.floor];
  const shellH = zone.floor === 1 ? 4.6 : 4.1;
  const facing = zone.side === "north" ? -1 : 1;
  const glassZ = zone.side === "north" ? zone.z : zone.z + zone.d;
  const cx = zone.x + zone.w / 2;

  const q = query.trim().toLowerCase();
  const dimmed =
    (cuisine !== null && restaurant?.cuisine !== cuisine) ||
    (q.length > 1 && !restaurant?.name.toLowerCase().includes(q) && !(zone.code ?? "").toLowerCase().includes(q) && !(listing?.name.toLowerCase().includes(q) ?? false));

  const shellRef = useRef<THREE.MeshStandardMaterial>(null);
  const glassRef = useRef<THREE.MeshPhysicalMaterial>(null);
  useEffect(() => {
    if (shellRef.current) {
      shellRef.current.opacity = dimmed ? 0.2 : 1;
      shellRef.current.transparent = dimmed;
      shellRef.current.needsUpdate = true;
    }
    if (glassRef.current) glassRef.current.opacity = dimmed ? 0.06 : vacant ? 0.55 : 0.32;
  }, [dimmed, vacant]);

  const signAspect = (zone.w - 0.4) / (FASCIA_H - 0.2);
  const textures = useMemo(() => {
    if (!fontsReady) return null;
    const sign = vacant
      ? makeSignTexture(listing ? `${zone.code} · AVAILABLE · ${listing.area} m²` : `${zone.code} · COMING SOON`, { bg: PALETTE.charcoal, fg: PALETTE.vermilion, weight: 700 }, signAspect)
      : makeSignTexture(restaurant.name.toUpperCase(), { bg: restaurant.accent, fg: "#ffffff", weight: 800 }, signAspect);
    const code = makeSignTexture(zone.code ?? "", { bg: "#111111", fg: PALETTE.white, align: "center" }, 4);
    const label = restaurant
      ? makeLabelTexture(restaurant.name, `${cuisineName(restaurant.cuisine)} · ${zone.code}`, { fg: PALETTE.white, sub: PALETTE.concrete, bg: "#111111" })
      : makeLabelTexture(listing ? "Available to let" : "Coming soon", `${zone.code}`, { fg: PALETTE.vermilion, sub: PALETTE.concrete, bg: "#111111" });
    return { sign, code, label };
  }, [fontsReady, vacant, listing, restaurant, zone.code, zone.w, signAspect]);
  useEffect(
    () => () => {
      if (!textures) return;
      textures.sign.dispose();
      textures.code.dispose();
      textures.label.dispose();
    },
    [textures],
  );

  const labelSprite = useRef<THREE.Sprite>(null);
  const codeSprite = useRef<THREE.Sprite>(null);
  const availSprite = useRef<THREE.Sprite>(null);
  // How far the camera is from the model decides what is labelled: codes at mid distance, names up close.
  const zoom = useRef(0);
  useFrame(() => {
    const label = labelSprite.current;
    const code = codeSprite.current;
    const avail = availSprite.current;
    if (!label || !code) return;
    const z = camera.position.distanceTo(CENTRE);
    if (Math.abs(z - zoom.current) < 0.5) return;
    zoom.current = z;
    // Names appear up close, or for the unit in hand; with a selection made the others stay quiet.
    const near = selected || hovered || (z < 48 && !anySelected);
    // Sprites hold a constant on-screen size (~18 px code, ~34 px name) at any distance.
    const px = 0.5734 / Math.max(1, viewportHeight); // world metres per pixel per metre of distance (fov 32°)
    const lh = 34 * px * z;
    const ch = 18 * px * z;
    label.scale.set(lh * 3, lh, 1);
    label.position.set(cx, labelTop + lh / 2 + 0.6, glassZ + facing * 0.4);
    code.scale.set(ch * 4, ch, 1);
    code.position.set(cx, labelTop + ch / 2 + 0.5, glassZ + facing * 0.4);
    label.visible = near;
    code.visible = !near && z < 125;
    if (avail) {
      // Available units stay findable from the overview: a vermilion tag held at ~26 px tall.
      const ah = 26 * px * z;
      avail.scale.set(ah * 3, ah, 1);
      avail.position.set(cx, labelTop + ah / 2 + 0.5, glassZ + facing * 0.4);
      avail.visible = !near;
    }
  });

  const labelTop = base + glassH + FASCIA_H;

  return (
    <group
      onClick={(e) => {
        e.stopPropagation();
        select(zone.code ?? null);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        hover(zone.code ?? null);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        hover(null);
        document.body.style.cursor = "";
      }}
    >
      <mesh position={[cx, base + shellH / 2, zone.z + zone.d / 2]} castShadow receiveShadow>
        <boxGeometry args={[zone.w - 0.1, shellH, zone.d - 0.1]} />
        <meshStandardMaterial ref={shellRef} color={vacant ? "#77746e" : "#4a4846"} roughness={0.85} />
      </mesh>
      <mesh position={[cx, base + glassH / 2, glassZ]}>
        <boxGeometry args={[zone.w - 0.2, glassH, 0.05]} />
        <meshPhysicalMaterial ref={glassRef} color={vacant ? "#e8e6e0" : PALETTE.glass} opacity={vacant ? 0.55 : 0.32} {...glassProps} />
      </mesh>
      <Box x={zone.x + 0.05} z={glassZ - 0.08} w={zone.w - 0.1} d={0.16} y={base + glassH} h={FASCIA_H} color={PALETTE.charcoal} roughness={0.5} />
      {textures && (
        <>
          <mesh position={[cx, base + glassH + FASCIA_H / 2, glassZ + facing * 0.09]} rotation={[0, facing > 0 ? 0 : Math.PI, 0]}>
            <planeGeometry args={[zone.w - 0.4, FASCIA_H - 0.2]} />
            <meshBasicMaterial map={textures.sign} toneMapped={false} />
          </mesh>
          <sprite ref={codeSprite} position={[cx, labelTop + 0.9, glassZ + facing * 0.4]} scale={[3.2, 0.8, 1]}>
            <spriteMaterial map={textures.code} toneMapped={false} depthTest={false} />
          </sprite>
          <sprite ref={labelSprite} position={[cx, labelTop + 2.1, glassZ + facing * 0.4]} scale={[9, 3, 1]}>
            <spriteMaterial map={textures.label} toneMapped={false} depthTest={false} />
          </sprite>
          {vacant && (
            <sprite ref={availSprite} position={[cx, labelTop + 1.6, glassZ + facing * 0.4]} scale={[4.8, 1.6, 1]}>
              <spriteMaterial map={textures.label} toneMapped={false} depthTest={false} />
            </sprite>
          )}
        </>
      )}
      {(selected || hovered) && (
        <group position={[cx, base, glassZ + facing * 1.8]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
            <ringGeometry args={[Math.min(zone.w * 0.42, 4.2), Math.min(zone.w * 0.42, 4.2) + 0.3, 40]} />
            <meshBasicMaterial color={selected ? PALETTE.vermilion : PALETTE.white} toneMapped={false} />
          </mesh>
          <mesh position={[0, (glassH + FASCIA_H) / 2, -facing * 1.8 + facing * 0.03]}>
            <boxGeometry args={[zone.w - 0.1, glassH + FASCIA_H, 0.02]} />
            <meshBasicMaterial color={selected ? PALETTE.vermilion : PALETTE.white} transparent opacity={selected ? 0.5 : 0.25} toneMapped={false} depthWrite={false} />
          </mesh>
        </group>
      )}
      {hovered && !selected && (
        <Html position={[cx, labelTop + 3.4, glassZ]} center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
          <div className="t-micro whitespace-nowrap border border-arch/20 bg-obsidian px-2 py-1 text-arch">
            {restaurant?.name ?? listing?.name ?? zone.label} <span className="text-vermilion">{zone.code}</span>
          </div>
        </Html>
      )}
    </group>
  );
});

function Units({ floor }: { floor: 1 | 2 }) {
  const mode = useTerminal((s) => s.floor);
  const visible = floor === 1 ? mode !== "2" : mode !== "1";
  return (
    <group visible={visible}>
      {ZONES.filter((z) => z.floor === floor && (z.kind === "outlet" || z.kind === "vacant" || z.kind === "kiosk")).map((z) => (
        <Unit key={z.id} zone={z} />
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Facilities                                                                 */
/* -------------------------------------------------------------------------- */

const FACILITY_STYLE: Record<string, { color: string; fg: string }> = {
  restroom: { color: PALETTE.concreteDark, fg: "WC" },
  family: { color: "#9aa4b2", fg: "FAMILY" },
  concierge: { color: PALETTE.vermilion, fg: "INFO" },
  entrance: { color: PALETTE.vermilion, fg: "ENTRANCE" },
  exit: { color: "#2e7d4f", fg: "EXIT" },
};
const FACILITY_KINDS = new Set(["restroom", "family", "concierge", "entrance", "exit"]);

function Facilities({ floor }: { floor: 1 | 2 }) {
  const show = useTerminal((s) => s.showFacilities);
  const fontsReady = useFontsReady();
  const { camera } = useThree();
  const viewportHeight = useThree((s) => s.size.height);
  const sprites = useRef(new Map<string, { sprite: THREE.Sprite; entrance: boolean }>());
  // Tags keep a constant on-screen size (≈ 11 px; the entrance ≈ 20 px) whatever the camera distance.
  useFrame(() => {
    const px = 0.5734 / Math.max(1, viewportHeight);
    sprites.current.forEach(({ sprite, entrance }) => {
      const z = camera.position.distanceTo(sprite.position);
      const h = (entrance ? 20 : 11) * px * z;
      sprite.scale.set(h * 4, h, 1);
    });
  });
  const zones = ZONES.filter((z) => z.floor === floor && FACILITY_KINDS.has(z.kind));
  const textures = useMemo(() => {
    const m = new Map<string, THREE.CanvasTexture>();
    if (!fontsReady) return m;
    for (const [k, v] of Object.entries(FACILITY_STYLE)) m.set(k, makeSignTexture(v.fg, { bg: v.color, fg: "#ffffff", align: "center" }, 4));
    return m;
  }, [fontsReady]);
  useEffect(
    () => () => {
      textures.forEach((t) => t.dispose());
    },
    [textures],
  );

  return (
    <group visible={show}>
      {zones.map((z) => {
        const style = FACILITY_STYLE[z.kind];
        const isEntrance = z.kind === "entrance";
        const base = levelBaseY(z.floor);
        const labelW = z.kind === "entrance" ? 7.5 : 4;
        return (
          <group key={z.id}>
            {isEntrance ? (
              <>
                <Box x={z.x} z={z.z} w={z.w} d={z.d} y={0} h={0.1} color={PALETTE.vermilion} castShadow={false} />
                <mesh position={[z.x + z.w / 2, base + 0.12, z.z + z.d / 2]} rotation={[-Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[2.2, 2.5, 40]} />
                  <meshBasicMaterial color={PALETTE.vermilion} toneMapped={false} />
                </mesh>
              </>
            ) : (
              <Box x={z.x} z={z.z} w={z.w} d={z.d} y={base} h={3.4} color={style.color} roughness={0.85} />
            )}
            {textures.get(z.kind) && (
              <sprite
                ref={(node) => {
                  if (node) sprites.current.set(z.id, { sprite: node, entrance: isEntrance });
                  else sprites.current.delete(z.id);
                }}
                position={[z.x + z.w / 2, base + (isEntrance ? 5 : 4.3), z.z + z.d / 2]}
                scale={[labelW, labelW / 4, 1]}
              >
                <spriteMaterial map={textures.get(z.kind)} toneMapped={false} depthTest={false} />
              </sprite>
            )}
          </group>
        );
      })}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Routes                                                                     */
/* -------------------------------------------------------------------------- */

function Routes() {
  const selected = useTerminal((s) => s.selected);
  const showRoute = useTerminal((s) => s.showRoute);
  const showAccessible = useTerminal((s) => s.showAccessible);
  const floor = useTerminal((s) => s.floor);
  const zone = selected ? ZONES.find((z) => z.code === selected) : undefined;
  const route = useMemo(() => (zone && showRoute && zone.floor === 1 ? routeTo(zone).map(([x, y, z]): P3 => [x, y + 0.08, z]) : []), [zone, showRoute]);
  const accessible = useMemo((): P3[] => (showAccessible ? ACCESSIBLE_ROUTE.map(([x, z]) => [x, 0.1, z]) : []), [showAccessible]);
  if (floor === "exploded" || (!showRoute && !showAccessible)) return null;
  const end = route[route.length - 1];
  return (
    <group>
      {route.length > 1 && (
        <group>
          <Line points={route} color={PALETTE.vermilion} lineWidth={5} dashed dashSize={1.2} gapSize={0.6} />
          {end && (
            <mesh position={[end[0], end[1] + 0.02, end[2]]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[0.9, 1.2, 32]} />
              <meshBasicMaterial color={PALETTE.vermilion} toneMapped={false} />
            </mesh>
          )}
          <mesh position={[0, 0.14, 22]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.9, 32]} />
            <meshBasicMaterial color={PALETTE.vermilion} toneMapped={false} />
          </mesh>
        </group>
      )}
      {accessible.length > 1 && <Line points={accessible} color={PALETTE.white} lineWidth={4} dashed dashSize={1} gapSize={0.8} />}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Level animation (explode / hide)                                           */
/* -------------------------------------------------------------------------- */

/** Floor (1 | 2) of the selected unit, or 0 when nothing is selected. */
function selectedZoneFloor(code: string | null): 0 | 1 | 2 {
  if (!code) return 0;
  return ZONES.find((z) => z.code === code)?.floor ?? 0;
}

function LevelAnimation({ level2Ref, roofRef }: { level2Ref: React.RefObject<THREE.Group | null>; roofRef: React.RefObject<THREE.Group | null> }) {
  const floor = useTerminal((s) => s.floor);
  const selected = useTerminal((s) => s.selected);
  const invalidate = useThree((s) => s.invalidate);
  // Looking at an upper-level unit from above needs the roof out of the way.
  const roofLifted = floor === "exploded" || (floor === "all" && selectedZoneFloor(selected) === 2);
  const { explode } = BUILDING;
  const settle = (g: THREE.Group | null, goal: number, k: number) => {
    if (!g) return false;
    const delta = goal - g.position.y;
    if (Math.abs(delta) < 0.004) {
      g.position.y = goal;
      return false;
    }
    g.position.y += delta * k;
    return true;
  };
  useFrame((_, delta) => {
    const k = 1 - Math.exp(-Math.min(delta, 0.1) * 4);
    const l2 = level2Ref.current;
    const roof = roofRef.current;
    if (l2) l2.visible = floor !== "1";
    if (roof) roof.visible = floor === "all" || floor === "exploded";
    const levelMoving = settle(l2, floor === "exploded" ? explode.level2 : 0, k);
    const roofMoving = settle(roof, roofLifted ? explode.roof : 0, k);
    if (levelMoving || roofMoving) invalidate();
  });
  return null;
}

/* -------------------------------------------------------------------------- */
/* Lighting                                                                   */
/* -------------------------------------------------------------------------- */

export function Lighting() {
  return (
    <>
      <hemisphereLight args={["#f7f5f0", "#8e8b84", 1.1]} />
      <directionalLight
        position={[-70, 130, -50]}
        intensity={2.6}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-150}
        shadow-camera-right={150}
        shadow-camera-top={140}
        shadow-camera-bottom={-140}
        shadow-camera-near={10}
        shadow-camera-far={420}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />
      <directionalLight position={[120, 60, 160]} intensity={0.6} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} color="#fff6ea" position={[0, 40, 0]} rotation-x={Math.PI / 2} scale={[120, 60, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#dfe9f5" position={[-90, 20, 0]} rotation-y={Math.PI / 2} scale={[80, 30, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#f4f3ef" position={[200, 20, 0]} rotation-y={-Math.PI / 2} scale={[80, 30, 1]} />
        <Lightformer form="rect" intensity={0.6} color="#fff3e0" position={[80, 14, -120]} scale={[120, 24, 1]} />
      </Environment>
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Public model                                                               */
/* -------------------------------------------------------------------------- */

export function TerminalModel({ detail = "full" }: { detail?: "full" | "preview" }) {
  const level2Ref = useRef<THREE.Group>(null);
  const roofRef = useRef<THREE.Group>(null);
  return (
    <group>
      <Site detail={detail} />
      <StructureGround />
      <Concourse />
      <Units floor={1} />
      <Facilities floor={1} />
      <group ref={level2Ref}>
        <StructureLevel2 />
        <ConcourseUpper />
        <Units floor={2} />
        <Facilities floor={2} />
      </group>
      <group ref={roofRef}>
        <Roof />
      </group>
      <Routes />
      <LevelAnimation level2Ref={level2Ref} roofRef={roofRef} />
    </group>
  );
}

export { ROOF_Y, L2_Y };
