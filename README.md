# DocArch

English-language architecture documentation for a system Alex Schiessl runs at home:
TraySorter, DocIndex, and Paperless-NGX handle documents. TrayAgent is shown only as an optional model backend for DocIndex.

The site uses only HTML, CSS and vanilla JavaScript. The diagram and the
three sample workflows are illustrations: they do not call the homelab or
process uploaded documents. The PDF, email, and library walkthroughs move only when the reader advances a step.
UI examples, files, and counts are fictional.

## Preview

Unzip the release into a folder named `docarch` and open its `index.html` in a browser. Alternatively,
serve the folder using a local web server:

```bash
cd docarch
python3 -m http.server 8090 --bind 127.0.0.1
```

Open `http://localhost:8090/`.

## GitHub Pages

Intended repository: `arjs-public/docarch`. Publish the contents of the
`docarch` folder at the repository root, not as a nested folder. The release
contains only `index.html`, `styles.css`, `app.js`, this README, and
`.nojekyll` (which disables Jekyll processing). No build is needed.

After approval, use **Settings → Pages → Deploy from a branch → main / (root)**.
Expected default URL: `https://arjs-public.github.io/docarch/`.
