import { ArrowUpRight } from '@phosphor-icons/react'
import ClothImage from './ClothImage'
import { PROJECTS } from '../data/projects'

export default function ProjectCarousel({
  carouselWrapRef,
  cardRefs,
  cardMotionRef,
  paused = false,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onCardClick,
}) {
  return (
    <div
      ref={carouselWrapRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className="absolute inset-0 flex touch-none cursor-grab items-center justify-center opacity-0 active:cursor-grabbing"
    >
      {PROJECTS.map((project, idx) => (
        <article
          key={project.id}
          ref={(el) => {
            cardRefs.current[idx] = el
          }}
          onClick={() => onCardClick(idx)}
          className="absolute w-[38vmin] min-w-[145px] max-w-[210px] cursor-pointer sm:w-[30vmin] sm:min-w-[180px] sm:max-w-[270px]"
        >
          <ClothImage
            src={project.image}
            alt={project.title}
            motionRef={cardMotionRef}
            index={idx}
            paused={paused}
          />

          <div className="mt-2 flex flex-col gap-1 sm:mt-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
            <div className="min-w-0">
              <h2 className="truncate text-xs font-bold tracking-tight text-black sm:text-base">
                {project.title}
              </h2>
              <p className="mt-0.5 line-clamp-2 text-[10px] font-medium leading-[1.25] text-black/80 sm:mt-1 sm:text-xs sm:leading-[1.2]">
                {project.description}
              </p>
            </div>

            <a
              href={`https://${project.url}`}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex shrink-0 items-center gap-0.5 text-[10px] font-medium text-[#0066FF] hover:underline sm:text-xs"
            >
              visit
              <ArrowUpRight size={12} weight="bold" aria-hidden="true" />
            </a>
          </div>
        </article>
      ))}
    </div>
  )
}
