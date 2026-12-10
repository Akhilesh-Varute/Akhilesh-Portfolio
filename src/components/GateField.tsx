import { useEffect, useRef, useState } from 'react';
import { createPixelBudget } from '@/components/pixelBudget';

/**
 * The gate: streams of light (tool calls) run left to right across the hero and pass a thin gate.
 * A checked call turns the accent green once it is through; a bad one stops at the gate, turns red
 * and breaks into sparks. The pointer is the inspector: the lanes near it slow down and brighten.
 *
 * One WebGL2 context, one fragment pass, drawn only while on screen. A still frame on a phone, under
 * reduced motion and when paused; the host's CSS ground shows if WebGL is missing or the shader fails.
 */

const LANES = 16;

const VERT = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `#version 300 es
precision highp float;
out vec4 fragColor;
uniform vec2 uRes;
uniform float uTime;
uniform float uIntro;
uniform vec3 uMouse;
uniform float uGate;
uniform float uCalm;
uniform vec4 uLane[${LANES}];
uniform float uClock[${LANES}];
uniform vec3 uBg;
uniform vec3 uInk;
uniform vec3 uOk;
uniform vec3 uBad;

float h21(vec2 q) {
  vec3 r = fract(vec3(q.xyx) * 0.1031);
  r += dot(r, r.yzx + 33.33);
  return fract((r.x + r.y) * r.z);
}

float laneY(vec4 L, float x) {
  return L.x + 0.014 * sin(x * 1.6 + L.w * 6.2831 + uTime * 0.21) * L.y;
}

void main() {
  vec2 px = gl_FragCoord.xy;
  float H = uRes.y;
  vec2 p = px / H;
  float asp = uRes.x / H;
  float gx = uGate * asp;
  vec2 m = uMouse.xy / H;
  float span = asp + 0.9;

  vec3 acc = vec3(0.0);
  float flash = 0.0;

  for (int i = 0; i < ${LANES}; i++) {
    vec4 L = uLane[i];
    float depth = L.y;
    float y = laneY(L, p.x);
    float dy = p.y - y;
    float wid = mix(0.0046, 0.0017, depth);
    float core = exp(-dy * dy / (wid * wid));
    float halo = exp(-abs(dy) / (wid * 5.0));
    float bright = mix(0.32, 1.0, depth);
    float insp = exp(-pow((L.x - m.y) / 0.07, 2.0)) * uMouse.z;

    acc += uInk * (core * 0.05 + halo * 0.012) * bright * (1.0 + insp * 1.6);

    for (int k = 0; k < 2; k++) {
      float run = uClock[i] * 0.11 + float(k) * 0.5 + L.w;
      float ph = fract(run);
      float cyc = floor(run);
      bool bad = h21(vec2(float(i) * 17.0 + float(k) * 5.0, cyc)) < 0.14;
      float hx = -0.45 + ph * span;
      float tail = mix(0.18, 0.42, depth);
      float head = hx;
      float tl = tail;
      float fade = 1.0;
      vec3 c = p.x > gx ? uOk : uInk;
      float past = hx - gx;
      if (bad) {
        if (past > 0.0) {
          c = uBad;
          head = gx;
          tl = tail * max(0.0, 1.0 - past / 0.3);
          fade = max(0.0, 1.0 - past / 0.45);
        }
      }
      float behind = head - p.x;
      float trail = behind >= 0.0 ? pow(max(0.0, 1.0 - behind / max(tl, 0.001)), 2.0) : 0.0;
      float hd = length(vec2(p.x - head, dy));
      float headGlow = exp(-hd * hd / (wid * wid * 6.0)) * 1.4 + exp(-hd / (wid * 3.0)) * 0.18;
      acc += c * (trail * (core * 0.9 + halo * 0.25) + headGlow) * bright * fade * (1.0 + insp * 0.6);

      if (bad && past > 0.0 && past < 0.5) {
        float life = 1.0 - past / 0.5;
        vec2 hp = vec2(gx, laneY(L, gx));
        float fd = length(p - hp);
        acc += uBad * exp(-fd * fd / (0.0009 * (1.0 + 3.0 * (1.0 - life)))) * life * 0.9 * bright;
        for (int j = 0; j < 5; j++) {
          float a = (h21(vec2(float(i) * 3.0 + float(j), cyc)) - 0.5) * 2.4 + 3.14159;
          float reach = 0.35 + 0.4 * h21(vec2(float(j), cyc + float(i)));
          vec2 sp = hp + vec2(cos(a), sin(a)) * past * reach;
          float sd = length(p - sp);
          acc += uBad * exp(-sd * sd / 0.000012) * life * 0.9;
        }
        flash = max(flash, life * exp(-pow((p.y - hp.y) / 0.12, 2.0)));
      }
    }
  }

  float calm = mix(0.14, 1.0, smoothstep(uCalm * asp - 0.05, uCalm * asp + 0.3, p.x));
  acc *= calm;

  float gd = p.x - gx;
  float gate = exp(-gd * gd / (0.0012 * 0.0012)) * 0.55 + exp(-abs(gd) / 0.02) * 0.06;
  float rib = 0.75 + 0.25 * sin(p.y * 140.0 + uTime * 0.6);
  float ends = smoothstep(0.0, 0.14, p.y) * smoothstep(1.0, 0.86, p.y);
  acc += mix(uOk, uBad, clamp(flash, 0.0, 1.0)) * gate * rib * ends * (0.6 + 1.2 * flash);

  float md = length(p - m);
  acc += uOk * exp(-pow((md - 0.055) / 0.0025, 2.0)) * 0.35 * uMouse.z;

  vec3 col = uBg + acc * uIntro;
  vec2 q = px / uRes - 0.5;
  col *= mix(0.8, 1.0, smoothstep(0.95, 0.25, length(q * vec2(1.0, 0.8))));
  col += (h21(px + fract(uTime) * 91.0) - 0.5) * 0.018;
  fragColor = vec4(col, 1.0);
}
`;

const rgb = (hex: string): [number, number, number] => {
  const n = parseInt(hex.replace('#', ''), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

const mulberry = (a: number) => () => {
  a |= 0;
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const ICON_PAUSE = (
  <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="4.25" y="3.25" width="2.75" height="9.5" rx="0.9" /><rect x="9" y="3.25" width="2.75" height="9.5" rx="0.9" /></svg>
);
const ICON_PLAY = (
  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.25 3.7v8.6c0 .62.68 1 1.2.66l6.5-4.3c.47-.31.47-1 0-1.32l-6.5-4.3c-.52-.34-1.2.04-1.2.66Z" /></svg>
);

/** The hero's layers: the still picture (the fallback, and what a phone or reduced motion shows) and the live canvas over it. */
const GateField = ({ label }: { label: string }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(false);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = canvas;
    if (!host || !canvas) return;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.bindAttribLocation(prog, 0, 'aPos');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const u = (n: string) => gl.getUniformLocation(prog, n);

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const css = getComputedStyle(document.documentElement);
    const tok = (name: string, fallback: string) => (css.getPropertyValue(name).trim() || fallback);
    gl.uniform3fv(u('uBg'), rgb(tok('--p-bg', '#161c1a')));
    gl.uniform3fv(u('uInk'), rgb(tok('--p-ink', '#e3e2da')).map((v) => v * 0.75));
    gl.uniform3fv(u('uOk'), rgb(tok('--p-accent', '#9fc7b8')));
    gl.uniform3fv(u('uBad'), rgb('#e5654f'));

    const rand = mulberry(7);
    const lanes = new Float32Array(LANES * 4);
    for (let i = 0; i < LANES; i++) {
      lanes[i * 4] = 0.07 + ((i + 0.5) / LANES) * 0.86 + (rand() - 0.5) * 0.03;
      lanes[i * 4 + 1] = rand();
      lanes[i * 4 + 2] = 0.75 + rand() * 0.6;
      lanes[i * 4 + 3] = rand();
    }
    gl.uniform4fv(u('uLane'), lanes);
    const clocks = new Float32Array(LANES);

    const phone = () => window.innerWidth < 640 || (matchMedia('(pointer: coarse)').matches && window.innerHeight < 500);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const still = () => reduced || phone();

    let w = 1;
    let h = 1;
    let time = 0;
    let intro = 0;
    let introStart = 0;
    let raf = 0;
    let last = 0;
    let visible = true;
    const mouse = { x: 0, y: 0, s: 0, ts: 0 };
    const budget = createPixelBudget();

    const resize = () => {
      const r = host.getBoundingClientRect();
      w = Math.max(1, r.width);
      h = Math.max(1, r.height);
      const size = budget.size(w, h);
      canvas.width = size.width;
      canvas.height = size.height;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const draw = () => {
      const scale = canvas.width / w;
      const wide = w >= 1024;
      gl.uniform2f(u('uRes'), canvas.width, canvas.height);
      gl.uniform1f(u('uTime'), time);
      gl.uniform1f(u('uIntro'), 1 - Math.pow(1 - intro, 3));
      gl.uniform3f(u('uMouse'), mouse.x * scale, (h - mouse.y) * scale, mouse.s);
      gl.uniform1f(u('uGate'), wide ? 0.74 : 0.62);
      gl.uniform1f(u('uCalm'), wide ? 0.5 : 0);
      gl.uniform1fv(u('uClock'), clocks);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    // the still: the first moment from 6.4 s on where a blocked call is breaking on the gate (red read
    // in the pixel column just before the gate), so the picture tells the whole story
    const drawStill = () => {
      intro = 1;
      mouse.s = 0;
      const colPx = new Uint8Array(4 * canvas.height);
      const gxPx = Math.max(0, Math.round(canvas.width * (w >= 1024 ? 0.74 : 0.62)) - Math.round((6 * canvas.width) / w));
      for (let k = 0; k < 60; k++) {
        time = 6.4 + k * 0.29;
        for (let i = 0; i < LANES; i++) clocks[i] = time * lanes[i * 4 + 2];
        draw();
        gl.readPixels(gxPx, 0, 1, canvas.height, gl.RGBA, gl.UNSIGNED_BYTE, colPx);
        let red = 0;
        for (let j = 0; j < colPx.length; j += 4) if (colPx[j] > 140 && colPx[j] - colPx[j + 1] > 60) red++;
        if (red > 3) break;
      }
    };

    const frame = (now: number) => {
      raf = 0;
      if (!visible || pausedRef.current || still()) return;
      const ms = last ? now - last : 0;
      const dt = last ? Math.min(0.25, ms / 1000) : 1 / 60;
      last = now;
      if (budget.tick(ms)) resize();
      time += dt;
      // the fade-in runs on the wall clock, so a slow device still reaches the full picture in 1.8 s
      if (!introStart) introStart = now;
      intro = Math.min(1, (now - introStart) / 1800);
      mouse.s += (mouse.ts - mouse.s) * (1 - Math.exp(-dt * 5));
      const my = 1 - mouse.y / h;
      for (let i = 0; i < LANES; i++) {
        const insp = Math.exp(-Math.pow((lanes[i * 4] - my) / 0.07, 2)) * mouse.s;
        clocks[i] += dt * lanes[i * 4 + 2] * (1 - 0.7 * insp);
      }
      draw();
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (still() || pausedRef.current) {
        drawStill();
        return;
      }
      if (!raf && visible) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = host.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.ts = mouse.x >= 0 && mouse.y >= 0 && mouse.x <= r.width && mouse.y <= r.height ? 1 : 0;
    };
    const onLeave = () => { mouse.ts = 0; };

    const ro = new ResizeObserver(() => {
      resize();
      if (still() || pausedRef.current) drawStill(); else draw();
    });
    ro.observe(host);
    const io = new IntersectionObserver((es) => {
      visible = es.some((e) => e.isIntersecting);
      if (visible) start();
    });
    io.observe(host);
    const onVis = () => { visible = !document.hidden; if (visible) start(); };
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);

    const tell = () => window.dispatchEvent(new CustomEvent('gate:state', { detail: { paused: pausedRef.current, live: !still() } }));
    const onToggle = () => {
      pausedRef.current = !pausedRef.current;
      tell();
      start();
    };
    window.addEventListener('gate:toggle', onToggle);

    resize();
    setLive(true);
    start();
    tell();

    return () => {
      window.removeEventListener('gate:toggle', onToggle);
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      gl.deleteBuffer(buf);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
    };
  }, []);

  return (
    <>
      <img className="hero__bg gate-still" src="/gate-still.jpg" alt={label} width={1440} height={900} {...{ fetchpriority: 'high' }} />
      <canvas ref={canvasRef} className={`hero__bg gate-canvas${live ? ' is-live' : ''}`} aria-hidden="true" />
    </>
  );
};

/** The pause control for the gate, inside the hero's .wrap (it talks to GateField by two window events). */
export const GatePause = () => {
  const [state, setState] = useState({ paused: false, live: false });
  useEffect(() => {
    const on = (e: Event) => setState((e as CustomEvent).detail);
    window.addEventListener('gate:state', on);
    return () => window.removeEventListener('gate:state', on);
  }, []);
  if (!state.live) return null;
  const label = state.paused ? 'Play animation' : 'Pause animation';
  return (
    <button
      type="button"
      className={`ui-pause loop-pause gate-pause${state.paused ? ' is-paused' : ''}`}
      aria-label={label}
      title={label}
      onClick={() => window.dispatchEvent(new Event('gate:toggle'))}
    >
      {state.paused ? ICON_PLAY : ICON_PAUSE}
    </button>
  );
};

export default GateField;
