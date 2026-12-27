# tibhar940.github.io

Minimal personal website for GitHub Pages with four entry points:

- `/work` - professional page (default)
- `/life` - personal page
- `/projects` - project gallery
- `/balance` - easter-egg page

## Project Structure

- `work/index.html`, `life/index.html`, `projects/index.html`, `balance/index.html` - primary pages (clean URLs `/work`, `/life`, `/projects`, `/balance`)
- `index.html` - redirects `/` to `/work`
- `assets/css/main.css` - shared styles
- `assets/js/site.config.js` - editable site data and links
- `assets/js/main.js` - config injection logic
- `assets/js/ambient-bg.js` - ambient particle field background

## Update Content

Edit page content directly in:

- `work/index.html`
- `life/index.html`
- `projects/index.html`
- `balance/index.html`

## Update CV Link (Google Drive)

1. Open `assets/js/site.config.js`.
2. Update `cvUrl` value:

```js
cvUrl: "https://drive.google.com/file/d/YOUR_FILE_ID/view?usp=sharing"
```

All CV buttons are updated automatically from this single field.

## GitHub Pages

Repository name should be `tibhar940.github.io`.
After pushing to `main`, GitHub Pages serves the site at:

- `https://tibhar940.github.io/` (redirects to `/work`)
- `https://tibhar940.github.io/work`
- `https://tibhar940.github.io/life`
- `https://tibhar940.github.io/projects`
- `https://tibhar940.github.io/balance`
