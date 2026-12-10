# Deploy Zehnix-PDF: GitHub + Cloudflare Pages

Cost: free. Cloudflare Pages free plan allows 500 builds per month and 20,000 files per project, with unlimited static bandwidth. Dashboard labels change over time, so match by name if a button moved.

## 1. Check it locally
Needs Node 22 and Git.
```
npm install
npm run build
npm run preview
```
Open the preview URL. Test Split, Merge, Images to PDF and Compress with real files. The service worker only registers in the built site (`preview`), not in `npm run dev`.
If `npm run build` fails, fix it here first. Cloudflare will fail the same way.

## 2. Put it on GitHub
1. On github.com: New repository, name `zehnix-pdf`, no README, no .gitignore (they already exist). Public or Private both work.
2. In the project folder:
```
git init
git add .
git commit -m "Zehnix-PDF first version"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/zehnix-pdf.git
git push -u origin main
```
GitHub asks for a login. Use a Personal Access Token as the password (GitHub, Settings, Developer settings, Tokens), or sign in with GitHub CLI (`gh auth login`).
In Termux: `pkg install git nodejs` first.

## 3. Connect Cloudflare Pages
1. dash.cloudflare.com, free account. Open Workers & Pages, then Create application, then the Pages tab, then Connect to Git.
2. Authorize Cloudflare to access GitHub. Pick only the `zehnix-pdf` repo.
3. Build settings:
   - Framework preset: Astro
   - Build command: `npm run build`
   - Build output directory: `dist`
4. Environment variables (production), add before the first deploy:
   - `NODE_VERSION` = `22`
   - `PUBLIC_INDEXABLE` = `false`
   - `PUBLIC_SITE_URL` = `https://YOUR-PROJECT.pages.dev` (no trailing slash)
5. Save and Deploy. The first build takes a few minutes. Your site is at `YOUR-PROJECT.pages.dev`.

From now on every `git push` to `main` rebuilds and deploys. Other branches and pull requests get preview URLs.

## 4. After the first deploy
- Open the live URL on your phone. Check `/split`, `/merge`, `/compress`.
- Chrome DevTools, Application tab: Service Workers should show `sw.js` active, and Cache Storage should list `zehnix-pdf-` plus a short hash with files under `/_astro/` (including the pdf worker file). Turn on airplane mode and reopen a tool you used: it should still load.
- Install it: Android Chrome shows the Install button in the header. On iPhone: Share, then Add to Home Screen.
- Console errors mentioning Content-Security-Policy: copy the message and send it to me.

## 5. Launch (let Google index it)
1. Cloudflare Pages project, Settings, Variables and Secrets: set `PUBLIC_INDEXABLE` = `true`.
2. Deployments, then Retry deployment (or push any commit). Variables are read at build time, so a rebuild is required.
3. View source of the live homepage: the robots meta must say `index,follow`.
4. Optional custom domain: project, Custom domains, Set up a domain. If the domain is on Cloudflare, DNS is automatic. Then update `PUBLIC_SITE_URL` and redeploy.

## 6. Shipping updates
- Change code, `git add . && git commit -m "message" && git push`.
- Nothing to bump by hand. `npm run build` runs `scripts/postbuild.mjs`, which gives `sw.js` a new version (the Cloudflare commit hash) and the current page list on every deploy.
- Installed apps check for a new version when opened, when they return to the foreground, when the device comes back online and every 30 minutes. Online: the new version installs itself and the page reloads. If a file is open in a tool, the app shows an "Updated. Reload when you are done." button instead. Offline: nothing changes until the next online visit.

## Troubleshooting
- Build fails with a Node version error: set `NODE_VERSION` = `22` and retry.
- Build says command not found or missing output: build command must be `npm run build`, output `dist`.
- Tool page loads but buttons do nothing: open the console. A CSP error means a script was inlined. Tell me the message.
- Old version keeps showing: check the deploy finished, then reopen the app while online. If it still shows, close all tabs of the site and reopen.
- Rollback: Deployments, pick an older deployment, Rollback.
