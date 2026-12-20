const ARC_KEYFRAMES = [
  { o: -2.5, x: -76, y: -28, r: 54, s: 0.62, op: 0 },
  { o: -1.0, x: -44, y: -13, r: 34, s: 0.78, op: 1 },
  { o: 0.0, x: 0, y: 0, r: 0, s: 1.0, op: 1 },
  { o: 1.0, x: 44, y: 14, r: -16, s: 0.78, op: 1 },
  { o: 2.5, x: 76, y: 28, r: -34, s: 0.62, op: 0 },
]

function lerp(a, b, t) {
  return a + (b - a) * t
}

/** Shortest signed distance in [-total/2, total/2] for infinite loop wrapping. */
export function getWrappedOffset(index, current, total) {
  let diff = (index - current) % total
  if (diff > total / 2) diff -= total
  if (diff < -total / 2) diff += total
  return diff
}

/** Computes screen-space arc transform for a card at a given wrapped offset. */
export function getCardTransform(offset, vminPx, isCompact = false) {
  const xSpread = isCompact ? 1.24 : 1
  const clamped = Math.max(-2.5, Math.min(2.5, offset))
  let k0 = ARC_KEYFRAMES[0]
  let k1 = ARC_KEYFRAMES[ARC_KEYFRAMES.length - 1]

  for (let i = 0; i < ARC_KEYFRAMES.length - 1; i++) {
    if (clamped >= ARC_KEYFRAMES[i].o && clamped <= ARC_KEYFRAMES[i + 1].o) {
      k0 = ARC_KEYFRAMES[i]
      k1 = ARC_KEYFRAMES[i + 1]
      break
    }
  }

  const span = k1.o - k0.o || 1
  const t = (clamped - k0.o) / span

  return {
    x: lerp(k0.x, k1.x, t) * vminPx * xSpread,
    y: lerp(k0.y, k1.y, t) * vminPx,
    rotate: lerp(k0.r, k1.r, t),
    scale: lerp(k0.s, k1.s, t),
    opacity: lerp(k0.op, k1.op, t),
    zIndex: Math.round(20 - Math.abs(clamped) * 8),
  }
}
