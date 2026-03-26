export type NewsArticle = {
  title: string;
  url: string;
  source?: string;
  publishedAt?: string;
  description?: string;
  tag?: "political" | "other";
};

export type TopNewsResult =
  | {
      ok: true;
      targetDateDisplay: string;
      articles: NewsArticle[];
      totalResults?: number;
      warning?: string;
    }
  | {
      ok: false;
      targetDateDisplay: string;
      error: string;
    };

const DEFAULT_BASE_URL = "https://newsapi.org/v2/everything";
const DEFAULT_POLITICS_Q =
  "election OR president OR prime minister OR government OR congress OR senate OR parliament OR minister OR politics";
const DEFAULT_NON_POLITICS_Q =
  "-election -president -prime minister -government -congress -senate -parliament -minister -politics";

function safeString(value: unknown): string | undefined {
  if (typeof value !== "string" || value.trim() === "") return undefined;
  return value;
}

async function fetchNewsForQuery(params: {
  baseUrl: string;
  apiKey: string;
  language: string;
  isoDate: string;
  q: string;
  tag: "political" | "other";
}): Promise<NewsArticle[]> {
  const url = new URL(params.baseUrl);
  url.searchParams.set("from", params.isoDate);
  url.searchParams.set("to", params.isoDate);
  url.searchParams.set("language", params.language);
  url.searchParams.set("sortBy", "popularity");
  url.searchParams.set("pageSize", "10"); // request a few, then trim to top 3
  url.searchParams.set("apiKey", params.apiKey);
  url.searchParams.set("q", params.q);

  const res = await fetch(url.toString(), {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });

  if (!res.ok) {
    const bodyText = await res.text().catch(() => "");
    throw new Error(`NewsAPI request failed (${res.status}). ${bodyText}`.trim());
  }

  const data: any = await res.json().catch(() => null);
  if (!data || data.status !== "ok") {
    const maybeMessage = safeString(data?.message) ?? "Unexpected response from NewsAPI.";
    throw new Error(maybeMessage);
  }

  const rawArticles = Array.isArray(data.articles) ? data.articles : [];
  return rawArticles.map((a: any) => ({
    title: safeString(a?.title) ?? "Untitled",
    url: safeString(a?.url) ?? "#",
    source: safeString(a?.source?.name),
    publishedAt: safeString(a?.publishedAt),
    description: safeString(a?.description),
    tag: params.tag,
  }));
}

export async function fetchTop3NewsForDate(params: {
  isoDate: string; // YYYY-MM-DD
  targetDateDisplay: string;
}): Promise<TopNewsResult> {
  const apiKey = process.env.NEWSAPI_API_KEY;
  const baseUrl = process.env.NEWSAPI_BASE_URL ?? DEFAULT_BASE_URL;
  const language = process.env.NEWSAPI_LANGUAGE ?? "en";

  if (!apiKey) {
    return {
      ok: false,
      targetDateDisplay: params.targetDateDisplay,
      error:
        "Missing `NEWSAPI_API_KEY` environment variable. Add your NewsAPI key in the cloud host settings.",
    };
  }

  // Strategy:
  // 1) Fetch 1 most popular political story for the date.
  // 2) Fetch 2 most popular non-political stories for the date.
  const politicalQ = (process.env.NEWSAPI_POLITICS_Q ?? DEFAULT_POLITICS_Q).trim();
  const nonPoliticalQFromEnv = (process.env.NEWSAPI_Q ?? "").trim();
  const nonPoliticalQ = nonPoliticalQFromEnv !== "" ? nonPoliticalQFromEnv : DEFAULT_NON_POLITICS_Q;

  try {
    const [politicalArticles, nonPoliticalArticles] = await Promise.all([
      fetchNewsForQuery({
        baseUrl,
        apiKey,
        language,
        isoDate: params.isoDate,
        q: politicalQ,
        tag: "political",
      }),
      fetchNewsForQuery({
        baseUrl,
        apiKey,
        language,
        isoDate: params.isoDate,
        q: nonPoliticalQ,
        tag: "other",
      }),
    ]);

    const politicalPick = politicalArticles[0];
    const selected: NewsArticle[] = [];

    if (politicalPick) selected.push(politicalPick);

    if (politicalPick) {
      const others = nonPoliticalArticles.filter((a) => a.url !== politicalPick.url).slice(0, 2);
      selected.push(...others);
    } else {
      selected.push(...nonPoliticalArticles.slice(0, 2));
    }

    // If we couldn't get 3 items, fill with whichever list has more.
    if (selected.length < 3) {
      const usedUrls = new Set(selected.map((a) => a.url));
      const fillPolitical = politicalArticles.filter((a) => !usedUrls.has(a.url));
      const fillOther = nonPoliticalArticles.filter((a) => !usedUrls.has(a.url));

      const fill = [...fillPolitical, ...fillOther];
      selected.push(...fill.slice(0, 3 - selected.length));
    }

    const warning = !politicalPick
      ? "Couldn't find a clearly political story for this date; showing other top stories instead."
      : undefined;

    return {
      ok: true,
      targetDateDisplay: params.targetDateDisplay,
      articles: selected.slice(0, 3),
      warning,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected error while fetching news.";
    return {
      ok: false,
      targetDateDisplay: params.targetDateDisplay,
      error: message,
    };
  }
}

