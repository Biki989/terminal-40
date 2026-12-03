"use client";

/**
 * The real-time terminal: R3F canvas, orbit camera with animated framing, a
 * guided first-person walkthrough, on-demand rendering (frames only while
 * something moves or the canvas is on screen) and a graceful route back to the
 * 2D plan when WebGL is missing or fails.
 */
import { Component, useCallback, useEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { useInView } from "motion/react";
import { ZONE_BY_CODE } from "@/data/plan";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { Lighting, TerminalModel } from "./Model";
import { useTerminal } from "./store";
import {
  BUILDING_BOUNDS,
  FOV,
  LEVEL_FRAMING,
  MAX_DISTANCE,
  MIN_DISTANCE,
  OVERVIEW,
  fitAspect,
  framingFor,
  walkthroughPath,
  type Framing,
} from "./framing";

type Controls = ComponentRef<typeof OrbitControls>;
type SceneProps = {
  /** `preview` drops the site planting for the lighter homepage embed. */
  detail?: "full" | "preview";
  /** Backdrop colour, or `null` for a transparent canvas over a photograph. */
  background?: string | null;
  className?: string;
  /** Called when the GPU context cannot be created or is lost. */
  onUnavailable?: () => void;
  /** Slowly orbit while nobody is interacting (homepage preview). */
  idleOrbit?: boolean;
};

const UP = new THREE.Vector3(0, 1, 0);
/** Walk speed along the guided path, metres per second. */
const WALK_SPEED = 5.2;
const { clamp } = THREE.MathUtils;

/* -------------------------------------------------------------------------- */
/* Camera                                                                     */
/* -------------------------------------------------------------------------- */

function CameraRig({ controls, idleOrbit }: { controls: RefObject<Controls | null>; idleOrbit: boolean }) {
  const camera = useThree((s) => s.camera);
  const clock = useThree((s) => s.clock);
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  const selected = useTerminal((s) => s.selected);
  const floor = useTerminal((s) => s.floor);
  const walkthrough = useTerminal((s) => s.walkthrough);
  const cameraRequest = useTerminal((s) => s.cameraRequest);
  const ready = useTerminal((s) => s.ready);
  const reduced = usePrefersReducedMotion();

  const goal = useRef({ position: OVERVIEW.position.clone(), target: OVERVIEW.target.clone(), active: false });
  const interacting = useRef(false);
  const userMoved = useRef(false);
  const idleAt = useRef(0);
  const offset = useMemo(() => new THREE.Vector3(), []);

  const clampTarget = useCallback((t: THREE.Vector3) => {
    t.x = clamp(t.x, BUILDING_BOUNDS.minX, BUILDING_BOUNDS.maxX);
    t.y = clamp(t.y, 0, BUILDING_BOUNDS.maxY);
    t.z = clamp(t.z, BUILDING_BOUNDS.minZ, BUILDING_BOUNDS.maxZ);
  }, []);

  const resolve = useCallback((): Framing => {
    const aspect = size.width / Math.max(1, size.height);
    const zone = selected ? ZONE_BY_CODE.get(selected) : undefined;
    return fitAspect(zone ? framingFor(zone, floor) : (LEVEL_FRAMING[floor] ?? OVERVIEW), aspect);
  }, [selected, floor, size.width, size.height]);

  const applyGoal = useCallback(() => {
    const next = resolve();
    goal.current.position.copy(next.position);
    goal.current.target.copy(next.target);
    goal.current.active = true;
    invalidate();
  }, [resolve, invalidate]);
  const applyGoalRef = useRef(applyGoal);
  applyGoalRef.current = applyGoal;

  // Fly to a new framing whenever the selection, level or an explicit request changes.
  const framingKey = `${selected ?? "-"}|${floor}|${walkthrough}|${cameraRequest}`;
  useEffect(() => {
    if (!ready || walkthrough) return;
    userMoved.current = false;
    applyGoalRef.current();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [framingKey, ready]);

  // A resize only re-frames when the visitor has not taken the camera somewhere themselves.
  const firstSize = useRef(true);
  useEffect(() => {
    if (firstSize.current) {
      firstSize.current = false;
      return;
    }
    if (!userMoved.current) applyGoalRef.current();
  }, [size.width, size.height]);

  useFrame((state, delta) => {
    const c = controls.current;
    if (!c || walkthrough) return;
    const dt = Math.min(delta, 0.1);
    const g = goal.current;
    if (g.active && !interacting.current) {
      const k = reduced ? 1 : 1 - Math.exp(-dt * 4.2);
      camera.position.lerp(g.position, k);
      c.target.lerp(g.target, k);
      const settled = camera.position.distanceToSquared(g.position) < 0.01 && c.target.distanceToSquared(g.target) < 0.01;
      if (settled) {
        camera.position.copy(g.position);
        c.target.copy(g.target);
        g.active = false;
      }
      c.update();
      invalidate();
      return;
    }
    if (idleOrbit && !reduced && !interacting.current && !g.active && state.clock.elapsedTime - idleAt.current > 4) {
      offset.copy(camera.position).sub(c.target);
      offset.applyAxisAngle(UP, dt * 0.05);
      camera.position.copy(c.target).add(offset);
      c.update();
      invalidate();
    }
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enabled={!walkthrough}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.55}
      zoomSpeed={0.9}
      panSpeed={0.8}
      minDistance={MIN_DISTANCE}
      maxDistance={MAX_DISTANCE}
      minPolarAngle={0.08}
      maxPolarAngle={Math.PI / 2 - 0.02}
      onStart={() => {
        interacting.current = true;
        userMoved.current = true;
        goal.current.active = false;
      }}
      onEnd={() => {
        interacting.current = false;
        idleAt.current = clock.elapsedTime;
      }}
      onChange={() => {
        if (controls.current) clampTarget(controls.current.target);
      }}
    />
  );
}

/* -------------------------------------------------------------------------- */
/* Walkthrough                                                                */
/* -------------------------------------------------------------------------- */

function Walkthrough({ controls }: { controls: RefObject<Controls | null> }) {
  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);
  const invalidate = useThree((s) => s.invalidate);
  const active = useTerminal((s) => s.walkthrough);
  const paused = useTerminal((s) => s.walkthroughPaused);
  const seek = useTerminal((s) => s.walkthroughSeek);
  const setProgress = useTerminal((s) => s.setWalkthroughProgress);
  const setWalkthrough = useTerminal((s) => s.setWalkthrough);

  const curve = useMemo(() => new THREE.CatmullRomCurve3(walkthroughPath(), false, "centripetal"), []);
  const length = useMemo(() => curve.getLength(), []);
  const progress = useRef(0);
  const seekTo = useRef<number | null>(null);
  const yaw = useRef(0);
  const pitch = useRef(0);
  const look = useRef(new THREE.Vector3());
  const drag = useRef<{ x: number; y: number } | null>(null);
  const published = useRef(-1);
  const scratch = useMemo(() => ({ ahead: new THREE.Vector3(), dir: new THREE.Vector3(), right: new THREE.Vector3(), target: new THREE.Vector3() }), []);

  // Entering the walk snaps to the boulevard outside the west doors; leaving hands back to the rig.
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    c.enabled = !active;
    if (active) {
      progress.current = 0;
      seekTo.current = null;
      yaw.current = 0;
      pitch.current = 0;
      published.current = -1;
      curve.getPointAt(0, camera.position);
      scratch.ahead.copy(curve.getPointAt(Math.min(1, 7 / length)));
      look.current.copy(scratch.ahead);
      camera.lookAt(look.current);
      setProgress(0);
    }
    invalidate();
  }, [active, curve, length, camera, controls, invalidate, setProgress, scratch.ahead]);

  useEffect(() => {
    if (!seek) return;
    seekTo.current = seek.to;
    invalidate();
  }, [seek, invalidate]);

  // Drag anywhere on the canvas to look around while walking.
  useEffect(() => {
    const el = gl.domElement;
    if (!active) return;
    const down = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      drag.current = { x: e.clientX, y: e.clientY };
      el.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!drag.current) return;
      const dx = e.clientX - drag.current.x;
      const dy = e.clientY - drag.current.y;
      drag.current = { x: e.clientX, y: e.clientY };
      yaw.current = clamp(yaw.current - dx * 0.005, -1.15, 1.15);
      pitch.current = clamp(pitch.current - dy * 0.0035, -0.55, 0.6);
      invalidate();
    };
    const up = (e: PointerEvent) => {
      drag.current = null;
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
    };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      drag.current = null;
    };
  }, [active, gl, invalidate]);

  useFrame((state, delta) => {
    if (!active) return;
    const dt = Math.min(delta, 0.1);
    if (seekTo.current !== null) {
      const d = seekTo.current - progress.current;
      progress.current += d * (1 - Math.exp(-dt * 4));
      if (Math.abs(d) < 0.0004) {
        progress.current = seekTo.current;
        seekTo.current = null;
      }
      invalidate();
    } else if (!paused) {
      progress.current = Math.min(1, progress.current + (dt * WALK_SPEED) / length);
      invalidate();
    }
    const t = progress.current;
    curve.getPointAt(t, camera.position);

    // Look a few metres ahead; near the end keep the last heading instead of turning around.
    scratch.ahead.copy(curve.getPointAt(Math.min(1, t + 7 / length)));
    scratch.dir.copy(scratch.ahead).sub(camera.position);
    if (scratch.dir.lengthSq() < 0.05) curve.getTangentAt(Math.min(1, t), scratch.dir);
    scratch.dir.normalize();
    scratch.dir.applyAxisAngle(UP, yaw.current);
    scratch.right.crossVectors(scratch.dir, UP).normalize();
    scratch.dir.applyAxisAngle(scratch.right, pitch.current);
    scratch.target.copy(camera.position).addScaledVector(scratch.dir, 8);
    look.current.lerp(scratch.target, 1 - Math.exp(-dt * 6));
    camera.lookAt(look.current);

    if (t >= 1 && seekTo.current === null) {
      setWalkthrough(false);
      return;
    }
    if (Math.abs(t - published.current) > 0.002) {
      published.current = t;
      setProgress(t);
    }
  });

  return null;
}

/* -------------------------------------------------------------------------- */
/* Scene                                                                      */
/* -------------------------------------------------------------------------- */

function FirstFrame({ onReady }: { onReady: () => void }) {
  const done = useRef(false);
  useFrame(() => {
    if (done.current) return;
    done.current = true;
    onReady();
  });
  return null;
}

function SceneContent({ detail, controls, background, idleOrbit, onReady }: { detail: "full" | "preview"; controls: RefObject<Controls | null>; background: string | null; idleOrbit: boolean; onReady: () => void }) {
  return (
    <>
      {background && (
        <>
          <color attach="background" args={[background]} />
          <fog attach="fog" args={[background, 300, 720]} />
        </>
      )}
      <Lighting />
      <TerminalModel detail={detail} />
      <CameraRig controls={controls} idleOrbit={idleOrbit} />
      <Walkthrough controls={controls} />
      <FirstFrame onReady={onReady} />
    </>
  );
}

/** Keeps rendering faults from taking the whole page down; the caller falls back to the 2D plan. */
class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.error("[terminal] The 3D scene could not start; showing the 2D plan instead.", error);
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const START = OVERVIEW.position.clone().sub(OVERVIEW.target).multiplyScalar(1.22).add(OVERVIEW.target);

export default function TerminalScene({ detail = "full", background = "#e4e1da", className = "absolute inset-0 size-full", onUnavailable, idleOrbit = false }: SceneProps) {
  const container = useRef<HTMLDivElement>(null);
  const controls = useRef<Controls>(null);
  const invalidate = useRef<(() => void) | null>(null);
  const pressed = useRef<{ x: number; y: number } | null>(null);
  const inView = useInView(container, { margin: "240px" });
  const [hidden, setHidden] = useState(false);
  const [dpr, setDpr] = useState(1.5);
  const maxDpr = useMemo(() => (typeof window !== "undefined" && window.innerWidth < 768 ? 1.5 : 1.75), []);
  const ready = useTerminal((s) => s.ready);
  const setReady = useTerminal((s) => s.setReady);

  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Coming back into view (or back to the tab) needs one frame to catch up.
  useEffect(() => {
    if (inView && !hidden) invalidate.current?.();
  }, [inView, hidden, ready]);

  const fail = useCallback(() => onUnavailable?.(), [onUnavailable]);

  // A click on empty ground clears the selection — but not the click that ends a camera drag.
  const onPointerDown = useCallback((e: React.PointerEvent) => {
    pressed.current = { x: e.clientX, y: e.clientY };
  }, []);
  const onPointerMissed = useCallback((e: MouseEvent) => {
    const p = pressed.current;
    pressed.current = null;
    if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 6) return;
    if (useTerminal.getState().walkthrough) return;
    useTerminal.getState().select(null);
  }, []);

  return (
    <div
      ref={container}
      className={className}
      style={{ touchAction: "none" }}
      onPointerDown={onPointerDown}
      aria-label="Interactive three-dimensional model of Terminal 40"
      role="img"
    >
      <SceneBoundary onError={fail}>
        <Canvas
          frameloop={inView && !hidden ? "demand" : "never"}
          dpr={dpr}
          shadows="basic"
          gl={{ antialias: true, alpha: background === null, powerPreference: "high-performance", preserveDrawingBuffer: false }}
          camera={{ fov: FOV, near: 0.5, far: 1400, position: START.toArray() }}
          onCreated={(state) => {
            state.gl.toneMapping = THREE.ACESFilmicToneMapping;
            state.gl.toneMappingExposure = 1.05;
            const canvas = state.gl.domElement;
            canvas.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
              // R3F also releases the context when the scene unmounts; only a loss while
              // the canvas is still in the document means the model really cannot run.
              setTimeout(() => {
                if (canvas.isConnected) fail();
              }, 0);
            });
            invalidate.current = state.invalidate;
            // Development-only handle for inspecting the scene from the console.
            if (process.env.NODE_ENV !== "production") (window as unknown as { __T40_SCENE?: unknown }).__T40_SCENE = state;
          }}
          onPointerMissed={onPointerMissed}
        >
          <SceneContent detail={detail} controls={controls} background={background} idleOrbit={idleOrbit} onReady={() => setReady(true)} />
          <PerformanceMonitor
            factor={1}
            step={1}
            ms={120}
            iterations={8}
            bounds={() => [40, 90]}
            onDecline={() => setDpr(1)}
            onIncline={() => setDpr(maxDpr)}
            onFallback={() => setDpr(1)}
          />
        </Canvas>
      </SceneBoundary>
    </div>
  );
}
