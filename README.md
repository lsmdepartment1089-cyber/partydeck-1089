# PartyDeck 1089 • Setup guide

Your iPhone sends taps. The Windows PC plays music through the party speakers. Supabase Auth signs both devices into the same PartyDeck account. Supabase Realtime connects the two tabs and relays commands. A direct WebRTC connection is attempted for faster local control. The phone never needs the audio files.

**Cost check before deploying**  
[Vercel Hobby](https://vercel.com/docs/plans/hobby) is for personal, noncommercial use. For a store event use a plan that permits business use. For a different hosting option see step 4B. Check current usage limits, terms and your store’s policies before going live. No paid AI key is used.

## 1. Extract and upload to GitHub

1. In Windows Explorer right-click the downloaded ZIP, select **Extract All**, then open the extracted folder. Do not upload the ZIP itself.
2. Visit [github.com/new](https://github.com/new). Create an empty private repository named **partydeck-1089**. Leave the README, license and .gitignore starter options blank.
3. Click **uploading an existing file** on the empty repository. If there is already a file, choose **Add file → Upload files**.
4. Drag the contents together, including the **public** and **supabase** folders. Keep their names and folder structure. Commit to **main**. If Windows hides .gitignore, you can add it separately or skip it when using only the web uploader.
5. Look at the first repository screen. You should see **package.json**, **package-lock.json**, **build.mjs**, **client.js**, **vercel.json**, **test.mjs**, **README.md**, **public/** and **supabase/**. If everything is inside another folder, select that folder in the hosting service's Root Directory later.

Keep passwords, private keys, real party audio, .env files and node_modules out of GitHub. Do not add your songs to public/. The service publishes everything in that folder.

## 2. Create a Supabase project

1. Open [Supabase](https://supabase.com/dashboard) → **New project**. Use a separate project named **partydeck-1089** to avoid inheriting another app's Realtime policies. Choose a nearby region and save the database password privately. Wait for setup to finish.
2. In **SQL Editor → New query**, paste the entire contents of **supabase/setup.sql**. Click **Run**. Look for **partydeck_receive** and **partydeck_send** in the results. Running it again only replaces these two policies.
3. In **Realtime settings**, disable **Allow public access** and save. Only private Broadcast channels are used. You do not need to create a Storage bucket, enable Postgres Changes, or add tables to a publication.
4. In **Authentication → Users → Add user → Create new user**, create one email/password account for the party host. Select **Auto Confirm User** or confirm the address. Use a unique password. This is the sign-in you use on both devices.
5. Under **Authentication → Sign In / Providers**, keep **Email** enabled and disable **Allow new users to sign up** after creating the account. Keep multiple sessions enabled so PC and phone can both sign in.
6. Open **Connect** or **Project Settings → API Keys**. Copy the project URL and **publishable** key. You may need the Data API settings for the URL. Use the standard project URL without /rest/v1. This project intentionally rejects secret, service_role and legacy anon keys. Create a publishable key if necessary.

The Supabase dashboard password, database password and PartyDeck account password are three separate things. None belongs in a hosting environment variable.

## 3. Hosting settings

| Field | Value |
|---|---|
| Git branch | main |
| Root Directory | Leave default if package.json is on the first repository screen |
| Framework Preset | Other / None |
| Build Command | npm run build |
| Output Directory | dist |
| Install Command | npm ci or automatic npm install |
| Node.js | 22 or 24 |
| SUPABASE_URL | Your https://PROJECTREF.supabase.co |
| SUPABASE_PUBLISHABLE_KEY | Your sb_publishable_… key |

Enter the variable names exactly. Paste just the values without quotes. These two settings are bundled into the web app by design. Anyone who can load the site can read them. Authentication and database policies control the remote.

## 4A. Vercel

1. Open [vercel.com/new](https://vercel.com/new). Connect GitHub, grant access to the repository and choose **Import**.
2. Check the settings from step 3. The included **vercel.json** specifies the build command and output directory. Keep the root at the repository level, not public or dist.
3. Expand **Environment Variables**, add both names and values, and click **Deploy**. Use the appropriate plan for your intended use.
4. Open the production domain on the PC. Use the same domain followed by **/remote/** on the phone. If you edit the variables later, redeploy to include the new values. Future pushes to main trigger a new production deployment.

## 4B. Alternative static hosting with Cloudflare Pages

Use this instead of 4A if you prefer to evaluate the Pages Free plan. Check [Pages limits](https://developers.cloudflare.com/pages/platform/limits/) and applicable terms. No Cloudflare database or Worker is required.

1. In [Cloudflare](https://dash.cloudflare.com/) open **Workers & Pages → Create application → Pages → Connect to Git** or **Import an existing Git repository**.
2. Authorize the GitHub repository. Use branch main, framework None, build command npm run build and output directory dist. Leave the root blank if package.json is at repository level.
3. Add the same two Supabase environment variables before deploying. Set NODE_VERSION to 22 if the build system defaults to an older version. Deploy and open the production pages.dev address. Use that domain for both devices.

Choose one production address and keep using it. Browser audio storage is separate for every domain, browser profile and PC.

## 5. Load audio on the PC

1. Open the production site in a regular Chrome window on the party PC. Connect the speakers and start with the master speaker volume low.
2. Select **Audio library**. Each of the 34 slots has its own **Upload** or **Replace** control. Use MP3 or WAV. Tap the small play button to preview and tap again to stop. Load files before starting the show.
3. Refresh once to confirm the filenames remain. Check the recordings on the actual speakers. Keep backup copies outside the browser. Clearing site data, using a guest profile, switching computers or moving to another domain can make the recordings unavailable.
4. The supplied rehearsal sounds are short synthetic demos and a traditional birthday instrumental. The named commercial songs are assignments for your own permitted recordings. Old uploads on the previous test domain do not transfer. No audio files go into Supabase.

## 6. Connect the iPhone

1. On the PC choose **Pair phone**. Sign in using the host account created in step 2. Choose **Enable PC & show code**.
2. Scan the QR with the iPhone Camera app. Open in Safari and sign in with the same host account. Confirm the prefilled code and tap **Connect to PC**. Alternatively open **/remote/** on the same domain and enter the six digits.
3. Close the QR panel on the PC. Keep both tabs in front and both screens awake. Use the same Wi-Fi if possible. **Direct link** uses WebRTC for taps. **Supabase relay** uses the internet and can add delay. Pairing requires internet. Re-pair after a PC refresh, after four hours or if the session ends.
4. On the phone tap **Program → Opening Prayer**. Listen at the PC. Choose **Next · Energizer** and confirm the prayer track stops. If the browser blocks playback, click Play on the PC and retry.
5. To end, tap **Stop all**, then **Disconnect** on the remote. Use **Connect → Sign out** on the phone and **Pair code → Sign out** on the PC. Closing the tab ends local session storage in ordinary browser use. On shared PCs sign out explicitly. Recordings remain available to other users of that browser profile.

## Rehearsal checklist

| Part | Test |
|---|---|
| Opening Prayer | Start background music and check volume. |
| Energizer | Girl in the Mirror, five greeting FX, Clap Snap, drum roll, Oh I see. |
| Introduction | Celebration replaces previous music. |
| Interview | Birthday by Katy Perry plays. |
| Party House Rules | Q&A music plays. |
| Pass the Balloon | Start passing, Freeze, Resume. Repeat several times. |
| Bring Me | Drop stops the loop. Prize / reset restarts the loop. |
| Longest Greetings | Music drops to at most 15%. Adjust Music separately from Effects. |
| Adult Game | Gather, round 1, reset, round 2. Try all five effects over Baile. Test consequence, interview, drum roll and applause. |
| Cake Ceremony | Waits for your tap. Play birthday song, candle effect, applause, then Perfect violin. |
| Mealtime | Announcement effect, optional meal background. |

During the show use the PC **Stop all** button if the phone loses connection. One FX plays over one background track. A new FX replaces the previous effect. The separate voice rehearsal page has its own test board and can use a browser speech service. Leave it closed during remote operation.

## Troubleshooting

- **Build reports missing settings** — Check spelling, production environment, no quotes and no spaces. Redeploy. Never paste a secret key as a workaround.
- **Root page is missing** — Verify the build ran in the folder containing package.json and the output folder is dist.
- **Invalid login** — Use the confirmed Supabase Auth user, not your Supabase dashboard or GitHub credentials.
- **No PC response** — Check both devices use one host account, one production domain, one current code and one remote. Run the SQL in the matching project, check private Realtime settings and verify the project is active. If Wi-Fi blocks WebSockets, try another approved network.
- **Slow FX** — Prefer Direct link. Trim silence at the start of your recordings. Avoid Bluetooth speaker lag where possible. If timing is unreliable, use the PC controls.
- **Can't hear changes** — On the PC check Windows output, Chrome's tab mute, the Music and Effects sliders, and the audio library. Cloud recordings are not enabled.
- **Old version after updating** — Reload both pages between parties and pair again.

## Developer checks

From the repository root with Node 22 or 24, run npm ci and npm test. Set both environment variables in the shell, then run npm run build. Serve dist at the domain root via HTTPS. Never open index.html directly. The tests use simulated messages and audio, so run a real two-device rehearsal too.

Official references: [Supabase Realtime authorization](https://supabase.com/docs/guides/realtime/authorization), [API keys](https://supabase.com/docs/guides/api/api-keys), [Vercel environment variables](https://vercel.com/docs/environment-variables), [Vercel plan restrictions](https://vercel.com/docs/limits/fair-use-guidelines), [Pages build settings](https://developers.cloudflare.com/pages/configuration/build-configuration/).
