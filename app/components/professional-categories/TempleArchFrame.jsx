'use client';

import React, { useId } from 'react';
import Image from 'next/image';

/**
 * Multi-lobed Indian temple arch SVG frame matching the approved Religious Services
 * reference: central pointed ogee apex, symmetrical cusped shoulders, straight lower
 * sides, flat base, and thin gold border aligned to the clipPath geometry.
 */
const ARCH_PATH =
  'M 200,14 ' +
  'C 188,36 168,46 150,48 ' +
  'C 146,72 130,88 106,90 ' +
  'C 100,114 82,130 56,134 ' +
  'C 32,138 16,158 16,184 ' +
  'L 16,466 L 384,466 L 384,184 ' +
  'C 384,158 368,138 344,134 ' +
  'C 318,130 300,114 294,90 ' +
  'C 270,88 254,72 250,48 ' +
  'C 232,46 212,36 200,14 Z';

export default function TempleArchFrame({ src, alt, active = false, priority = false }) {
  const rawId = useId();
  const clipId = `temple-arch-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;

  return (
    <div className="relative w-full aspect-[400/480] select-none">
      <svg
        viewBox="0 0 400 480"
        className="w-full h-full block overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <path d={ARCH_PATH} />
          </clipPath>
        </defs>

        <g clipPath={`url(#${clipId})`}>
          <foreignObject x="14" y="12" width="372" height="456">
            <div className="w-full h-full relative overflow-hidden">
              <Image
                src={src}
                alt={alt}
                fill
                priority={priority}
                sizes="(max-width: 768px) 46vw, 22vw"
                className="object-cover scale-[1.06] transition-transform duration-200 group-hover:scale-[1.09]"
              />
            </div>
          </foreignObject>
        </g>

        <path
          d={ARCH_PATH}
          fill="none"
          stroke={active ? '#A66A14' : '#C89438'}
          strokeWidth={active ? '4.5' : '2.75'}
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
