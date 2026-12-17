export interface GoodReviewsRow {
  login: string;
  goodReviews: number;
}

interface ZeusLeaderboardResponse {
  rows?: Array<{ github_login: string; awards: number }>;
}

// Zeus caps one page at 200 reviewers, which is the whole board in practice.
const ZEUS_PAGE = 200;

export async function getGoodReviewsPerPerson(
  startDate: number,
  endDate: number,
): Promise<GoodReviewsRow[]> {
  const base = process.env.ZEUS_URL?.trim().replace(/\/+$/, "");
  const token = process.env.ZEUS_DINO_TOKEN?.trim();
  if (!base || !token) return [];

  const url = `${base}/api/ice-age/leaderboard?limit=${ZEUS_PAGE}&since=${startDate}&until=${endDate}`;
  const resp = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!resp.ok) {
    throw new Error(`[zeus] ${url} → ${resp.status}`);
  }
  const body = (await resp.json()) as ZeusLeaderboardResponse;
  return (body.rows ?? []).map((r) => ({
    login: r.github_login,
    goodReviews: r.awards,
  }));
}
