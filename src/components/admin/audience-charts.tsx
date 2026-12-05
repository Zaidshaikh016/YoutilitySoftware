import type { AnalyticsSummary } from "@/lib/analytics";
export function AudienceCharts({
  data,
  names,
}: {
  data: AnalyticsSummary;
  names: Record<string, string>;
}) {
  const max = Math.max(
    1,
    ...(data.hours || []).map((h) => Math.max(h.views, h.interactions)),
  );
  const countryName = (code: string) => {
    try {
      return new Intl.DisplayNames(["en"], { type: "region" }).of(code) || code;
    } catch {
      return code;
    }
  };
  return (
    <>
      <section className="audience-panel">
        <h3>Last 24 hours</h3>
        <p>
          Page opens (white) and app views / install clicks (blue). Times are
          Europe/London.
        </p>
        <div
          className="hour-chart"
          role="img"
          aria-label="Hourly website activity; exact counts are in the table below"
        >
          {data.hours?.map((h) => (
            <div
              key={h.hour}
              title={`${new Date(h.hour).toLocaleString("en-GB", { timeZone: "Europe/London" })}: ${h.views} opens, ${h.interactions} interactions`}
            >
              <div className="hour-bars">
                <i style={{ height: Math.max(1, (h.views / max) * 130) }} />
                <b
                  style={{ height: Math.max(1, (h.interactions / max) * 130) }}
                />
              </div>
              <small>
                {new Date(h.hour).toLocaleTimeString("en-GB", {
                  timeZone: "Europe/London",
                  hour: "2-digit",
                })}
              </small>
            </div>
          ))}
        </div>
        <details>
          <summary>Hourly counts</summary>
          <table>
            <thead>
              <tr>
                <th>Hour (London)</th>
                <th>Opens</th>
                <th>Interactions</th>
              </tr>
            </thead>
            <tbody>
              {data.hours?.map((h) => (
                <tr key={h.hour}>
                  <td>
                    {new Date(h.hour).toLocaleString("en-GB", {
                      timeZone: "Europe/London",
                    })}
                  </td>
                  <td>{h.views}</td>
                  <td>{h.interactions}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </section>
      <section className="audience-panel">
        <h3>Application views</h3>
        <p>
          Counts visible app introductions, including selections on the
          homepage. Tracking starts with this update.
        </p>
        <table>
          <thead>
            <tr>
              <th>Application</th>
              <th>Today</th>
              <th>All time</th>
              <th>Unique consenting browsers</th>
            </tr>
          </thead>
          <tbody>
            {Object.entries(names).map(([id, name]) => {
              const row = data.appViews?.find((a) => a.appId === id);
              return (
                <tr key={id}>
                  <td>{name}</td>
                  <td>{row?.today || 0}</td>
                  <td>{row?.allTime || 0}</td>
                  <td>{row?.visitors || 0}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
      <section className="audience-panel">
        <h3>Visitor countries</h3>
        <p>
          Estimated from network location, not nationality. VPNs can affect
          accuracy; unavailable locations are Unknown. No raw IP addresses are
          saved.
        </p>
        <table>
          <thead>
            <tr>
              <th>Country</th>
              <th>Page views</th>
              <th>Unique consenting browsers</th>
            </tr>
          </thead>
          <tbody>
            {data.countries?.map((c) => (
              <tr key={c.country}>
                <td>{countryName(c.country)}</td>
                <td>{c.views}</td>
                <td>{c.visitors}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!data.countries?.length && <p>No country data recorded yet.</p>}
      </section>
    </>
  );
}
