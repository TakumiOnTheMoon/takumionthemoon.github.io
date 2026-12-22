import { describe, it, expect } from 'vitest';
import { buildSeo, normalizePath } from '@lib/seo';

describe('normalizePath', () => {
  it('adds leading and trailing slashes', () => {
    expect(normalizePath('about')).toBe('/about/');
    expect(normalizePath('projects/foo')).toBe('/projects/foo/');
  });

  it('keeps already-normalized paths', () => {
    expect(normalizePath('/')).toBe('/');
    expect(normalizePath('/blog/')).toBe('/blog/');
  });

  it('trims whitespace', () => {
    expect(normalizePath('  blog  ')).toBe('/blog/');
  });
});

describe('buildSeo', () => {
  it('uses site title when no page title given', () => {
    const seo = buildSeo();
    expect(seo.title).toBe('Takumi Wu');
  });

  it('appends page title with site title', () => {
    const seo = buildSeo({ title: '项目' });
    expect(seo.title).toBe('项目 | Takumi Wu');
  });

  it('builds canonical url from path', () => {
    const seo = buildSeo({ path: '/projects/' });
    expect(seo.canonical).toBe('https://takumionthemoon.github.io/projects/');
  });

  it('falls back to default description', () => {
    const seo = buildSeo({ description: '   ' });
    expect(seo.description.length).toBeGreaterThan(0);
  });

  it('builds absolute og image url', () => {
    const seo = buildSeo();
    expect(seo.ogImage).toBe('https://takumionthemoon.github.io/og-image.png');
  });

  it('defaults type to website and supports article', () => {
    expect(buildSeo().type).toBe('website');
    expect(buildSeo({ type: 'article' }).type).toBe('article');
  });
});
