# F1 Today

Formula 1 standings and results as they stood on any date, from 1950 to today.

Pick a race weekend (season + Grand Prix) or any date, then switch between:

- **Going in** — drivers' and teams' standings after the previous round, last race's podium, and the line-up of cars
  for the weekend (team by team, never in results order). The weekend schedule is one tap away under the header.
- **Weekend results** — race, sprint and qualifying results, and the standings after this round with places and points gained.

### No spoilers

The app is built for catching up without seeing results you haven't watched. Tap the shield in the header for the
settings:

- **Spoiler shield:** set the last race you've watched, and anything after it (results, standings, the "Last time out"
  podium, driver stats) is blocked until you tap "I've watched it". The home page shows the next race for you.
- **Hide results until I tap** (on by default): weekend results stay covered until you tap Reveal, once per weekend per
  visit.
- A new weekend, a picked date and a driver page always open on "Going in", and the results open on the first session
  of the weekend (qualifying or the sprint), not the race.

Settings are saved on the device (browser storage).

Tap any driver to see their season up to that weekend: championship position, wins, podiums, poles, DNFs (with the
reason for each), averages, places gained, sprints, a head-to-head with each teammate, and a race-by-race log.

Tap any team (in the Teams standings, or the team name on a driver's page) for the team's season the same way:
championship position, wins, podiums, 1–2 finishes, poles and front-row lockouts, points races, DNFs car by car, each
driver's share of the points, the head-to-head between its drivers, and a race-by-race log with both cars' finishes.

Driver photos are F1's official headshots from [OpenF1](https://openf1.org) (2023 on), with the photo from the
driver's Wikipedia page as the fallback for earlier eras or when there's no headshot. Set `VITE_OPENF1_API_BASE` to use
another OpenF1 server.

Built with React, TypeScript, Material UI and TanStack Query on Vite. Data comes from the free
[Jolpica F1 API](https://github.com/jolpica/jolpica-f1) (the successor to Ergast), called straight from the browser,
so there is no backend.

## Run it

Needs Node 22 or later.

```bash
npm install
npm run dev
```

Vite prints a **Local** address and a **Network** address. To try it on your phone, connect it to the same Wi-Fi as
your computer and open the Network address (e.g. `http://192.168.1.23:5173`).

| Command           | What it does                                                 |
| ----------------- | ------------------------------------------------------------ |
| `npm run dev`     | Dev server with live reload (also reachable on your network) |
| `npm test`        | Unit tests (Vitest)                                          |
| `npm run lint`    | Lint (oxlint)                                                |
| `npm run format`  | Format everything with Prettier                              |
| `npm run build`   | Type-check and build the static site into `dist/`            |
| `npm run preview` | Serve the built `dist/` locally                              |

## Deploy

The build is a static site with hash-based URLs (`/#/2024/6?view=post`), so it works on any static host with no
rewrite rules.

- **Netlify or Vercel (free, works with private repos):** import the GitHub repo. The build command (`npm run build`)
  and output folder (`dist`) are detected automatically (Netlify also reads `netlify.toml`). Every branch and pull
  request gets its own preview link.
- **GitHub Pages:** needs a public repo or a paid GitHub plan. In the repo settings, set **Pages → Source** to
  _GitHub Actions_, then add the Actions variable `DEPLOY_PAGES` = `true`. Every push to `main` then deploys.

On a phone, open the site and use **Add to Home Screen** to get a full-screen app icon.

## Project layout

```
src/
  theme/            ← all styling lives here
    tokens.ts         colours, fonts, radii, layout sizes (the one place to restyle)
    theme.ts          turns the tokens into a Material UI theme + component overrides
    teamColors.ts     team colour per constructorId
    fonts.css         web fonts (Titillium Web; slot for the licensed F1 font)
  api/
    client.ts         fetch wrapper for the Jolpica API (with rate limiting)
    photos.ts         driver photos from OpenF1 and Wikipedia (+ useDriverPhoto.ts hook)
    queries.ts        TanStack Query hooks
    types.ts          API response types
  lib/
    weekend.ts        date → weekend logic, session lists (unit-tested)
    driverStats.ts    a driver's season stats and teammate head-to-heads up to a round (unit-tested)
    teamStats.ts      a team's season stats up to a round, car by car and driver by driver (unit-tested)
    spoilers.ts       which race a view would give away, session order (unit-tested)
    spoilerSettings.ts  spoiler settings saved on the device, and revealed weekends
    format.ts         dates, points, country flags
  components/        reusable UI: tables, podium, picker, header…
    spoilers/         spoiler shield, tap-to-reveal, settings dialog, "Up next for you"
  pages/
    HomePage.tsx
    weekend/          weekend page, "Going in" and "Weekend results" views, tabs
    driver/           driver stats page (#/2024/6/driver/hamilton?view=post) and its cards
    team/             team stats page (#/2024/6/team/mclaren?view=pre) and its cards
  routes.ts          URL helpers
```

## Changing the look

- **Colours, fonts, corner radius, spacing:** edit `src/theme/tokens.ts`. Everything else reads from it.
- **How a Material UI component looks everywhere** (buttons, tabs, tables…): edit its entry under `components` in
  `src/theme/theme.ts`.
- **Team colours:** `src/theme/teamColors.ts`.
- **The F1 typeface:** F1's own font is licensed, so the app uses Titillium Web. If you have the font files, follow the
  note in `src/theme/fonts.css`. The font stacks already list it first.
- In components, use theme values (`sx={(t) => ({ color: t.f1.colors.delta.up })}`, `color: 'primary.main'`) rather
  than hard-coded colours, so a token change reaches every screen.
- The F1-style card with the red top-right corner is a Paper variant: `<Paper variant="corner">`.

## Data notes

- The API allows about 4 requests a second and 500 an hour. The client spaces requests out, each tab loads only its
  own data, and responses are cached in memory for the session.
- Results usually appear a few hours after a session ends.
- Detailed qualifying times exist from 1994. The constructors' championship began in 1958.

Unofficial fan project, not associated with Formula 1.
