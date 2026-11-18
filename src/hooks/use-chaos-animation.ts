"use client";

import { useEffect, type RefObject } from "react";

import { prefersReducedMotion } from "@/hooks/use-in-view";

const ICON_SIZE = 52;
const BASE_SPEED = 0.6;
const MAX_SPEED = 5;
const REPEL_RADIUS = 110;
const REPEL_FORCE = 0.9;
const GRID_COLUMNS = 4;
// Speeds are per 60fps frame; scaled by elapsed time so high-refresh screens don't run faster.
const FRAME_MS = 1000 / 60;

interface Body {
  el: HTMLElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
}

function render(body: Body, time: number) {
  const rotation = Math.sin(time / 1400 + body.phase) * 12;
  const scale = 1 + Math.sin(time / 900 + body.phase) * 0.06;
  body.el.style.transform = `translate(${body.x}px, ${body.y}px) rotate(${rotation}deg) scale(${scale})`;
}

// Children marked [data-chaos-icon] drift, bounce off the container walls and move away from the
// cursor. Transforms are written straight to the DOM each frame (no React state).
export function useChaosAnimation(containerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const box = containerRef.current;
    if (!box) return;

    let width = box.clientWidth;
    let height = box.clientHeight;
    const rows = Math.ceil(box.querySelectorAll("[data-chaos-icon]").length / GRID_COLUMNS);
    const bodies: Body[] = Array.from(box.querySelectorAll<HTMLElement>("[data-chaos-icon]"), (el, index) => {
      const angle = Math.random() * Math.PI * 2;
      return {
        el,
        // Start on a loose grid so icons don't overlap at first.
        x: ((index % GRID_COLUMNS) + 0.5) * (width / GRID_COLUMNS) - ICON_SIZE / 2 + (Math.random() - 0.5) * 20,
        y: (Math.floor(index / GRID_COLUMNS) + 0.5) * (height / rows) - ICON_SIZE / 2 + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * BASE_SPEED,
        vy: Math.sin(angle) * BASE_SPEED,
        phase: Math.random() * Math.PI * 2,
      };
    });

    if (prefersReducedMotion()) {
      bodies.forEach((body) => render(body, 0));
      return;
    }

    const pointer = { x: 0, y: 0, active: false };
    const onPointerMove = (event: PointerEvent) => {
      const rect = box.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.active = true;
    };
    const onPointerLeave = () => {
      pointer.active = false;
    };
    box.addEventListener("pointermove", onPointerMove);
    box.addEventListener("pointerleave", onPointerLeave);

    const resizeObserver = new ResizeObserver(() => {
      width = box.clientWidth;
      height = box.clientHeight;
    });
    resizeObserver.observe(box);

    let frame = 0;
    let lastTime = 0;
    let visible = true;

    const move = (body: Body, steps: number) => {
      if (pointer.active) {
        const dx = body.x + ICON_SIZE / 2 - pointer.x;
        const dy = body.y + ICON_SIZE / 2 - pointer.y;
        const distance = Math.hypot(dx, dy) || 1;
        if (distance < REPEL_RADIUS) {
          const push = ((REPEL_RADIUS - distance) / REPEL_RADIUS) * REPEL_FORCE * steps;
          body.vx += (dx / distance) * push;
          body.vy += (dy / distance) * push;
        }
      }

      // Ease back toward a calm drift after being pushed.
      const speed = Math.hypot(body.vx, body.vy) || 1;
      const target = speed > BASE_SPEED ? Math.max(BASE_SPEED, speed * 0.97 ** steps) : BASE_SPEED;
      const limited = Math.min(target, MAX_SPEED);
      body.vx = (body.vx / speed) * limited;
      body.vy = (body.vy / speed) * limited;

      body.x += body.vx * steps;
      body.y += body.vy * steps;

      if (body.x <= 0) {
        body.x = 0;
        body.vx = Math.abs(body.vx);
      } else if (body.x >= width - ICON_SIZE) {
        body.x = width - ICON_SIZE;
        body.vx = -Math.abs(body.vx);
      }
      if (body.y <= 0) {
        body.y = 0;
        body.vy = Math.abs(body.vy);
      } else if (body.y >= height - ICON_SIZE) {
        body.y = height - ICON_SIZE;
        body.vy = -Math.abs(body.vy);
      }
    };

    const step = (time: number) => {
      frame = 0;
      if (!visible) return;
      // Clamp so a long pause (background tab) doesn't teleport icons.
      const steps = lastTime ? Math.min((time - lastTime) / FRAME_MS, 3) : 1;
      lastTime = time;
      for (const body of bodies) {
        move(body, steps);
        render(body, time);
      }
      frame = requestAnimationFrame(step);
    };

    // Only animate while the box is on screen.
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      if (visible && !frame) {
        lastTime = 0;
        frame = requestAnimationFrame(step);
      }
    });
    visibilityObserver.observe(box);
    frame = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(frame);
      visibilityObserver.disconnect();
      resizeObserver.disconnect();
      box.removeEventListener("pointermove", onPointerMove);
      box.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [containerRef]);
}
