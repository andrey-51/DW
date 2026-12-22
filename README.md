# DataWave website

Source of [data-wave.tech](https://data-wave.tech). A small static site: no framework, no cookies, no analytics, no external requests.

## Publishing

Every push to `main` runs `.github/workflows/pages.yml`, which builds the site and publishes it on GitHub Pages in a minute or two. Progress shows in the **Actions** tab. If the build finds a broken link, the live site stays as it was.

## Editing

**Small text changes:** open the page in `src/pages/` on github.com, click the pencil icon, edit and commit to `main`.

**Larger changes:** clone the repository, edit, then preview (Python 3.9 or newer, nothing to install):

```sh
python3 build.py            # build into site/ and check every internal link
python3 build.py --serve    # build, then open http://localhost:8000
```

```
build.py               site address, contact email and the build itself
src/layout.html        header, footer and page head shared by every page
src/pages/             one file per page: results.html becomes /results/
static/                styles, script, fonts and images, copied as they are
site/                  generated, not stored in Git
```

- The contact address and the prefilled emails (demo and outbound) are set once, at the top of `build.py`.
- The "Follow one customer" examples on the home page live in `static/assets/js/site.js`. The first example is also in `src/pages/index.html`, so the page works without JavaScript.

## Design

The look comes from nautical charts: white deep water, blue shallows, buff land and a magenta course line that joins a customer's records. Colours are defined at the top of `static/assets/css/site.css`.

Fonts are Schibsted Grotesk and Spline Sans Mono, both under the SIL Open Font License. The licences are in `static/assets/fonts/`.
