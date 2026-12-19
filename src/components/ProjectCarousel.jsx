import ClothImage from './ClothImage'
import { PROJECTS } from '../data/projects'

export default function ProjectCarousel({
  carouselWrapRef,
  cardRefs,
  cardMotionRef,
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
          className="absolute w-[30vmin] max-w-[270px] min-w-[180px] cursor-pointer"
        >
          <ClothImage
            src={project.image}
            alt={project.title}
            motionRef={cardMotionRef}
            index={idx}
          />

          <div className="mt-2.5 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-sm font-bold tracking-tight text-black sm:text-base">
                {project.title}
              </h2>
              <p className="mt-1 line-clamp-2 text-[11px] font-medium leading-[1.2] text-black/80 sm:text-xs">
                {project.description}
              </p>
            </div>

            <a
              href={`https://${project.url}`}
              target="_blank"
              rel="noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="shrink-0 text-[11px] font-medium text-[#0066FF] hover:underline sm:text-xs"
            >
              {project.url}
            </a>
          </div>
        </article>
      ))}
    </div>
  )
}
