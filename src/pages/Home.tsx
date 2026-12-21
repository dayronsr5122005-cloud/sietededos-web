import { Hero } from '../sections/Hero'
import { About } from '../sections/About'
import { Lines } from '../sections/Lines'
import { Projects } from '../sections/Projects'
import { OpenSpace } from '../sections/OpenSpace'
import { IdeaBank } from '../sections/IdeaBank'
import { News } from '../sections/News'
import { sections } from '../data/sections'

export function Home() {
  return (
    <>
      <Hero />
      {sections.asociacion && <About />}
      {sections.lineas && <Lines />}
      {sections.proyectos && <Projects />}
      {sections.participa && <OpenSpace />}
      <IdeaBank />
      {sections.actualidad && <News />}
    </>
  )
}
