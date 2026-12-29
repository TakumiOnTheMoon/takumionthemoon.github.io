'use client';

import { GlassSurface } from './GlassSurface';

export interface GlassProjectListItem {
  slug: string;
  title: string;
  summary: string;
  tags: string[];
}

function ArrowUpRight() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

/**
 * `/projects/` 列表页的项目卡片（React island → Liquid Glass React）。
 * 与首页 Bento 卡片同一套玻璃外观。
 */
export function GlassProjectList({ projects }: { projects: GlassProjectListItem[] }) {
  return (
    <ul className="mt-8 grid gap-4 sm:grid-cols-2">
      {projects.map((project) => (
        <li key={project.slug} className="reveal">
          <GlassSurface
            block
            className="group h-full"
            cornerRadius={20}
            displacementScale={42}
            blurAmount={0.02}
            saturation={125}
            aberrationIntensity={1}
            elasticity={0.08}
            contentClassName="text-text h-full"
          >
            <a
              href={`/projects/${project.slug}/`}
              className="flex h-full flex-col justify-between p-5 no-underline"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-text text-lg font-semibold">{project.title}</h2>
                  <span className="text-muted group-hover:text-accent shrink-0 transition-colors">
                    <ArrowUpRight />
                  </span>
                </div>
                <p className="text-muted mt-2 text-sm">{project.summary}</p>
              </div>
              {project.tags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="text-muted border-border bg-surface rounded-pill inline-flex items-center border px-3 py-1 text-xs"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </a>
          </GlassSurface>
        </li>
      ))}
    </ul>
  );
}
