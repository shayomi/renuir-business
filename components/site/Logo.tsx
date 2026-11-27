import { cn } from '@/lib/utils';

/**
 * The Renuir wordmark. The vector lives in one cached file and is painted in the
 * current text colour through a CSS mask, so it themes like text without inlining
 * 6 KB of paths into every page.
 */
export function Logo({ className }: { className?: string }) {
  return (
    <span
      role="img"
      aria-label="Renuir"
      className={cn('inline-block aspect-[2385/667] bg-current', className)}
      style={{
        maskImage: 'url(/images/brand/renuir-wordmark.svg)',
        WebkitMaskImage: 'url(/images/brand/renuir-wordmark.svg)',
        maskSize: '100% 100%',
        WebkitMaskSize: '100% 100%',
        maskRepeat: 'no-repeat',
        WebkitMaskRepeat: 'no-repeat',
      }}
    />
  );
}
