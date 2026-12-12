/* eslint-disable */
// Gooey Delete Confirm — Originkit (adapted for FreeWill inline & modal actions)

import * as React from 'react';
import { useEffect, useRef, useState } from 'react';

const ADVANCED_DEFAULTS = {
  pillRatio: 217,
  gap: 46,
  offsetY: 0,
  collapseMs: 500,
  idleMs: 150,
  hoverMs: 400,
  expandMs: 650,
  openHoldMs: 150,
  cancelHoverMs: 350,
  easeX1: 30,
  easeY1: 40,
  easeX2: 20,
  restGoo: 25,
  bulge: 3,
  pillColor: '#F5F6F8',
  topColor: '#FFFFFF',
  edgeColor: '#D4D4D4',
  borderWidth: 1,
  shade: 30,
  highlight: 60,
  shadowAlpha: 18,
  shadowY: 4,
  shadowBlur: 12,
  cancelColor: '#111111',
  cancelHoverColor: '#E2E4E8',
  circleTint: 25,
  confirmTint: 8,
  iconSize: 60,
  iconStroke: 7,
  squash: 3,
  pull: 3,
  hover: 50,
};

const DESIGN_SIZE = 196;
const SYSTEM_FONT = '"Plus Jakarta Sans", Inter, -apple-system, BlinkMacSystemFont, sans-serif';

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform vec4 uA;
uniform vec4 uB;
uniform float uK;
uniform vec3 uColA;
uniform vec3 uColB;
uniform vec3 uTop;
uniform vec3 uTopB;
uniform vec3 uEdge;
uniform vec4 uBg;
uniform float uBorder;
uniform vec3 uShadow;
uniform vec2 uLook;

float sdStadium(vec2 p, vec4 s) {
    float r = min(s.z, s.w);
    vec2 q = abs(p - s.xy) - s.zw + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec2 field(vec2 p) {
    float d1 = sdStadium(p, uA);
    float d2 = sdStadium(p, uB);
    float k = max(uK, 0.001);
    float h = clamp(0.5 + 0.5 * (d2 - d1) / k, 0.0, 1.0);
    float d = mix(d2, d1, h) - k * h * (1.0 - h);
    return vec2(d, h);
}

void main() {
    vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
    vec2 f = field(p);
    float d = f.x;
    vec3 base = mix(uColB, uColA, f.y);
    vec3 topC = mix(uTopB, uTop, f.y);
    float hh = max(mix(uB.w, uA.w, f.y), 1.0);
    float cy = mix(uB.y, uA.y, f.y);
    float ny = (p.y - cy) / hh;

    vec3 col = mix(base, topC, (1.0 - smoothstep(-0.95, 0.1, ny)) * 0.6);
    float rim = 1.0 - smoothstep(0.0, 0.35 * hh, -d);
    float lower = smoothstep(-0.2, 1.0, ny);
    col *= 1.0 - uLook.x * 0.16 * rim * lower;
    float band = uBorder + 2.0 * max(uBorder, 1.0);
    float hl = (1.0 - smoothstep(uBorder, band, -d)) * (1.0 - smoothstep(-0.8, 0.0, ny));
    col = mix(col, vec3(1.0), clamp(hl * uLook.y * 0.8, 0.0, 1.0));
    float bm = 1.0 - smoothstep(uBorder - 0.5, uBorder + 0.5, -d);
    col = mix(col, uEdge, bm * step(0.01, uBorder));

    float a = clamp(0.5 - d, 0.0, 1.0);

    float ds = field(p - vec2(0.0, uShadow.x)).x;
    float blurR = max(uShadow.y, 1.0);
    float sh = uShadow.z * (1.0 - smoothstep(-blurR * 0.5, blurR, ds));
    float bga = uBg.a;
    vec3 bgPre = uBg.rgb * (1.0 - sh) * bga;
    float bgOut = bga + (1.0 - bga) * sh;

    gl_FragColor = vec4(col * a + bgPre * (1.0 - a), a + bgOut * (1.0 - a));
}
`;

const UNIFORMS = [
  'uRes',
  'uA',
  'uB',
  'uK',
  'uColA',
  'uColB',
  'uTop',
  'uTopB',
  'uEdge',
  'uBg',
  'uBorder',
  'uShadow',
  'uLook',
];

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const seg = (u: number, a: number, b: number) => clamp((u - a) / (b - a), 0, 1);
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

function parseColor(input: any, fallback: number[]): number[] {
  if (typeof input !== 'string') return fallback;
  const s = input.trim();
  if (s === 'transparent') return [0, 0, 0, 0];
  if (s[0] === '#') {
    let h = s.slice(1);
    if (h.length === 3 || h.length === 4) {
      h = h
        .split('')
        .map((c) => c + c)
        .join('');
    }
    if (h.length === 6) h += 'ff';
    if (h.length !== 8) return fallback;
    const n = parseInt(h, 16);
    if (isNaN(n)) return fallback;
    return [
      ((n >>> 24) & 255) / 255,
      ((n >>> 16) & 255) / 255,
      ((n >>> 8) & 255) / 255,
      (n & 255) / 255,
    ];
  }
  return fallback;
}

const mix3 = (a: number[], b: number[], t: number) => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

const cssOf = (c: number[]) =>
  `rgba(${Math.round(clamp(c[0], 0, 1) * 255)},${Math.round(
    clamp(c[1], 0, 1) * 255
  )},${Math.round(clamp(c[2], 0, 1) * 255)},${c.length > 3 ? clamp(c[3], 0, 1) : 1})`;

function makeBezier(x1: number, y1: number, x2: number, y2: number) {
  const bx = (t: number) =>
    3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
  const by = (t: number) =>
    3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 22; i++) {
      const mid = (lo + hi) / 2;
      if (bx(mid) < x) lo = mid;
      else hi = mid;
    }
    return by((lo + hi) / 2);
  };
}

type Ease = (x: number) => number;

function openState(u: number, fa: number, fb: number, E: Ease) {
  return {
    pa: fa + (1 - fa) * E(seg(u, 0.15, 1)),
    pb: fb + (1 - fb) * E(seg(u, 0, 0.8)),
  };
}

function closeState(u: number, fa: number, fb: number, E: Ease) {
  return {
    pa: fa * (1 - E(seg(u, 0.05, 1))),
    pb: fb * (1 - E(seg(u, 0, 0.45))),
  };
}

function sdStadium(px: number, py: number, s: { cx: number; cy: number; hw: number; hh: number }) {
  const r = Math.min(s.hw, s.hh);
  const qx = Math.abs(px - s.cx) - s.hw + r;
  const qy = Math.abs(py - s.cy) - s.hh + r;
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
}

function stadiumPath(
  ctx: CanvasRenderingContext2D,
  s: { cx: number; cy: number; hw: number; hh: number },
  k: number
) {
  const r = Math.min(s.hw, s.hh) * k;
  const x = (s.cx - s.hw) * k;
  const y = (s.cy - s.hh) * k;
  const w = s.hw * 2 * k;
  const h = s.hh * 2 * k;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(x + r, y + h);
  ctx.arc(x + r, y + r, r, Math.PI / 2, (Math.PI * 3) / 2);
  ctx.closePath();
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function initGL(canvas: HTMLCanvasElement) {
  try {
    const gl = canvas.getContext('webgl', {
      premultipliedAlpha: true,
      antialias: false,
      alpha: true,
    }) as WebGLRenderingContext | null;
    if (!gl) return null;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) throw new Error('createShader failed');
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(s) || 'shader compile failed');
      }
      return s;
    };

    const prog = gl.createProgram();
    if (!prog) throw new Error('createProgram failed');
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(prog) || 'link failed');
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const loc: Record<string, WebGLUniformLocation> = {};
    for (const n of UNIFORMS) {
      const l = gl.getUniformLocation(prog, n);
      if (l === null) throw new Error(`Missing uniform ${n}`);
      loc[n] = l;
    }
    return { gl, prog, loc };
  } catch {
    return null;
  }
}

function drawLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  px: number,
  color: string,
  alpha: number,
  blurPx: number,
  family: string,
  weight: any,
  spacing: string,
  maxW: number
) {
  if (alpha <= 0.003 || px < 1 || !text) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.filter = blurPx > 0.3 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
  ctx.font = `${weight} ${px}px ${family}`;
  try {
    (ctx as any).letterSpacing = spacing;
  } catch {}
  const w = ctx.measureText(text).width;
  if (w > maxW && maxW > 0) {
    px *= maxW / w;
    ctx.font = `${weight} ${px}px ${family}`;
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = color;
  const m = ctx.measureText('H');
  const asc = m.actualBoundingBoxAscent || px * 0.72;
  const desc = m.actualBoundingBoxDescent || 0;
  ctx.fillText(text, x, y + (asc - desc) / 2);
  ctx.restore();
}

function drawTrash(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  color: string,
  alpha: number,
  blurPx: number,
  slat: number
) {
  if (alpha <= 0.003 || s < 1) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha, 0, 1);
  ctx.filter = blurPx > 0.3 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
  ctx.fillStyle = color;
  const w = s * 0.84;
  const top = y - s / 2;
  const hw = w * 0.38;
  const hh = s * 0.12;
  const t = s * 0.075;
  ctx.beginPath();
  ctx.rect(x - hw / 2, top, hw, hh + t);
  ctx.rect(x - hw / 2 + t, top + t, hw - 2 * t, hh);
  ctx.fill('evenodd');

  const lidY = top + hh;
  const lidH = s * 0.13;
  ctx.beginPath();
  roundRectPath(ctx, x - w / 2, lidY, w, lidH, lidH * 0.35);
  ctx.fill();

  const bTop = lidY + lidH + s * 0.05;
  const bBot = y + s / 2;
  const tw = w * 0.8;
  const bw = w * 0.66;
  const r = s * 0.08;
  ctx.beginPath();
  ctx.moveTo(x - tw / 2, bTop);
  ctx.lineTo(x + tw / 2, bTop);
  ctx.lineTo(x + bw / 2, bBot - r);
  ctx.quadraticCurveTo(x + bw / 2, bBot, x + bw / 2 - r, bBot);
  ctx.lineTo(x - bw / 2 + r, bBot);
  ctx.quadraticCurveTo(x - bw / 2, bBot, x - bw / 2, bBot - r);
  ctx.closePath();
  const sw = Math.max(0.5, s * slat);
  const sTop = bTop + s * 0.1;
  const sH = Math.max(0, bBot - bTop - s * 0.2);
  for (const dx of [-w * 0.17, 0, w * 0.17]) ctx.rect(x + dx - sw / 2, sTop, sw, sH);
  ctx.fill('evenodd');
  ctx.restore();
}

export interface GooeyDeleteConfirmProps {
  onConfirm?: () => void;
  onCancel?: () => void;
  confirmText?: string;
  cancelText?: string;
  accent?: string;
  size?: number;
  speed?: number;
  goo?: number;
  blur?: number;
  align?: 'center' | 'right';
  ariaLabel?: string;
  title?: string;
  pillColor?: string;
  className?: string;
  style?: React.CSSProperties;
}

export default function GooeyDeleteConfirm({
  onConfirm,
  onCancel,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  accent = '#fa7319',
  size = 34,
  speed = 55,
  goo = 50,
  blur = 45,
  align = 'center',
  ariaLabel = 'Delete item',
  title = 'Delete',
  pillColor = '#F5F6F8',
  className = '',
  style,
}: GooeyDeleteConfirmProps) {
  const S = Math.max(24, size);
  const k = S / DESIGN_SIZE;
  const padX = Math.max(6, Math.round(S * 0.28));
  const padY = Math.max(4, Math.round(S * 0.2));
  const pw = Math.max(S, (S * ADVANCED_DEFAULTS.pillRatio) / 100);
  const gapPx = ADVANCED_DEFAULTS.gap * k;
  const collapsedW = Math.ceil(S + padX * 2);
  const expandedW = Math.ceil(pw * 2 + gapPx + padX * 2);
  const boxH = Math.ceil(S + padY * 2);

  const [isOpen, setIsOpen] = useState(false);

  const rootRef = useRef<HTMLDivElement>(null);
  const uiRef = useRef<HTMLCanvasElement>(null);
  const propsRef = useRef<any>(null);
  const simActionsRef = useRef<{ triggerOpen: () => void; triggerClose: () => void }>({
    triggerOpen: () => {},
    triggerClose: () => {},
  });

  propsRef.current = {
    accent,
    confirmText,
    cancelText,
    size: S,
    speed,
    goo,
    blur,
    align,
    pillColor,
    onConfirm,
    onCancel,
  };

  useEffect(() => {
    const root = rootRef.current;
    const ui = uiRef.current;
    if (!root || !ui) return;

    const glCanvas = root.ownerDocument.createElement('canvas');
    const ctx = ui.getContext('2d');
    if (!ctx) return;

    let W = Math.max(1, root.offsetWidth || collapsedW);
    let H = Math.max(1, root.offsetHeight || boxH);
    let dpr = 1;

    const resize = () => {
      W = Math.max(1, root.offsetWidth || collapsedW);
      H = Math.max(1, root.offsetHeight || boxH);
      dpr = Math.min(2, window.devicePixelRatio || 1);
      ui.style.width = `${W}px`;
      ui.style.height = `${H}px`;
      for (const c of [glCanvas, ui]) {
        c.width = Math.max(1, Math.round(W * dpr));
        c.height = Math.max(1, Math.round(H * dpr));
      }
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(root);
    const glr = initGL(glCanvas);

    const mq =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    let reduced = !!mq?.matches;
    const onMq = () => {
      reduced = !!mq?.matches;
    };
    mq?.addEventListener?.('change', onMq);

    const sim: any = {
      pa: 0,
      pb: 0,
      hc: 0,
      hconf: 0,
      hb: 0,
      dA: 0,
      dB: 0,
      px: 0,
      py: 0,
      live: { open: false, u: 1, fa: 0, fb: 0 },
      ptr: { x: 0, y: 0, inside: false, down: false },
      gA: null,
      gB: null,
    };

    let collapseTimer = 0;

    const startTween = (open: boolean) => {
      window.clearTimeout(collapseTimer);
      sim.live = { open, u: 0, fa: sim.pa, fb: sim.pb };
      if (open) {
        setIsOpen(true);
      } else {
        collapseTimer = window.setTimeout(() => {
          setIsOpen(false);
        }, ADVANCED_DEFAULTS.collapseMs + 60);
      }
    };

    simActionsRef.current = {
      triggerOpen: () => startTween(true),
      triggerClose: () => startTween(false),
    };

    const hitTest = (x: number, y: number) => {
      if (!sim.gA) return null;
      if (sim.pb > 0.5 && sim.gB && sdStadium(x, y, sim.gB) < 0) return 'B';
      if (sdStadium(x, y, sim.gA) < 0) return 'A';
      return null;
    };

    const updatePtr = (e: PointerEvent) => {
      const rect = root.getBoundingClientRect();
      sim.ptr.x = e.clientX - rect.left;
      sim.ptr.y = e.clientY - rect.top;
      sim.ptr.inside = true;
    };

    const onLeave = () => {
      sim.ptr.inside = false;
    };

    const onDown = (e: PointerEvent) => {
      updatePtr(e);
      sim.ptr.down = true;
      const hit = hitTest(sim.ptr.x, sim.ptr.y);
      if (!hit) return;
      e.stopPropagation();

      const p = propsRef.current;
      if (!sim.live.open && hit === 'A') {
        startTween(true);
      } else if (sim.live.open && hit === 'A' && sim.pa > 0.45) {
        startTween(false);
        p.onConfirm?.();
      } else if (sim.live.open && hit === 'B') {
        startTween(false);
        p.onCancel?.();
      }
    };

    const onDocDown = (e: PointerEvent) => {
      if (!sim.live.open) return;
      if (root.contains(e.target as Node)) return;
      startTween(false);
    };

    const onUp = () => {
      sim.ptr.down = false;
    };

    root.addEventListener('pointerenter', updatePtr);
    root.addEventListener('pointermove', updatePtr);
    root.addEventListener('pointerleave', onLeave);
    root.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    document.addEventListener('pointerdown', onDocDown, true);

    let raf = 0;
    let last = -1;
    let visible = true;

    const frame = (now: number) => {
      if (!visible) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(frame);

      const dt = last < 0 ? 0 : Math.min(1 / 20, (now - last) / 1000);
      last = now;

      const p = propsRef.current;
      const adv = { ...ADVANCED_DEFAULTS, pillColor: p.pillColor };
      const rate = Math.max(0, p.speed) / 50;
      const hk = Math.max(0, adv.hover) / 50;
      const E = makeBezier(
        clamp(adv.easeX1 / 100, 0, 1),
        adv.easeY1 / 100,
        clamp(adv.easeX2 / 100, 0, 1),
        1
      );
      const ms = dt * 1000 * rate;

      const L = sim.live;
      const dur = L.open ? adv.expandMs : adv.collapseMs;
      L.u = reduced ? 1 : Math.min(1, L.u + ms / Math.max(1, dur));
      const st = L.open ? openState(L.u, L.fa, L.fb, E) : closeState(L.u, L.fa, L.fb, E);
      sim.pa = st.pa;
      sim.pb = st.pb;

      const hit = sim.ptr.inside ? hitTest(sim.ptr.x, sim.ptr.y) : null;
      const kk = 1 - Math.exp(-dt * 14);
      sim.hc += ((hit === 'A' && !L.open ? 1 : 0) - sim.hc) * kk;
      sim.hconf += ((hit === 'A' && L.open ? 1 : 0) - sim.hconf) * kk;
      sim.hb += ((hit === 'B' && L.open ? 1 : 0) - sim.hb) * kk;

      const kd = 1 - Math.exp(-dt * 24);
      sim.dA += ((sim.ptr.down && hit === 'A' ? 1 : 0) - sim.dA) * kd;
      sim.dB += ((sim.ptr.down && hit === 'B' ? 1 : 0) - sim.dB) * kd;
      root.style.cursor = hit ? 'pointer' : 'default';

      // Geometry
      const sizePx = Math.max(24, p.size);
      const kScale = sizePx / DESIGN_SIZE;
      const half = sizePx / 2;
      const pillW = Math.max(sizePx, (sizePx * adv.pillRatio) / 100);
      const sep = (pillW + Math.max(0, adv.gap) * kScale) / 2;
      const padEdge = Math.max(6, Math.round(sizePx * 0.28));

      let tx = 0;
      let ty = 0;
      if (sim.ptr.inside && !reduced) {
        tx = clamp((sim.ptr.x - W / 2) / Math.max(1, W / 2), -1, 1);
        ty = clamp((sim.ptr.y - H / 2) / Math.max(1, H / 2), -1, 1);
      }
      const kp = 1 - Math.exp(-dt * 5);
      sim.px += (tx - sim.px) * kp;
      sim.py += (ty - sim.py) * kp;
      const pullPx = (Math.max(0, adv.pull) / 100) * sizePx * 0.4 * hk;

      const pa = clamp(sim.pa, 0, 1);
      const pb = clamp(sim.pb, 0, 1);
      const wA = Math.sin(Math.PI * pa);
      const wB = Math.sin(Math.PI * pb);
      const sq = adv.squash / 100;
      const bu = adv.bulge / 100;
      const pressA = 1 - 0.04 * sim.dA;
      const pressB = 1 - 0.04 * sim.dB;

      const cy = H / 2 + sim.py * pullPx * 0.4;
      let ax: number;
      let bx: number;

      if (p.align === 'right') {
        const closedCx = W - padEdge - half;
        const openCx = W - padEdge - pillW / 2 - sep;
        ax = lerp(closedCx, openCx - sep, pa) + sim.px * pullPx * 0.35;
        bx = lerp(ax, openCx + sep, pb);
      } else {
        const centerCx = W / 2 + sim.px * pullPx;
        ax = centerCx - sep * pa;
        bx = lerp(ax, centerCx + sep, pb);
      }

      const A = {
        cx: ax,
        cy,
        hw: lerp(half, pillW / 2, pa) * (1 + bu * wA) * pressA,
        hh: half * (1 - sq * wA) * pressA,
      };
      const B = {
        cx: bx,
        cy,
        hw: lerp(half * 0.4, pillW / 2, pb) * (1 + bu * wB) * pressB,
        hh: half * lerp(0.4, 1, pb) * (1 - sq * wB) * pressB,
      };
      sim.gA = A;
      sim.gB = B;

      const motion = Math.max(wA, wB);
      const gooK =
        sizePx * ((adv.restGoo / 100) * 0.28 + (Math.max(0, p.goo) / 50) * 0.4 * motion);

      // Colors
      const white = [1, 1, 1];
      const pill = parseColor(adv.pillColor, [0.96, 0.965, 0.972, 1]);
      const acc = parseColor(p.accent, [0.98, 0.45, 0.098, 1]);
      const hcE = clamp(sim.hc, 0, 1);
      const hconfE = clamp(sim.hconf, 0, 1);
      const hbE = clamp(sim.hb, 0, 1);
      const circleTintCol = mix3(white, acc, adv.circleTint / 100);
      const confirmTintCol = mix3(pill, acc, adv.confirmTint / 100);
      const colA = mix3(mix3(pill, circleTintCol, hcE), confirmTintCol, hconfE).map(
        (c) => c * (1 - 0.06 * sim.dA)
      );
      const cancelHov = parseColor(adv.cancelHoverColor, [0.886, 0.894, 0.91, 1]);
      const colB = mix3(pill, cancelHov, hbE).map((c) => c * (1 - 0.06 * sim.dB));
      const top0 = parseColor(adv.topColor, [1, 1, 1, 1]);
      const topA = mix3(top0, colA, Math.max(hcE, hconfE) * 0.85);
      const topB = mix3(top0, colB, hbE * 0.85);
      const edge = parseColor(adv.edgeColor, [0.83, 0.83, 0.83, 1]);
      const bg = [0, 0, 0, 0];

      if (glr) {
        const { gl, loc } = glr;
        gl.viewport(0, 0, glCanvas.width, glCanvas.height);
        gl.uniform2f(loc.uRes, glCanvas.width, glCanvas.height);
        gl.uniform4f(loc.uA, A.cx * dpr, A.cy * dpr, A.hw * dpr, A.hh * dpr);
        gl.uniform4f(loc.uB, B.cx * dpr, B.cy * dpr, B.hw * dpr, B.hh * dpr);
        gl.uniform1f(loc.uK, gooK * dpr);
        gl.uniform3f(loc.uColA, colA[0], colA[1], colA[2]);
        gl.uniform3f(loc.uColB, colB[0], colB[1], colB[2]);
        gl.uniform3f(loc.uTop, topA[0], topA[1], topA[2]);
        gl.uniform3f(loc.uTopB, topB[0], topB[1], topB[2]);
        gl.uniform3f(loc.uEdge, edge[0], edge[1], edge[2]);
        gl.uniform4f(loc.uBg, bg[0], bg[1], bg[2], bg[3]);
        gl.uniform1f(loc.uBorder, Math.max(0, adv.borderWidth) * dpr);
        gl.uniform3f(
          loc.uShadow,
          adv.shadowY * kScale * dpr,
          Math.max(0, adv.shadowBlur) * kScale * dpr,
          clamp(adv.shadowAlpha / 100, 0, 1)
        );
        gl.uniform2f(loc.uLook, adv.shade / 30, adv.highlight / 60);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, ui.width, ui.height);
      if (glr) ctx.drawImage(glCanvas, 0, 0);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.filter = 'none';

      if (!glr) {
        ctx.fillStyle = cssOf(colB);
        stadiumPath(ctx, B, 1);
        ctx.fill();
        ctx.fillStyle = cssOf(colA);
        stadiumPath(ctx, A, 1);
        ctx.fill();
      }

      const blurMax = (Math.max(0, p.blur) / 50) * 0.07 * sizePx;
      const fontPx = 56 * kScale;
      const textPadX = half * 0.5;
      const accCss = cssOf(acc);
      const cancelCss = cssOf(parseColor(adv.cancelColor, [0.067, 0.067, 0.067, 1]));

      const iconOut = smooth(0, 0.55, pa);
      drawTrash(
        ctx,
        A.cx - (A.hw - half) * 0.85,
        A.cy,
        Math.max(1, adv.iconSize) * kScale * (A.hh / half),
        accCss,
        1 - iconOut,
        blurMax * iconOut,
        Math.max(1, adv.iconStroke) / 100
      );
      const confIn = smooth(0.3, 1, pa);
      drawLabel(
        ctx,
        p.confirmText,
        A.cx,
        A.cy,
        fontPx * lerp(0.85, 1, confIn),
        accCss,
        confIn,
        blurMax * (1 - confIn),
        SYSTEM_FONT,
        600,
        '-0.01em',
        pillW - textPadX * 2
      );
      const canIn = smooth(0.35, 1, pb);
      drawLabel(
        ctx,
        p.cancelText,
        B.cx,
        B.cy,
        fontPx * lerp(0.7, 1, canIn),
        cancelCss,
        canIn,
        blurMax * (1 - canIn),
        SYSTEM_FONT,
        600,
        '-0.01em',
        pillW - textPadX * 2
      );
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) {
        last = -1;
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(root);
    raf = requestAnimationFrame(frame);

    return () => {
      window.clearTimeout(collapseTimer);
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      mq?.removeEventListener?.('change', onMq);
      root.removeEventListener('pointerenter', updatePtr);
      root.removeEventListener('pointermove', updatePtr);
      root.removeEventListener('pointerleave', onLeave);
      root.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      document.removeEventListener('pointerdown', onDocDown, true);
      root.style.cursor = '';
    };
  }, [collapsedW, boxH]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      e.stopPropagation();
      if (!isOpen) {
        simActionsRef.current.triggerOpen();
      } else {
        simActionsRef.current.triggerClose();
        onConfirm?.();
      }
    } else if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      e.stopPropagation();
      simActionsRef.current.triggerClose();
      onCancel?.();
    }
  };

  if (align === 'right') {
    return (
      <div
        className={`relative shrink-0 ${className}`}
        style={{
          width: collapsedW,
          height: boxH,
          zIndex: isOpen ? 30 : 1,
          ...style,
        }}
      >
        <div
          ref={rootRef}
          role="button"
          tabIndex={0}
          aria-label={isOpen ? `Confirm ${ariaLabel}` : ariaLabel}
          title={title}
          onKeyDown={handleKeyDown}
          className="absolute right-0 top-1/2 -translate-y-1/2 select-none focus:outline-none"
          style={{
            width: isOpen ? expandedW : collapsedW,
            height: boxH,
            touchAction: 'manipulation',
          }}
        >
          <canvas
            ref={uiRef}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              display: 'block',
              pointerEvents: 'none',
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={rootRef}
      role="button"
      tabIndex={0}
      aria-label={isOpen ? `Confirm ${ariaLabel}` : ariaLabel}
      title={title}
      onKeyDown={handleKeyDown}
      className={`relative shrink-0 select-none focus:outline-none ${className}`}
      style={{
        width: expandedW,
        height: boxH,
        touchAction: 'manipulation',
        ...style,
      }}
    >
      <canvas
        ref={uiRef}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          display: 'block',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
}
