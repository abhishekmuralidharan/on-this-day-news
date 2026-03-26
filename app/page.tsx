import { fetchTop3NewsForDate } from "../lib/news";
import { getSameMonthDayOneMonthAgo } from "../lib/date";

export const dynamic = "force-dynamic";

export default async function Page() {
  const target = getSameMonthDayOneMonthAgo(new Date());
  const result = await fetchTop3NewsForDate({
    isoDate: target.isoDate,
    targetDateDisplay: target.display,
  });

  return (
    <main>
      <section className="hero">
        <h1>Top 3 news stories from {target.display}</h1>
        <p className="muted">
          Uses NewsAPI and sorts by <strong>popularity</strong>. For each article, we show the top 3 results
          within that exact date (same month/day one month ago).
          One of the three picks is chosen from a political query (most popular globally), and the other two are
          chosen from a non-political query.
        </p>
      </section>

      {result.ok ? (
        <section className="grid" aria-label="Top news stories">
          {result.warning ? (
            <div className="card">
              <h2 style={{ margin: 0, fontSize: "1.05rem" }}>Note</h2>
              <p className="muted" style={{ marginTop: 10 }}>
                {result.warning}
              </p>
            </div>
          ) : null}

          {result.articles.length === 0 ? (
            <div className="card">
              <p>No articles found for {target.display}. Try again later or broaden the data source settings.</p>
            </div>
          ) : (
            result.articles.map((a, idx) => (
              <article key={a.url + idx} className="card">
                <p className="muted" style={{ margin: 0, fontSize: 13 }}>
                  {a.source ? a.source : "Unknown source"}
                  {a.tag === "political" ? (
                    <span style={{ marginLeft: 8, fontWeight: 700, color: "var(--accent)" }}>Political</span>
                  ) : null}
                  {a.publishedAt ? `• ${a.publishedAt}` : ""}
                </p>
                <h2 style={{ margin: "8px 0 8px", fontSize: "1.1rem" }}>
                  <a href={a.url} target="_blank" rel="noreferrer">
                    {a.title}
                  </a>
                </h2>
                {a.description ? <p className="muted" style={{ margin: 0 }}>{a.description}</p> : null}
              </article>
            ))
          )}
        </section>
      ) : (
        <section className="grid">
          <div className="card">
            <h2 style={{ margin: 0, fontSize: "1.1rem" }}>Can&apos;t load news yet</h2>
            <p className="muted" style={{ marginTop: 10 }}>
              {result.error}
            </p>
            <p className="muted" style={{ marginTop: 10, fontSize: 13 }}>
              Target date: <strong>{target.isoDate}</strong>
            </p>
          </div>
        </section>
      )}
    </main>
  );
}

