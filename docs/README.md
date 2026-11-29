# quick-note

A small, local-first note app built with HTML5, CSS3 and native ES modules. No framework, build step, or third-party runtime dependency.

## Run

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Open <http://127.0.0.1:8080/>. Native ES modules require HTTP; `file://` is not supported.

## Sign in

This is a local demo credential: username `admin`, password `Admin.123`. It is not real security; anyone with access to the browser profile can read the locally stored notes. Do not store sensitive information.

## Using notes

- Expand **Take a note…** to capture a note. Title is optional; content or title alone is enough.
- Open a note by activating its title (or clicking its preview) to edit it inline. Edits autosave after 500 ms and when the editor closes. A reload before "Saved" appears can lose the last few keystrokes.
- Pin, archive, move to trash, restore, and permanently delete from the card or editor actions.
- Create labels from **Manage labels**, assign them in the editor or composer, and filter by selecting a label.
- Search is scoped to the current view and combines with a color filter.
- **Export data** downloads a JSON backup locally; nothing is sent to a server.

## Validation

```bash
node tests/run.mjs
```

Open <http://127.0.0.1:8080/tests/> for the browser runner. See `specs/001-personal-notes-app/quickstart.md` for the full smoke-test checklist, including storage migration, quota, corruption, accessibility, and performance scenarios.

### Measured payload (2026-11-29)

```text
JavaScript (runtime .mjs, tests excluded): 51,196 bytes  (< 51,200) ✅
CSS (css/styles.css): 9,259 bytes                         (< 20,480) ✅
HTML (index.html): 1,049 bytes                            (< 10,240) ✅
Third-party runtime requests: 0                                        ✅
```

All payload budgets now pass. The reduction was done by shortening non-normative strings, removing
unused exports and dead code, and compacting class/attribute tokens consistently in `js/` and
`css/styles.css`. No dependency, build step, bundler, or minifier was introduced.

## Deploy

### GitHub Pages

1. Push `index.html`, `css/`, `js/`, `docs/`, `.nojekyll` and `vercel.json` to the repository.
2. In the repo, go to **Settings → Pages → Build and deployment**.
3. Select **Deploy from a branch**, choose `main` and `/ (root)`, then Save.
4. Open `https://<usuario>.github.io/<repo>/`.

`.nojekyll` prevents Jekyll from processing the static files. Relative paths work under a project
subpath.

### Vercel

1. **Add New → Project** and import the repository.
2. Framework Preset: **Other**. Root Directory: `.`. Build Command: *(empty)*. Output Directory: `.`.
3. Deploy. `vercel.json` already pins the output directory.
4. Open the deployment URL.

### Post-deploy check

- Sign in with `admin` / `Admin.123`, create a note, reload, and export JSON.
- DevTools → Network: only same-origin requests; zero third-party.
- DevTools → Console: no CSP violations.
- Confirm `js/app.mjs` is served as `text/javascript` or `application/javascript`.

> Opening `index.html` directly with `file://` is still not supported: native ES modules require
> HTTP. Use GitHub Pages, Vercel, or a local static server.

## Storage

Notes and labels are stored in `localStorage` below 1 MB and 500 notes, then migrated once to IndexedDB above either threshold. The session flag is always stored locally and survives reloads and browser restarts until **Log out**. Other tabs do not sync live; the last write wins after a reload.
