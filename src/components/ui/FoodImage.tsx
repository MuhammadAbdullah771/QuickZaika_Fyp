import { useId, useState } from 'react'
import { clsx } from 'clsx'

/**
 * Photo, or a branded top-down "plate" illustration when a dish or restaurant has
 * no photo (or the photo fails). The illustration follows the dish type, so a menu
 * without photos still reads as food, not as placeholders.
 */

type Shape = 'mound' | 'pizza' | 'skewer' | 'burger' | 'naan' | 'cup' | 'bowl'

interface Look {
  bg: [string, string]
  shape: Shape
  food: string
  bits: string[]
}

const LOOKS: Record<string, Look> = {
  desi: { bg: ['#D9622B', '#7A2710'], shape: 'bowl', food: '#8E3510', bits: ['#F6C453', '#2F9E44', '#FFE8B0'] },
  biryani: { bg: ['#F4A52A', '#B4570B'], shape: 'mound', food: '#F7CB5B', bits: ['#FFF6E5', '#E8601C', '#2F9E44', '#8E3510'] },
  bbq: { bg: ['#3A2418', '#120B08'], shape: 'skewer', food: '#B5541B', bits: ['#E03131', '#2F9E44', '#FFD8A8'] },
  'fast-food': { bg: ['#FFB627', '#E2711D'], shape: 'burger', food: '#D9822B', bits: ['#5C2E0E', '#2F9E44', '#FFD43B'] },
  pizza: { bg: ['#D7263D', '#7B0D1E'], shape: 'pizza', food: '#FFC93C', bits: ['#B3122E', '#2F9E44', '#FFF3BF'] },
  chinese: { bg: ['#C1121F', '#4A060B'], shape: 'bowl', food: '#F2C14E', bits: ['#2F9E44', '#F76707', '#FFF3BF'] },
  'chai-cafe': { bg: ['#8A5A3B', '#3B2416'], shape: 'cup', food: '#C68B59', bits: ['#F3E3D3'] },
  desserts: { bg: ['#E64980', '#8C1D4D'], shape: 'mound', food: '#FFF0F6', bits: ['#F783AC', '#FFD43B', '#2F9E44', '#FFFFFF'] },
  bread: { bg: ['#D98E04', '#7A4A0A'], shape: 'naan', food: '#F1C68E', bits: ['#7A4A0A', '#FFF8EB'] },
  default: { bg: ['#2866FF', '#0B1B4D'], shape: 'mound', food: '#F7CB5B', bits: ['#FFF6E5', '#E8601C', '#2F9E44'] },
}

const KEYWORDS: [RegExp, string][] = [
  [/\b(?:fried rice|chow|noodle|manchurian|chilli|chili|soup|szechuan|dumpling)/i, 'chinese'],
  [/\b(?:biryani|pulao|rice)/i, 'biryani'],
  [/\b(?:pizza)/i, 'pizza'],
  [/\b(?:burger|smash|fries|zinger|sandwich|wrap|shawarma|roll|nugget|broast)/i, 'fast-food'],
  [/\b(?:tikka|kebab|kabab|bbq|boti|seekh|chargha|grill|wing|tandoor|malai)/i, 'bbq'],
  [/\b(?:chai|tea|coffee|lassi|shake|juice|drink|cola|latte)/i, 'chai-cafe'],
  [/\b(?:kheer|gulab|halwa|cake|ice cream|kulfi|jalebi|dessert|rasmalai|meetha|sweet|brownie|falooda)/i, 'desserts'],
  [/\b(?:roti|naan|kulcha|paratha|bread|puri)/i, 'bread'],
  [/\b(?:nihari|paye|haleem|karahi|qorma|korma|daal|curry|handi|saag|keema|desi)/i, 'desi'],
]

export function guessKind(text: string): string {
  const clean = text.replace(/[\d_-]+/g, ' ')
  return KEYWORDS.find(([re]) => re.test(clean))?.[1] ?? 'default'
}

const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)

/** Small seeded PRNG so each dish gets a stable garnish layout. */
function rng(seed: number) {
  let s = seed || 1
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 2 ** 32
  }
}

function Scatter({ n, r, spread, cx, cy, colors, rand, size = [1.4, 2.6] }: { n: number; r: number; spread: number; cx: number; cy: number; colors: string[]; rand: () => number; size?: [number, number] }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const a = rand() * Math.PI * 2
        const d = Math.sqrt(rand()) * spread
        const rr = size[0] + rand() * (size[1] - size[0])
        return <ellipse key={i} cx={cx + Math.cos(a) * d} cy={cy + Math.sin(a) * d} rx={rr * r} ry={rr * r * 0.6} transform={`rotate(${rand() * 180} ${cx + Math.cos(a) * d} ${cy + Math.sin(a) * d})`} fill={colors[i % colors.length]} />
      })}
    </>
  )
}

function Dish({ look, seed }: { look: Look; seed: number }) {
  const rand = rng(seed)
  const cx = 100
  const cy = 75
  const plate = (
    <>
      <ellipse cx={cx + 4} cy={cy + 7} rx={52} ry={52} fill="#000" opacity={0.22} />
      <circle cx={cx} cy={cy} r={52} fill="#FFFBF5" />
      <circle cx={cx} cy={cy} r={43} fill="#F4EADB" />
    </>
  )

  switch (look.shape) {
    case 'pizza':
      return (
        <>
          <ellipse cx={cx + 4} cy={cy + 7} rx={50} ry={50} fill="#000" opacity={0.22} />
          <circle cx={cx} cy={cy} r={50} fill="#C9792B" />
          <circle cx={cx} cy={cy} r={43} fill="#E8482F" />
          <circle cx={cx} cy={cy} r={40} fill={look.food} />
          {[0, 60, 120].map((a) => (
            <line key={a} x1={cx - 50 * Math.cos((a * Math.PI) / 180)} y1={cy - 50 * Math.sin((a * Math.PI) / 180)} x2={cx + 50 * Math.cos((a * Math.PI) / 180)} y2={cy + 50 * Math.sin((a * Math.PI) / 180)} stroke="#C9792B" strokeWidth={1.4} opacity={0.7} />
          ))}
          {Array.from({ length: 9 }, (_, i) => {
            const a = rand() * Math.PI * 2
            const d = 8 + rand() * 26
            return <circle key={i} cx={cx + Math.cos(a) * d} cy={cy + Math.sin(a) * d} r={5 + rand() * 1.5} fill={look.bits[0]} />
          })}
          <Scatter n={10} r={1.6} spread={34} cx={cx} cy={cy} colors={[look.bits[1]]} rand={rand} />
        </>
      )
    case 'skewer':
      return (
        <>
          {plate}
          {[-16, 0, 16].map((dy, k) => (
            <g key={dy} transform={`rotate(${-18 + k * 4} ${cx} ${cy + dy})`}>
              <line x1={cx - 46} y1={cy + dy} x2={cx + 46} y2={cy + dy} stroke="#8D6E63" strokeWidth={2} />
              {[-30, -15, 0, 15, 30].map((dx, i) => (
                <rect key={dx} x={cx + dx - 6} y={cy + dy - 5.5} width={12} height={11} rx={4} fill={i % 2 && k !== 1 ? look.bits[0] : look.food} />
              ))}
            </g>
          ))}
          <Scatter n={8} r={1.5} spread={36} cx={cx} cy={cy} colors={[look.bits[1], look.bits[2]]} rand={rand} />
        </>
      )
    case 'burger':
      return (
        <>
          {plate}
          {/* lettuce frill, cheese corner, sesame bun */}
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2
            return <circle key={i} cx={cx - 4 + Math.cos(a) * 29} cy={cy + Math.sin(a) * 29} r={6} fill={look.bits[1]} />
          })}
          <path d={`M ${cx - 30} ${cy + 6} L ${cx - 4} ${cy + 36} L ${cx + 22} ${cy + 10} Z`} fill={look.bits[2]} />
          <circle cx={cx - 4} cy={cy} r={30} fill={look.food} />
          <circle cx={cx - 12} cy={cy - 9} r={17} fill="#F3B562" opacity={0.7} />
          <Scatter n={20} r={1} spread={22} cx={cx - 4} cy={cy} colors={['#FFF4D6']} rand={rand} size={[1.2, 1.8]} />
          {Array.from({ length: 7 }, (_, i) => (
            <rect key={i} x={cx + 36 + (i % 2) * 4} y={cy - 26 + i * 7} width={4} height={18} rx={2} fill={look.bits[2]} transform={`rotate(${-20 + rand() * 40} ${cx + 38} ${cy - 18 + i * 7})`} />
          ))}
        </>
      )
    case 'naan':
      return (
        <>
          {plate}
          <ellipse cx={cx} cy={cy} rx={38} ry={28} fill={look.food} transform={`rotate(-20 ${cx} ${cy})`} />
          <ellipse cx={cx - 8} cy={cy - 4} rx={20} ry={12} fill="#E8A866" opacity={0.55} transform={`rotate(-20 ${cx} ${cy})`} />
          <Scatter n={16} r={1.6} spread={26} cx={cx} cy={cy} colors={[look.bits[0]]} rand={rand} size={[0.8, 1.6]} />
          <Scatter n={10} r={1} spread={24} cx={cx} cy={cy} colors={[look.bits[1]]} rand={rand} />
        </>
      )
    case 'cup':
      return (
        <>
          <ellipse cx={cx + 4} cy={cy + 7} rx={44} ry={44} fill="#000" opacity={0.22} />
          <circle cx={cx} cy={cy} r={44} fill="#FFFBF5" />
          <path d={`M ${cx + 30} ${cy - 10} q 22 10 0 22`} stroke="#FFFBF5" strokeWidth={7} fill="none" />
          <circle cx={cx} cy={cy} r={34} fill={look.food} />
          <circle cx={cx} cy={cy} r={34} fill="none" stroke="#9C6644" strokeWidth={2} opacity={0.5} />
          <path d={`M ${cx - 12} ${cy - 2} q 12 -14 24 0 q -12 14 -24 0`} fill={look.bits[0]} opacity={0.7} />
        </>
      )
    case 'bowl':
      return (
        <>
          <ellipse cx={cx + 4} cy={cy + 7} rx={50} ry={50} fill="#000" opacity={0.22} />
          <circle cx={cx} cy={cy} r={50} fill="#2B2B2B" />
          <circle cx={cx} cy={cy} r={46} fill="#3A3A3A" />
          <circle cx={cx} cy={cy} r={40} fill={look.food} />
          <circle cx={cx - 10} cy={cy - 10} r={18} fill="#fff" opacity={0.08} />
          {Array.from({ length: 4 }, (_, i) => {
            const a = rand() * Math.PI * 2
            const d = rand() * 18
            return <ellipse key={i} cx={cx + Math.cos(a) * d} cy={cy + Math.sin(a) * d} rx={9} ry={6} fill="#5C1F08" opacity={0.55} />
          })}
          <Scatter n={18} r={1.6} spread={30} cx={cx} cy={cy} colors={look.bits} rand={rand} />
        </>
      )
    default:
      return (
        <>
          {plate}
          <circle cx={cx} cy={cy} r={34} fill={look.food} />
          <circle cx={cx - 8} cy={cy - 8} r={16} fill="#fff" opacity={0.18} />
          <Scatter n={46} r={1} spread={31} cx={cx} cy={cy} colors={look.bits} rand={rand} size={[1.2, 2.2]} />
        </>
      )
  }
}

export function FoodImage({
  src,
  alt,
  seed,
  kind,
  className,
}: {
  src: string | null | undefined
  alt: string
  /** Stable text (slug or id + name). Also used to guess the dish type. */
  seed: string
  /** Cuisine slug (desi, biryani, bbq, fast-food, pizza, chinese, chai-cafe, desserts, bread). */
  kind?: string
  className?: string
}) {
  const [failed, setFailed] = useState(false)
  const uid = useId().replace(/:/g, '')

  if (src && !failed) {
    return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={clsx('object-cover', className)} />
  }

  // The name is more specific than the cuisine ("Peshawari Tikka" is listed as Desi but is BBQ).
  const guessed = guessKind(seed)
  const look = LOOKS[guessed !== 'default' ? guessed : kind && LOOKS[kind] ? kind : 'default']
  const h = hash(seed)

  return (
    <div role="img" aria-label={alt} className={clsx('relative overflow-hidden', className)}>
      <svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
        <defs>
          <linearGradient id={`g${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={look.bg[0]} />
            <stop offset="1" stopColor={look.bg[1]} />
          </linearGradient>
          <pattern id={`p${uid}`} width="18" height="18" patternUnits="userSpaceOnUse" patternTransform={`rotate(${h % 60})`}>
            <path d="M3 9 q3 -4 6 0 q-3 4 -6 0" fill="#fff" />
          </pattern>
        </defs>
        <rect width="200" height="150" fill={`url(#g${uid})`} />
        <rect width="200" height="150" fill={`url(#p${uid})`} opacity={0.07} />
        <g transform={`rotate(${(h % 40) - 20} 100 75)`}>
          <Dish look={look} seed={h} />
        </g>
      </svg>
    </div>
  )
}

/** Side dishes laid next to the main one on wide covers. */
const SIDES: Record<string, [string, string]> = {
  desi: ['bread', 'chai-cafe'],
  biryani: ['desi', 'chai-cafe'],
  bbq: ['bread', 'desi'],
  'fast-food': ['fast-food', 'chai-cafe'],
  pizza: ['fast-food', 'chai-cafe'],
  chinese: ['biryani', 'chai-cafe'],
  'chai-cafe': ['desserts', 'bread'],
  desserts: ['chai-cafe', 'desserts'],
  bread: ['desi', 'chai-cafe'],
  default: ['bread', 'chai-cafe'],
}

const place = (x: number, y: number, s: number, rot: number) => `translate(${x - 100 * s} ${y - 75 * s}) scale(${s}) rotate(${rot} 100 75)`

/** Wide restaurant cover: a top-down table spread (main dish + two sides). Photo when available. */
export function CoverImage({ src, alt, seed, kind, className }: { src: string | null | undefined; alt: string; seed: string; kind?: string; className?: string }) {
  const [failed, setFailed] = useState(false)
  const uid = useId().replace(/:/g, '')

  if (src && !failed) {
    return <img src={src} alt={alt} onError={() => setFailed(true)} className={clsx('object-cover', className)} />
  }

  const guessed = guessKind(seed)
  const main = guessed !== 'default' ? guessed : kind && LOOKS[kind] ? kind : 'default'
  const [s1, s2] = SIDES[main]
  const look = LOOKS[main]
  const h = hash(seed)

  return (
    <div role="img" aria-label={alt} className={clsx('relative overflow-hidden', className)}>
      <svg viewBox="0 0 800 260" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 size-full" aria-hidden>
        <defs>
          <linearGradient id={`cg${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={look.bg[0]} />
            <stop offset="1" stopColor={look.bg[1]} />
          </linearGradient>
          <pattern id={`cp${uid}`} width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(25)">
            <path d="M3 11 q4 -5 8 0 q-4 5 -8 0" fill="#fff" />
          </pattern>
        </defs>
        <rect width="800" height="260" fill={`url(#cg${uid})`} />
        <rect width="800" height="260" fill={`url(#cp${uid})`} opacity={0.07} />
        <g transform={place(170, 150, 1.25, (h % 30) - 15)}>
          <Dish look={LOOKS[s1]} seed={h + 1} />
        </g>
        <g transform={place(650, 110, 1.05, (h % 50) - 25)}>
          <Dish look={LOOKS[s2]} seed={h + 2} />
        </g>
        <g transform={place(420, 140, 1.9, (h % 40) - 20)}>
          <Dish look={look} seed={h} />
        </g>
      </svg>
    </div>
  )
}
