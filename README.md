# Asset Management Club website

The site is one page. All of its words, names, dates and links live in the `content` folder. You can update it without knowing how to code.

Live at https://amc-iu.github.io until assetmanagementclubiu.com is connected.

New to this? Read this page. Taking over from last year's team? Read [HANDOFF.md](HANDOFF.md).

## Change something

**With forms (easiest).** Go to https://app.pagescms.org, sign in with GitHub and open this repository. Pick a page on the left, edit the form and save. The live site updates in a minute or two.

**On GitHub.** Open the file in the `content` folder, click the pencil, make the change and click "Commit changes". Keep the quotation marks and commas as they are.

| To change | Open |
| --- | --- |
| Application dates or the Google Form | `content/application.json` |
| Board members and LinkedIn links | `content/team.json` |
| Previous boards | `content/past-boards.json` |
| Placement numbers | `content/results.json` |
| Program weeks and the three columns in About | `content/program.json` |
| Tracks | `content/tracks.json` |
| Member quotes | `content/testimonials.json` |
| Club story and founders | `content/story.json` |
| Email, phone, address, introduction | `content/settings.json` |
| Photos | `public/images/team` |

If a change has a mistake in it, the site keeps showing the last good version. The error under the "Actions" tab on GitHub says which file to fix and how. To undo a change, open the file's "History" on GitHub and copy back the older version.

## Good to know

- **Applications open and close by themselves.** The page reads the two dates and shows "open January 1", then the form button, then "closed". The last day counts as open, in Bloomington time. To see another day, add `?preview-date=2027-01-10` to the web address.
- **LinkedIn links** look like `https://www.linkedin.com/in/their-name/`. Leave the field blank and the name shows without a link.
- **Board order.** List people alphabetically by last name within each group. Tracks show as a grid of equal blocks; a group with `"wide": true` runs across the full width.
- **Hosting** is free on GitHub Pages. Its limits, and what it can't do, are in [HANDOFF.md](HANDOFF.md#what-the-free-hosting-allows).
- **Photos** should be square, about 800 by 800 pixels.
- **Everything here can be read by anyone.** The repository has to be public, because free GitHub organizations can only publish public ones. Keep phone numbers and other private details of members out of it.

## Work on it on your own computer

Install [Node.js](https://nodejs.org) 20 or newer. There is nothing else to install.

```
npm run dev        preview at http://localhost:3000, updates as you save
npm run check      check the content for mistakes
npm test           run every test
npm run build      make the finished site in /dist
npm run new-year -- 2027-2028     archive this board and start the next
```

## How it is put together

```
content/     the words, names, dates and links
public/      photos, font, sharing image, phone icon (copied as they are)
src/         the design
  template.mjs             page structure
  styles.css               look and animation; colours are at the top
  main.js                  scrolling, menu, tracks, quotes
  application-status.mjs   open/closed logic
  graphics.mjs             track drawings and the market line
  logo.mjs                 the logo, in parts
  metal-bull.js            lights the metal bull on the opening screen
scripts/     build, preview, check, new-year
tests/       automatic tests
.pages.yml   sets up the edit forms (Pages CMS)
.github/     tests each change and puts it live (GitHub Pages)
```

The build uses only Node.js itself, with no packages to update, so it should still work years from now. If you add a field to a content file, add it to `.pages.yml` too; a test will remind you.

The program section scrolls sideways only when all of it fits on the screen, which `main.js` measures. If phase text gets longer, or the window is short, it switches to a normal stacked list by itself. On arrival, a ring of light runs out from the middle of the opening bull and switches it on; it waits until the page has fully loaded, and `ARRIVAL_WAIT` and `ARRIVAL_TIME` at the top of `metal-bull.js` set the pause and the speed. The bulls stop drawing when they are off screen or covered, and use fewer pixels on slow devices.

Sections inside a `.stack` work like the opening: the first (`.under`) holds still while the next slides over it.

The metal bull reads its shape from `public/images/bull-metal.webp`. If the logo ever changes, delete `data-metal="images/bull-metal.webp"` in `src/template.mjs` and the plain logo shows instead.

The font is Mona Sans, trimmed to weights 400 to 560 and widths 100 to 106% to load faster. For a bolder weight, replace the file with the full one. It is free under the licence in `public/fonts/OFL.txt`.
