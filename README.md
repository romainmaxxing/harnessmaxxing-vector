# Vector: your workspace as a map

A page extension for [Harness Maxxing](https://harness-maxxing.com) that draws your whole workspace as a living graph:
projects, topics, `CLAUDE.md` instructions, memories, plans, skills, docs and recent sessions, with every link between
them. See at a glance what Claude knows, where it lives, which sessions touched it, and what needs a clean-up.

![Vector](https://raw.githubusercontent.com/romainmaxxing/harnessmaxxing-vector/main/docs/map.webp)

## What it shows

- **Map**: one coloured zone per project; topics, files and sessions around it. Hover an item to light up its links,
  click it for the details (excerpt, backlinks, files a session read or wrote), double-click to center on it.
- **Around**: only what touches one item, in rings by distance (1 to 3 hops).
- **Health**: what deserves a clean-up: heavy memories (over 12 KB), side memories never mentioned nor opened,
  topics without a session for 21 days, plans untouched for 21 days.
- **Timeline**: new sessions per day over the last 21 days, 2 months or everything; click a day to keep only the sessions
  up to that day, or press play to replay the activity.
- Search (`/`), filters by project, type of item and type of link, colours by type or by project, `[` and `]` to
  close the side panels. The interface follows the Harness theme (light or dark) and speaks English or French.
- **On a phone**: the side panels become drawers over the map (closed at start), tapping an item opens its details,
  tapping the empty map closes them, and two fingers pinch to zoom.
- **Presentation mode**: when you hide information in Harness (the eye button, or Shift+P), Vector redraws in place
  with generic names (Project 1, Topic 4, Session 12) and no excerpt or path.

## What it reads, and what it sends

- It **reads** the Markdown files of your workspace (`CLAUDE.md`, `memory*.md`, files in `plans/`, UPPERCASE `.md`
  files such as `README.md`, and the topics' skills), and the session records of Harness Maxxing (title, dates,
  number of turns, the start of the last answer, and the files a session read or wrote).
- Links come from the text: paths like `projects/<project>/topics/<topic>/...`, topic names in backticks
  (`` `project/topic` ``), Markdown links and `[[wiki links]]`.
- It **writes** only its cache (one JSON file per period, kept 5 minutes) in its own data folder.
- It **sends nothing anywhere**: no network call, no API key, no service. Everything stays on your server and in your
  browser.

## Install

Ask Claude in any session of your Harness Maxxing:

> Install the community extension Vector from https://github.com/romainmaxxing/harnessmaxxing-vector

Or by hand: copy this folder to `<workspace>/extensions/vector/`. The page appears under Extensions in the sidebar
(pin it to keep it at hand).

## Remove

Delete `<workspace>/extensions/vector/`. Its cache lives in the extension's data folder
(`<state>/extensions/vector/`, `/var/lib/claude-maxxing/extensions/vector/` on a standard install): delete it too.

## Develop

The server serves only `page.js`: edit the modules in `src/`, then rebuild it.

```bash
python3 -I build.py      # src/*.js -> page.js
node --check page.js
```

`api.py` builds the graph (`GET graph?days=21|60|0&fresh=1`); `src/graph.js` is the simulation and the canvas,
`src/page.js` the loading and the presentation mode, `src/i18n.js` the texts.

## License

MIT, see [LICENSE](LICENSE).
