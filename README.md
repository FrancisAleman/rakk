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

- Six programmes (beginner, intermediate, advanced, anterior/posterior, chest & biceps / back & triceps, push/pull/legs) with swaps, focus blocks and joint filters, picked under Settings, Training split
- 147 hand-written exercises (125 with photos), plus 678 more from the open exercise catalog, searchable with photos
- Progression prompts, PR detection, plate maths, warm-up sets and a rest timer
- Per-exercise history, strength curves, weekly sets per muscle, bodyweight trend
- Set types (warm-up, drop, to failure), a "+ Drop set" button under any finished set, RIR, set notes, supersets, left/right reps, stall and deload coaching
- Rest alerts on the lock screen and Apple Watch even while the app is closed (open from the home-screen icon and allow notifications; see supabase/README.md)
- Pinned notes per exercise (seat height, pin, grip)
- Food log: breakfast, lunch, dinner and snack sections, offline search of 8,387 USDA foods with everyday names first, brand search online, barcode scanning, quick add, saved meals, repeat a meal, copy yesterday
- Type or dictate a whole meal ("2 eggs, toast with butter, coffee") and it splits into foods with real portions
- Favorites, recipes you log by the bowl, planning ahead with tick-off, a grocery list, water, and What fits ideas for the next meal
- More calories on lift days and fewer on rest days with the same weekly total, protein per meal, and a weekly report
- Cardio and steps, with weekly minutes against a 150 minute goal
- Apple Watch heart rate and calories through an iOS Shortcut
- Calorie and macro targets that calibrate from your weigh-ins and your food log
- Keeps the screen awake during a session (recent iOS)
- Session bar (`sessbar.js`): a picture at the top of the workout that changes with every finished set. Five to pick from in Settings: a kettlebell pile, a boulder, dominoes, a wall and a sweaty shirt
- Effects (`fx.js`, `fx.css`): a burst and banner on a new record, a rest timer ring, a finish celebration, screen slides, springy sheets you can swipe down, a glowing weekly streak, and light vibration taps on iOS 18. Settings, App has an Effects switch (plays even with Reduce Motion on) and a Vibration switch
- Backups as a file you can save to iCloud Drive or Files, with a reminder when the last one is a week old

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
Fonts: Kanit, under the SIL Open Font License.

- Food data: USDA National Nutrient Database for Standard Reference, Release 28 (public domain), built by `tools/build-foods.py`
- Barcode and brand lookups: Open Food Facts (ODbL), fetched on the phone when you scan or search a brand
- Barcode reading: zxing-wasm (MIT), in `vendor/zxing`
