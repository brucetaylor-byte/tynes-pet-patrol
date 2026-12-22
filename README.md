# Tyne’s Pet Patrol

A standalone, no-build PWA for caring for Monte, Malcolm and Muji from **24–28 December 2026**. No dependencies, account, database or external services.

## Included

- Separate daily breakfast and dinner checklists, Monte’s morning and after-dinner toilet trips, fresh-water checks and Muji’s outdoor opportunity.
- Pet portraits, bowl identification photos, food photos and the original handwritten checklist.
- Breakfast Club, Dinner Service and Daily Pet Patrol badges, plus Christmas Care Champion for all five complete days. Repeated ticks earn nothing extra; undoing ticks revokes badges.
- Muji’s last recorded inside/outside status, daily notes, optional local contact numbers, and a JSON progress export.
- Home-screen installation and offline caching of the complete app and all ten photographs.

## Run locally

From this folder run `npm start` (or `python3 -m http.server 4173 --bind 127.0.0.1`). Open http://127.0.0.1:4173. Do not open index.html directly as a local file.

Run checks with `npm test`. No package installation is needed.

## GitHub Pages

Upload the contents of this folder to the root of `brucetaylor-byte/tynes-pet-patrol`. In **Settings → Pages**, choose **Deploy from a branch**, branch **main**, folder **/(root)**, and save. The expected URL is https://brucetaylor-byte.github.io/tynes-pet-patrol/ once GitHub reports the deployment is live.

The app uses relative paths so it also works under another repository name. There is no build step. `.nojekyll` disables Jekyll processing.

## On Tyne’s phone

Open the live HTTPS link in Chrome (Android) or Safari (iPhone). Choose **Install app / Add to Home screen** from Chrome’s menu, or **Share → Add to Home Screen** in Safari. Open once while online and wait for **Ready offline · photos included**. The Care guide has the same installation instructions.

Add Bruce, backup and vet phone numbers in the Care guide on **Tyne’s phone**. Numbers entered on Bruce’s phone do not transfer. Contact numbers are not included in the source code or published repository.

## Progress and privacy

All progress, notes, contacts and location records are kept in the browser’s local storage. Devices and browsers do not sync. Clearing site data, private browsing, or changing the Pages domain/path may lose or separate progress. Use **Save a progress backup** to export a JSON snapshot; restore/import is not included.

The public app includes pet names, photos, routines and the supplied 24–28 December care dates. It has no address, house access codes or pre-filled private contact numbers. Never add those to a public repository. This is a checklist, not monitoring: Muji’s location is only the sitter’s last manual record. No background notifications or remote updates are sent.

## Care details to confirm with Bruce

- Start/finish times on the 24th/28th: currently all five dates have the full checklist.
- Biscuit quantities for the cats: not specified; the app does not invent a portion.
- Whether Muji should be inside overnight: not specified; no rule is assumed.
- Any additional house jobs, medication, litter duties or emergency instructions.

Pet care text follows Bruce’s supplied checklist and chat instructions. Water checks were added as a suggested routine. Monte’s daytime toast-corner snacks are a reference note, not a badge requirement.

## Editing and updates

Edit care content and dates in `model.js`, screens in `app.js`, styling in `styles.css`, and photographs in `assets/`. Keep the filenames or update references in both the model/screens and `sw.js`.

**On every release, change the cache version in both `sw.js` and `app.js`** (currently `tynes-pet-patrol-v5`). Ensure every resource in `sw.js` exists. Users with the app already open see **New version ready · update**; tapping it activates the waiting worker and reloads the app. Progress stays in local storage. New photographs are cached with the next app release.

This repository is independent of Stripe Estimation and all other projects.

Browser assets use explicit `?v=5` URL versions as well as an offline cache version. Bump these together on releases. If an old offline worker is stuck, open `refresh.html` on the live site; it updates the app cache while preserving local checklist data.
