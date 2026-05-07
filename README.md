# מסעדת ויקי · Viki Restaurant Netanya

אתר מסעדת ויקי — מטבח מרוקאי וביתי כשר בנתניה.

A static, mobile-first Hebrew RTL website for **Viki Restaurant** (דוד פנקס 17, נתניה).

## Stack

- Hand-written HTML / CSS / vanilla JS — no build step
- Hebrew RTL, mobile-first, fully accessible
- Frank Ruhl Libre + Heebo + Cormorant Garamond
- JSON-LD `Restaurant` schema, Open Graph, sitemap, robots
- Floating WhatsApp + accessibility menu (font scaling, contrast, motion, readable mode) with `localStorage` persistence
- Live "open now" status driven by real opening hours
- Intersection-Observer scroll reveals, parallax gallery, 3D tilt on dish cards, animated saffron-glow hero

## Files

```
index.html        # full single-page site
css/styles.css    # editorial Moroccan aesthetic
js/main.js        # reveals, parallax, a11y menu, hours logic
robots.txt
sitemap.xml
```

## Deployment

Any static host works (GitHub Pages, Netlify, Vercel, Cloudflare Pages). Just point the host at the repo root.

## Contact

- Phone: 09-8620813
- WhatsApp: 052-444-0040
- Address: דוד פנקס 17, נתניה
- Hours: Sun–Thu 08:30–17:00 · Fri 07:45–15:00 · Sat closed
- Kosher: רבנות מקומית
