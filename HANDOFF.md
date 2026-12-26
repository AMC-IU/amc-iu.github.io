# Handing the website to the next team

Allow half an hour, with both teams in the room.

## First-time setup (once)

The code lives in the club's GitHub organization: https://github.com/AMC-IU/AMC-Website. Keep at least two owners in it, so the club is never locked out when someone graduates.

1. In the club's Vercel account, import `AMC-IU/AMC-Website` as a new project. `vercel.json` already holds the build settings. The old site stays up while you check the new one.
2. Keep the repository public. Vercel's free plan doesn't deploy private repositories owned by an organization. Never put passwords or personal phone numbers in it.
3. Check the link Vercel gives you. The site can run on that link for as long as you need. When you have access to the domain, move assetmanagementclubiu.com from the old project to the new one, then press Redeploy on the latest deployment so link previews and search engines pick up the new address. Keep the old project for a week or two in case you need to go back.
4. Sign in at https://app.pagescms.org with GitHub and give it access to this repository.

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
| GitHub organization, AMC-IU | The website's files | |
| Vercel | Runs the website | |
| Domain registrar | Owns assetmanagementclubiu.com and renews it each year | |
| Outlook, assetmanagementclubiu@outlook.com | Club email and account recovery | |
| Google Form | Applications and responses | |

If the domain isn't renewed, the site goes offline and someone else can buy the name. Put the renewal date in the club calendar.
