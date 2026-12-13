# Rakk

A training log that installs on your iPhone home screen and works with no signal in the gym.
Everything you log stays on your phone. Nothing is sent anywhere unless you turn on cloud sync.

## Install on iPhone

1. Open the app's link in **Safari** (other browsers on iPhone can't install it).
2. Tap the Share button, then **Add to Home Screen**.
3. Open Rakk from the home screen. After the first launch it runs fully offline.

The home screen app keeps its own storage, separate from Safari. To bring data across from
Safari or from the old Claude artifact: in the old copy open Settings (the gear chip at the top),
tap **Export**, then **Save as file** or **Copy to clipboard**. In the installed app, open
Settings, tap **Import**, and choose the file or paste it.

## What's in it

- Three programmes (beginner, intermediate, advanced) with swaps, focus blocks and joint filters
- 147 hand-written exercises (125 with photos), plus 678 more from the open exercise catalog, searchable with photos
- Progression prompts, PR detection, plate maths, warm-up sets and a rest timer
- Per-exercise history, strength curves, weekly sets per muscle, bodyweight trend
- Calorie and macro targets that calibrate from your own weigh-ins
- Keeps the screen awake during a session (recent iOS)
- Backups as a file you can save to iCloud Drive or Files

## Hosting

It's a static site: `index.html`, `sw.js`, `manifest.webmanifest`, and the `fonts`, `icons`
and `data` folders. GitHub Pages works: Settings → Pages → Deploy from a branch → `main` / root.

When you change any file, bump `VERSION` in `sw.js` so installed copies pick up the update.

## Cloud sync (optional)

Fill in `SUPABASE_URL` and `SUPABASE_ANON_KEY` near the top of the script in `index.html`
to turn on cloud backup and sign-in by email link. Left blank, the app is local only.

## Credits

The extended catalog comes from [free-exercise-db](https://github.com/yuhonas/free-exercise-db)
(public domain, Unlicense). Rebuild it with `python3 tools/build-catalog.py path/to/dist/exercises.json`.
Exercise photos load from that repository and are cached on the phone after first view.
Fonts: Barlow Condensed and IBM Plex, both under the SIL Open Font License.
