import centerProjectImg from '../../imgs/centerproject.png'
import project1Img from '../../imgs/project1poster.png'
import project2Img from '../../imgs/project2poster.png'
import project3Img from '../../imgs/project3poster.png'
import project4Img from '../../imgs/project4poster.png'

export const INTRO_LINES = [
  'a mix of digital experiences,',
  'experiments, and ideas brought to life',
  'through design and development.',
]

export const SOCIAL_LINKS = [
  { label: 'insta', href: 'https://www.instagram.com/vivekvisualss' },
  { label: 'behance', href: 'https://www.instagram.com/vivekvisualss' },
  { label: 'linkedin', href: 'https://www.instagram.com/vivekvisualss' },
]

export const PROJECTS = [
  {
    id: 'lukas-26',
    title: 'Lukas 26',
    description:
      'a bold, interactive portfolio showcasing creative work and digital experiences...',
    url: 'lukas26.vercel.app',
    image: project2Img,
    secondaryImage: project1Img,
    overview:
      'a bold, interactive portfolio showcasing creative work and digital experiences, blending thoughtful design, playful interactions, and modern technology to bring ideas to life. from carefully crafted interfaces to immersive web experiences, each project reflects a unique approach to creativity, problem-solving, and visual storytelling.',
    details: {
      role: 'design & development',
      category: 'portfolio website',
      year: '2026',
      type: 'personal project',
      techStack: 'react, javascript, tailwind css, gsap',
    },
    creativeDirection:
      'a minimal yet expressive visual language combining bold typography, immersive visuals, and carefully crafted layouts.',
    experienceInteraction:
      'smooth transitions, playful animations, and interactive elements create a more engaging way to explore the work.',
    finalOutcome:
      'a distinctive digital portfolio bringing design, creativity, and development together into one cohesive experience.',
  },
  {
    id: 'vivek-visuals',
    title: 'Vivek Visuals',
    description:
      'motion-first visual portfolio & creative showcase built around fluid storytelling...',
    url: 'vivekvisualss.vercel.app',
    image: project1Img,
    secondaryImage: project2Img,
    overview:
      'a curated visual portfolio for vivek visuals, designed to frame photography, direction, and motion studies inside a clean, distraction-free editorial canvas with tactile transitions.',
    details: {
      role: 'design & frontend development',
      category: 'visual portfolio',
      year: '2026',
      type: 'creative showcase',
      techStack: 'react, tailwind css, gsap, lenis',
    },
    creativeDirection:
      'high-contrast monochrome typography paired with full-bleed imagery and calm, gallery-inspired negative space.',
    experienceInteraction:
      'fluid scroll pacing and subtle hover micro-interactions let each visual piece breathe without overwhelming the viewer.',
    finalOutcome:
      'an expressive yet disciplined portfolio that highlights visual craft and directs attention straight to the work.',
  },
  {
    id: 'the-poster-club',
    title: 'The Poster Club',
    description:
      'curated digital poster gallery celebrating brutalist grids, typography & print culture...',
    url: 'theposterclub.vercel.app',
    image: centerProjectImg,
    secondaryImage: project3Img,
    overview:
      'an interactive online gallery and poster showcase inspired by modern print studios. designed to let visitors browse, inspect, and collect limited-edition graphic works with a tactile web feel.',
    details: {
      role: 'ui design & engineering',
      category: 'digital gallery / e-commerce',
      year: '2026',
      type: 'editorial concept',
      techStack: 'react, tailwind css, gsap, webgl',
    },
    creativeDirection:
      'clean Swiss grid structure with crisp poster framing, sharp typographic hierarchy, and restrained color accents.',
    experienceInteraction:
      'smooth gallery browsing, responsive card transitions, and cloth-inspired image motion mimic handling real paper prints.',
    finalOutcome:
      'a refined digital print room that turns browsing posters online into an engaging, gallery-like experience.',
  },
  {
    id: 'forma-archive',
    title: 'Forma Archive',
    description:
      'curated digital exhibition exploring brutalist grid systems and kinetic type...',
    url: 'theposterclub.vercel.app',
    image: project3Img,
    secondaryImage: project4Img,
    overview:
      'an interactive archive cataloging contemporary poster design, brutalist web layouts, and kinetic typography experiments in an infinite circular gallery.',
    details: {
      role: 'design & creative coding',
      category: 'digital exhibition',
      year: '2026',
      type: 'editorial experiment',
      techStack: 'react, webgl2, gsap, tailwind css',
    },
    creativeDirection:
      'raw poster proportions framed inside clean geometric boundaries with sharp typographic hierarchy.',
    experienceInteraction:
      'infinite orbital browsing and tactile image distortion invite unhurried exploration.',
    finalOutcome:
      'a living digital catalog that treats browser-based archiving like a physical gallery space.',
  },
  {
    id: 'sf16',
    title: 'SF16',
    description:
      'high-speed formula 1 interactive experience blending telemetry visuals & bold motion...',
    url: 'fone-theta.vercel.app',
    image: project4Img,
    secondaryImage: centerProjectImg,
    overview:
      'an adrenaline-driven formula 1 web experience built around speed, precision aerodynamics, and bold motorsport editorial design. crafted to capture the intensity of race weekend through kinetic typography and responsive motion.',
    details: {
      role: 'creative direction & development',
      category: 'motorsport interactive web',
      year: '2026',
      type: 'passion project',
      techStack: 'react, tailwind css, gsap, lenis',
    },
    creativeDirection:
      'racing-inspired contrast, sharp red and monochrome accents, and telemetry-styled layouts that feel fast even at rest.',
    experienceInteraction:
      'snappy scroll choreography, reactive transitions, and dynamic pacing mirror the precision of an f1 lap.',
    finalOutcome:
      'a high-impact motorsport showcase delivering speed, clarity, and interactive energy in every scroll.',
  },
]
