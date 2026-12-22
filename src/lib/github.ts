/**
 * 构建时拉取 GitHub 项目（Pinned/最近更新仓库），失败时用本地数据兜底。
 * 纯静态站点：只在构建期执行，浏览器端不发请求。
 */

export interface GithubRepo {
  name: string;
  description: string | null;
  url: string;
  homepage: string | null;
  language: string | null;
  stars: number;
  pushedAt: string;
  topics: string[];
}

export interface GithubFallback {
  repos: GithubRepo[];
  source: 'github' | 'fallback';
}

const GITHUB_USER = 'TakumiOnTheMoon';
const API = 'https://api.github.com';

/**
 * 尝试拉取 GitHub 仓库；任何错误都返回 fallback。
 * @param fallback 本地兜底数据
 * @param token 可选 GITHUB_TOKEN（构建时提高限流额度）
 */
export async function fetchGithubRepos(
  fallback: GithubRepo[],
  token?: string,
): Promise<GithubFallback> {
  try {
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'takumionthemoon-site-build',
    };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await fetch(
      `${API}/users/${GITHUB_USER}/repos?per_page=100&sort=pushed&type=owner`,
      { headers },
    );
    if (!res.ok) return { repos: fallback, source: 'fallback' };

    const data = (await res.json()) as Array<Record<string, unknown>>;
    if (!Array.isArray(data) || data.length === 0) {
      return { repos: fallback, source: 'fallback' };
    }

    const repos: GithubRepo[] = data
      .filter((r) => !r.fork)
      .filter((r) => !r.archived)
      .map((r) => ({
        name: String(r.name ?? ''),
        description: typeof r.description === 'string' ? r.description : null,
        url: String(r.html_url ?? ''),
        homepage: typeof r.homepage === 'string' && r.homepage ? r.homepage : null,
        language: typeof r.language === 'string' ? r.language : null,
        stars: typeof r.stargazers_count === 'number' ? r.stargazers_count : 0,
        pushedAt: String(r.pushed_at ?? ''),
        topics: Array.isArray(r.topics) ? (r.topics as string[]) : [],
      }))
      .filter((r) => r.name && r.url);

    if (repos.length === 0) return { repos: fallback, source: 'fallback' };
    return { repos, source: 'github' };
  } catch {
    return { repos: fallback, source: 'fallback' };
  }
}

/** 供构建脚本使用的兜底数据（与 src/content/projects 保持一致的占位） */
export const githubFallback: GithubRepo[] = [];
