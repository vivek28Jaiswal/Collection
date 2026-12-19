import { INTRO_LINES } from '../data/projects'

export default function IntroStatement({ textWrapRef, lineFillRefs }) {
  return (
    <div
      ref={textWrapRef}
      className="pointer-events-none absolute inset-0 flex items-center justify-center"
    >
      <div className="flex flex-col items-center px-6 text-center text-xs font-medium leading-[1.12] tracking-tight sm:text-base md:text-lg">
        {INTRO_LINES.map((line, i) => (
          <span key={line} className="relative inline-block whitespace-nowrap text-[#CFCFCF]">
            {line}
            <span
              ref={(el) => {
                lineFillRefs.current[i] = el
              }}
              aria-hidden="true"
              className="absolute inset-0 whitespace-nowrap text-black"
            >
              {line}
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}
