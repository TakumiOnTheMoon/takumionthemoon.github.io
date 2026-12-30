/**
 * 社交链接 — 留空数组项就不会被渲染
 * 目前只保留仓库里能确认的项；其余平台填上 url 即生效。
 */
export type SocialIcon = 'github' | 'email' | 'rss' | 'x' | 'weibo' | 'zhihu';

export interface SocialLink {
  label: string;
  href: string;
  icon: SocialIcon;
}

export const social: SocialLink[] = [
  { label: 'GitHub', href: 'https://github.com/TakumiOnTheMoon', icon: 'github' },
  { label: 'Email', href: 'mailto:hi.takumionthemoon@gmail.com', icon: 'email' },
  { label: 'RSS', href: '/rss.xml', icon: 'rss' },
  // { label: 'X', href: 'https://x.com/your-handle', icon: 'x' },
];
