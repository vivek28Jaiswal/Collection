export default function Header({ headerRef, readyRef, selectedRef, yearRef }) {
  return (
    <header
      ref={headerRef}
      className="pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between px-5 py-4 sm:px-7 sm:py-5"
    >
      <div className="relative">
        <h1
          ref={readyRef}
          className="whitespace-nowrap text-3xl font-bold uppercase leading-none tracking-tight text-black sm:text-4xl md:text-5xl"
        >
          READY TO EXPLORE?
        </h1>

        <div ref={selectedRef} className="absolute left-0 top-0 whitespace-nowrap opacity-0">
          <h1 className="text-3xl font-bold uppercase leading-none tracking-tight text-black sm:text-4xl md:text-5xl">
            SELECTED WORK
          </h1>
          <p className="mt-1 text-base font-medium tracking-tight text-black sm:text-lg md:text-xl">
            a collection of things i&apos;ve made.
          </p>
        </div>
      </div>

      <span
        ref={yearRef}
        className="text-3xl font-bold leading-none tracking-tight text-black opacity-0 sm:text-4xl md:text-5xl"
      >
        2026
      </span>
    </header>
  )
}
