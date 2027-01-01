import Link from "next/link";
import { PROJECTS } from "~/components/projects/project-card";

const LINK =
  "underline decoration-light-gray decoration-2 underline-offset-4 transition-colors hover:text-secondary hover:decoration-secondary";

export function NowBuilding() {
  return (
    <section id='building' className='mx-auto mt-24 w-full max-w-5xl scroll-mt-8 sm:mt-32'>
      <div className='mb-6 flex items-baseline justify-between gap-5'>
        <h2 className='text-xl font-bold tracking-[-0.035em] text-lighter-gray sm:text-2xl'>
          Work
        </h2>
        <Link href='/projects' className='text-sm font-medium text-gray transition-colors hover:text-secondary'>
          View all
        </Link>
      </div>

      <ul className='border-t border-light-gray'>
        {PROJECTS.map((project) => (
          <li
            key={project.href}
            className='group relative grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-1 border-b border-light-gray py-7 md:grid-cols-[13rem_minmax(0,1fr)]'
          >
            <h3 className='text-lg font-semibold leading-7 tracking-[-0.02em] text-lighter-gray sm:leading-8'>
              {project.name}
            </h3>
            <div>
              <p className='text-base leading-7 text-article-color sm:text-lg sm:leading-8'>
                {project.tagline}
              </p>
              <p className='mt-1.5 flex flex-wrap gap-x-5 text-base leading-8 text-gray'>
                {/* The site link covers the whole row, so anywhere on it opens the project. */}
                <a
                  href={project.href}
                  target='_blank'
                  rel='noopener noreferrer'
                  aria-label={`${project.name}, ${project.url}`}
                  className={`${LINK} after:absolute after:inset-0 group-hover:text-secondary group-hover:decoration-secondary`}
                >
                  {project.url}
                </a>
                <a
                  href={project.repo}
                  target='_blank'
                  rel='noopener noreferrer'
                  aria-label={`${project.name} on GitHub`}
                  className={`${LINK} relative z-10`}
                >
                  GitHub
                </a>
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
