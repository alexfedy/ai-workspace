# AI Workspace — Bookmarks

A calm, modern dashboard for your AI tools. Every tool is a bookmark card that opens its website when clicked, with account names, notes, categories, search, drag-and-drop ordering, and light/dark themes.

The visual language follows the project skill at `.opencode/skills/premium-web-design/SKILL.md`: near-neutral OKLCH surfaces, one cobalt accent used sparingly, hairline 1px borders, flat elevation via lightness steps, pill controls, and Inter for UI type with Geist Mono for domains, labels, and numbers.

Built as a zero-dependency static site — no build step, no framework, no database. Deploy the folder as-is to Cloudflare Pages, Vercel, Netlify, GitHub Pages, or any static host.

> Linear: [ME-2 — Create a modern AI tools bookmark dashboard](https://linear.app/alexfedy/issue/ME-2/create-a-modern-ai-tools-bookmark-dashboard) · Project: `ai workspace` (P-ME-6, Personal)

## Features

- **Bookmark cards** — click any card (or its title) to open the tool in a new tab
- **Add / edit / delete** — name, website URL, account name, category, and notes
- **Auto favicons** — pulled from each site's domain, with a letter monogram fallback
- **Drag-and-drop reorder** — works with mouse, trackpad, and touch. Keyboard alternative: focus a card's drag handle and use the arrow keys
- **Search & filter** - search across name, URL, account, category, and notes; filter by category tabs with counts
- **Light & dark themes** — near-neutral off-white / near-black surfaces, follows your system preference by default, toggle in the header (persisted)
- **Focused UI details** — slim translucent sticky nav, hairline borders, category tabs with a single accent indicator, card actions that reveal on hover/focus (always visible on touch), and subtle 150–250ms motion
- **Seed data** — starts with 25 popular AI tools so the dashboard isn't empty
- **Seed updates** — when the seed list gains tools, existing lists pick up only the ones you don't already have (matched by name or by host + path); your entries, notes, edits, and deletions are left alone
- **LocalStorage persistence** — changes are saved in your browser automatically
- **JSON import / export** — back up your bookmarks, restore them, or move between browsers/devices (merge or replace)
- **Accessible & responsive** — native `<dialog>` modals, keyboard focus states, `prefers-reduced-motion` support, mobile-friendly layout

## Run locally

No build step. Either double-click `index.html`, or serve the folder:

```bash
cd C:\dev\ai-workspace
python -m http.server 4173
# open http://127.0.0.1:4173
```

Any static server works (`npx serve`, `wrangler pages dev`, `vercel dev`, etc.).

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `/` | Focus the search bar |
| `Esc` | Clear search (while focused) or close a dialog |
| `←` / `→` / `↑` / `↓` on a drag handle | Move that bookmark earlier / later |

Reordering is disabled while a search or category filter is active — clear filters first.

## Data & storage

- Bookmarks are stored under `localStorage` key `ai-workspace:bookmarks:v1`
- Theme preference is stored under `ai-workspace:theme`
- The last applied seed version is stored under `ai-workspace:seed-version`. On load, if a list predates the current seed version, any seed tool you don't already have is appended once, and the version is recorded so deletions stick. A deliberately empty list stays empty.
- Export downloads `ai-workspace-bookmarks-YYYY-MM-DD.json`:

```json
{
  "app": "ai-workspace",
  "version": 1,
  "exportedAt": "2026-12-17T19:28:59.599Z",
  "bookmarks": [
    {
      "name": "Claude",
      "url": "https://claude.ai/",
      "account": "work@example.com",
      "category": "Assistant",
      "notes": "Long-form writing and coding."
    }
  ]
}
```

- Import accepts this format (or a plain array of bookmark objects). Invalid entries — missing name or non-`http(s)` URLs — are skipped. **Merge** skips tools already in your list (same name + URL); **Replace all** clears the current list first.

## Deploy

Everything is static, so no build command or output directory configuration is needed beyond serving the repository root.

**Cloudflare Pages**
- Direct upload: create a Pages project and upload this folder, or use Wrangler:
  ```bash
  npx wrangler pages deploy . --project-name=ai-workspace
  ```
- Git integration: framework preset **None**, build command empty, output directory `/`

**Vercel**
- Import the repo — framework preset **Other**, no build command, output directory `./`
- Or deploy from the CLI:
  ```bash
  npx vercel --prod
  ```

## Notes

- Favicons are fetched from `https://www.google.com/s2/favicons` and fonts from Google Fonts (`Inter` / `Geist Mono`). Offline, favicons fall back to monograms and fonts fall back to system UI fonts; everything else works without a network.
- To reset to the sample bookmarks, clear the site's localStorage (or run `localStorage.removeItem('ai-workspace:bookmarks:v1')` in the console) and reload.

## Files

```
ai-workspace/
├── .opencode/skills/premium-web-design/SKILL.md   # Design skill for this project
├── index.html   # Markup, dialogs, inline SVG icons
├── styles.css   # OKLCH tokens, light/dark themes, responsive layout
├── app.js       # State, localStorage, rendering, drag & drop, import/export
└── README.md
```
