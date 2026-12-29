'use client';

import { GlassSurface } from './GlassSurface';

export interface GlassProject {
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  featured: boolean;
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
 * 作品区的 Bento Grid 项目卡片（React island → Liquid Glass React）。
 * 卡片用统一玻璃表面，边缘折射清晰，中心文字保持锐利。
 */
export function GlassProjectBento({ projects }: { projects: GlassProject[] }) {
  if (projects.length === 0) {
    return <p className="text-muted">还没有公开的项目，等我想好了再放上来。</p>;
  }

  return (
    <ul className="grid auto-rows-[minmax(160px,auto)] grid-cols-1 gap-4 sm:grid-cols-3">
      {projects.map((project, i) => {
        const sizeClass =
          project.featured && i === 0
            ? 'sm:col-span-2 sm:row-span-2'
            : project.featured
              ? 'sm:col-span-2'
              : '';

        return (
          <li key={project.slug} className={`reveal ${sizeClass}`}>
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
                className="flex h-full flex-col justify-between no-underline"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-text text-base font-semibold">{project.title}</h3>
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
        );
      })}
    </ul>
  );
}
