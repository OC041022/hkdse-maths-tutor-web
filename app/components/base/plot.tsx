'use client'

import { useId, useMemo } from 'react'

/**
 * A tiny, dependency-free plotter for the ```plot fenced block.
 *
 * The tutor model emits a JSON *spec* (never SVG, never code) for a straight
 * line, a circle or a parabola; this component validates that spec and draws a
 * static, labelled graph. Anything invalid returns null from
 * `parsePlotSpec`, and the caller shows the raw block as text instead — a bad
 * spec can never break an answer.
 *
 * Kept deliberately small: the graph is a usability aid for HKDSE Core, not a
 * general charting library. See dify/BUILD-LOG.md L25.
 */

export type PlotSpec
  = | { kind: 'line', m: number, c: number, x?: [number, number], label?: string }
    | { kind: 'circle', h: number, k: number, r: number, label?: string }
    | { kind: 'parabola', a: number, b: number, c: number, x?: [number, number], label?: string }

const LIMIT = 1e6
const MAX_SPAN = 200
const MAX_LABEL = 120

const VIEW_W = 560
const VIEW_H = 380
const PAD = { top: 18, right: 18, bottom: 34, left: 44 }
const PLOT_W = VIEW_W - PAD.left - PAD.right
const PLOT_H = VIEW_H - PAD.top - PAD.bottom

function num(value: unknown): number | null {
  const n
    = typeof value === 'number'
      ? value
      : typeof value === 'string' && value.trim() !== ''
        ? Number(value)
        : NaN
  if (!Number.isFinite(n) || Math.abs(n) > LIMIT) { return null }
  return n
}

function domain(value: unknown): [number, number] | undefined {
  if (!Array.isArray(value) || value.length !== 2) { return undefined }
  const a = num(value[0])
  const b = num(value[1])
  if (a === null || b === null || a >= b || b - a > MAX_SPAN) { return undefined }
  return [a, b]
}

function label(value: unknown): string | undefined {
  if (typeof value !== 'string') { return undefined }
  const cleaned = value.replace(/\s+/g, ' ').trim()
  if (!cleaned || cleaned.length > MAX_LABEL) { return undefined }
  return cleaned
}

/** Parse the body of a ```plot block. Returns null when the spec is unusable. */
export function parsePlotSpec(raw: string): PlotSpec | null {
  let parsed: unknown
  try {
    parsed = JSON.parse(raw.trim())
  } catch {
    return null
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) { return null }
  const spec = parsed as Record<string, unknown>
  const name = label(spec.label)

  if (spec.kind === 'line') {
    const m = num(spec.m)
    const c = num(spec.c)
    if (m === null || c === null) { return null }
    return { kind: 'line', m, c, x: domain(spec.x), label: name }
  }

  if (spec.kind === 'circle') {
    const h = num(spec.h)
    const k = num(spec.k)
    const r = num(spec.r)
    if (h === null || k === null || r === null || r <= 0 || r > 1000) { return null }
    return { kind: 'circle', h, k, r, label: name }
  }

  if (spec.kind === 'parabola') {
    const a = num(spec.a)
    const b = num(spec.b)
    const c = num(spec.c)
    if (a === null || b === null || c === null || a === 0) { return null }
    return { kind: 'parabola', a, b, c, x: domain(spec.x), label: name }
  }

  return null
}

function niceStep(span: number): number {
  const raw = span / 8
  if (!Number.isFinite(raw) || raw <= 0) { return 1 }
  const power = 10 ** Math.floor(Math.log10(raw))
  const n = raw / power
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * power
}

function ticks(lo: number, hi: number, step: number): number[] {
  const out: number[] = []
  const first = Math.ceil(lo / step) * step
  for (let i = 0; i < 100; i++) {
    const value = first + i * step
    if (value > hi + step * 1e-9) { break }
    out.push(Math.abs(value) < step * 1e-9 ? 0 : value)
  }
  return out
}

function fmt(value: number, step: number): string {
  if (Math.abs(value) < step * 1e-9) { return '0' }
  const decimals = step < 1 ? Math.min(6, Math.max(0, Math.ceil(-Math.log10(step)))) : 0
  return Number(value.toFixed(decimals)).toString()
}

/** `1x` -> `x`, `-1x` -> `-x`, `0.5x` -> `0.5x`. */
function coef(value: number, variable: string): string {
  if (value === 1) { return variable }
  if (value === -1) { return `-${variable}` }
  return `${fmt(value, 0.01)}${variable}`
}

/** The signed constant tail of a polynomial: ` + 3`, ` - 2`, or nothing. */
function term(value: number): string {
  if (value === 0) { return '' }
  return ` ${value < 0 ? '-' : '+'} ${fmt(Math.abs(value), 0.01)}`
}

interface Bounds {
  x0: number
  x1: number
  y0: number
  y1: number
}

function bounds(spec: PlotSpec): Bounds {
  if (spec.kind === 'circle') {
    const pad = Math.max(spec.r * 0.15, 1)
    return {
      x0: spec.h - spec.r - pad,
      x1: spec.h + spec.r + pad,
      y0: spec.k - spec.r - pad,
      y1: spec.k + spec.r + pad,
    }
  }

  const [x0, x1] = spec.x ?? [-5, 5]
  const ys: number[] = []
  if (spec.kind === 'line') {
    ys.push(spec.m * x0 + spec.c, spec.m * x1 + spec.c)
  } else {
    for (let i = 0; i <= 240; i++) {
      const x = x0 + ((x1 - x0) * i) / 240
      ys.push(spec.a * x * x + spec.b * x + spec.c)
    }
  }

  let y0 = Math.min(...ys)
  let y1 = Math.max(...ys)
  if (y0 > 0) { y0 = 0 }
  if (y1 < 0) { y1 = 0 }
  if (!Number.isFinite(y0) || !Number.isFinite(y1) || y1 - y0 < 1e-9) {
    const m = Math.max(Math.abs(y0), 1)
    y0 -= m
    y1 += m
  }
  return { x0, x1, y0, y1 }
}

function pad(b: Bounds, equal: boolean): Bounds {
  const xPad = (b.x1 - b.x0) * 0.04
  const yPad = (b.y1 - b.y0) * 0.08
  let { x0, x1, y0, y1 } = {
    x0: b.x0 - xPad,
    x1: b.x1 + xPad,
    y0: b.y0 - yPad,
    y1: b.y1 + yPad,
  }

  if (equal) {
    // A circle must look circular: match units-per-pixel on both axes.
    const ux = (x1 - x0) / PLOT_W
    const uy = (y1 - y0) / PLOT_H
    const unit = Math.max(ux, uy)
    const cx = (x0 + x1) / 2
    const cy = (y0 + y1) / 2
    const halfX = (unit * PLOT_W) / 2
    const halfY = (unit * PLOT_H) / 2
    x0 = cx - halfX
    x1 = cx + halfX
    y0 = cy - halfY
    y1 = cy + halfY
  }

  return { x0, x1, y0, y1 }
}

interface Scene {
  x0: number
  x1: number
  y0: number
  y1: number
  xTicks: number[]
  yTicks: number[]
  xStep: number
  yStep: number
  sx: (x: number) => number
  sy: (y: number) => number
  path?: string
}

function scene(spec: PlotSpec): Scene {
  const b = pad(bounds(spec), spec.kind === 'circle')
  const { x0, x1, y0, y1 } = b
  const sx = (x: number) => PAD.left + ((x - x0) / (x1 - x0)) * PLOT_W
  const sy = (y: number) => PAD.top + ((y1 - y) / (y1 - y0)) * PLOT_H
  const xStep = niceStep(x1 - x0)
  const yStep = niceStep(y1 - y0)

  let path: string | undefined
  if (spec.kind === 'line') {
    path = `M${sx(x0).toFixed(2)},${sy(spec.m * x0 + spec.c).toFixed(2)} L${sx(x1).toFixed(2)},${sy(spec.m * x1 + spec.c).toFixed(2)}`
  } else if (spec.kind === 'parabola') {
    const parts: string[] = []
    for (let i = 0; i <= 240; i++) {
      const x = x0 + ((x1 - x0) * i) / 240
      const y = spec.a * x * x + spec.b * x + spec.c
      parts.push(`${i === 0 ? 'M' : 'L'}${sx(x).toFixed(2)},${sy(y).toFixed(2)}`)
    }
    path = parts.join(' ')
  }

  return {
    x0,
    x1,
    y0,
    y1,
    xTicks: ticks(x0, x1, xStep),
    yTicks: ticks(y0, y1, yStep),
    xStep,
    yStep,
    sx,
    sy,
    path,
  }
}

export function Plot({ spec }: { spec: PlotSpec }) {
  const rawId = useId()
  const clipId = `plot-clip-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`
  const s = useMemo(() => scene(spec), [spec])

  const xAxisY = s.y0 <= 0 && s.y1 >= 0 ? s.sy(0) : PAD.top + PLOT_H
  const yAxisX = s.x0 <= 0 && s.x1 >= 0 ? s.sx(0) : PAD.left
  const originVisible = s.x0 <= 0 && s.x1 >= 0 && s.y0 <= 0 && s.y1 >= 0

  const marker
    = spec.kind === 'line'
      ? originVisible
        ? { x: 0, y: spec.c, text: `(0, ${fmt(spec.c, 0.01)})` }
        : null
      : spec.kind === 'circle'
        ? { x: spec.h, y: spec.k, text: `(${fmt(spec.h, 0.01)}, ${fmt(spec.k, 0.01)})` }
        : (() => {
          const x = -spec.b / (2 * spec.a)
          const y = spec.a * x * x + spec.b * x + spec.c
          return { x, y, text: `(${fmt(x, 0.01)}, ${fmt(y, 0.01)})` }
        })()

  const markerX = marker ? s.sx(marker.x) : 0
  const markerY = marker ? s.sy(marker.y) : 0
  const markerInside
    = marker !== null
      && markerX >= PAD.left
      && markerX <= PAD.left + PLOT_W
      && markerY >= PAD.top
      && markerY <= PAD.top + PLOT_H

  const caption
    = spec.label
      ?? (spec.kind === 'line'
        ? spec.m === 0
          ? `y = ${fmt(spec.c, 0.01)}`
          : `y = ${coef(spec.m, 'x')}${term(spec.c)}`
        : spec.kind === 'circle'
          ? `${spec.h === 0 ? 'x^2' : `(x ${spec.h < 0 ? '+' : '-'} ${fmt(Math.abs(spec.h), 0.01)})^2`} + ${spec.k === 0 ? 'y^2' : `(y ${spec.k < 0 ? '+' : '-'} ${fmt(Math.abs(spec.k), 0.01)})^2`} = ${fmt(spec.r * spec.r, 0.01)}`
          : `y = ${coef(spec.a, 'x^2')}${spec.b === 0 ? '' : ` ${spec.b < 0 ? '-' : '+'} ${coef(Math.abs(spec.b), 'x')}`}${term(spec.c)}`)

  return (
    <figure className="my-3 overflow-hidden rounded-xl border border-[#2a2a31] bg-[#1b1b21] px-2 pb-2 pt-3">
      <svg
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        className="mx-auto block h-auto w-full max-w-[560px]"
        role="img"
        aria-label={`Graph of ${caption}`}
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={PAD.left} y={PAD.top} width={PLOT_W} height={PLOT_H} />
          </clipPath>
        </defs>

        <rect
          x={PAD.left}
          y={PAD.top}
          width={PLOT_W}
          height={PLOT_H}
          fill="none"
          stroke="#27272a"
        />

        {s.xTicks.map(v => (
          <line
            key={`gx-${v}`}
            x1={s.sx(v)}
            y1={PAD.top}
            x2={s.sx(v)}
            y2={PAD.top + PLOT_H}
            stroke="#3f3f46"
            strokeWidth={1}
            opacity={0.55}
          />
        ))}
        {s.yTicks.map(v => (
          <line
            key={`gy-${v}`}
            x1={PAD.left}
            y1={s.sy(v)}
            x2={PAD.left + PLOT_W}
            y2={s.sy(v)}
            stroke="#3f3f46"
            strokeWidth={1}
            opacity={0.55}
          />
        ))}

        <line
          x1={PAD.left}
          y1={xAxisY}
          x2={PAD.left + PLOT_W}
          y2={xAxisY}
          stroke="#a1a1aa"
          strokeWidth={1.4}
        />
        <line
          x1={yAxisX}
          y1={PAD.top}
          x2={yAxisX}
          y2={PAD.top + PLOT_H}
          stroke="#a1a1aa"
          strokeWidth={1.4}
        />

        {s.xTicks.map(v => (
          <text
            key={`tx-${v}`}
            x={s.sx(v)}
            y={PAD.top + PLOT_H + 16}
            fill="#a1a1aa"
            fontSize={10}
            textAnchor="middle"
          >
            {fmt(v, s.xStep)}
          </text>
        ))}
        {s.yTicks.map(v =>
          v === 0
            ? null
            : (
              <text
                key={`ty-${v}`}
                x={PAD.left - 8}
                y={s.sy(v)}
                fill="#a1a1aa"
                fontSize={10}
                textAnchor="end"
                dominantBaseline="middle"
              >
                {fmt(v, s.yStep)}
              </text>
            ),
        )}

        <text x={PAD.left + PLOT_W} y={xAxisY - 6} fill="#a1a1aa" fontSize={11} textAnchor="end">
          x
        </text>
        <text x={yAxisX + 6} y={PAD.top + 10} fill="#a1a1aa" fontSize={11}>
          y
        </text>

        <g clipPath={`url(#${clipId})`}>
          {spec.kind === 'circle'
            ? (
              <circle
                cx={s.sx(spec.h)}
                cy={s.sy(spec.k)}
                r={(spec.r / (s.x1 - s.x0)) * PLOT_W}
                fill="#60a5fa"
                fillOpacity={0.12}
                stroke="#60a5fa"
                strokeWidth={2.5}
              />
            )
            : (
              <path d={s.path} fill="none" stroke="#60a5fa" strokeWidth={2.5} strokeLinecap="round" />
            )}
        </g>

        {markerInside && marker && (
          <>
            <circle cx={markerX} cy={markerY} r={3.5} fill="#fbbf24" stroke="#1b1b21" strokeWidth={1.5} />
            <text
              x={markerX + 7}
              y={markerY - 7}
              fill="#fbbf24"
              fontSize={10}
              textAnchor="start"
            >
              {marker.text}
            </text>
          </>
        )}
      </svg>
      <figcaption className="mt-1 text-center font-mono text-xs text-zinc-400">{caption}</figcaption>
    </figure>
  )
}
