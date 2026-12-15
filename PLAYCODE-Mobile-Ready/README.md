# PLAYCODE — Mobile-Ready Practice IDE

Developed by Preetham HB.

## Pages

- `index.html` + `ide.js` — multi-file browser IDE, language starters, local workspace persistence, device file import/export, editor helpers, HTML preview, cloud runners for Python/C/C++/Java/JavaScript, and a sandboxed HTML/CSS/JS preview.
- `dsa.html` + `dsa.js` — 105 generated engineering practice variations, search/filter, example bug/fix views, send-to-IDE, built-in explanation, and optional Gemini API analysis.
- `hub.html` + `hub.js` — Git command learning simulator and public GitHub repository search. Import downloads real text/source files from a public repository into the IDE workspace.
- `styles.css` — shared dark responsive layout with mobile touch targets, safe-area spacing, and stacked layouts.

## Run locally

Serve this folder with a local web server (recommended; some browser APIs are restricted on `file://`):

```bash
python -m http.server 8000
```

Open `http://localhost:8000`.

No build step or package installation is required.

## Mobile notes

- The UI adapts to narrow screens and landscape orientation.
- Device file picker support depends on browser/platform. If unavailable, the app falls back to a standard upload/download flow.
- Browser local storage is used for the local workspace. Clearing site data removes locally saved work; export important files regularly.
- Python, C, C++, and Java execution uses third-party cloud compiler services and requires internet access.
- JavaScript execution uses the cloud runner. HTML/CSS/JS preview runs in a sandboxed iframe.
- The Git terminal is a **learning simulator**. It does not create real commits or push to GitHub.
- GitHub repository search uses the public GitHub API. Import downloads a limited set of real text/source files; it does not import Git history, authenticate the user, or grant repository write access.
- Gemini analysis is optional. If used, the API key is sent directly to Google's API for that request and is not saved by PLAYCODE. For production use, move this integration behind a secure backend.

## Important limitations

This is a static browser application, not yet a production cloud IDE. Real GitHub OAuth, account management, authenticated push/commit, branch creation on GitHub, pull requests, and server-side workspace sync require a backend and must not be simulated as completed functionality.
