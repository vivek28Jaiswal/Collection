import { ArrowUpRight, ArrowUUpLeft } from '@phosphor-icons/react'
import { SOCIAL_LINKS } from '../data/projects'
import MorphRevealText from './Morph/MorphRevealText'

export default function ProjectDetail({ project, detailRef, onClose }) {
  if (!project) return null

  return (
    <>
      <div
        ref={detailRef}
        className="relative z-20 min-h-dvh w-full bg-white opacity-0"
      >
        <div className="mx-auto max-w-[560px] px-5 pt-24 pb-24 sm:px-6 sm:pt-32">
        {/* Two-image showcase grid */}
        <div className="grid grid-cols-2 gap-2">
          <div className="aspect-square overflow-hidden bg-[#f4f4f4]">
            <img
              src={project.image}
              alt={project.title}
              className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
            />
          </div>
          <div className="aspect-square overflow-hidden bg-[#f4f4f4]">
            <img
              src={project.secondaryImage}
              alt={`${project.title} preview`}
              className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
            />
          </div>
        </div>

        {/* Title & live link */}
        <div className="mt-4">
          <h2 className="text-base font-bold leading-tight tracking-tight text-black sm:text-lg">
            <MorphRevealText triggerKey={project.id} delay={0.1} duration={0.85} startFraction={0.12}>
              {project.title}
            </MorphRevealText>
          </h2>
          <a
            href={`https://${project.url}`}
            target="_blank"
            rel="noreferrer"
            className="mt-0.5 inline-flex items-center gap-0.5 text-xs font-medium text-[#0066FF] hover:underline"
          >
            visit
            <ArrowUpRight size={13} weight="bold" aria-hidden="true" />
          </a>
        </div>

        {/* Overview */}
        <p className="mt-3 text-xs font-medium leading-[1.45] text-black/75 sm:text-[13px]">
          {project.overview}
        </p>

        {/* Project Details */}
        <section className="mt-5">
          <h3 className="text-sm font-bold tracking-tight text-black sm:text-base">
            project details
          </h3>
          <ul className="mt-1.5 space-y-0.5 text-xs font-medium leading-[1.4] text-black/75 sm:text-[13px]">
            <li>
              <span className="font-bold text-black">role:</span> {project.details.role}
            </li>
            <li>
              <span className="font-bold text-black">category:</span> {project.details.category}
            </li>
            <li>
              <span className="font-bold text-black">year:</span> {project.details.year}
            </li>
            <li>
              <span className="font-bold text-black">type:</span> {project.details.type}
            </li>
            <li>
              <span className="font-bold text-black">tech stack:</span> {project.details.techStack}
            </li>
          </ul>
        </section>

        {/* Creative Direction */}
        <section className="mt-5">
          <h3 className="text-sm font-bold tracking-tight text-black sm:text-base">
            creative direction
          </h3>
          <p className="mt-1 text-xs font-medium leading-[1.45] text-black/75 sm:text-[13px]">
            {project.creativeDirection}
          </p>
        </section>

        {/* Experience & Interaction */}
        <section className="mt-5">
          <h3 className="text-sm font-bold tracking-tight text-black sm:text-base">
            experience &amp; interaction
          </h3>
          <p className="mt-1 text-xs font-medium leading-[1.45] text-black/75 sm:text-[13px]">
            {project.experienceInteraction}
          </p>
        </section>

        {/* Final Outcome */}
        <section className="mt-5">
          <h3 className="text-sm font-bold tracking-tight text-black sm:text-base">
            final outcome
          </h3>
          <p className="mt-1 text-xs font-medium leading-[1.45] text-black/75 sm:text-[13px]">
            {project.finalOutcome}
          </p>
        </section>

        {/* Let's Connect */}
        <section className="mt-5">
          <h3 className="text-sm font-bold tracking-tight text-black sm:text-base">
            let&apos;s connect
          </h3>
          <p className="mt-1 text-xs font-medium leading-[1.45] text-black/75 sm:text-[13px]">
            enjoyed exploring my work? let&apos;s connect, share ideas, or collaborate on something interesting.
          </p>
          <div className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#0066FF]">
            {SOCIAL_LINKS.map((link, i) => (
              <span key={link.label} className="inline-flex items-center gap-1.5">
                <a
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:underline"
                >
                  {link.label}
                </a>
                {i < SOCIAL_LINKS.length - 1 && (
                  <span className="text-black/40" aria-hidden="true">
                    |
                  </span>
                )}
              </span>
            ))}
          </div>
        </section>
      </div>
      </div>

      {/* Bottom-right green circular back button (viewport-fixed) */}
      <button
        type="button"
        onClick={onClose}
        aria-label="Back to projects"
        className="fixed bottom-5 right-5 z-40 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-[#01CC60] text-white shadow-md transition-transform hover:scale-105 active:scale-95 sm:bottom-7 sm:right-7"
      >
        <ArrowUUpLeft size={20} weight="bold" aria-hidden="true" />
      </button>
    </>
  )
}
