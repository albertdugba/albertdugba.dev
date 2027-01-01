import Image from "next/image";

export type Project = {
  name: string;
  href: string;
  url: string;
  repo: string;
  category: "product" | "developer-tool";
  /** One line for the homepage list. */
  tagline: string;
  /** Homepage screenshot, 2000x1250. */
  screenshot: string;
  icon: string;
  resources?: { label: string; href: string }[];
};

/** Shown on the homepage and the Work page. */
export const PROJECTS: Project[] = [
  {
    name: "PlacesGH",
    href: "https://placesgh.dev",
    url: "placesgh.dev",
    repo: "https://github.com/albertdugba/placesgh",
    category: "developer-tool",
    tagline: "A free, open API for over 21,000 places in Ghana.",
    screenshot: "/projects/placesgh.jpg",
    icon: "/projects/placesgh-icon.svg",
    resources: [{ label: "@placesgh/sdk", href: "https://www.npmjs.com/package/@placesgh/sdk" }],
  },
  {
    name: "The Engineering Index",
    href: "https://engineeringindex.dev",
    url: "engineeringindex.dev",
    repo: "https://github.com/albertdugba/the-engineering-index",
    category: "product",
    tagline: "Engineering write-ups from company blogs, with summaries and key lessons.",
    screenshot: "/projects/engineering-index.jpg",
    icon: "/projects/engineering-index-icon.svg",
  },
  {
    name: "Remold UI",
    href: "https://remoldui.xyz",
    url: "remoldui.xyz",
    repo: "https://github.com/albertdugba/remold-ui",
    category: "developer-tool",
    tagline: "Animated React components you copy into your app.",
    screenshot: "/projects/remold-ui-home.jpg",
    icon: "/projects/remold-ui-icon.svg",
    resources: [
      { label: "@remold-ui/react", href: "https://www.npmjs.com/package/@remold-ui/react" },
      { label: "@remold-ui/core", href: "https://www.npmjs.com/package/@remold-ui/core" },
      { label: "@remold-ui/dom", href: "https://www.npmjs.com/package/@remold-ui/dom" },
      { label: "@remold-ui/morph", href: "https://www.npmjs.com/package/@remold-ui/morph" },
      { label: "@remold-ui/canvas", href: "https://www.npmjs.com/package/@remold-ui/canvas" },
    ],
  },
];

/** Homepage screenshot floating on a grey panel, with the icon and name below. */
export function ProjectCard({ project }: { project: Project }) {
  return (
    <article className='relative'>
      <div className='flex aspect-[5/4] items-center justify-center rounded-3xl bg-lightest-gray sm:rounded-[2rem]'>
        <div className='relative aspect-[16/10] w-[84%] overflow-hidden rounded-lg border border-light-gray sm:rounded-xl'>
          <Image
            src={project.screenshot}
            alt=''
            fill
            sizes='(min-width: 1024px) 28rem, (min-width: 640px) 42vw, 84vw'
            className='object-cover object-top'
          />
        </div>
      </div>

      <div className='mt-4 flex items-center gap-x-2.5 text-[1.05rem] tracking-[-0.01em]'>
        <Image src={project.icon} alt='' width={24} height={24} unoptimized />
        <h2 className='text-[1.05rem] font-medium leading-normal tracking-[-0.01em] text-secondary'>
          {/* This link covers the whole card, so anywhere on it opens the project. */}
          <a href={project.href} target='_blank' rel='noopener noreferrer' className='after:absolute after:inset-0'>
            {project.name}
          </a>
        </h2>
        <span aria-hidden='true' className='text-gray opacity-50'>/</span>
        <a
          href={project.repo}
          target='_blank'
          rel='noopener noreferrer'
          aria-label={`${project.name} on GitHub`}
          className='relative z-10 text-gray transition-colors hover:text-secondary'
        >
          GitHub
        </a>
      </div>
    </article>
  );
}

export function ProjectGrid({ projects = PROJECTS }: { projects?: Project[] }) {
  return (
    <ul className='grid grid-cols-[minmax(0,1fr)] gap-x-6 gap-y-12 sm:grid-cols-2'>
      {projects.map((project) => (
        <li key={project.href}>
          <ProjectCard project={project} />
        </li>
      ))}
    </ul>
  );
}
