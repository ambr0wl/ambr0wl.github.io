# ambr0wl CRT — local and GitHub Pages

This build works both:

- after double-clicking `index.html` (`file://`),
- on GitHub Pages.

Files required in one directory:

- `index.html`
- `terminal.behaviour.js`
- `terminal.js`
- `crt-fit.js`

The behaviour configuration is JavaScript rather than JSON, so the browser does not need `fetch()` and does not hit the local-file CORS restriction.
