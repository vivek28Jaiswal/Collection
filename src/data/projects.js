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

export const PROJECTS = [
  {
    id: 'lukas-26',
    title: 'lukas 26',
    description:
      'a bold, interactive portfolio showcasing creative work and digital experiences...',
    url: 'lukas26.vercel.app',
    image: centerProjectImg,
  },
  {
    id: 'kinetix',
    title: 'kinetix studio',
    description:
      'motion-first brand identity and spatial web experience for a design collective...',
    url: 'kinetix.studio',
    image: project1Img,
  },
  {
    id: 'monolith',
    title: 'monolith os',
    description:
      'minimalist productivity interface built around fluid typography and micro-interactions...',
    url: 'monolith-os.app',
    image: project2Img,
  },
  {
    id: 'forma',
    title: 'forma archive',
    description:
      'curated digital exhibition exploring brutalist grid systems and kinetic type...',
    url: 'forma-archive.xyz',
    image: project3Img,
  },
  {
    id: 'echo',
    title: 'echo labs',
    description:
      'experimental audio-visual playground blending webgl shaders with editorial layout...',
    url: 'echolabs.dev',
    image: project4Img,
  },
]
