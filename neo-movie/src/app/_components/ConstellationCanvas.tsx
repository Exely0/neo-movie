"use client";

import React, { useEffect, useRef } from "react";

type Props = {
  width?: number | "100%";
  height?: number | "100%";
  count?: number;
  connectPer?: number;
  propagationChance?: number;
  speed?: number;
  color?: string;
  lineColor?: string;
  backgroundColor?: string;
  hitboxRadius?: number;
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  z: number;
  connections: number[];
  litUntil: number;
  lightIntensity: number;
};

const rand = (a: number, b = 0) => Math.random() * (a - b) + b;

export default function ConstellationCanvas({
  height = "100%",
  count = 150,
  connectPer = 5,
  propagationChance = 1,
  speed = 3,
  color = "#7fe8ff",
  backgroundColor = "transparent",
  hitboxRadius = 60,
}: Props) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[] | null>(null);
  const rafRef = useRef<number | null>(null);
  const hoveredIndexRef = useRef<number | null>(null);
  const dpiRef = useRef<number>(1);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;
    if (!ctx) return;

    let w = canvas.clientWidth;
    let h = typeof height === "number" ? height : canvas.clientHeight;

    const resize = () => {
      dpiRef.current = window.devicePixelRatio || 1;
      w = canvas.clientWidth;
      h = typeof height === "number" ? height : canvas.clientHeight;
      canvas.width = Math.floor(w * dpiRef.current);
      canvas.height = Math.floor(h * dpiRef.current);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpiRef.current, 0, 0, dpiRef.current, 0, 0);
    };
    resize();
    const onResize = () => {
      resize();
      if (particlesRef.current) {
        calculateConnections();
      }
    };
    window.addEventListener("resize", onResize);

    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const particles: Particle[] = [];
    for (let i = 0; i < count; i++) {
      const z = Math.random();
      const r = 1.5 + z * 3;
      const speedFactor = 0.3 + z * 0.7;
      particles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (rand(1) - 0.5) * speedFactor * speed,
        vy: (rand(1) - 0.5) * speedFactor * speed,
        r,
        z,
        connections: [],
        litUntil: 0,
        lightIntensity: 0,
      });
    }

    particlesRef.current = particles;

    const calculateConnections = () => {
      const pts = particlesRef.current!;

      for (const p of pts) {
        p.connections = [];
      }

      for (let i = 0; i < pts.length; i++) {
        const p = pts[i]!;
        const distances: { index: number; distance: number }[] = [];

        for (let j = 0; j < pts.length; j++) {
          if (i === j) continue;
          const q = pts[j]!;
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          distances.push({ index: j, distance });
        }

        distances.sort((a, b) => a.distance - b.distance);
        const maxConnections = Math.min(connectPer, distances.length);

        for (let k = 0; k < maxConnections; k++) {
          const neighborIndex = distances[k]!.index;
          if (!p.connections.includes(neighborIndex)) {
            p.connections.push(neighborIndex);
          }
        }
      }
    };

    calculateConnections();

    const now = () => performance.now();

    function update(dt: number) {
      if (reduced) return;
      const pts = particlesRef.current!;
      let needsReconnection = false;

      for (const p of pts) {
        const oldX = p.x;
        const oldY = p.y;

        p.x += p.vx * dt * 0.04;
        p.y += p.vy * dt * 0.04;

        p.vx += (Math.random() - 0.5) * 0.015 * (1 - p.z * 0.5);
        p.vy += (Math.random() - 0.5) * 0.015 * (1 - p.z * 0.5);

        const maxV = 0.8 + p.z * 0.6;
        if (p.vx > maxV) p.vx = maxV;
        if (p.vx < -maxV) p.vx = -maxV;
        if (p.vy > maxV) p.vy = maxV;
        if (p.vy < -maxV) p.vy = -maxV;

        if (p.x < -50) {
          p.x = w + 50;
          needsReconnection = true;
        }
        if (p.x > w + 50) {
          p.x = -50;
          needsReconnection = true;
        }
        if (p.y < -50) {
          p.y = h + 50;
          needsReconnection = true;
        }
        if (p.y > h + 50) {
          p.y = -50;
          needsReconnection = true;
        }

        if (p.lightIntensity > 0) {
          p.lightIntensity = Math.max(0, p.lightIntensity - dt * 0.001);
        }

        const moved = Math.abs(p.x - oldX) > 20 || Math.abs(p.y - oldY) > 20;
        if (moved) needsReconnection = true;
      }

      if (needsReconnection || Math.random() < 0.01) {
        calculateConnections();
      }
    }

    function draw() {
      const pts = particlesRef.current!;
      ctx.clearRect(0, 0, w, h);
      if (backgroundColor !== "transparent") {
        ctx.fillStyle = backgroundColor;
        ctx.fillRect(0, 0, w, h);
      }

      const nowMs = now();

      ctx.lineWidth = 1;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i]!;
        for (const j of p.connections) {
          if (j <= i) continue;
          const q = pts[j]!;

          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const maxD = 180 + (1 - (p.z + q.z) / 2) * 80;
          let alpha = Math.max(0, 1 - dist / maxD) * 0.15;

          if (alpha <= 0.002) continue;

          // Intensité basée sur la lumière des particules connectées
          const lightIntensity = Math.max(p.lightIntensity, q.lightIntensity);
          if (lightIntensity > 0) {
            alpha = Math.max(alpha, lightIntensity * 0.6);
            ctx.strokeStyle = `rgba(127,232,255,${Math.min(0.8, alpha)})`;
          } else {
            ctx.strokeStyle = `rgba(127,232,255,${Math.min(0.3, alpha)})`;
          }

          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(q.x, q.y);
          ctx.stroke();
        }
      }

      for (const p of pts) {
        const lightIntensity = p.lightIntensity;

        if (lightIntensity > 0.1) {
          const glow = 1 + lightIntensity * 15 * (1 + p.z * 1.2);
          const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, glow);
          grad.addColorStop(0, `rgba(127,232,255,${lightIntensity * 0.8})`);
          grad.addColorStop(0.3, `rgba(127,232,255,${lightIntensity * 0.4})`);
          grad.addColorStop(1, "rgba(127,232,255,0)");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, glow, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.beginPath();
        if (lightIntensity > 0.1) {
          ctx.fillStyle = `rgba(127,232,255,${Math.min(1, 0.7 + lightIntensity * 0.3)})`;
        } else {
          ctx.fillStyle = "rgba(200,200,255,0.7)";
        }
        ctx.globalAlpha = lightIntensity > 0.1 ? 1 : 0.5 - p.z * 0.2;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    function propagateFrom(
      startIndex: number,
      initialIntensity = 1.0,
      chanceMultiplier = 1.0,
    ) {
      const pts = particlesRef.current!;
      const queue: { idx: number; intensity: number; delay: number }[] = [
        { idx: startIndex, intensity: initialIntensity, delay: 0 },
      ];
      const visited = new Set<number>();

      while (queue.length) {
        const item = queue.shift()!;
        if (visited.has(item.idx)) continue;
        visited.add(item.idx);

        setTimeout(() => {
          const p = pts[item.idx];
          if (!p) return;
          p.lightIntensity = Math.max(p.lightIntensity, item.intensity);
          p.litUntil = now() + 3000;
        }, item.delay);

    if (item.intensity > 0.1) {
          for (const n of pts[item.idx]!.connections) {
            if (visited.has(n)) continue;
      const effectiveChance = Math.min(1, propagationChance * chanceMultiplier);
      if (Math.random() < effectiveChance) {
              const newIntensity = item.intensity * 0.85;
              queue.push({
                idx: n,
                intensity: newIntensity,
                delay: item.delay + 60 + Math.random() * 80,
              });
            }
          }
        }
      }
    }

    // Nouvelle logique de hitbox : activer toutes les particules dans un rayon (hitboxRadius)
    const lastActivationRef = { t: 0 };
    const activationCooldown = 40; // ms (limite la fréquence)

    const activateArea = (mx: number, my: number) => {
      const pts = particlesRef.current!;
      const nowT = performance.now();
      if (nowT - lastActivationRef.t < activationCooldown) return; // throttle léger
      lastActivationRef.t = nowT;

      const r2 = hitboxRadius * hitboxRadius;
      // Collecter un petit échantillon (éviter de tout inonder)
      const candidates: number[] = [];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i]!;
        const dx = p.x - mx;
        const dy = p.y - my;
        const d2 = dx * dx + dy * dy;
        if (d2 <= r2) {
          candidates.push(i);
        }
      }
      if (!candidates.length) return;

      candidates.sort((a, b) => {
        const pa = pts[a]!;
        const pb = pts[b]!;
        const da = (pa.x - mx) ** 2 + (pa.y - my) ** 2;
        const db = (pb.x - mx) ** 2 + (pb.y - my) ** 2;
        return da - db;
      });

      const maxActivate = Math.min(6, candidates.length);
      for (let i = 0; i < maxActivate; i++) {
        const idx = candidates[i]!;
        const p = pts[idx]!;
        const dx = p.x - mx;
        const dy = p.y - my;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const intensity = Math.max(0.3, 1 - dist / hitboxRadius);
  propagateFrom(idx, intensity, 1); 
      }
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      activateArea(mx, my);
    };

    canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerdown", (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const pts = particlesRef.current!;
      const r2 = hitboxRadius * hitboxRadius * 2;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i]!;
        const dx = p.x - mx;
        const dy = p.y - my;
        if (dx * dx + dy * dy <= r2) {
      propagateFrom(i, 1.5, 7.0);
        }
      }
    });

    let last = now();
    function loop() {
      const t = now();
      const dt = t - last;
      last = t;
      update(dt);
      draw();
      rafRef.current = requestAnimationFrame(loop);
    }
    rafRef.current = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener("resize", onResize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      canvas.removeEventListener("pointermove", onMove);
    };
  }, [
    count,
    connectPer,
    propagationChance,
    speed,
    height,
    backgroundColor,
    color,
  hitboxRadius,
  ]);

  return (
    <div
      className="h-screen w-full"
      style={{
        position: "relative",
        backgroundColor:
          backgroundColor === "transparent" ? "#0a0a0a" : backgroundColor,
      }}
    >
      <canvas
        ref={ref}
        style={{
          display: "block",
          width: "100%",
          height: typeof height === "number" ? `${height}px` : height,
          background: backgroundColor,
          touchAction: "none",
          cursor: "pointer",
        }}
      />
    </div>
  );
}
