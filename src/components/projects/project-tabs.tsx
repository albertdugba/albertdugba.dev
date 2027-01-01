"use client";

import Image from "next/image";
import { useState } from "react";
import { Remold } from "@remold-ui/react";
import { PROJECTS, ProjectGrid } from "./project-card";

const TABS = [
  { id: "all", label: "All work" },
  { id: "developer-tool", label: "Devtools" },
  { id: "packages", label: "Packages" },
] as const;

const PACKAGES = PROJECTS.flatMap(({ icon, resources = [] }) => resources.map((pkg) => ({ ...pkg, icon })));

export function ProjectTabs() {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]["id"]>("all");
  const activeIndex = TABS.findIndex((tab) => tab.id === activeTab);
  const projects = activeTab === "all" ? PROJECTS : PROJECTS.filter((project) => project.category === activeTab);

  return (
    <div>
      <Remold.Morph trigger={activeTab} className='mb-10'>
        <div
          role='tablist'
          aria-label='Work categories'
          className='relative grid grid-cols-3 gap-1 sm:inline-grid rounded-[0.9rem] bg-lightest-gray p-1.5'
        >
          <span
            aria-hidden='true'
            style={{ pointerEvents: "none", transform: `translateX(calc(${activeIndex} * (100% + 0.25rem)))` }}
            className='pointer-events-none absolute inset-y-1.5 left-1.5 z-0 w-[calc((100%-1.25rem)/3)] rounded-[0.65rem] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.12)] transition-transform duration-300 ease-out motion-reduce:transition-none'
          />
          {TABS.map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type='button'
                role='tab'
                aria-selected={selected}
                onMouseDown={() => setActiveTab(tab.id)}
                onClick={() => setActiveTab(tab.id)}
                className={`relative z-10 rounded-[0.65rem] px-2 sm:min-w-28 sm:px-4 py-2.5 text-sm font-medium tracking-[-0.01em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary ${selected ? "text-secondary" : "text-gray hover:text-lighter-gray"}`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </Remold.Morph>
      <div role='tabpanel'>{activeTab === "packages" ? <PackageList /> : <ProjectGrid projects={projects} />}</div>
    </div>
  );
}

function PackageList() {
  return (
    <ul className='grid gap-3 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-4'>
      {PACKAGES.map((pkg) => (
        <li key={pkg.href}>
          <a
            href={pkg.href}
            target='_blank'
            rel='noopener noreferrer'
            className='group flex items-center gap-3 rounded-2xl bg-lightest-gray px-5 py-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary'
          >
            <Image src={pkg.icon} alt='' width={24} height={24} unoptimized />
            <span className='min-w-0 truncate font-medium tracking-[-0.01em] text-secondary'>{pkg.label}</span>
            <span className='ml-auto text-sm text-gray transition-colors group-hover:text-secondary'>npm</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
