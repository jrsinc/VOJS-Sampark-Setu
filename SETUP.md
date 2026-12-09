# Sampark Setu open directory: setup guide

Contact directory for Shree Visha Oswal Jain Samaj, Anand Ghatak.

- **Open to anyone with the link.** No sign-up, no code, no approval.
- **Only admins change the directory.** Visitors can only send a request for a correction, an addition or a removal.
- The website is hosted on **GitHub Pages**. The data lives in **Google Firebase**. Both are free at this size.

## What is in this folder

| Path | What it is |
|---|---|
| `site/` | The website. Upload the contents of this folder to GitHub. |
| `site/firebase-config.js` | The one file you must edit (step 2). |
| `site/privacy.html` | Privacy page. Add the admin's name and contact before publishing. |
| `firestore.rules` | Who may read and write what. Paste into Firebase (step 3). |
| `data/book-2024.json` | The 2024 Sampark Setu book, typed up. You load it once from the Admin tab (step 6). It does not need to go on GitHub. |

## 1. Create the Firebase project

1. Go to https://console.firebase.google.com and create a project, for example `sampark-setu`. The free Spark plan is fine.
2. **Authentication > Sign-in method**: enable **Email/Password** (used by admins only).
3. **Firestore Database > Create database**: production mode, location in India (for example `asia-south1`).
4. **Project settings > Your apps > Web app (</>)**: register an app called Sampark Setu. Firebase shows a `firebaseConfig` block.

## 2. Connect the site

Open `site/firebase-config.js` and replace each `PASTE_...` value with the matching value from the `firebaseConfig` block. Save.

## 3. Publish the access rules

**Firestore Database > Rules**: delete what is there, paste the whole of `firestore.rules`, and press **Publish**. Until you do this, nothing can be read or saved.

## 4. Create the admin

1. **Authentication > Users > Add user**: enter the admin's email and a strong password.
2. Copy that user's **User UID** from the list.
3. **Firestore Database > Start collection**: collection ID `admins`. Document ID = the User UID you copied. Add one field, for example `name` (string) = the admin's name. Save.

Repeat for each extra admin. To remove an admin, delete their document in `admins`.

## 5. Put the site on GitHub

1. On github.com open your repository (for example `VOJS-Sampark-Setu`). On a free GitHub account it must be public for Pages to work.
2. **Add file > Upload files**: upload everything inside `site/` so that `index.html` is at the top level of the repository.
3. **Settings > Pages**: Deploy from a branch > `main` > `/ (root)` > Save. After a minute or two the site is at `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`.
4. Back in Firebase: **Authentication > Settings > Authorized domains > Add domain** > `YOUR-USERNAME.github.io`.

To update the site later, upload the changed file to the repository again.

## 6. Load the 2024 book

1. Open the site, tap **Admin sign-in** at the bottom, and sign in with the admin email and password.
2. **Admin > Load the 2024 book file** > choose `data/book-2024.json` from your computer.

- 222 entries load, each marked as coming from the 2024 book. Loading twice is safe: entries already there are skipped.
- **The entries are public as soon as they load.** If you want to check them first, load the file, check, and only then share the link.
- The file was typed up by reading the scanned pages, so **phone numbers and spellings must be checked against the printed book**. Admins see the book serial number on every card. Fix an entry with its Edit button.
- 11 entries carry a "Check against the book" tag: ones where the print itself looks inconsistent (a repeated serial number, a short landline, two versions of one number).
- The book prints a few families twice (for example nos. 3 and 9, 5 and 166). They load as printed; remove the extra ones with Remove.

## 7. Day to day

- **Visitors** open the link and search by name, business, phone or town.
- **A change, addition or removal**: a visitor taps "Request a correction" on a card, or the "Request a change" tab, and gives their own name and number. The admin sees it under **Admin > Requests waiting**, phones the person if needed, edits or removes the entry, and marks the request done.
- **Admin edits**: sign in, then use Edit or Remove on any card, or **Admin > Add a family**.

## Good to know

- **Search engines.** `site/index.html` contains a line (`<meta name="robots" content="noindex, nofollow">`) that asks Google and others not to list the directory. People with the link can still open it. Delete that line if you want it to appear in search results.
- **Removal requests.** Treat them as a priority: the directory shows home addresses and personal numbers.
- **Daily limit.** The free plan allows about 50,000 entry reads a day, roughly 220 fresh opens of the full directory. If the site ever shows "did not load" late in the day, that limit was reached; it resets daily.
- **Request form.** Anyone can send a request, so the admin may see the occasional junk message. Mark it done to clear it.
- The admin password is the key to everything. Use a strong one and keep it to the admins.

## Before you go live

- [ ] `firebase-config.js` filled in
- [ ] Rules published in Firebase
- [ ] Admin user created and listed in `admins`
- [ ] `github.io` domain added to Authorized domains
- [ ] Admin contact added to `site/privacy.html`
- [ ] Book loaded and phone numbers checked against the print
