# PDF AI Reader

A PDF reader for phone (Android) and computer that has an AI tutor built in.
Select any word or sentence, then tap **Explain**. The answer appears in a chat that stays with that PDF.

## Files (upload all of them, together)
- index.html: the app itself
- manifest.json: lets phones and computers install it like a normal app
- sw.js: lets the app open fast and work offline
- icon-192.png, icon-512.png, icon-maskable-512.png: app icons

## Free hosting on GitHub Pages
1. Sign in at github.com. Click **+** (top right), then **New repository**.
2. Name it `pdf-ai-reader`, choose **Public**, then click **Create repository**.
3. Click the link **uploading an existing file**. Drag all the files above into the box, then click **Commit changes**.
4. Open **Settings**, then **Pages** (in the left menu). Under "Branch", choose **main** and **/(root)**, then click **Save**.
5. Wait 1–2 minutes. Your app's address is `https://YOUR-GITHUB-NAME.github.io/pdf-ai-reader/`

Your API keys are never uploaded. They stay only on each device where you type them.

## Updating the app later
Upload the changed file the same way, so it replaces the old one. Then open sw.js and raise the number in `pdfai-v2` (to `pdfai-v3`, and so on), so devices download the new version.
