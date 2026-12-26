# Handing the website to the next team

Allow half an hour, with both teams in the room.

## First-time setup (once)

The code lives in the club's GitHub organization: https://github.com/AMC-IU/amc-iu.github.io. The repository's name sets the site's free address, https://amc-iu.github.io, so don't rename it. Keep at least two owners in it, so the club is never locked out when someone graduates.

GitHub also runs the website, through GitHub Pages, so there is no separate hosting account to pass on.

1. In the repository, open Settings, then Pages, and set Source to "GitHub Actions". Every change saved to `main` is then tested and put live by itself.
2. Keep the repository public, or the free site stops working. Never put passwords or members' personal phone numbers in it.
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

## Every year

**Outgoing team**

- [ ] Run `npm run new-year -- 2027-2028` with the right years. It moves the current board into past boards and leaves the groups empty.
- [ ] Update the placement numbers and the line saying where they came from.
- [ ] Add the new leads as owners in each account below. Check they can sign in before removing yourselves.

**Incoming team**

- [ ] Add the new board in `content/team.json`, and their photos.
- [ ] Set the cohort name, dates and form link in `content/application.json`.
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
