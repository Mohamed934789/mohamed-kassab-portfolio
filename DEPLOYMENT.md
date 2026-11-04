# Production deployment handoff

The project is Next.js App Router with Node.js 24.x. Use the Next.js preset on Vercel, repository root as Root Directory, `npm ci` for installation, and `npm run build` for Build Command. Leave Output Directory at the framework default.

The application needs no API keys. `SITE_URL` is optional on Vercel: `VERCEL_PROJECT_PRODUCTION_URL` supplies the assigned production origin for canonical metadata, the sitemap, and robots.txt. If a custom domain is added later, set `SITE_URL` to that HTTPS origin and redeploy. Keep Vercel's automatic system environment variables enabled.

## Local validation — 5 November 2026

- Production build passed, including TypeScript and all seven generated routes/pages.
- ESLint passed with no errors or warnings.
- The production server returned HTTP 200 for the homepage, resume PDF, portrait, favicon, social image, robots.txt, sitemap.xml, and both bundled fonts.
- All six navigation fragment targets and all supplied social link destinations are present in rendered HTML.
- These are local checks, not confirmation of a public deployment. Browser interaction and responsive validation of the deployed site remain pending.

The existing OneDrive-synced `.next` output could not be cleaned by Next.js (`EPERM`). To preserve all existing files, the successful audit used a new output folder:

```powershell
$env:PORTFOLIO_BUILD_DIR = '.next/production-audit-20261105'
npm run build
npm start -- --port 3002
```

`PORTFOLIO_BUILD_DIR` is an optional local workaround; do not set it on Vercel. Without it, Next.js uses `.next` normally. All of `.next`, the local CLI/cache folder `qa`, deployment metadata `.vercel`, and private environment files are excluded from Git and deployment uploads.

## Release completion

Before reporting success, record the real repository URL, pushed commit, Vercel project and production URL, and verify the public site without an authenticated browser session. Do not substitute a preview/protected URL for the public production address.
