import { useId } from 'react';
import type { Color, PieceType } from '../types/chess';
import type { PieceColors, PieceTheme } from '../lib/themes';

interface ChessPieceProps {
  type: PieceType;
  color: Color;
  theme: PieceTheme;
  className?: string;
  title?: string;
}

interface PieceInternals {
  colors: PieceColors;
  body: string;
  base: string;
  head: string;
  gloss: string;
  outline: string;
}

function Base({ base, outline }: { base: string; outline: string }) {
  return (
    <>
      <ellipse cx="50" cy="105" rx="27" ry="6" fill="#000" opacity="0.28" />
      <path
        d="M25 98.5C25 94.6 30.6 91.5 50 91.5s25 3.1 25 7L73.2 103c-3.2 4-11.8 6.4-23.2 6.4S29.8 107 26.6 103L25 98.5Z"
        fill={`url(#${base})`}
        stroke={outline}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <ellipse
        cx="50"
        cy="98.2"
        rx="25"
        ry="5.7"
        fill={`url(#${base})`}
        stroke={outline}
        strokeWidth="0.8"
      />
      <ellipse cx="43" cy="96.5" rx="10" ry="2.2" fill="#fff" opacity="0.18" />
    </>
  );
}

function Gloss({
  d,
  color = '#fff',
  opacity = 0.3,
  width = 2,
}: {
  d: string;
  color?: string;
  opacity?: number;
  width?: number;
}) {
  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeOpacity={opacity}
      strokeWidth={width}
      strokeLinecap="round"
    />
  );
}

function Pawn({ colors, body, base, head, outline }: PieceInternals) {
  return (
    <>
      <Base base={base} outline={outline} />
      <path
        d="M36.5 91c0-7.4 2.8-12.5 8.4-15.4h10.2c5.6 2.9 8.4 8 8.4 15.4Z"
        fill={`url(#${body})`}
        stroke={outline}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <ellipse
        cx="50"
        cy="76"
        rx="12.5"
        ry="3.6"
        fill={colors.bodyMid}
        stroke={outline}
        strokeWidth="0.9"
      />
      <circle
        cx="50"
        cy="54"
        r="17.5"
        fill={`url(#${head})`}
        stroke={outline}
        strokeWidth="1.1"
      />
      <ellipse cx="43.5" cy="47" rx="5.6" ry="7.6" fill="#fff" opacity="0.28" />
      <Gloss d="M35.5 88.5c.5-5.2 2.1-9 5.3-11.7" opacity={0.22} width={1.4} />
      <Gloss d="M38.5 58.5c2.8-6.7 7.5-10.8 12.6-11.4" opacity={0.24} width={1.6} />
    </>
  );
}

function Rook({ colors, body, base, outline }: PieceInternals) {
  return (
    <>
      <Base base={base} outline={outline} />
      <path
        d="M35.5 91.5 38.7 47h22.6l3.2 44.5Z"
        fill={`url(#${body})`}
        stroke={outline}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path
        d="M31.5 47.5V29h8.2v6.2h6.1V29h8.4v6.2h6.1V29h8.2v18.5Z"
        fill={`url(#${body})`}
        stroke={outline}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path
        d="M32.5 55.5h35M33.5 81.5h33M34.5 87.5h31"
        stroke={colors.bodyDark}
        strokeOpacity="0.5"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <Gloss d="M41 52.5v25M43.5 33v8" opacity={0.22} width={1.5} />
      <rect x="39" y="59" width="22" height="3" rx="1.5" fill="#fff" opacity="0.1" />
    </>
  );
}

function Knight({ colors, body, base, outline }: PieceInternals) {
  return (
    <>
      <Base base={base} outline={outline} />
      <path
        d="M31.5 92c-1.2-8.5 1-15.4 6.6-20.6 4.2-3.9 8.4-5.2 12.2-4.1-2.8-6.4-1.5-13.1 4-19.2 4.1-4.5 8.9-7.4 14.3-8.7l2.4-9.9 6.8 9.2c7.3 7.2 8.6 16.4 3.5 25.4-2.4 4.2-7 7.7-9.5 12.2-2.5 4.5-2.8 10.4-1.5 15.7Z"
        fill={`url(#${body})`}
        stroke={outline}
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="m69.2 20.8 1.3 8.2 5.7 5.9-2.1-11.4Z"
        fill={colors.bodyMid}
        stroke={outline}
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <path
        d="M46.7 69.8c-4.1-8.6-1.8-17.4 6.7-25.7 3.4-3.3 6.6-6.4 9.4-10.2-1.1 8.7-4.8 15.2-9.4 20.1-3.7 4-5.5 8.5-6.7 15.8Z"
        fill={colors.bodyDark}
        opacity="0.34"
      />
      <circle cx="66.6" cy="41.6" r="1.8" fill={colors.outline} />
      <circle cx="69.4" cy="49.3" r="1.2" fill={colors.outline} opacity="0.8" />
      <path
        d="M56.5 49.6c3.3 1.8 5.6 4.3 6.9 7.5"
        stroke={colors.highlight}
        strokeOpacity="0.36"
        strokeWidth="1.2"
        fill="none"
        strokeLinecap="round"
      />
      <Gloss d="M37 88.5c-.4-5.5.7-10.1 3.1-13.6" opacity={0.22} width={1.5} />
      <Gloss d="M51.5 62.5c4.7-10.4 10.4-18.2 17-23.6" opacity={0.26} width={1.8} />
      <path
        d="M43.7 86.7h22.2"
        stroke={colors.bodyDark}
        strokeOpacity="0.42"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </>
  );
}

function Bishop({ colors, body, base, head, outline }: PieceInternals) {
  return (
    <>
      <Base base={base} outline={outline} />
      <path
        d="M39 91.5c.8-10.7 4.4-18.5 11-23.5 6.6 5 10.2 12.8 11 23.5Z"
        fill={`url(#${body})`}
        stroke={outline}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <ellipse
        cx="50"
        cy="68"
        rx="13.7"
        ry="4"
        fill={`url(#${base})`}
        stroke={outline}
        strokeWidth="0.9"
      />
      <path
        d="M50 16.8c6.4 7.4 13.3 17.5 13.3 27.8 0 11.3-6.4 18-13.3 18s-13.3-6.7-13.3-18c0-10.3 6.9-20.4 13.3-27.8Z"
        fill={`url(#${head})`}
        stroke={outline}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <circle cx="50" cy="13.8" r="4.2" fill={`url(#${head})`} stroke={outline} strokeWidth="1" />
      <path
        d="M50 31.5v17.2M44.5 38h11"
        stroke={colors.outline}
        strokeOpacity="0.75"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <Gloss d="M42 72.5c1-7.6 3-13.1 6.2-17" opacity={0.22} width={1.4} />
      <Gloss d="M43.3 57.5c2.1-8.8 6-16 10.3-21.5" opacity={0.27} width={1.7} />
      <ellipse cx="45" cy="35" rx="4" ry="7" fill="#fff" opacity="0.16" />
    </>
  );
}

function Queen({ colors, body, base, head, outline }: PieceInternals) {
  return (
    <>
      <Base base={base} outline={outline} />
      <path
        d="M36.5 91.5c.7-9 2.8-18.4 5.7-24.8 1.9-4.1 3-8.3 2.6-12.7h10.4c-.4 4.4.7 8.6 2.6 12.7 2.9 6.4 5 15.8 5.7 24.8Z"
        fill={`url(#${body})`}
        stroke={outline}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <ellipse
        cx="50"
        cy="53.5"
        rx="14.5"
        ry="4.2"
        fill={`url(#${base})`}
        stroke={outline}
        strokeWidth="0.9"
      />
      <path
        d="M34.5 52.5 28.5 27l10.8 10.5L44.5 18l5.5 16.4L55.5 18l5.2 19.5L71.5 27l-6 25.5Z"
        fill={`url(#${head})`}
        stroke={outline}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {[
        [28.5, 25.5],
        [44.5, 16],
        [55.5, 16],
        [71.5, 25.5],
      ].map(([cx, cy]) => (
        <circle
          key={`${cx}-${cy}`}
          cx={cx}
          cy={cy}
          r="2.9"
          fill={`url(#${head})`}
          stroke={outline}
          strokeWidth="0.9"
        />
      ))}
      <path
        d="M36 57.5h28"
        stroke={colors.bodyDark}
        strokeOpacity="0.5"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <Gloss d="M41.5 74.5c.6-7.4 1.9-13.1 4.1-17.4" opacity={0.24} width={1.6} />
      <Gloss d="M38.7 49.5 35.8 35" opacity={0.25} width={1.6} />
      <ellipse cx="44" cy="37" rx="3.8" ry="8" fill="#fff" opacity="0.14" />
    </>
  );
}

function King({ colors, body, base, head, outline }: PieceInternals) {
  return (
    <>
      <Base base={base} outline={outline} />
      <path
        d="M36.8 91.5c.7-9.2 3-18 6.1-23.8L45 64h10l2.1 3.7c3.1 5.8 5.4 14.6 6.1 23.8Z"
        fill={`url(#${body})`}
        stroke={outline}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <ellipse
        cx="50"
        cy="63.5"
        rx="14"
        ry="4"
        fill={`url(#${base})`}
        stroke={outline}
        strokeWidth="0.9"
      />
      <path
        d="M35.5 62.5 34 40.5l9.1 7.6L50 34l6.9 14.1 9.1-7.6-1.5 22Z"
        fill={`url(#${head})`}
        stroke={outline}
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <rect x="46.5" y="11" width="7" height="21" rx="2.2" fill={`url(#${head})`} stroke={outline} strokeWidth="1" />
      <rect x="39.5" y="17.5" width="21" height="7" rx="2.2" fill={`url(#${head})`} stroke={outline} strokeWidth="1" />
      <path
        d="M37.5 67.5h25"
        stroke={colors.bodyDark}
        strokeOpacity="0.48"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <Gloss d="M42 76.5c.7-6.4 1.9-11 3.8-14.5" opacity={0.24} width={1.6} />
      <Gloss d="M38.5 59 37.6 45" opacity={0.26} width={1.5} />
      <ellipse cx="44" cy="47" rx="3.5" ry="7" fill="#fff" opacity="0.14" />
    </>
  );
}


function ClassicStauntonPiece({
  type,
  color,
  className = '',
  title,
}: Pick<ChessPieceProps, 'type' | 'color' | 'className' | 'title'>) {
  const fill = color === 'w' ? '#fffdf7' : '#080808';
  const stroke = color === 'w' ? '#111111' : '#000000';
  const common = { fill, stroke, strokeWidth: 3.2, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };

  return (
    <svg viewBox="0 0 100 100" className={className} role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true} aria-label={title} preserveAspectRatio="xMidYMid meet">
      {type === 'p' && <g {...common}>
        <path d="M23 88h54l-5 6H28z"/><path d="M29 84c2-5 8-8 21-8s19 3 21 8l-3 5H32z"/>
        <path d="M39 76c1-9 4-14 11-17 7 3 10 8 11 17z"/><circle cx="50" cy="42" r="15"/>
      </g>}
      {type === 'r' && <g {...common}>
        <path d="M20 18h13v12h9V18h16v12h9V18h13v25H20z"/>
        <path d="M26 43h48l-5 37H31z"/><path d="M25 80h50v8H25z"/><path d="M20 88h60v6H20z"/>
      </g>}
      {type === 'n' && <g {...common}>
        <path d="M20 88h60l-5 7H25z"/><path d="M27 84c-3-13 2-22 13-29-4-8-1-19 8-29l-2-13 13 8 13 1 7 15-7 14c-3 7-8 12-10 19l4 14z"/>
        <path d="M47 26l-5-11 14 7 7 11-12-3z"/><circle cx="63" cy="39" r="2.5" fill={color === 'w' ? '#111' : '#fff'} stroke="none"/>
        <path d="M36 60c9-5 19-7 29-5" fill="none" stroke={stroke} strokeWidth="3"/>
      </g>}
      {type === 'b' && <g {...common}>
        <path d="M22 88h56l-5 7H27z"/><path d="M31 82c2-9 8-15 13-20-8-9-8-21 0-32l6-13 6 13c8 11 8 23 0 32 5 5 11 11 13 20z"/>
        <path d="M50 24l-8 24 8 8 8-8z" fill={color === 'w' ? '#e9e1d3' : '#242424'}/><circle cx="50" cy="13" r="4"/>
      </g>}
      {type === 'q' && <g {...common}>
        <path d="M20 88h60l-5 7H25z"/><path d="M28 82l-6-39 15 12 13-29 13 29 15-12-6 39z"/>
        <path d="M22 43l-4-12 10 5 7-15 6 17 9-20 9 20 6-17 7 15 10-5-4 12z"/>
        <circle cx="18" cy="29" r="4"/><circle cx="35" cy="18" r="4"/><circle cx="50" cy="13" r="4"/><circle cx="65" cy="18" r="4"/><circle cx="82" cy="29" r="4"/>
      </g>}
      {type === 'k' && <g {...common}>
        <path d="M20 88h60l-5 7H25z"/><path d="M29 82c2-14 7-22 15-29h12c8 7 13 15 15 29z"/>
        <path d="M29 53h42l-4-25H33z"/><path d="M46 28V8h8v20M39 15h22v7H39z"/>
      </g>}
    </svg>
  );
}

function NeoPiece({
  type,
  color,
  theme,
  className = '',
  title,
}: ChessPieceProps) {
  const colors = color === 'w' ? theme.white : theme.black;
  const fill = colors.body;
  const stroke = color === 'w' ? colors.outline : colors.highlight;
  const accent = color === 'w' ? colors.bodyMid : colors.bodyDark;
  const common = {
    fill,
    stroke,
    strokeWidth: 3,
    strokeLinejoin: 'round' as const,
    strokeLinecap: 'round' as const,
  };

  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      preserveAspectRatio="xMidYMid meet"
    >
      {type === 'p' && (
        <g {...common}>
          <circle cx="50" cy="34" r="12.5" />
          <path d="M41 49h18l3 21H38z" />
          <rect x="28" y="80" width="44" height="11" rx="5.5" />
          <circle cx="45" cy="30" r="3.4" fill={colors.highlight} opacity="0.22" stroke="none" />
        </g>
      )}
      {type === 'r' && (
        <g {...common}>
          <path d="M25 22h11v9h9v-9h10v9h9v-9h11v19H25z" />
          <path d="M33 41h34l-3 39H36z" />
          <rect x="27" y="80" width="46" height="11" rx="5.5" />
          <path
            d="M37 51h26M36 61h28M35 71h30"
            fill="none"
            stroke={accent}
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.65"
          />
        </g>
      )}
      {type === 'n' && (
        <g {...common}>
          <path d="M31 84c-2-12 2-22 11-28-4-7-2-16 6-24l-2-11 13 8 12 3 7 13-4 12c-5 4-8 9-8 16l3 11z" />
          <path d="M47 27 44 16l10 7Z" fill={accent} stroke="none" opacity="0.55" />
          <circle cx="66" cy="43" r="2.7" fill={stroke} stroke="none" />
          <path
            d="M39 61c8-6 18-8 27-6"
            fill="none"
            stroke={stroke}
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.5"
          />
          <rect x="28" y="80" width="44" height="11" rx="5.5" />
        </g>
      )}
      {type === 'b' && (
        <g {...common}>
          <circle cx="50" cy="14" r="4.5" />
          <path d="M50 20c9 10 16 20 16 30 0 9-7 15-16 15s-16-6-16-15c0-10 7-20 16-30z" />
          <path
            d="M50 36v16M43 44h14"
            fill="none"
            stroke={stroke}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <rect x="30" y="63" width="40" height="8" rx="4" />
          <rect x="27" y="80" width="46" height="11" rx="5.5" />
          <path
            d="M41 58c1-7 4-13 8-18"
            fill="none"
            stroke={colors.highlight}
            strokeWidth="2.4"
            strokeOpacity="0.32"
            strokeLinecap="round"
          />
        </g>
      )}
      {type === 'q' && (
        <g {...common}>
          <path d="M31 44 27 24l11 8 6-16 6 16 6-16 6 16 11-8-4 20z" />
          <circle cx="27" cy="22" r="4" />
          <circle cx="44" cy="14" r="4" />
          <circle cx="56" cy="14" r="4" />
          <circle cx="73" cy="22" r="4" />
          <path d="M32 44h36l-5 36H37z" />
          <rect x="27" y="80" width="46" height="11" rx="5.5" />
          <path
            d="M36 52h28"
            fill="none"
            stroke={accent}
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.6"
          />
        </g>
      )}
      {type === 'k' && (
        <g {...common}>
          <rect x="46" y="8" width="8" height="19" rx="2" />
          <rect x="40" y="14" width="20" height="7" rx="2" />
          <path d="M33 45 31 30l10 6 9-12 9 12 10-6-2 15z" />
          <path d="M33 45h34l-4 35H37z" />
          <rect x="27" y="80" width="46" height="11" rx="5.5" />
          <path
            d="M36 53h28"
            fill="none"
            stroke={accent}
            strokeWidth="2.4"
            strokeLinecap="round"
            opacity="0.6"
          />
        </g>
      )}
    </svg>
  );
}

export function ChessPiece({
  type,
  color,
  theme,
  className = '',
  title,
}: ChessPieceProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  if (theme.style === 'classic-staunton') {
    return <ClassicStauntonPiece type={type} color={color} className={className} title={title} />;
  }
  if (theme.style === 'neo') {
    return (
      <NeoPiece
        type={type}
        color={color}
        theme={theme}
        className={className}
        title={title}
      />
    );
  }

  const colors = color === 'w' ? theme.white : theme.black;
  const body = `body-${uid}`;
  const base = `base-${uid}`;
  const head = `head-${uid}`;

  const internals: PieceInternals = {
    colors,
    body,
    base,
    head,
    gloss: colors.highlight,
    outline: colors.outline,
  };

  return (
    <svg
      viewBox="0 0 100 112"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <linearGradient id={body} x1="0.16" y1="0" x2="0.86" y2="1">
          <stop offset="0" stopColor={colors.highlight} />
          <stop offset="0.2" stopColor={colors.body} />
          <stop offset="0.62" stopColor={colors.bodyMid} />
          <stop offset="1" stopColor={colors.bodyDark} />
        </linearGradient>
        <linearGradient id={base} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={colors.bodyMid} />
          <stop offset="0.45" stopColor={colors.base} />
          <stop offset="1" stopColor={colors.baseDark} />
        </linearGradient>
        <radialGradient id={head} cx="0.36" cy="0.26" r="0.85">
          <stop offset="0" stopColor={colors.highlight} />
          <stop offset="0.28" stopColor={colors.body} />
          <stop offset="0.7" stopColor={colors.bodyMid} />
          <stop offset="1" stopColor={colors.bodyDark} />
        </radialGradient>
      </defs>
      {type === 'p' && <Pawn {...internals} />}
      {type === 'r' && <Rook {...internals} />}
      {type === 'n' && <Knight {...internals} />}
      {type === 'b' && <Bishop {...internals} />}
      {type === 'q' && <Queen {...internals} />}
      {type === 'k' && <King {...internals} />}
    </svg>
  );
}
