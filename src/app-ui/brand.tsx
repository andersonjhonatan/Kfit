'use client';

/** Marca do personal (white label): cor, monograma e a dupla de logos KFit + personal. */

import type { CSSProperties } from 'react';
import { KLogo } from './gym-art';

export type BrandLike = { name: string; color: string; mono: string; shape: string; tagline?: string };

const mix = (hex: string, to: string, p: number) => {
  const a = hex.match(/\w\w/g)!.map((x) => parseInt(x, 16));
  const b = to.match(/\w\w/g)!.map((x) => parseInt(x, 16));
  return (
    '#' +
    a
      .map((v, i) =>
        Math.round(v + (b[i] - v) * p)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
};

export function brandVars(color: string): CSSProperties {
  return {
    ['--tc' as string]: color,
    ['--tc2' as string]: mix(color, '#ffffff', 0.15),
    ['--tcL' as string]: mix(color, '#ffffff', 0.55),
  };
}

export function Badge({ brand, size = 40 }: { brand: BrandLike; size?: number }) {
  const r = brand.shape === 'round' ? '999px' : brand.shape === 'shield' ? `10px 10px ${size / 2}px ${size / 2}px` : '12px';
  return (
    <span
      className="kx grid flex-none place-items-center text-white"
      style={{
        width: size,
        height: size,
        borderRadius: r,
        fontSize: size * 0.34,
        background: `linear-gradient(145deg, ${mix(brand.color, '#ffffff', 0.15)}, ${mix(brand.color, '#000000', 0.2)})`,
      }}
    >
      {brand.mono}
    </span>
  );
}

/** Dupla de logos: marca do personal ao lado do KFit. */
export function CoBrand({ brand, size = 40, logoClass = 'h-8 w-auto', showName = true, sub }: { brand: BrandLike; size?: number; logoClass?: string; showName?: boolean; sub?: string }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <Badge brand={brand} size={size} />
      {showName && (
        <span className="min-w-0">
          <span className="kx block truncate text-[15px] leading-tight">{brand.name}</span>
          {sub && <span className="block truncate text-[10px] text-[#71717A]">{sub}</span>}
        </span>
      )}
      <span aria-hidden="true" className="h-7 w-px flex-none bg-white/15" />
      <KLogo className={`${logoClass} flex-none`} />
    </div>
  );
}
