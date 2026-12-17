# Academic homepage

Edit page text directly in the Markdown files under `content/`:
- `content/contact.md` — name, affiliation, profile links and email addresses
- `content/about.md` — introduction paragraphs (`> ...` renders as the highlighted availability line)
- `content/papers.md` — publications (`status:`, `prep:` or `accepted:` plus optional ` ```bibtex ` block)
- `content/projects.md` — selected projects and the `### More projects` list
- `content/experience.md` — roles (`### Org | Dates`; dates containing `Present`, `Current` or `Ongoing` get the active timeline dot)
- `content/achievements.md` — bulleted achievements list
- `content/misc.md` — outside research

On GitHub Pages, `app.js` loads `content/*.md` directly at runtime with `cache: 'no-cache'` (no build step).
To preview edits to `content/*.md` locally, run `python3 -m http.server` in this directory and open `http://localhost:8000/`.
Opening `index.html` directly over `file://` still works using its embedded static snapshot.

When changing `style.css` or `app.js`, increment the `?v=` query parameter in `index.html` so browsers fetch the updated asset.
Add any new public files to the allowlist in `.gitignore`.
