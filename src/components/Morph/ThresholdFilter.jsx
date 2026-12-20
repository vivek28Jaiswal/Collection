/**
 * Global SVG Threshold Filter for gooey liquid morphing effects.
 * Transforms blurred opacity gradients into sharp thresholded liquid contours.
 */
export default function ThresholdFilter() {
  return (
    <svg
      id="filters"
      className="pointer-events-none fixed overflow-hidden select-none"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '1px',
        height: '1px',
        opacity: 0.001,
        pointerEvents: 'none',
        zIndex: -10,
      }}
      aria-hidden="true"
    >
      <defs>
        <filter id="threshold" colorInterpolationFilters="sRGB">
          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values="1 0 0 0 0
                    0 1 0 0 0
                    0 0 1 0 0
                    0 0 0 19 -9"
          />
        </filter>
      </defs>
    </svg>
  )
}
