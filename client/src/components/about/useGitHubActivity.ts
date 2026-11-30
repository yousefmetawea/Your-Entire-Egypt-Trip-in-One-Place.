import { useEffect, useState } from 'react';

export interface GitHubRepo {
  id: number;
  name: string;
  url: string;
  description: string | null;
  language: string | null;
  pushedAt: string;
}

export type GitHubState =
  | { status: 'loading'; repos: GitHubRepo[] }
  | { status: 'ready'; repos: GitHubRepo[] }
  | { status: 'empty'; repos: GitHubRepo[] }
  | { status: 'error'; repos: GitHubRepo[] };

interface RawRepo {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  language: string | null;
  pushed_at: string;
  fork: boolean;
}

/**
 * Reads the public GitHub API in the browser. If it is rate-limited, offline, or the
 * account has no public repositories, the page says so instead of inventing activity.
 */
export function useGitHubActivity(username: string): GitHubState {
  const missing = !username || username.toUpperCase().includes('TODO');
  const [state, setState] = useState<GitHubState>(
    missing ? { status: 'empty', repos: [] } : { status: 'loading', repos: [] },
  );

  useEffect(() => {
    if (missing) return;

    const controller = new AbortController();

    fetch(`https://api.github.com/users/${username}/repos?sort=pushed&per_page=4`, {
      signal: controller.signal,
      headers: { Accept: 'application/vnd.github+json' },
    })
      .then((response) => {
        if (!response.ok) throw new Error(`GitHub responded ${response.status}`);
        return response.json() as Promise<RawRepo[]>;
      })
      .then((repos) => {
        const visible = repos
          .filter((repo) => !repo.fork)
          .slice(0, 4)
          .map((repo) => ({
            id: repo.id,
            name: repo.name,
            url: repo.html_url,
            description: repo.description,
            language: repo.language,
            pushedAt: repo.pushed_at,
          }));
        setState({ status: visible.length ? 'ready' : 'empty', repos: visible });
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return;
        setState({ status: 'error', repos: [] });
      });

    return () => controller.abort();
  }, [username, missing]);

  return state;
}
