# Editing the site

You don't need to know how to code. There are two ways to make a change, and both go live by themselves in a minute or two.

## With forms (easiest)

1. Go to https://app.pagescms.org and sign in with GitHub.
2. Open `AMC-IU/amc-iu.github.io`.
3. Pick a page on the left, edit the form and save.

## On GitHub

1. Open the file in the [`content`](../content) folder.
2. Click the pencil, make the change and click "Commit changes".
3. Keep the quotation marks and commas as they are.

## Where everything is

| To change | In the forms | File |
| --- | --- | --- |
| Application dates or the Google Form | Application dates and form | `content/application.json` |
| Board members and their LinkedIn links | Current board | `content/team.json` |
| Previous boards | Past boards | `content/past-boards.json` |
| Placement numbers | Placement results | `content/results.json` |
| Program weeks and the three columns in About | Program | `content/program.json` |
| Tracks | Tracks | `content/tracks.json` |
| Member quotes | Member quotes | `content/testimonials.json` |
| Club story and founders | Story and founders | `content/story.json` |
| Email, phone, address, introduction | Contact details and introduction | `content/settings.json` |
| Photos | Media | `public/images/team` |

## Good to know

**Applications open and close by themselves.** The page reads the two dates and shows "open January 1", then the form button, then "closed". The last day counts as open, in Bloomington time. To see another day, add it to the address: https://www.assetmanagementclubiu.com/?preview-date=2027-01-10. The Google Form has its own on and off switch, so check that too.

**LinkedIn links** look like `https://www.linkedin.com/in/their-name/`. Leave the field blank and the name shows without a link.

**Phone numbers** for board members are optional and show under the name. Add one only if that person has agreed to it being public. They are left out when a board moves to past boards.

**Board order.** List people alphabetically by last name within each group. Tracks show as a grid of equal blocks. A group set to "Run across the full width" gets its own row.

**Photos** should be square, about 800 by 800 pixels, saved as JPG, PNG or WebP.

## If a change doesn't show up

1. Wait two minutes and refresh the page.
2. Open the [Actions tab](https://github.com/AMC-IU/amc-iu.github.io/actions). A red cross means the change has a mistake. Click it to see which file to fix and how.
3. To undo a change, open the file on GitHub, click "History" and copy back the older version.
