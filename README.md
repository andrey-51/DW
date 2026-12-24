# DataWave website

Source of [data-wave.tech](https://data-wave.tech). A small static site: no framework, no cookies, no analytics, no external requests.

## Publishing

Every push to `main` runs `.github/workflows/pages.yml`, which builds the site and publishes it on GitHub Pages in a minute or two. Progress shows in the **Actions** tab. If the build finds a broken link, the live site stays as it was.

**If the live site shows this README, or "Site not found":** open [Settings, Pages](https://github.com/andrey-51/DW/settings/pages). **Source** must be **GitHub Actions**, not "Deploy from a branch", and **Custom domain** must be `data-wave.tech`. Then open the latest "Deploy to GitHub Pages" run in the **Actions** tab and press **Re-run all jobs**. Making the repository private switches Pages off on the free plan.

## Changing the home page

Six home pages are ready. One file decides which is live:

1. Open [`home-page.txt`](https://github.com/andrey-51/DW/edit/main/home-page.txt) on github.com.
2. Change the last line to one of the names below.
3. Press **Commit changes** and keep the `main` branch selected.

The site updates in about a minute. The other pages take on the same look. To go back, change the name again. A misspelled name stops the build, so the live site stays as it was. The **Actions** tab then lists the names you can use.

| Name | Home page | First screen |
|---|---|---|
| `chart` | Nautical chart, the original | Follow one customer through four events |
| `record` | A. Live record | Pick an event and watch the record change |
| `console` | B. Operator console | A ranked lead queue |
| `perimeter` | C. Inside your perimeter | What stays on your servers and what leaves |
| `curve` | D. Readiness curve | One score moving through a week |
| `identity` | E. Identity resolution | 120 raw records become 40 customers |

All six can be opened at any time at [data-wave.tech/preview](https://data-wave.tech/preview/). That page is hidden from search engines and nothing links to it, but anyone with the address can open it.

## Editing

**Small text changes:** open the page in `src/pages/` on github.com, click the pencil icon, edit and commit to `main`.

**Larger changes:** clone the repository, edit, then preview (Python 3.9 or newer, nothing to install):

```sh
python3 build.py            # build into site/ and check every internal link
python3 build.py --serve    # build, then open http://localhost:8000
python3 build.py --home console --serve    # try another home page without changing the file
```

```
home-page.txt          which home page is live
build.py               site address, contact email and the build itself
src/layout.html        header, footer and page head shared by every page
src/home/              the six home pages
src/pages/             the other pages: results.html becomes /results/
src/parts/             large drawings used inside a page
static/assets/css/     site.css for every page, designs/ for the look of each home page
static/                also scripts, fonts and images, copied as they are
site/                  generated, not stored in Git
```

- The contact address and the prefilled emails (demo and outbound) are set once, at the top of `build.py`.
- The first example on each home page is in its file in `src/home/`, so the page works without JavaScript. The other examples are in `static/assets/js/home/`, for the original in `static/assets/js/site.js`.
- After changing a first screen, update its picture for link previews: `static/assets/img/<name>/og.png`, 1200 by 630 pixels.

## Design

`static/assets/css/site.css` holds the layout and the original colours, taken from nautical charts. Each other design is a file in `static/assets/css/designs/` that replaces the colours, type and corners. `technical.css` holds what those five share.

Fonts are stored in `static/assets/fonts/` with their licences, all under the SIL Open Font License.
