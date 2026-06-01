import Hero from '@/components/sections/Hero';
import { splitComma } from '@/utils/splitComma';
import About from '@/components/sections/About';
import ProjectsSection from '@/components/sections/Projects';
import Navbar from '@/components/layout/Navbar';
import Contact from '@/components/sections/Contact';
import Preloader from '@/components/ui/Preloader';
import { prisma } from '@/lib/prisma';

const fallbackContact = {
  email: 'alikorogluts@gmail.com',
  github: '#',
  linkedIn: '#',
};

export default async function Page() {
  const projectsData = await prisma.project.findMany({
    orderBy: {
      createdAt: 'desc',
    },
  });

  const bentoData = await prisma.bentoData.findMany({
    orderBy: {
      id: 'asc',
    },
  });

  const siteSettings = await prisma.siteSettings.findFirst();
  const heroTextWriter = siteSettings?.heroTextWriter
    ? splitComma(siteSettings.heroTextWriter)
    : ['Merhaba, Ben Ali Köroğlu'];

  return (
    <main className="h-screen w-full overflow-y-scroll snap-y snap-mandatory scroll-smooth bg-black">
      <Preloader />
      <Navbar />

      <section id="hero" className="h-screen w-full snap-start">
        <Hero
          heroSubtitle={siteSettings?.heroSubtitle}
          heroTitle={siteSettings?.heroTitle}
          heroTextWriter={heroTextWriter}
        />
      </section>

      <section
        id="about"
        className="min-h-screen w-full snap-start md:snap-center flex items-start justify-center pt-28 md:items-center md:pt-0"
      >
        <About bentoData={bentoData} />
      </section>

      <section id="projects" className="h-screen w-full snap-center relative">
        <ProjectsSection
          projectsData={projectsData}
          introMedia={siteSettings?.introMedia}
          introType={siteSettings?.introType}
        />
      </section>

      <section
        id="contact"
        className="h-screen w-full snap-start flex items-start justify-center pt-24 md:items-center md:pt-0"
      >
        <Contact
          contactEmail={siteSettings?.contactEmail ?? fallbackContact.email}
          contactGithub={siteSettings?.contactGithub ?? fallbackContact.github}
          contactLinkedIn={siteSettings?.contactLinkedIn ?? fallbackContact.linkedIn}
        />
      </section>
    </main>
  );
}
