export default async function handler(req, res) {
  const symbols = { NIFTY: "%5ENSEI", SENSEX: "%5EBSESN" };
  const out = {};
  await Promise.all(Object.entries(symbols).map(async ([name, sym]) => {
    try {
      const r = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${sym}?interval=1m&range=1d`, { headers: { "User-Agent": "Mozilla/5.0" } });
      const d = await r.json();
      const m = d.chart.result[0].meta;
      out[name] = { price: m.regularMarketPrice, prev: m.chartPreviousClose,
        change: m.regularMarketPrice - m.chartPreviousClose,
        pct: (m.regularMarketPrice / m.chartPreviousClose - 1) * 100,
        time: m.regularMarketTime };
    } catch (e) { out[name] = null; }
  }));
  res.setHeader("Cache-Control", "s-maxage=30, stale-while-revalidate=60");
  res.status(200).json(out);
}
