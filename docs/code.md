# How the code works

The site is plain HTML, CSS and JavaScript. The build uses only Node.js itself, with no packages to update, so it should still work years from now.

## Run it on your computer

Install [Node.js](https://nodejs.org) 20 or newer. There is nothing else to install.

| Command | What it does |
| --- | --- |
| `npm run dev` | Preview at http://localhost:3000, updates as you save |
| `npm run check` | Check the content for mistakes |
| `npm test` | Run every test |
| `npm run build` | Make the finished site in `dist` |
| `npm run new-year -- 2027-2028` | Move this board to past boards and start the next |

## From a change to the live site

1. A change is saved to `main`.
2. `.github/workflows/website.yml` runs the tests.
3. If they pass, `scripts/build.mjs` puts the content into the template and makes one finished page.
4. GitHub Pages publishes it.

## The files

**`src`, the design**

| File | What it does |
| --- | --- |
| `template.mjs` | The structure of the page, top to bottom |
| `styles.css` | Look and animation. Colours and spacing are at the top |
| `main.js` | Scrolling, menu, tracks, quotes |
| `metal-bull.js` | Lights the metal bull |
| `application-status.mjs` | Works out if applications are upcoming, open or closed |
| `graphics.mjs` | Track drawings and the market line |
| `logo.mjs` | The logo, in parts |

**`scripts`, the tools**

| File | What it does |
| --- | --- |
| `build.mjs` | Makes the finished site |
| `content.mjs` | Loads the content files and checks them for mistakes |
| `check.mjs` | Runs those checks on their own |
| `dev.mjs` | The live preview |
| `new-year.mjs` | Moves the board to past boards |

If you add a field to a content file, add it to `.pages.yml` too, so it appears in the forms. A test will remind you.

## Things worth knowing before you change them

**The program section** scrolls sideways only when all of it fits on the screen, which `main.js` measures. If the text gets longer, or the window is short, it becomes a normal stacked list by itself.

**Sections that slide over each other** sit inside a `.stack`. The first one, marked `.under`, holds still while the next slides over it.

**The metal bull** reads its shape from `public/images/bull-metal.webp`. If the logo ever changes, delete `data-metal="images/bull-metal.webp"` in `src/template.mjs`, and the plain logo shows instead. On arrival, a ring of light runs out from the middle and switches the bull on. `ARRIVAL_WAIT` and `ARRIVAL_TIME` at the top of `metal-bull.js` set the pause and the speed. The bulls stop drawing when they are off screen or covered, and use fewer pixels on slow devices.

**The font** is Mona Sans, trimmed to weights 400 to 560 and widths 100 to 106% so it loads faster. For a bolder weight, replace the file with the full one. It is free under the licence in `public/fonts/OFL.txt`.

**The web address** comes from `content/settings.json`. If the custom domain is ever removed in GitHub, link previews and search engines switch back to the github.io address by themselves.
