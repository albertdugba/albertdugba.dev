"use client";

import { useState } from "react";
import { Remold } from "@remold-ui/react";
import { PROJECTS, ProjectGrid } from "./project-card";

const TABS = [
  { id: "all", label: "All work" },
  { id: "developer-tool", label: "Devtools" },
] as const;

const PACKAGES = PROJECTS.flatMap((project) => project.resources ?? []);

export function ProjectTabs() {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]["id"]>("all");
  const projects = activeTab === "all" ? PROJECTS : PROJECTS.filter((project) => project.category === activeTab);

  return (
    <div>
      <Remold.Morph trigger={activeTab} className='mb-10'>
        <div
          role='tablist'
          aria-label='Work categories'
          className='relative inline-grid grid-cols-2 gap-1 rounded-[0.9rem] bg-lightest-gray p-1.5'
        >
          <span
            aria-hidden='true'
            style={{ pointerEvents: "none" }}
            className={`pointer-events-none absolute inset-y-1.5 left-1.5 z-0 w-[calc(50%-0.375rem)] rounded-[0.65rem] bg-white shadow-[0_1px_3px_rgba(0,0,0,0.12)] transition-transform duration-300 ease-out ${activeTab === "developer-tool" ? "translate-x-full" : "translate-x-0"}`}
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
                className={`relative z-10 min-w-28 rounded-[0.65rem] px-4 py-2.5 text-sm font-medium tracking-[-0.01em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary ${selected ? "text-secondary" : "text-gray hover:text-lighter-gray"}`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </Remold.Morph>
      <div role='tabpanel'>
        <ProjectGrid projects={projects} />
      </div>

      {activeTab === "developer-tool" && (
        <section className='mt-16 max-w-4xl' aria-labelledby='packages-heading'>
          <div className='mb-5 flex items-center gap-3'>
            <span className='bg-[#cb3837] px-2 py-1 font-mono text-xs font-bold lowercase tracking-[-0.08em] text-white'>npm</span>
            <h2 id='packages-heading' className='text-sm font-medium uppercase tracking-[0.12em] text-gray'>
              Published packages
            </h2>
          </div>
          <ul className='grid gap-2 sm:grid-cols-2 lg:grid-cols-3'>
            {PACKAGES.map((pkg) => (
              <li key={pkg.href}>
                <a
                  href={pkg.href}
                  target='_blank'
                  rel='noopener noreferrer'
                  className='flex items-center justify-between gap-3 rounded-md border border-[#cb3837]/20 bg-[#fff8f7] px-3 py-2.5 font-mono text-sm text-lighter-gray transition-colors hover:border-[#cb3837] hover:text-[#cb3837] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#cb3837]'
                >
                  <span>{pkg.label}</span>
                  <span className='font-sans text-xs text-[#cb3837]'>npm</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
