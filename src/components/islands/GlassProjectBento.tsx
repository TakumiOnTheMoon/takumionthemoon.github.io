'use client';

import { useEffect, useState } from 'react';
import { GlassCard } from '@/components/liquid-glass/glass-card';

export interface GlassProject {
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  featured: boolean;
}

/**
 * 是否应开启 `live`（每帧重绘玻璃）：
 * 极光背景在动时才需要；`prefers-reduced-motion: reduce` 下极光静止，就不必每帧重绘（省电）。
 */
function useLiveGlass(): boolean {
  const [live, setLive] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setLive(!mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  return live;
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
 * 作品区的 Bento Grid 项目卡片（React island）。
 * 卡片用 liquid-glass 的 GlassCard；背景有极光动画，所以开启 `live`
 * （减少动效偏好下关闭 live，避免无谓的每帧重绘）。
 */
export function GlassProjectBento({ projects }: { projects: GlassProject[] }) {
  const live = useLiveGlass();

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
            <GlassCard
              live={live}
              className="group text-text hover:border-accent rounded-card flex h-full flex-col justify-between border border-transparent p-5 transition-colors"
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
            </GlassCard>
          </li>
        );
      })}
    </ul>
  );
}
