import { useEffect, useRef, useState } from 'react';
import { projects } from '@/data/projects';

/**
 * The work index: one large row per project, leading to its case page. With a mouse, the hovered
 * project's picture follows the pointer (eased, transform only); on touch each row shows it inline.
 */
const WorkIndex = () => {
  const [active, setActive] = useState<number | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const target = useRef({ x: 0, y: 0 });
  const pos = useRef({ x: 0, y: 0 });

  // the follow loop runs only while a row is hovered; when none is, the preview fades out where it is
  const hovering = active !== null;
  useEffect(() => {
    if (!hovering) return;
    const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine) return;
    const half = (previewRef.current?.offsetHeight ?? 240) / 2;
    let raf = 0;
    const tick = () => {
      const k = calm ? 1 : 0.16;
      pos.current.x += (target.current.x - pos.current.x) * k;
      pos.current.y += (target.current.y - pos.current.y) * k;
      if (previewRef.current) previewRef.current.style.transform = `translate3d(${pos.current.x}px, ${pos.current.y}px, 0)`;
      raf = requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      // to the right of the pointer, its middle on the pointer's line
      target.current = { x: e.clientX + 32, y: e.clientY - half };
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, [hovering]);

  return (
    <section className="pf-section" id="work" aria-labelledby="work-h">
      <div className="wrap">
        <div className="pf-head">
          <h2 id="work-h" className="mono-label">Selected work</h2>
          <p className="mono-label">{String(projects.length).padStart(2, '0')} projects</p>
        </div>
        <ol className={`work-index${active !== null ? ' is-hovering' : ''}`} onPointerLeave={() => setActive(null)}>
          {projects.map((p, i) => (
            <li key={p.slug} className={active === i ? 'is-active' : undefined}>
              <a
                className="work-row"
                href={`/work/${p.slug}`}
                onPointerEnter={(e) => {
                  const half = (previewRef.current?.offsetHeight ?? 240) / 2;
                  target.current = { x: e.clientX + 32, y: e.clientY - half };
                  // coming from no hover: start the preview at the pointer, not where it last faded out
                  if (active === null) {
                    pos.current = { ...target.current };
                    if (previewRef.current) previewRef.current.style.transform = `translate3d(${pos.current.x}px, ${pos.current.y}px, 0)`;
                  }
                  setActive(i);
                }}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
              >
                <span className="work-row__n mono-label">{String(i + 1).padStart(2, '0')}</span>
                <span className="work-row__main">
                  <span className="work-row__name">{p.name}</span>
                  <span className="work-row__line">{p.line}</span>
                </span>
                <span className="work-row__meta mono-label">
                  <span>{p.kind}</span>
                  <span>{p.stack.slice(0, 3).join(', ')}</span>
                </span>
                <span className="work-row__thumb" aria-hidden="true"><img src={p.preview} alt="" loading="lazy" /></span>
                <svg className="work-row__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13m-5-5 5 5-5 5" /></svg>
              </a>
            </li>
          ))}
        </ol>
      </div>
      <div ref={previewRef} className={`work-preview${active !== null ? ' is-on' : ''}`} aria-hidden="true">
        {projects.map((p, i) => (
          <img key={p.slug} src={p.preview} alt="" className={active === i ? 'is-on' : undefined} decoding="async" />
        ))}
      </div>
    </section>
  );
};

export default WorkIndex;
