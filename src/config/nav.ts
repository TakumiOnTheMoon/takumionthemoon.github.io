/** 主导航（顺序即展示顺序） */
export const nav = [
  { label: '首页', href: '/' },
  { label: '项目', href: '/projects/' },
  { label: '博客', href: '/blog/' },
  { label: '关于', href: '/about/' },
] as const;

export type NavItem = (typeof nav)[number];
