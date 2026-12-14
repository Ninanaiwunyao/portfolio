import { Nav } from '@/components/ui/Nav';
import { ProgressRail } from '@/components/ui/ProgressRail';
import { Hero } from '@/components/sections/Hero';
import { ProjectChapter } from '@/components/sections/ProjectChapter';
import { Skills } from '@/components/sections/Skills';
import { Journey } from '@/components/sections/Journey';
import { Contact } from '@/components/sections/Contact';
import { projects } from '@/content/projects';

export default function Page() {
  return (
    <>
      <Nav />
      <ProgressRail />
      <main id="main" tabIndex={-1} className="relative z-10 outline-none">
        <Hero />
        {projects.map((project, i) => (
          <ProjectChapter key={project.id} project={project} index={i} />
        ))}
        <Skills />
        <Journey />
        <Contact />
      </main>
    </>
  );
}
