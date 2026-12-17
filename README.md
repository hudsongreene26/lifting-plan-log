# 2027 Lifting Log

A phone-friendly workout tracker for my 2027 lifting plan: five training days a week for 52 weeks, with every main lift worked out as a percentage of an estimated 1-rep max (e1RM = weight × (1 + reps ÷ 30)).

**Live app:** https://claude.ai/artifact/UxnUrd2pEkinjaZgkXAehh (open while signed in to claude.ai; add it to your home screen from the browser's Share menu).

## What it does

- **Today** — the day's session from the plan (Lower A/B, Upper A/B, calisthenics, mobility, rest), with target weights, warm-up ramp, set-by-set logging, a rest timer and "last time" for each exercise.
- **Lift notes** — one note per exercise that carries over to every future workout with that lift.
- **Plan** — month-by-month prescriptions, key dates, ladder rungs and quarterly skill targets.
- **Progress** — e1RM chart per lift, a year calendar of logged days, ladder rungs and best skill holds.
- **Google Sheet** — a few seconds after each change, the app rewrites the Sets, Sessions, e1RM and Lift notes tabs of a "Lifting Log" Google Sheet through the Google Sheets connector (one-way, app → sheet).
- **Setup** — test sets for each lift, units and rounding, rest times, four-day fallback, backup and restore.

## How it's built

The whole app is a single file, [`index.html`](index.html): plain HTML, CSS and JavaScript, no build step.

Data saves to the owner's Claude account through the artifact's `db` capability, so it syncs between phone and computer. Opened anywhere else (for example, straight from this repo), it still works but saves only to that browser's local storage.

## Updating

1. Edit `index.html`.
2. Update the claude.ai artifact with the new file (the link stays the same).
3. Commit and push here.
