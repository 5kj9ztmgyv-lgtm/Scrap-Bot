# Scrap-Bot • Plant Rescue + EVE Retrieve

## Upload to GitHub Pages

1. Unzip the download. Open the extracted folder so you can see `index.html`, `.nojekyll`, `css`, `js`, `assets` and this README.
2. Open the game repository and the branch used by Pages. Choose **Add file → Upload files**. Drag the contents into the publishing root. Keep the folders intact. Commit the changes.
3. Check that `.nojekyll` is visible beside `index.html` in GitHub. If your file picker hid it, use **Add file → Create new file**, name it `.nojekyll`, add a blank line and commit.
4. For a new branch-based site, open **Settings → Pages**, select **Deploy from a branch**, select the branch and **/(root)**, then save. If the site already publishes from another folder, place the game in that publishing folder and keep your current settings.
5. After deployment, open `https://username.github.io/repo-name/` in Safari. On a site with several games, you can put these files in a subfolder and append that folder to the URL. Keep the site's own home page in place.

All game URLs are relative. There is no build step, CDN or account login in the game. To test locally on a computer, run `python3 -m http.server 8000` in the extracted directory and visit `http://localhost:8000/`. Opening the HTML directly from Files can prevent JavaScript modules from loading.

## Play

**START** opens the original three zones. **EVE Retrieve** is always available on the title screen. Pick a speed and tap **Start Chase**. Slow is Easy. A clean run at cruising speed takes about 61 seconds on Slow, 51 on Normal or 44 on Fast, including pickup and docking.

Steer left and right with the lower-left stick, arrow keys or WASD. Release to cruise. Push up to close the gap or pull down to brake. Watch the little arrows on the carts. The yellow bar shows how much of the route you have covered.

A green heart means the ship is close. Amber warns that it is pulling away. Above 28 m, follow the yellow arrow and push up before the countdown ends. Slow gives you eight seconds to recover. Return within 28 m before crossing the finish. Pause with the pause button, P or Escape. Use **Menu** from the pause, start or result panel. Backgrounding pauses the chase until you tap **Resume**.

The campaign still reads and writes `scrapPlant` in local storage. Your progress carries over in the same browser profile on the same origin (scheme, hostname and port). A different domain or device has its own storage. The chase stores only `scrapBot.eve.speed`. Every replay starts a fresh run.

## Optional chase music

Add your authorized recording at exactly **`assets/audio/eve-retrieve.mp3`** and commit it. Reload the page after deploying. The ZIP omits this file. A missing-file response is expected when starting with music enabled and no MP3 installed.

The musical note controls music. In the chase, the speaker independently controls effects. The first music playback request is made from **Start Chase** when enabled, or from the note button if you enable it while driving. Pause keeps the playback position. Leaving the mode or finishing a run stops and rewinds it.

The two WAV loops are original Sound effects, edited into short mono loops with crossfaded seams. Web Audio varies their pitch, filtering and level, and adds the motor, steering, impacts, cart rattles and cues. The soundtrack is a separate HTML audio element.

## Files to attach for future changes

| Change | Attach |
| --- | --- |
| Speed presets, catch-up, grace period, obstacle rows, gravel or course length | `js/eve-course.js` |
| Collision rules, steering, pickup, camera, finish or HUD | `js/eve-retrieve.js` and `js/eve-course.js` |
| Ship, scout, road, products, vehicles and sprite drawing | `js/eve-art.js` |
| Chase sounds, mixing or MP3 behavior | `js/audio.js` and, for playback events, `js/main.js` |
| Menu, buttons, pause, replay or speed selection | `index.html`, `css/game.css`, `js/main.js` |
| Original campaign, save logic, shared stick, arrows, canvas helpers or campaign audio | `js/campaign.js` |

The original three images are in `assets/images/`. Attach them only for artwork changes. The red and blue BGO signs and products, retrieval ship and little survey robot are new game artwork. The chase uses the original upward-facing Scrap-Bot sprite with moving tracks.
