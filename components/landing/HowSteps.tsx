'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface Step {
  image: string;
  alt: string;
  title: string;
  body: string;
}

const DWELL_MS = 6500;

/**
 * The three steps with the matching screen beside them. The steps advance on
 * their own while the section is on screen, and stop for good once the visitor
 * picks one, hovers or focuses the list, or prefers reduced motion.
 */
export function HowSteps({ steps, locale, children }: { steps: Step[]; locale: string; children: React.ReactNode }) {
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(false);
  const [held, setHeld] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  const listRef = useRef<HTMLOListElement>(null);
  const [bodyHeight, setBodyHeight] = useState(0);

  // Size every step body to the tallest one, so switching steps never moves the page.
  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const measure = () => {
      const bodies = Array.from(list.querySelectorAll<HTMLElement>('[data-step-body]'));
      setBodyHeight(Math.max(0, ...bodies.map((body) => body.scrollHeight)));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let onScreen = false;
    const update = () => setAuto(onScreen && document.visibilityState === 'visible' && !touched.current);
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      update();
    }, { threshold: 0.45 });
    observer.observe(root);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  const running = auto && !held;

  useEffect(() => {
    if (!running) return;
    const timer = window.setTimeout(() => setActive((index) => (index + 1) % steps.length), DWELL_MS);
    return () => window.clearTimeout(timer);
  }, [running, active, steps.length]);

  const pick = (index: number) => {
    touched.current = true;
    setAuto(false);
    setActive(index);
  };

  return (
    <div ref={rootRef} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-20">
      <div className="order-2 lg:order-1">
        {children}
        <ol
          ref={listRef}
          className="relative mt-10 border-t border-line-strong lg:mt-14"
        onPointerEnter={() => setHeld(true)}
        onPointerLeave={() => setHeld(false)}
        onFocus={() => setHeld(true)}
        onBlur={() => setHeld(false)}
      >
        {steps.map((step, index) => {
          const open = index === active;
          return (
            <li key={step.title} className="relative border-b border-line-strong">
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`how-step-${index}`}
                onClick={() => pick(index)}
                className="flex w-full cursor-pointer items-baseline gap-5 py-6 text-start"
              >
                <span className={cn('w-5 shrink-0 text-[0.9375rem] font-medium tabular-nums transition-colors duration-500', open ? 'text-brand-ink' : 'text-ink-3')}>{index + 1}</span>
                <span className={cn('t-h3 transition-colors duration-500', open ? 'text-ink' : 'text-ink-3')}>{step.title}</span>
              </button>
              <div
                id={`how-step-${index}`}
                className={cn('grid transition-[grid-template-rows,opacity] duration-700 ease-(--ease-out-expo)', open ? 'visible grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0 [transition-behavior:allow-discrete]')}
              >
                <div className="overflow-hidden">
                  <p data-step-body className="t-body max-w-[46ch] pb-7 ps-10" style={open && bodyHeight ? { minHeight: bodyHeight } : undefined}>
                    {step.body}
                  </p>
                </div>
              </div>
              {open && running && (
                <span
                  aria-hidden
                  key={`${index}-progress`}
                  className="absolute inset-x-0 -bottom-px h-px origin-left animate-[how-progress_linear_forwards] bg-brand-ink rtl:origin-right"
                  style={{ animationDuration: `${DWELL_MS}ms` }}
                />
              )}
            </li>
          );
        })}
        </ol>
      </div>

      <div className="order-1 lg:order-2">
        <div className="stage-tint relative mx-auto aspect-[10/11] w-full max-w-[34rem] overflow-hidden rounded-3xl ring-1 ring-tint-line">
          {steps.map((step, index) => {
            const open = index === active;
            return (
              <Image
                key={step.image}
                src={`/images/screens/${locale}/${step.image}.webp`}
                alt={open ? step.alt : ''}
                aria-hidden={!open}
                width={860}
                height={1364}
                sizes="(min-width: 1024px) 26rem, 58vw"
                className={cn(
                  'screen screen-fit transition-[opacity,transform] duration-700 ease-(--ease-out-expo)',
                  open ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0',
                )}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
