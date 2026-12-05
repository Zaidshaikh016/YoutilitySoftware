"use client";
import { useEffect, useState } from "react";
import { AudienceCharts } from "./audience-charts";
import { sourceLabels } from "@/lib/traffic-source";
import type { AnalyticsSummary } from "@/lib/analytics";
export function AnalyticsDashboard({
  local,
  names,
}: {
  local: boolean;
  names: Record<string, string>;
}) {
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    if (local) return;
    const controller = new AbortController();
    async function load() {
      setBusy(true);
      setError("");
      try {
        const response = await fetch("/api/admin/analytics", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok)
          throw new Error(
            response.status === 403
              ? "Sign in again to view analytics."
              : "Analytics could not be loaded. Please retry.",
          );
        setData(await response.json());
      } catch (e) {
        if (!controller.signal.aborted)
          setError(e instanceof Error ? e.message : "Analytics unavailable.");
      } finally {
        if (!controller.signal.aborted) setBusy(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [local, refresh]);
  const number = (n: number) => n.toLocaleString("en-GB");
  return (
    <section
      className="analytics-dashboard"
      aria-label="Website analytics"
      aria-busy={busy}
    >
      <div className="admin-toolbar">
        <div>
          <p className="eyebrow">Website performance</p>
          <h2>Traffic & downloads</h2>
          <p>
            Today follows Europe/London time. All-time totals start when
            tracking was enabled.
          </p>
        </div>
        <button
          className="admin-inline-button"
          disabled={local || busy}
          onClick={() => setRefresh((n) => n + 1)}
        >
          {busy ? "Refreshing…" : "Refresh statistics"}
        </button>
      </div>
      {local ? (
        <p>
          Analytics are available on the connected website. No sample numbers
          are shown.
        </p>
      ) : (
        <>
          {error && <p role="alert">{error}</p>}
          {!data && busy && <p role="status">Loading website statistics…</p>}
          {data && (
            <>
              <AudienceCharts data={data} names={names} />
              <div className="analytics-metrics">
                {(
                  [
                    ["visitors", "Unique visitors"],
                    ["views", "Page views"],
                    ["clicks", "Install / open-link clicks"],
                  ] as const
                ).map(([key, label]) => (
                  <article className="analytics-metric" key={key}>
                    <h3>{label}</h3>
                    <span>Today</span>
                    <strong>{number(data.today[key])}</strong>
                    <p>
                      All time <b>{number(data.allTime[key])}</b>
                    </p>
                  </article>
                ))}
              </div>
              <p className="muted">
                Unique visitors count consenting browsers once per UK day and
                once across all time, even after refreshing. Different devices,
                private browsing, clearing storage or the one-year ID expiry can
                count again. Visitors who decline and older anonymous views are
                excluded from unique counts. Page views still count each load.
                Clicks do not confirm installations. Admin activity, known bots
                and Do Not Track requests are excluded where detectable.
              </p>
              {!data.startedAt && (
                <p>
                  No activity recorded yet. Statistics will appear after
                  visitors use the public website.
                </p>
              )}
              <h3>Last 30 days</h3>
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <caption className="sr-only">
                    Daily website traffic, UK dates
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Date</th>
                      <th scope="col">Unique visitors</th>
                      <th scope="col">Page views</th>
                      <th scope="col">Install / open clicks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.days.map((d) => (
                      <tr key={d.day}>
                        <th scope="row">{d.day}</th>
                        <td>{number(d.visitors)}</td>
                        <td>
                          <div
                            className="analytics-bar"
                            style={{
                              width: `${Math.max(2, (d.views / Math.max(1, ...data.days.map((x) => x.views))) * 100)}%`,
                            }}
                          />
                          {number(d.views)}
                        </td>
                        <td>{number(d.clicks)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <h3>Traffic sources</h3>
              <p className="muted">
                Source is detected from the referring website or recognised UTM
                tags. With permission it stays with the current tab across
                refreshes and page changes. Direct / unknown includes bookmarks,
                typed links and apps that hide the referrer. Earlier activity is
                Not recorded. Unique visitors can appear under more than one
                source, so source totals may exceed the overall unique count.
              </p>
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <caption className="sr-only">
                    Traffic sources, today and all time
                  </caption>
                  <thead>
                    <tr>
                      <th scope="col">Source</th>
                      <th scope="col">Visitors today</th>
                      <th scope="col">Visitors all time</th>
                      <th scope="col">Views today</th>
                      <th scope="col">Views all time</th>
                      <th scope="col">Clicks today</th>
                      <th scope="col">Clicks all time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(data.sources || []).map((s) => (
                      <tr key={s.source}>
                        <th scope="row">
                          {sourceLabels[s.source] || "Not recorded"}
                        </th>
                        <td>{number(s.todayVisitors)}</td>
                        <td>{number(s.allTimeVisitors)}</td>
                        <td>{number(s.todayViews)}</td>
                        <td>{number(s.allTimeViews)}</td>
                        <td>{number(s.todayClicks)}</td>
                        <td>{number(s.allTimeClicks)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!data.sources?.length && (
                  <p>No traffic sources recorded yet.</p>
                )}
              </div>
              <h3>Application links</h3>
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th scope="col">Application</th>
                      <th scope="col">Platform</th>
                      <th scope="col">Today</th>
                      <th scope="col">All time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.apps.map((a) => (
                      <tr key={`${a.appId}-${a.platform}`}>
                        <th scope="row">{names[a.appId] || a.appId}</th>
                        <td>
                          {a.platform === "ios"
                            ? "iOS"
                            : a.platform === "android"
                              ? "Android"
                              : "Web"}
                        </td>
                        <td>{number(a.today)}</td>
                        <td>{number(a.allTime)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!data.apps.length && <p>No application-link clicks yet.</p>}
              </div>
              <h3>Most viewed pages</h3>
              <div className="admin-table-wrapper">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th scope="col">Page</th>
                      <th scope="col">Today</th>
                      <th scope="col">All time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.pages.map((p) => (
                      <tr key={p.path}>
                        <th scope="row">{p.path}</th>
                        <td>{number(p.today)}</td>
                        <td>{number(p.allTime)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {data.startedAt && (
                <p className="muted">
                  First recorded activity:{" "}
                  {new Date(data.startedAt).toLocaleString("en-GB", {
                    timeZone: "Europe/London",
                  })}{" "}
                  UK time.
                </p>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
