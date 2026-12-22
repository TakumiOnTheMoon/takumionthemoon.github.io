import { site } from '@config/site';

export interface SeoInput {
  title?: string;
  description?: string;
  path?: string;
  image?: string;
  type?: 'website' | 'article';
}

export interface SeoResult {
  title: string;
  description: string;
  canonical: string;
  ogImage: string;
  type: 'website' | 'article';
}

/** 拼装页面 SEO 信息（纯函数，便于单测） */
export function buildSeo(input: SeoInput = {}): SeoResult {
  const title = input.title ? `${input.title} | ${site.title}` : site.title;
  const description = input.description?.trim() || site.description;
  const path = normalizePath(input.path ?? '/');
  const canonical = `${site.url.replace(/\/$/, '')}${path}`;
  const ogImage = `${site.url.replace(/\/$/, '')}${input.image ?? site.ogImage}`;

  return {
    title,
    description,
    canonical,
    ogImage,
    type: input.type ?? 'website',
  };
}

/** 规范化路径：保证以 / 开头、以 / 结尾 */
export function normalizePath(path: string): string {
  let p = path.trim();
  if (!p.startsWith('/')) p = `/${p}`;
  if (!p.endsWith('/')) p = `${p}/`;
  return p;
}
