# VigyanLab — NCERT Class 10 Interactive Physics Laboratory

A bilingual (**English** & **Hindi**), offline-ready (PWA) NCERT Class 10 Physics simulation website with verified student access, anti-dummy mobile validation, evaluator audit dashboard, and SEO readiness.

## Key Features
1. **Verified Student Login (+91 Mobile Whitelist + Anti-Dummy System)**
   - Login requires a whitelisted `+91` mobile number + Class Code (`PHY10-2026`) + 4-digit PIN.
   - Blocks dummy numbers (`1234567890`, repeated digits like `9999999999`, sequential digits, non-`[6-9]` prefixes) and numbers not in `studentRoster`.
   - First login locks matched Roll No & Student Name, sets a 4-digit PIN, and binds a `deviceToken` (`Multi-Device Alert` flagged if accessed from another browser).
   - Includes a `"Fill Sample Registered Student"` button for quick testing.
2. **Evaluator / Teacher Audit Dashboard (`Evaluator View`, PIN `2026`)**
   - Protected by PIN `2026` in the navbar.
   - Displays Audit Table: `Roll No`, `Student Name`, `Masked Mobile (+91-98XXXX5601)`, `Device Status` (`Verified Single Device` vs `Multi-Device Alert`), `Completed Sims (X/10)`, `Active Time Spent`, `Quiz Score`, and **Export CSV Report**.
   - Editable `studentRoster` panel to add/remove whitelisted students or reset device bindings.
3. **10 Interactive NCERT Class 10 Physics Simulations** (Pure `computeState(params)` + HTML Canvas 2D + Observation Tables + Live Graphs + 5 CBQ Quiz Questions + Printable Worksheets).
4. **Class 11 & 12 (WIP) + Google SEO**
   - Dedicated `Class 11 & 12 (WIP)` tab with `Work in Progress` badges.
   - Includes SEO `<title>`, `<meta name="description">`, Open Graph tags, `robots.txt`, and `sitemap.xml`.

---

## Publish on GitHub Pages
1. Upload all files inside `vigyanlab/` (`index.html`, `.nojekyll`, `robots.txt`, `sitemap.xml`, `manifest.webmanifest`, `sw.js`, `css/`, `js/`, `content/`, `icons/`, `tests/`) to the root of a public GitHub repository.
2. Open **Settings → Pages** → **Deploy from a branch** → select `main` and `/ (root)` → **Save**.

## Local Preview
```bash
cd vigyanlab
python3 -m http.server 8080
```
- Website: `http://localhost:8080/`
- Unit Tests: `http://localhost:8080/tests/runner.html`
