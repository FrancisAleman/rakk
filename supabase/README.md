# Background rest alerts

The Supabase project "rakk" sends the "Rest complete" push when a rest ends,
so it shows on the lock screen and Apple Watch while Rakk is in the background.

- `functions/rest-alert`: the edge function. The app calls it to set or cancel
  an alert; a pg_cron job (`rakk-rest-alerts`, every 3 seconds) calls it with
  `send` only when an alert is due.
- Tables `rest_alerts` (one pending alert per phone) and `push_config` (the
  push signing key, made by the function itself). Both are closed to the public API.
- Free projects pause after a week with no use; restore it from the Supabase dashboard.
