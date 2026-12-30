/**
 * 站点与个人信息配置 — 改这里不用碰组件
 * 说明：标 [占位] 的字段等你补全，见 docs/placeholder-content.md
 */
export const site = {
  url: 'https://takumionthemoon.github.io',
  title: 'Takumi Wu',
  description: '个人主页与作品集，记录我在做的事情。',

  /** 个人信息 */
  profile: {
    name: 'Takumi Wu',
    // [占位] 你的身份，例如：前端工程师 / 独立开发者
    role: '[你的身份]',
    // [占位] 一句话介绍（建议 ≤ 40 字），写具体、自然的话
    tagline: '[一句话介绍你自己]',
    /** 头像（先用旧站占位图，替换 public/images/avatar.jpg 即可） */
    avatar: '/images/avatar.jpg',
    /** [占位] 2–3 句更完整的自我介绍，用于 About 页 */
    bio: '[在这里写 2–3 句更完整的自我介绍]',
    /** [占位] 所在城市（可选，不建议填详细住址） */
    location: '',
    email: 'hi.takumionthemoon@gmail.com',
  },

  /** [占位] 技能列表：请替换为你的真实技能 */
  skills: ['[技能 1]', '[技能 2]', '[技能 3]', '[技能 4]'],

  /** [占位] 经历/教育时间线：请替换为真实内容 */
  timeline: [
    { period: '[年份 — 年份]', title: '[公司 / 学校 / 项目]', description: '[简短说明]' },
    { period: '[年份 — 年份]', title: '[公司 / 学校 / 项目]', description: '[简短说明]' },
  ],

  /** 社交/SEO 用的语言与主题色 */
  lang: 'zh-CN',
  themeColor: '#0a0a0f',
  ogImage: '/og-image.png',
} as const;

export type Site = typeof site;
