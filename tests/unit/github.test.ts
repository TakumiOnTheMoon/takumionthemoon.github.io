import { describe, it, expect, vi, afterEach } from 'vitest';
import { fetchGithubRepos, type GithubRepo } from '@lib/github';

const fallback: GithubRepo[] = [
  {
    name: 'local-project',
    description: 'fallback data',
    url: 'https://github.com/TakumiOnTheMoon/local-project',
    homepage: null,
    language: 'TypeScript',
    stars: 0,
    pushedAt: '2026-01-01T00:00:00Z',
    topics: [],
  },
];

afterEach(() => {
  vi.restoreAllMocks();
});

describe('fetchGithubRepos', () => {
  it('returns fallback when fetch throws', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('network down'));
    const result = await fetchGithubRepos(fallback);
    expect(result.source).toBe('fallback');
    expect(result.repos).toEqual(fallback);
  });

  it('returns fallback on non-ok response', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('rate limited', { status: 403 }));
    const result = await fetchGithubRepos(fallback);
    expect(result.source).toBe('fallback');
    expect(result.repos).toEqual(fallback);
  });

  it('returns fallback on empty array', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('[]', { status: 200 }));
    const result = await fetchGithubRepos(fallback);
    expect(result.source).toBe('fallback');
  });

  it('maps github repos and filters forks/archived', async () => {
    const payload = [
      {
        name: 'real-repo',
        description: 'desc',
        html_url: 'https://github.com/TakumiOnTheMoon/real-repo',
        homepage: 'https://example.com',
        language: 'TypeScript',
        stargazers_count: 12,
        pushed_at: '2026-01-01T00:00:00Z',
        topics: ['astro'],
        fork: false,
        archived: false,
      },
      { name: 'forked', fork: true, html_url: 'https://github.com/x/forked' },
      { name: 'old', archived: true, html_url: 'https://github.com/x/old' },
    ];
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify(payload), { status: 200 }),
    );
    const result = await fetchGithubRepos(fallback);
    expect(result.source).toBe('github');
    expect(result.repos).toHaveLength(1);
    expect(result.repos[0]).toMatchObject({
      name: 'real-repo',
      stars: 12,
      homepage: 'https://example.com',
      topics: ['astro'],
    });
  });

  it('sends authorization header when token provided', async () => {
    const spy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response('[]', { status: 200 }));
    await fetchGithubRepos(fallback, 'secret-token');
    const init = spy.mock.calls[0]?.[1] as RequestInit | undefined;
    const headers = init?.headers as Record<string, string> | undefined;
    expect(headers?.Authorization).toBe('Bearer secret-token');
  });
});
