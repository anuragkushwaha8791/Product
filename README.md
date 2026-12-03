# Battery CRM

Static web app (HTML/CSS/JS) on Firebase Auth + Firestore + Storage. Datasets: INC, LG (Livguard), Trontek (TK), BSS.

## Files
| File | Purpose |
|---|---|
| `index.html`, `css/style.css`, `js/app.js` | The app |
| `js/firebase-config.js` | Public Firebase web config |
| `firestore.rules`, `storage.rules` | **Security rules (required)** |
| `firebase.json`, `.firebaserc` | Hosting + security headers + rules deploy |

## New in this version
- **Data check** (left menu): every entry with a problem (no date, month mismatch, missing serial, blank issue/shout, spelling variants, duplicates...), listed per serial number with filters and an Edit button.
- **Monthly issue trend**: Last 3/6/12 months, year or all data; count / % of month; average, % share, last-3-vs-previous-3-months, % of grounded; chart per battery type.
- **Failure dashboard**: monthly failures + average, failure % of grounded, per battery type (INC, LG, TK, BSS).
- **Exports**: Excel = chart picture + table + raw rows; separate Data / Raw / PDF buttons on every chart and table.
- **Sidebar**: button at the top cycles full / icons only / hidden (remembered on each device).
- Grounded battery numbers are stored in Firestore `config/grounded` (admin edits). **Deploy firestore.rules again** (`firebase deploy --only firestore:rules`).

## Custom dashboards, editable columns, safety (latest)
- **Custom dashboards** (left menu): Option 1 = your own editable table (type / paste / import), Option 2 = live CRM data. Below it a fully editable, automatic pivot table + chart. Saved in Firestore (`boards`, `bdata`).
- **Columns** button (admin) on every CRM table: add / rename / delete columns (stored in `config/columns`).
- Safety: stricter Firestore rules for the new collections, escaped output, spreadsheet-formula guard on every export, 60-minute idle sign-out.
- After copying the files, **deploy firestore.rules again** (`firebase deploy --only firestore:rules`).

## Latest additions
- **Deployment report**: issues per month with % of deployed batteries (editable % basis, month / battery-type filters, deployed numbers saved in Firebase).
- **Battery master**: serial no, mfg date, Fr/SW/config/IoT ver; bulk import with template updates existing batteries; new entries auto-fill from it.
- **CRM settings** (admin): user permissions, dropdown choices via each table's Columns button.
- Issue date defaults to today on new entries.
- **Always re-deploy firestore.rules after updating** (`firebase deploy --only firestore:rules`).

## Deploy
1. Firebase console (project `lginctk-product`): enable **Authentication > Email/Password**, **Firestore**, **Storage**.
2. Deploy rules and hosting:
   ```
   npm i -g firebase-tools
   firebase login
   firebase deploy
   ```
   (or paste `firestore.rules` / `storage.rules` into the console Rules tabs and publish).
3. GitHub: push this folder to a repo. For GitHub Pages add your `*.github.io` domain under **Authentication > Settings > Authorized domains**.
4. The first admin must already have a document `users/<uid>` with `role: "admin"` (your existing admin has one). New users are created by an admin in the app (Users > New user).

## Security checklist
- Rules block everyone without an active `users/<uid>` profile; only admins manage users, delete data and import history.
- Google Cloud console > APIs & Services > Credentials > the browser API key > **restrict to HTTP referrers** (your hosting / GitHub Pages domain).
- Firebase console > **App Check** > register the web app (reCAPTCHA v3) and enforce for Firestore and Storage.
- Use strong passwords; disable users from Users > Edit instead of sharing logins.
- Photo links contain a long random token: do not post them publicly.
- Third-party libraries are version-pinned on cdnjs. For stricter protection, download them into `/vendor` and serve them from your own host.
- Firebase free plan limits: 20k writes / 50k reads per day, 1 GiB storage. Rows are packed 400 per document to stay inside them.
