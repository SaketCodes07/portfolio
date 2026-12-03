# Saket Saurabh — Portfolio

Static portfolio site: **https://saketcodes07.github.io**

Plain HTML, CSS and JavaScript, no build step. Host it on GitHub Pages (Settings → Pages → deploy from the `main` branch, root folder).

## Pages

| File | Purpose |
| --- | --- |
| `index.html` | Home / hero |
| `about.html` | Profile, experience, education |
| `skills.html` | Skills, LeetCode summary, what I am learning |
| `project.html` | Project cards with filters and detail reports |
| `interests.html` | Certifications (with certificate lightbox) and achievements |
| `hire.html` | Contact form (Formspree) and links |

Shared code lives in `style.css` and `script.js`. Project report text is in the `PROJECT_REPORTS` object in `script.js`.

## 3D Animated Background

- `scene.js` renders an animated WebGL particle constellation (Three.js, loaded from CDN as `three.min.js`) on a fixed full-screen `#three-canvas` layer.
- Pure black & white output; particle drift, gentle camera parallax on mouse move, slow 3D rotation.
- Respects `prefers-reduced-motion` (static frame) and pauses when the tab is hidden.

## Adding a new project

- Add a card to `project.html` and a matching entry (same `data-project-id`) in `PROJECT_REPORTS`.
- **New certificate:** add a card in `interests.html`; put the image in `image/` and reference it with `data-cert-img`.
- **LeetCode numbers:** the page fetches live stats and falls back to the static values in the HTML.

## Optional backend

`portfolio-backend/` is a small FastAPI contact-form service (SQLite + optional SMTP). The live site currently uses Formspree, so the backend is not required.
