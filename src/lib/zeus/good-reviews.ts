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
    redirect: "manual",
  });
  if (resp.status >= 300 && resp.status < 400) {
    const location = resp.headers.get("location") ?? "";
    const target = location ? new URL(location, url).host : "unknown";
    throw new Error(
      `[zeus] ${url} → ${resp.status} redirect to ${target}: the sign-in gate in front of Zeus did not accept ZEUS_DINO_TOKEN`,
    );
  }
  if (!resp.ok) {
    throw new Error(`[zeus] ${url} → ${resp.status}`);
  }
  if (!resp.headers.get("content-type")?.includes("application/json")) {
    throw new Error(`[zeus] ${url} → ${resp.status} but not JSON (${resp.headers.get("content-type")})`);
  }
  const body = (await resp.json()) as ZeusLeaderboardResponse;
  return (body.rows ?? []).map((r) => ({
    login: r.github_login,
    goodReviews: r.awards,
  }));
}
