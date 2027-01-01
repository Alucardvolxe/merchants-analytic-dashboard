const endpoints = [
  { path: "/api/metrics/sales", description: "Sales over a period, tracked by order number." },
  { path: "/api/metrics/trending-products", description: "Trending products, ranked by quantity then revenue." },
  { path: "/api/metrics/returns", description: "Returns grouped by return date." },
  { path: "/api/metrics/customers", description: "Repeat vs. new customers for the period." },
];

export default function HomePage() {
  return (
    <main style={{ fontFamily: "sans-serif", padding: "2rem", maxWidth: 720, margin: "0 auto" }}>
      <h1>Merchant Analytics Dashboard</h1>
      <p>
        Each endpoint accepts <code>?period=last-week</code> (default, the previous Monday-Sunday),{" "}
        <code>?period=month-to-date</code> (1st of the month through yesterday), or an explicit{" "}
        <code>?startDate=YYYY-MM-DD&amp;endDate=YYYY-MM-DD</code>. Add <code>?referenceDate=YYYY-MM-DD</code> to
        evaluate a period as of a date other than today.
      </p>
      <ul>
        {endpoints.map((endpoint) => (
          <li key={endpoint.path}>
            <a href={endpoint.path}>{endpoint.path}</a> — {endpoint.description}
          </li>
        ))}
      </ul>
    </main>
  );
}
