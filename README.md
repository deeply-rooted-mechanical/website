# website

deeplyrootedhvac.com, the public website for Deeply Rooted Mechanical. Hosted on DRM's own Netlify, separate from Rooted (which holds customer data).

- Edit content in `build.py` (and `assets/`), run `python3 build.py`, commit both. Netlify publishes `public/` as-is.
- Forms: Netlify Forms (`service-request`). Notifications to Service@ are set in Netlify > Forms. Change list #38 moves them into Rooted.
- Old addresses (/home, /Commercial, /Residential, /about-us, /rooted-assurance-program) are kept or redirected so rankings carry over (`_redirects`).
- Legal pages and SMS consent wording match what the Twilio texting campaign was approved with. Do not change them without checking the campaign.
- Plan and decisions: project doc `claude/marketing/website-rebuild-plan.md`.

## Live Google rating
`netlify/functions/google-rating.mjs` serves `/api/google-rating` (cached 24 h at Netlify's CDN, so Google is called about once a day).
`assets/site.js` swaps the live rating and count into every `data-g` span; the numbers in `build.py` are the fallback.
Netlify environment variables (entered by Matt only, scope Functions): `GOOGLE_PLACES_API_KEY` (required), `GOOGLE_PLACE_ID` (optional).

## Blog
Articles live in `content/blog/` as one Markdown file each (front matter: title, description up to 155 characters, slug, date). `build.py` turns each into `/blog/<slug>/` with Article + FAQ schema, adds it to `/blog/` and the sitemap. The first paragraph is the "short answer" box; a `## Frequently asked questions` section (**Question?** on one line, answer on the next) becomes the FAQ dropdowns. Matt approves every article before it is merged.

## Live plan prices (#178)
Rooted Assurance prices live in Rooted's price table (Members & renewals > Plan prices). `netlify/functions/plan-prices.mjs` serves `/api/plan-prices` from Rooted's public `GET /api/plan/prices` (cached 10 min at Netlify's CDN); `assets/site.js` swaps the live prices into every `data-pp` span. `PLAN_PRICES` in `build.py` is only the fallback typed into the pages (seen if Rooted can't be reached); search descriptions carry no prices. After a price change, update it and rebuild when convenient so the fallback matches.
