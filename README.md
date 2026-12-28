# Santi's Captures

## Put it online (one time)
1. Create a GitHub repository. On a free GitHub account it must be public for Pages.
2. Upload everything in this folder, keeping the folders as they are. Include the hidden items `.pages.yml`, `.github` and `.nojekyll` (on a Mac press Cmd+Shift+. in Finder to see them).
3. In the repo: Settings > Pages > Source > **GitHub Actions**. The branch must be named `main`.
4. Open the Actions tab and wait for "Publish website" to finish. If it ran before step 3 and failed, choose "Run workflow".

## Set up the editor for the client
1. Sign in at https://app.pagescms.org with GitHub and install the app on this repository.
2. Open the project, then invite the client by email (Collaborators). They don't need to use GitHub.
3. Send them CLIENT-GUIDE.md.

## Preview on your computer
Run `python3 -m http.server` in this folder and open http://localhost:8000. Double-clicking the HTML files won't load the content.

## Changing the photo categories
Edit both the `SECTIONS` list in `assets/site.js` and the `values` list in `.pages.yml`.
