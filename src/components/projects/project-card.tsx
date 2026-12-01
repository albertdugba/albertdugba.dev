import Image from "next/image";

export type Project = {
  name: string;
  href: string;
  url: string;
  showUrl?: boolean;
  category: "product" | "developer-tool";
  /** Short line shown under the name. */
  tagline: string;
  screenshot: { src: string; width: number; height: number };
  resources?: { label: string; href: string }[];
};

/** Add a project here and it gets its own tile on the homepage and the Work page. */
export const PROJECTS: Project[] = [
  {
    name: "Remold UI",
    href: "https://remoldui.xyz",
    url: "remoldui.xyz",
    category: "developer-tool",
    tagline: "AI-ready interactive UI components and animation tooling for morphs, canvas, and particles",
    screenshot: { src: "/projects/remold-ui.png", width: 1200, height: 630 },
    resources: [
      { label: "@remold-ui/react", href: "https://www.npmjs.com/package/@remold-ui/react" },
      { label: "@remold-ui/core", href: "https://www.npmjs.com/package/@remold-ui/core" },
      { label: "@remold-ui/dom", href: "https://www.npmjs.com/package/@remold-ui/dom" },
      { label: "@remold-ui/morph", href: "https://www.npmjs.com/package/@remold-ui/morph" },
      { label: "@remold-ui/canvas", href: "https://www.npmjs.com/package/@remold-ui/canvas" },
    ],
  },
];

/**
 * Product preview on a consistent widescreen canvas, with name, URL and
 * tagline below. Static: no hover motion.
 */
export function ProjectCard({
  project,
  compact = false,
}: {
  project: Project;
  /** Small blog-card size, used on the homepage. */
  compact?: boolean;
}) {
  return (
    <article>
      <a
        href={project.href}
        target='_blank'
        rel='noopener noreferrer'
        aria-label={`${project.name}: ${project.tagline} (opens ${project.url})`}
        className='group block rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary'
      >
        <div className={`relative aspect-[16/9] overflow-hidden bg-lightest-gray ${compact ? "rounded-md" : "rounded-xl"}`}>
          <Image
            src={project.screenshot.src}
            alt=''
            fill
            sizes={compact ? "(min-width: 1024px) 19rem, (min-width: 640px) 50vw, 100vw" : "(min-width: 640px) 36rem, 100vw"}
            className='object-cover object-center'
          />
        </div>

        <div className={`${compact ? "mt-2" : "mt-4"} flex items-baseline justify-between gap-4`}>
          <p className='text-[1.05rem] font-semibold tracking-[-0.01em] text-lighter-gray'>{project.name}</p>
          {project.showUrl !== false && <p className='text-sm text-gray'>{project.url}</p>}
        </div>
        <p className='mt-1 text-sm text-gray'>{project.tagline}</p>
      </a>

    </article>
  );
}

/**
 * Two aligned columns, collapsing to one column on phones. Items alternate
 * left/right so the order still reads top-to-bottom.
 */
export function ProjectGrid({ projects = PROJECTS }: { projects?: Project[] }) {
  const left = projects.filter((_, i) => i % 2 === 0);
  const right = projects.filter((_, i) => i % 2 === 1);

  return (
    <div className='grid grid-cols-[minmax(0,1fr)] gap-12 sm:grid-cols-2 sm:gap-8 lg:gap-12'>
      <ul className={`flex min-w-0 flex-col gap-12 lg:gap-16 ${right.length === 0 ? "sm:col-span-2" : ""}`}>
        {left.map((project) => (
          <li key={project.href}>
            <ProjectCard project={project} />
          </li>
        ))}
      </ul>
      {right.length > 0 && (
        <ul className='flex min-w-0 flex-col gap-12 lg:gap-16'>
          {right.map((project) => (
            <li key={project.href}>
              <ProjectCard project={project} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Homepage version: a lightweight text list that points to the full Work page. */
export function CompactProjectList({ projects = PROJECTS }: { projects?: Project[] }) {
  return (
    <ul className='max-w-4xl border-t border-light-gray'>
      {projects.map((project, index) => (
        <li key={project.href} className='border-b border-light-gray last:border-b-0'>
          <a
            href={project.href}
            target='_blank'
            rel='noopener noreferrer'
            aria-label={`${project.name}: ${project.tagline} (opens ${project.url})`}
            className='group relative grid grid-cols-[2rem_minmax(0,1fr)] gap-x-4 overflow-hidden px-1 py-4 transition-colors hover:bg-lightest-gray focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-x-6 sm:py-5'
          >
            <span className='pt-1 text-xs font-medium tracking-[0.16em] text-gray'>
              {String(index + 1).padStart(2, "0")}
            </span>
            <div className='relative'>
              <p className='text-xl font-semibold tracking-[-0.025em] text-lighter-gray transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0 sm:text-2xl'>
                {project.name}
                {project.showUrl !== false && (
                  <span className='ml-3 align-middle text-sm font-normal tracking-normal text-gray'>{project.url}</span>
                )}
              </p>
              <p className='mt-1 max-w-xl text-sm leading-6 text-gray sm:text-base'>{project.tagline}</p>
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}
