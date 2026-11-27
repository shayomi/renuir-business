import { Plus } from 'lucide-react';

interface FaqProps {
  items: { q: string; a: string }[];
}

/** Native disclosure rows: keyboard and screen-reader behaviour come from the browser. */
export function Faq({ items }: FaqProps) {
  return (
    <div className="border-t border-line-strong">
      {items.map(({ q, a }) => (
        <details key={q} className="qa group border-b border-line-strong">
          <summary className="flex cursor-pointer items-center justify-between gap-6 py-6 text-start text-[1.1875rem] font-medium leading-snug tracking-[-0.01em] text-ink">
            {q}
            <span className="plus grid size-9 shrink-0 place-items-center rounded-full bg-sunken text-ink">
              <Plus aria-hidden className="size-4" strokeWidth={1.75} />
            </span>
          </summary>
          <p className="t-body max-w-[60ch] pb-7 pe-12">{a}</p>
        </details>
      ))}
    </div>
  );
}
