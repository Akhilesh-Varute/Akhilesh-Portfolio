import { useEffect, useRef } from 'react';
import { animate } from 'animejs';

// Site-wide interactive cursor: a small orange pointer arrow that tracks the
// pointer 1:1, plus an orange circle that takes over on links and buttons with a short label
// ("OPEN" for links, "CLICK" for buttons). The outer element is moved with
// transforms; the inner blob is centered on it and resized separately.
const LINK_SELECTOR = 'a';
const BUTTON_SELECTOR = 'button, [role="button"], [data-cursor-hover]';
const FIELD_SELECTOR = 'input, textarea, select';

const DOT = 0;
const BIG = 64;

const CustomCursor = () => {
  const arrowRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const blobRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const arrow = arrowRef.current;
    const ring = ringRef.current;
    const blob = blobRef.current;
    const label = labelRef.current;
    if (!canHover || reduceMotion || !arrow || !ring || !blob || !label) return;

    document.documentElement.classList.add('custom-cursor-active');

    let current = '';
    arrow.style.opacity = '0'; // stays hidden until the first pointer move

    const handleMove = (e: PointerEvent) => {
      arrow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      if (!current) arrow.style.opacity = '1';
      animate(ring, {
        translateX: e.clientX,
        translateY: e.clientY,
        duration: 260,
        ease: 'out(3)',
      });
    };

    const handleOver = (e: PointerEvent) => {
      const target = e.target as Element | null;
      let next = '';
      if (target?.closest?.(FIELD_SELECTOR)) next = 'TYPE';
      else if (target?.closest?.(BUTTON_SELECTOR)) next = 'CLICK';
      else if (target?.closest?.(LINK_SELECTOR)) next = 'OPEN';

      if (next === current) return;
      current = next;
      label.textContent = next;
      arrow.style.opacity = next ? '0' : '1';
      if (next) {
        animate(blob, { width: BIG, height: BIG, duration: 300, ease: 'outQuad' });
        animate(label, { opacity: 1, duration: 200, ease: 'outQuad' });
      } else {
        animate(blob, { width: DOT, height: DOT, duration: 300, ease: 'outQuad' });
        animate(label, { opacity: 0, duration: 120, ease: 'outQuad' });
      }
    };

    const handleLeaveWindow = () => {
      arrow.style.opacity = '0';
      ring.style.opacity = '0';
    };
    const handleEnterWindow = () => {
      arrow.style.opacity = current ? '0' : '1';
      ring.style.opacity = '1';
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerover', handleOver);
    document.documentElement.addEventListener('mouseleave', handleLeaveWindow);
    document.documentElement.addEventListener('mouseenter', handleEnterWindow);

    return () => {
      document.documentElement.classList.remove('custom-cursor-active');
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerover', handleOver);
      document.documentElement.removeEventListener('mouseleave', handleLeaveWindow);
      document.documentElement.removeEventListener('mouseenter', handleEnterWindow);
    };
  }, []);

  return (
    <>
    <div
      ref={arrowRef}
      aria-hidden="true"
      className="cursor-dot fixed top-0 left-0 pointer-events-none z-[999] text-primary"
      style={{ transition: 'opacity 0.15s ease' }}
    >
      <svg width="20" height="22" viewBox="0 0 20 22" fill="currentColor" stroke="hsl(var(--background))" strokeWidth="1.5" strokeLinejoin="round">
        <path d="M2 2 L2 17 L6 13.2 L9 19.6 L11.6 18.4 L8.7 12.2 L14 12.2 Z" />
      </svg>
    </div>
    <div
      ref={ringRef}
      aria-hidden="true"
      className="cursor-ring fixed top-0 left-0 pointer-events-none z-[999]"
    >
      <div
        ref={blobRef}
        className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary text-primary-foreground flex items-center justify-center overflow-hidden"
        style={{ width: DOT, height: DOT }}
      >
        <span ref={labelRef} className="font-mono text-[10px] font-semibold tracking-widest opacity-0 whitespace-nowrap" />
      </div>
    </div>
    </>
  );
};

export default CustomCursor;
