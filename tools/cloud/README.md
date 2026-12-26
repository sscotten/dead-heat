# Stampede cloud saves

The published game at https://sscotten.github.io/dead-heat/ loads Google Identity Services only on Connect Google. Google sends an ID token with a fresh nonce to Supabase Auth. The embedded browser client uses @supabase/auth-js 2.121.0 (MIT). No Google secret, admin key, player credentials or account IDs belong in exported files. Guest play and the wiki do not start the cloud client. A returning player must use the same Google account on each device.

## Storage and ownership

Use the existing free Supabase project and the owner-only migration in setup.sql. The only public-schema entry point for saves is stampede_sync_v1. Only authenticated accounts can execute it. The owner comes from auth.uid(). The private table has row security, no client grants and a single revisioned row per account. Gameplay reporting is independent. Keep nonce verification enabled for Google. For public access, keep Google Auth Platform on External, In production with basic sign-in only. The public homepage and privacy links are https://sscotten.github.io/dead-heat/about/ and https://sscotten.github.io/dead-heat/privacy/. Keep both available without signing in. Check these pages whenever storage, reporting or authentication changes.

The wire format is gzip-compressed UTF-8 stampede-career-1 JSON, encoded as base64 in transit. The compressed payload limit is 512 KiB. Local backups use the same uncompressed document. Browser-specific rev and session details stay local. On quota or network failure the game keeps the local save. The server returns a new payload only when revisions differ. Writes require the expected revision. Never retry a conflict as an unconditional write.

A player reviews different progress before linking. A merge unions known unlocks, takes maximum progression flags and deduplicates completed runs by start. For cloud-linked saves use the last shared rescue totals to calculate changes. For unlinked histories with common runs use per-animal maxima to avoid counting the same rescues twice. One active run and its preferred decoration settings survive. Both originals are retained in IndexedDB on the resolving device until the next replacement. Sign-out leaves game progress on the device. Use separate browser profiles on shared machines.

## Steam integration later

Use the server-issued player_id as the cross-platform identity. Verify a ticket server-side and confirm account linking with the signed-in player before creating a unique Steam identity mapping. Do not trust a SteamID sent by the client. Preserve the player row when unlinking providers. Keep platform authentication outside the save document. Use a single sync authority per file so Steam Cloud and Supabase never overwrite one another independently.

## Regression check

Run node tools/library/build.cjs then node tools/cloud/sync.test.cjs with the library dependencies installed and Chrome available. Browser contexts use simulated Google and Supabase replies, intercept all requests and send no telemetry. The exercise includes the real client library, a mid-run cross-device resume, an offline reload, a stale write, a merge, recovery copies, sign-out and file restoration. Set CAPTURE_SAVES=1 to write screenshots in the working directory.

