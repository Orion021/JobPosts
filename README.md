# Job Posts

Mobile-friendly job listing page that loads `TN_Central_PSU_MCA_Job_Openings_Dec2026-v2.csv` in the browser.

## Publish with GitHub Pages

Commit `index.html`, `styles.css`, `app.js`, and the CSV together. GitHub's **Deploy from a branch** option supports the repository root or `/docs`:

- Put these files at the repository root and select `/(root)`, or put them in `/docs` and select `/docs`.
- If you want to keep them in `JobPosts/`, use a GitHub Actions Pages workflow that publishes that folder as the artifact.

The app uses relative asset paths, so it also works when published at a project URL such as `https://username.github.io/repository/`. Keep the CSV beside `index.html`; its filename must match the one referenced in `app.js`.

## Run locally

From the folder containing `index.html`, run `python -m http.server 8000` and open <http://localhost:8000>. A local server is needed because browsers restrict loading a CSV from a `file://` page.

The page supports free-text search and status/sector filters. Official portal links are opened over HTTPS.
