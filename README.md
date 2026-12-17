# 2027 Lifting Log

A phone-friendly workout tracker for my 2027 lifting plan: five training days a week for 52 weeks, with every main lift worked out as a percentage of an estimated 1-rep max (e1RM = weight × (1 + reps ÷ 30)).

**Live app:** https://hudsongreene26.github.io/lifting-plan-log/ — on iPhone, open it in Safari, then Share → Add to Home Screen to use it full-screen like an app.

## What it does

- **Today** — the day's session from the plan (Lower A/B, Upper A/B, calisthenics, mobility, rest), with target weights, warm-up ramp, set-by-set logging, a rest timer and "last time" for each exercise.
- **Lift notes** — one note per exercise that carries over to every future workout with that lift.
- **Plan** — month-by-month prescriptions, key dates, ladder rungs and quarterly skill targets.
- **Progress** — e1RM chart per lift, a year calendar of logged days, ladder rungs and best skill holds.
- **Setup** — test sets for each lift, units and rounding, rest times, four-day fallback, Google Sheet sync, backup and restore.

## How it's built

- [`index.html`](index.html) is the whole app: plain HTML, CSS and JavaScript, no build step, hosted on GitHub Pages.
- The log is always kept in the browser, so the app works offline.
- [`apps-script/Code.gs`](apps-script/Code.gs) is a small Google Apps Script attached to my Lifting Log Google Sheet. The app sends each change to it. It keeps the full log in a hidden `_data` tab (which is how the phone and laptop stay in sync) and rewrites the Sets, Sessions, e1RM and Lift notes tabs to read. It needs no paid service.

## Setting up sync (once)

1. Open the Lifting Log sheet → Extensions → Apps Script, and paste in `apps-script/Code.gs`.
2. Change `PUT-YOUR-PASSPHRASE-HERE` to a passphrase you make up, and save.
3. Deploy → New deployment → Web app. Execute as **Me**, who has access **Anyone**. Copy the Web app URL.
4. In the app: Setup → Sync with Google Sheet → paste the URL and passphrase → Connect. Repeat on each device.

The passphrase is never stored in this repo; each device keeps it in its own browser storage.

## Updating

Edit `index.html`, commit and push. GitHub Pages republishes within a minute or two, and the app picks it up the next time it's opened.
If `apps-script/Code.gs` changes, paste it into Apps Script again and use Deploy → Manage deployments → edit → New version, so the URL stays the same.
