# Handing the website to the next team

Allow half an hour, with both teams in the room.

## First-time setup (once)

1. Create a GitHub organization for the club, using the club email, so the site never belongs to one student.
2. Create a repository in it and upload everything in this folder, including the files whose names start with a dot.
3. In the Vercel account that runs the current site, import the repository as a new project. `vercel.json` already holds the build settings. The old site stays up while you check the new one. If a free Vercel plan refuses a private organization repository, make the repository public. Nothing in it is secret.
4. Check the link Vercel gives you. Then move assetmanagementclubiu.com from the old project to the new one, and keep the old project for a week or two in case you need to go back.
5. Sign in at https://app.pagescms.org with GitHub and give it access to this repository.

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
| GitHub organization | The website's files | |
| Vercel | Runs the website | |
| Domain registrar | Owns assetmanagementclubiu.com and renews it each year | |
| Outlook, assetmanagementclubiu@outlook.com | Club email and account recovery | |
| Google Form | Applications and responses | |

If the domain isn't renewed, the site goes offline and someone else can buy the name. Put the renewal date in the club calendar.
