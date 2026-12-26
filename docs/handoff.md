# Handing over the website

Allow half an hour, with both teams in the room.

- [Every year](#every-year): the checklist for both teams
- [Accounts to pass on](#accounts-to-pass-on): who holds what
- [Setting up](#setting-up-once): done once
- [Connecting the club's domain](#connecting-assetmanagementclubiucom-once): done once
- [What the free hosting allows](#what-the-free-hosting-allows)

## Every year

**Outgoing team**

- [ ] Move the current board into past boards. On a computer set up as in [How the code works](code.md#run-it-on-your-computer), run `npm run new-year -- 2027-2028` with the right years and save the change to GitHub. It leaves the groups empty for the new team.
- [ ] Update the placement numbers and the line saying where they came from.
- [ ] Add the new leads as owners in each account below. Check they can sign in before removing yourselves.

**Incoming team**

- [ ] Read [Editing the site](editing.md) and make one small change, to check you have access.
- [ ] Add the new board in [`content/team.json`](../content/team.json), and their photos.
- [ ] Set the dates, form link and cohort note in [`content/application.json`](../content/application.json).
- [ ] Add a `?preview-date=` during the application window and check the button opens the right form.

## Accounts to pass on

Fill in who holds each one. Do not write passwords here.

| Account | What it is for | Held by |
| --- | --- | --- |
| GitHub organization, AMC-IU | The website's files, and running the site | |
| Domain registrar | Owns assetmanagementclubiu.com and renews it each year | |
| Outlook, assetmanagementclubiu@outlook.com | Club email and account recovery | |
| Google Form | Applications and responses | |

If the domain isn't renewed, the site goes offline and someone else can buy the name. Put the renewal date in the club calendar.

## Setting up (once)

The code lives in the club's GitHub organization: https://github.com/AMC-IU/amc-iu.github.io. The repository's name sets the site's free address, https://amc-iu.github.io, so don't rename it. Keep at least two owners in it, so the club is never locked out when someone graduates.

GitHub also runs the website, through GitHub Pages, so there is no separate hosting account to pass on.

1. In the repository, open Settings, then Pages, and set Source to "GitHub Actions". Every change saved to `main` is then tested and put live by itself.
2. Keep the repository public, or the free site stops working. Never put passwords in it, or members' private details without their permission.
3. Sign in at https://app.pagescms.org with GitHub and give it access to this repository.

## Connecting assetmanagementclubiu.com (once)

The site runs on its free github.io address until this is done.

1. In the organization's Settings, open Pages and verify the domain. This stops anyone else from claiming it.
2. In the repository's Settings, open Pages, enter `www.assetmanagementclubiu.com` under Custom domain and save.
3. Where the domain's DNS is managed, replace the old website records with these. Leave any email (MX or TXT) records alone.

| Type | Name | Value |
| --- | --- | --- |
| CNAME | www | `amc-iu.github.io` |
| A | @ | `185.199.108.153` |
| A | @ | `185.199.109.153` |
| A | @ | `185.199.110.153` |
| A | @ | `185.199.111.153` |

4. When GitHub shows the domain as working, tick "Enforce HTTPS". It can take up to a day to become available.
5. Under the Actions tab, open "Website" and press "Run workflow", so link previews and search engines pick up the new address.

## What the free hosting allows

GitHub Pages costs nothing, and the site is far below its limits (checked December 2026; the current ones are at https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

| Limit | GitHub allows | This site |
| --- | --- | --- |
| Traffic | About 100 GB a month, as a guideline | About 0.2 MB per first visit, so roughly 500,000 visits |
| Size | 1 GB | About 1 MB |
| Time to publish a change | 10 minutes | A minute or two |

What it can't do:

- **Payments, passwords or card numbers.** GitHub doesn't allow them on Pages. To collect dues, link to a payment service.
- **Logins or a database.** It only serves finished pages. Applications go through Google Forms for this reason.
- **A private repository.** On the free plan, making it private takes the site down.

Photos are the only part likely to grow. Keep each one around 800 by 800 pixels.
