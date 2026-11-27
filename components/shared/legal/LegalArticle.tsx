"use client";

import { useEffect, useRef, useState } from "react";

interface TocItem {
  id: string;
  text: string;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 60);
}

interface LegalArticleProps {
  children: React.ReactNode;
  disclaimer?: string;
  onThisPageLabel: string;
}

/**
 * Renders legal prose in a comfortable reading measure and derives an
 * anchored table of contents from the rendered <h2> headings. Because the
 * TOC is built from the DOM at runtime, it works for every locale without
 * any per-page or per-language wiring.
 */
export function LegalArticle({
  children,
  disclaimer,
  onThisPageLabel,
}: LegalArticleProps) {
  const articleRef = useRef<HTMLDivElement>(null);
  const [toc, setToc] = useState<TocItem[]>([]);
  const [activeId, setActiveId] = useState<string>("");

  useEffect(() => {
    const root = articleRef.current;
    if (!root) return;

    const headings = Array.from(root.querySelectorAll("h2"));
    const seen = new Set<string>();
    const items: TocItem[] = headings.map((h) => {
      const base = slugify(h.textContent ?? "");
      let id = base || "section";
      let i = 2;
      while (seen.has(id)) id = `${base}-${i++}`;
      seen.add(id);
      h.id = id;
      return { id, text: h.textContent ?? "" };
    });
    setToc(items);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-96px 0px -70% 0px", threshold: 0 },
    );
    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
  }, [children]);

  return (
    <div className="pt-10 sm:pt-14 lg:grid lg:grid-cols-[minmax(0,1fr)_16rem] lg:gap-16">
      <div>
        <div ref={articleRef} className="prose-renuir">
          {children}
        </div>

        {disclaimer ? (
          <aside role="note" className="mt-16 max-w-[68ch] rounded-[1.75rem] bg-sunken p-7">
            <p className="t-small">{disclaimer}</p>
          </aside>
        ) : null}
      </div>

      {toc.length > 1 && (
        <nav aria-label={onThisPageLabel} className="hidden lg:block">
          <div className="sticky top-28">
            <p className="text-sm font-medium text-ink-3">{onThisPageLabel}</p>
            <ul className="mt-4 space-y-1">
              {toc.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={activeId === item.id ? "location" : undefined}
                    className={`block rounded-lg px-3 py-2 text-[0.9375rem] leading-snug transition-colors duration-300 ${
                      activeId === item.id
                        ? "bg-surface font-medium text-ink ring-1 ring-line"
                        : "text-ink-2 hover:text-ink"
                    }`}
                  >
                    {item.text}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      )}
    </div>
  );
}
