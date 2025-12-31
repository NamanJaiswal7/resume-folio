# Resume Portfolio

A clean, mobile-first portfolio that renders like a professional resume. Built with vanilla HTML, CSS, and JavaScript—zero dependencies.

## Quick Start

1. Edit `data/resume.json` with your information
2. Open `index.html` in a browser or deploy to any static hosting

## Customization

All content is configured via `data/resume.json`:

```json
{
  "meta": {
    "theme": "dark",           // "dark" or "light"
    "siteUrl": "https://...",  // Your domain (for SEO)
    "twitterHandle": "@you",   // For Twitter cards
    "ogImage": "/og-image.png" // Social sharing image
  },
  "header": { ... },           // Name, roles, contact
  "about": { "summary": "..." },
  "experience": [ ... ],
  "projects": [ ... ],
  "skills": { "primary": [], "secondary": [] },
  "education": [ ... ]
}
```

## Project Structure

```
resume-folio/
├── index.html          # Generic HTML (no edits needed)
├── css/styles.css      # Design system
├── js/app.js           # Render logic + dynamic SEO
├── data/resume.json    # ← Edit only this file
├── robots.txt          # Update domain after deploy
└── sitemap.xml         # Update domain after deploy
```

## Features

- **Mobile-first** — Optimized for phones, scales to desktop
- **Dark/Light themes** — Set via `meta.theme` in JSON
- **Print-ready** — Clean PDF export with Cmd/Ctrl+P
- **No build step** — Just HTML, CSS, JS
- **XSS protection** — All content is safely escaped

## SEO (All Dynamic from JSON)

- **Meta tags** — Title, description, keywords
- **Open Graph** — Rich previews on Facebook, LinkedIn
- **Twitter Cards** — Large image cards for tweets
- **JSON-LD Schema** — Person + WebSite structured data
- **Sitemap** — XML sitemap for search engines

### Optional: Add Social Image

Create `og-image.png` (1200×630px) in root folder for rich social sharing previews.

## Deployment

Upload all files to any static host:
- GitHub Pages
- Netlify
- Vercel
- Any web server

After deploying:
1. Update `siteUrl` in `resume.json` with your domain
2. Update `sitemap.xml` with your domain URL
3. (Optional) Update `robots.txt` sitemap reference

## License

MIT
