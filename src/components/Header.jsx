import MorphRevealText from './Morph/MorphRevealText'

export default function Header({
  headerRef,
  readyRef,
  selectedRef,
  yearRef,
  selectedVisible = false,
  activeDetailProject = null,
  detailReady = false,
}) {
  const isDetailOpen = Boolean(activeDetailProject)
  const titleText = activeDetailProject ? activeDetailProject.title : 'SELECTED WORK'
  const subtitleText = activeDetailProject
    ? activeDetailProject.details.role
    : "a collection of things i've made."
  const yearText = activeDetailProject ? activeDetailProject.details.year : '2026'
  const morphActive = selectedVisible || isDetailOpen
  const morphKey = detailReady
    ? `detail-${activeDetailProject?.id}`
    : selectedVisible && !isDetailOpen
      ? 'selected-work'
      : 'idle'

  return (
    <header
      ref={headerRef}
      className={`pointer-events-none inset-x-0 top-0 z-30 flex items-start justify-between px-5 py-4 sm:px-7 sm:py-5 ${
        isDetailOpen ? 'absolute' : 'fixed'
      }`}
    >
      <div className="relative">
        <h1
          ref={readyRef}
          className={`whitespace-nowrap text-xl font-bold uppercase leading-none tracking-tight text-black sm:text-4xl md:text-5xl ${
            isDetailOpen ? 'hidden' : ''
          }`}
        >
          <MorphRevealText triggerKey="ready" duration={1.15} startFraction={0.08}>
            READY TO EXPLORE?
          </MorphRevealText>
        </h1>

        <div
          ref={selectedRef}
          className={`whitespace-nowrap ${
            isDetailOpen
              ? 'relative !opacity-100 !transform-none'
              : 'absolute left-0 top-0 opacity-0'
          }`}
        >
          <h1 className="text-xl font-bold uppercase leading-none tracking-tight text-black sm:text-4xl md:text-5xl">
            <MorphRevealText
              triggerKey={morphKey}
              enabled={morphActive}
              duration={0.95}
              startFraction={0.12}
            >
              {titleText}
            </MorphRevealText>
          </h1>
          <p className="mt-1 text-xs font-medium tracking-tight text-black sm:text-lg md:text-xl">
            <MorphRevealText
              triggerKey={morphKey}
              enabled={morphActive}
              duration={0.95}
              delay={0.05}
              startFraction={0.12}
            >
              {subtitleText}
            </MorphRevealText>
          </p>
        </div>
      </div>

      <span
        ref={yearRef}
        className={`text-xl font-bold leading-none tracking-tight text-black sm:text-4xl md:text-5xl ${
          isDetailOpen ? '!opacity-100 !transform-none' : 'opacity-0'
        }`}
      >
        <MorphRevealText
          triggerKey={morphKey}
          enabled={morphActive}
          duration={0.95}
          delay={0.06}
          startFraction={0.12}
        >
          {yearText}
        </MorphRevealText>
      </span>
    </header>
  )
}
