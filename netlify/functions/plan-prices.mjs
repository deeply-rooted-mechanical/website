// Live Rooted Assurance plan prices for the website (#178, Matt 12/9/2026).
// The prices live in Rooted's price table (Members & renewals > Plan prices). This reads Rooted's public
// GET /api/plan/prices and lets Netlify's CDN cache it for 10 minutes, so a price change shows on the site
// within minutes and Rooted is called a handful of times an hour at most. No key needed - the list is public.
// The prices typed into the pages by build.py (PLAN_PRICES) stay as the fallback if Rooted can't be reached.
const ROOTED = "https://crm.deeplyrootedhvac.com/api/plan/prices";
const KEYS = ["furnace_ac", "minisplit", "boiler"];

export default async (req) => {
  const u = new URL(req.url);
  if (u.search) return json({ error: "no query strings" }, 400, 86400);
  try {
    const r = await fetch(ROOTED, { headers: { accept: "application/json" } });
    if (!r.ok) throw new Error(`rooted ${r.status}`);
    const d = await r.json();
    const prices = {};
    for (const p of d.plans || []) if (KEYS.includes(p.key) && Number(p.price) > 0) prices[p.key] = Number(p.price);
    if (KEYS.some((k) => !prices[k])) throw new Error("incomplete price list");
    return json({ prices, from: Math.min(...KEYS.map((k) => prices[k])), checked: new Date().toISOString() }, 200, 600);
  } catch (e) {
    console.error("plan-prices:", e.message);
    return json({ error: "lookup failed" }, 502, 60);
  }
};

function json(body, status, cdnSeconds) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "public, max-age=300",
      "Netlify-CDN-Cache-Control": `public, durable, max-age=${cdnSeconds}, stale-while-revalidate=3600`,
    },
  });
}

export const config = { path: "/api/plan-prices" };
