<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your app

This contains everything you need to run your app locally.

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Run the app:
   `npm run dev`

## Deploy to GitHub Pages (project site)

1. Install dependencies:
   `npm install`
2. Build the site:
   `npm run build`
3. In GitHub, open **Settings → Pages** and set:
   - Source: **Deploy from a branch**
   - Branch: **main**
   - Folder: **/docs**

The build output is written to `/docs`, so commit and push it before enabling Pages.

## BYOK (Bring Your Own Key) for Gemini

AI features are optional and only work when you provide your own Gemini API key.

1. Open **AI Settings** in the app.
2. Paste your Gemini API key.
3. The key is stored in your browser **localStorage** and used directly from the client.

If no key is set, the game still runs normally and AI features remain disabled.
