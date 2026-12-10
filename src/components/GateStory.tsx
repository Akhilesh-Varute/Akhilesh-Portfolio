import { useEffect, useRef, useState } from 'react';
import { FRAG, LANES, VERT } from '@/components/gateStoryShader';
import { createPixelBudget } from '@/components/pixelBudget';

/**
 * "How the gate works": the gate as a 3D scene, pinned for four screens while the camera moves through
 * it with the scroll (the field, the calls in flight, the gate stopping a bad call, the checked calls
 * going on), then the page scrolls on into the playground. Phones, reduced motion and browsers without
 * WebGL2 get the same story as three still frames with their captions.
 */

const steps = [
  { label: 'How the gate works', title: 'Every line is a tool call', body: 'Each one is an agent asking to use a real tool: a refund, an email, a database write, with arguments a model made up.' },
  { label: '01 / in flight', title: 'On their way to real systems', body: 'Nothing has checked them yet. Without a gate, every one of them runs.' },
  { label: '02 / at the gate', title: 'A bad call stops here', body: 'Agentic-Gate checks each call against the tool’s schema before it runs. A refund of minus 500 never reaches the tool.', bad: true },
  { label: '03 / through', title: 'Only checked calls go on', body: 'The calls that pass keep going. Nothing unchecked reaches a tool.', cta: true },
];

const stills = [
  { src: '/work/gate/story-1.jpg', alt: 'Lines of light, each a tool call, flying toward a glowing rectangular gate' },
  { src: '/work/gate/story-2.jpg', alt: 'Close to the gate: it flashes red as a bad call hits it and breaks into sparks' },
  { src: '/work/gate/story-3.jpg', alt: 'Pulled back and high: only checked calls continue past the gate' },
];

// one camera key per step; scroll moves between them
const KEYS = [
  { cam: [0.4, 0.4, 8.5], tgt: [1.2, 0.0, 0.0] },
  { cam: [-6.5, 1.1, 2.2], tgt: [2.0, 0.0, 0.0] },
  { cam: [-0.8, 0.9, 4.8], tgt: [2.0, 0.0, -0.4] },
  { cam: [8.5, 4.2, 7.0], tgt: [0.5, 0.0, 0.0] },
];
type V3 = number[];
const lerp = (a: V3, b: V3, t: number) => a.map((v, i) => v + (b[i] - v) * t);
const ease = (t: number) => t * t * (3 - 2 * t);
const along = (p: number) => {
  const s = Math.min(KEYS.length - 1 - 1e-6, Math.max(0, p * (KEYS.length - 1)));
  const i = Math.floor(s);
  const t = ease(s - i);
  return { cam: lerp(KEYS[i].cam, KEYS[i + 1].cam, t), tgt: lerp(KEYS[i].tgt, KEYS[i + 1].tgt, t) };
};

const mulberry = (a: number) => () => {
  a |= 0;
  a = (a + 0x6d2b79f5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const canRun = () => {
  if (typeof window === 'undefined') return false;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (window.innerWidth < 768 || matchMedia('(pointer: coarse)').matches) return false;
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
};

const Caption = ({ s, i, active }: { s: (typeof steps)[number]; i: number; active?: boolean }) => (
  <div className={`story__caption${active ? ' is-on' : ''}`}>
    <p className="mono-label">{s.label}</p>
    {i === 0 ? <h2 id="how-h">{s.title}</h2> : <h3>{s.bad ? <>A bad call <span className="story__bad">stops here</span></> : s.title}</h3>}
    <p className="story__body">{s.body}</p>
    {s.cta && (
      <p><a className="link" href="#playground" tabIndex={active === false ? -1 : undefined}>Now try to get a bad call past it</a></p>
    )}
  </div>
);

const GateStory = () => {
  const [live] = useState(canRun);
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!live) return;
    const track = trackRef.current;
    const canvas = canvasRef.current;
    if (!track || !canvas) return;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
    if (!gl) return;
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.bindAttribLocation(prog, 0, 'aPos');
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const U = (n: string) => gl.getUniformLocation(prog, n);
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const rand = mulberry(7);
    const lanes = new Float32Array(LANES * 4);
    for (let i = 0; i < LANES; i++) {
      lanes[i * 4] = (rand() - 0.5) * 2.9;
      lanes[i * 4 + 1] = (rand() - 0.5) * 4.2;
      lanes[i * 4 + 2] = 0.8 + rand() * 0.6;
      lanes[i * 4 + 3] = rand();
    }
    gl.uniform4fv(U('uLane'), lanes);
    const clocks = new Float32Array(LANES);

    let time = 0;
    let last = 0;
    let raf = 0;
    let visible = false;
    let shown = 0;
    const cur = { cam: KEYS[0].cam.slice(), tgt: KEYS[0].tgt.slice() };
    const mouse = { x: 0, y: 0 };

    const budget = createPixelBudget();
    const resize = () => {
      const size = budget.size(canvas.clientWidth, canvas.clientHeight);
      canvas.width = size.width;
      canvas.height = size.height;
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const progress = () => {
      const r = track.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
    };

    const frame = (now: number) => {
      raf = 0;
      if (!visible) return;
      const ms = last ? now - last : 0;
      const dt = last ? Math.min(0.25, ms / 1000) : 1 / 60;
      last = now;
      if (budget.tick(ms)) resize();
      if (!pausedRef.current) {
        time += dt;
        for (let i = 0; i < LANES; i++) clocks[i] += dt * lanes[i * 4 + 2];
      }
      const p = progress();
      const s = Math.min(steps.length - 1, Math.round(p * (steps.length - 1)));
      if (s !== shown) { shown = s; setStep(s); }
      const goal = along(p);
      goal.cam = [goal.cam[0] + mouse.x * 0.6, goal.cam[1] - mouse.y * 0.4, goal.cam[2]];
      const k = 1 - Math.exp(-dt * 4);
      cur.cam = lerp(cur.cam, goal.cam, k);
      cur.tgt = lerp(cur.tgt, goal.tgt, k);
      gl.uniform2f(U('uRes'), canvas.width, canvas.height);
      gl.uniform1f(U('uTime'), time);
      gl.uniform3fv(U('uCam'), cur.cam);
      gl.uniform3fv(U('uTarget'), cur.tgt);
      gl.uniform1f(U('uFocus'), Math.hypot(cur.tgt[0] - cur.cam[0], cur.tgt[1] - cur.cam[1], cur.tgt[2] - cur.cam[2]));
      gl.uniform1fv(U('uClock'), clocks);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (!raf && visible) {
        last = 0;
        raf = requestAnimationFrame(frame);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mouse.x = e.clientX / window.innerWidth - 0.5;
      mouse.y = e.clientY / window.innerHeight - 0.5;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver((es) => {
      visible = es.some((e) => e.isIntersecting);
      if (visible) start();
    });
    io.observe(track);
    window.addEventListener('pointermove', onMove, { passive: true });
    resize();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onMove);
      gl.deleteBuffer(buf);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
    };
  }, [live]);

  const toggle = () => {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
  };

  if (!live) {
    return (
      <section className="pf-section story story--still" id="how" aria-labelledby="how-h">
        <div className="wrap">
          <Caption s={steps[0]} i={0} />
          <ol className="story__stills">
            {steps.slice(1).map((s, i) => (
              <li key={s.label}>
                <img src={stills[i].src} alt={stills[i].alt} width={1200} height={750} loading="lazy" />
                <Caption s={s} i={i + 1} />
              </li>
            ))}
          </ol>
        </div>
      </section>
    );
  }

  return (
    <section className="story story--live" id="how" aria-labelledby="how-h">
      <div ref={trackRef} className="story__track" style={{ ['--steps' as string]: steps.length }}>
        <div className="story__stage">
          <canvas ref={canvasRef} className="story__canvas" aria-hidden="true" />
          <div className="story__scrim" aria-hidden="true"></div>
          <div className="wrap story__captions">
            {steps.map((s, i) => <Caption key={s.label} s={s} i={i} active={i === step} />)}
            <div className="story__hud">
              <span className="story__dots" aria-hidden="true">
                {steps.map((s, i) => <i key={s.label} className={i === step ? 'is-on' : undefined}></i>)}
              </span>
              <button type="button" className="ui-pause loop-pause story__pause" onClick={toggle} aria-label={paused ? 'Play animation' : 'Pause animation'} title={paused ? 'Play animation' : 'Pause animation'}>
                {paused ? (
                  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.25 3.7v8.6c0 .62.68 1 1.2.66l6.5-4.3c.47-.31.47-1 0-1.32l-6.5-4.3c-.52-.34-1.2.04-1.2.66Z" /></svg>
                ) : (
                  <svg viewBox="0 0 16 16" aria-hidden="true"><rect x="4.25" y="3.25" width="2.75" height="9.5" rx="0.9" /><rect x="9" y="3.25" width="2.75" height="9.5" rx="0.9" /></svg>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default GateStory;
