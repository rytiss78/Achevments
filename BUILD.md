# Achevments 0.7

Achevments-0.7.apk is a locally signed prototype. Achevments.apk is the preserved 0.5 build. It runs the packaged app inside Android System WebView. Use Android 8 or later with an up-to-date System WebView. The app uses Internet permission for explicit public listing requests through an allowlisted HTTPS bridge. It has no location permission. WebView network loads remain disabled. A tap on Google Maps opens an external app to handle the search. Android storage is independent of the offline [HTML edition](Achevments.html). Clearing data or uninstalling can erase progress. Keep the local prototype signing key to install updates over this build. Use a separate production signing process for publication.

## Version 0.7 checks

Version code 9 passed APK asset and signing checks and installed over 0.6 with calendar and notification permissions off. Offline Edge exercised source and packaged WebView assets including simulated calendar and reminder flows, backup rejection, restore and rollback. Browser checks cover five viewport sizes and opposing tilt for 51 scenes. Physical HDR with tilt, native file selection, actual reminder delivery and calendar writes remain unverified for this build.

Run `node audit.cjs` to rebuild the tab-separated catalogue review. Similarity flags need human review. Run `node tests/discovery.cjs` for fixtures or append `--live` for public requests.

## Personal growth catalogue

The source and offline preview contain 2,122 achievements. The first 1,120 IDs are unchanged. In the header menu, open Personal growth topics to choose from ten topics. Marriage and parenting require opt-in. The default pool has 1,922 entries. Pins and earned history remain visible when a topic is disabled. Preferences stay in the local save.

The catalogue builder reads the 60 research examples from Personal-growth.md and the 940 grouped actions from growth-topics, then appends reading and journaling. Preserve their order and the order of the original IDs. Run `node growth-topics/build.cjs` before bundling if those source files change. Add future rows at the end of the catalogue and update the generator to preserve the established order.

The offline Edge run verified opt-in, counts, saved filters, disabling an active topic and preservation of pinned and past items on simulated saves. Version 0.6 was installed on the connected phone.

## Controls

Explore offers 70 places and 55 event ideas. Filter by type and difficulty, then use Google Maps to locate candidates. The Maps buttons search venues. Optional live downloads are separate from the built-in ideas. Pinning and completion share the same records across tabs. Tap the achievement title for its exact rule, Maps availability and past completion. Mark earned grants the dragon 10, 20, 30 or 40 XP by difficulty. Collection rows expand to reveal actions. The header menu shows recent pins and topic preferences. Motion and HDR have no in-app switches. Previous settings for either are ignored. The focused scene responds to tilt on Android with a gravity sensor and to scroll or pointer movement elsewhere. On HDR-capable Android 14+ phones the focused artwork renders in a native view with an ink-only gain map. The source now requests Vivid (up to 4x) automatically. Actual headroom is display dependent. The HTML version and unsupported devices use SDR. These source changes are pending the next APK.

## Rebuild on Windows

The Android launcher uses one enabled activity alias per dragon stage. Run `node android/icons.cjs` after replacing the dragon sheets to regenerate the adaptive resources and manifest aliases. The app syncs the icon from saved XP on startup and after an evolution or undo. Android 13 and later switch aliases together. Older releases enable the new alias first. Check launcher refresh and shortcut placement on the next device build. The offline browser does not change installed icons.

Run `node check.cjs` and `node bundle.cjs` for the portable file. Use `./android/build.ps1` then `./android/verify.ps1` for Android. The build script accepts a Tools directory containing jdk17.0.21_1, build/android-15 and platform/android-35/android.jar. It generates an independent local development key on first use.

For the desktop tests install dependencies with `npm install --ignore-scripts`. Run `node render-test.cjs` and `node render-test.cjs android/out-07/check/assets/Adventure.html` in a workspace with Edge installed. These tests run against disposable browser profiles with network access disabled. The screenshots use simulated progress. They do not verify an Android installation.

Artwork lives in ink-studies. The scene sheets contain 48 square prints. The two copper dragon sheets contain 32 transparent forms. The woodcut controls use crops from Woodcut-final.png. The two embedded fonts have their licences next to the files. The older Python studies are not part of this build.

## Depth geometry

### Coloured dragon preview checks

The offline preview passed `node check.cjs` and `node render-test.cjs Achevments.html` in Edge. The depth builder found ink in all 153 planes. Both tilt directions were inspected in proof-1.png and proof1.png. The browser test checked relative motion, matching dragon support transforms and simulated Android bridge coordinates on all 51 scenes. It also checked synthetic tremor and recentring, fast gallery scrolling, inactive planes, reduced motion and Today at five viewport sizes.

Version 0.6 (code 8) compiled against API 35. The signed APK passed certificate comparison against 0.5 and packaged asset verification. A fresh install was confirmed on Android API 37. In the car scene Android reported three populated ink layers, positioned hardware gain maps and an HDR/SDR ratio near 3. Opposing horizontal drags moved the mountain −26 px, car +7 px and foreground rock and dragon +41 px together. Header travel was zero. This measures drag parallax on one phone. Sensor tilt and absolute luminance still need physical checks.

Android opened the share chooser for text and image, then both tests were cancelled. The temporary past record was undone and unpinned, with earned, pins and XP verified at zero. No personal calendar access was granted and notifications were left off. Actual provider writes, notification delivery, launcher changes after evolution and third-party share receipt remain untested.

Run `node tests/discovery.cjs` for offline checks. The optional `--live` flag checks public sample queries. City tests returned nearby landmarks in Vilnius, Helsinki, Paris, London and Trakai and dated listings from all three supported municipal feeds. The connected phone retrieved 24 Vilnius landmarks and 30 event listings. Counts vary over time. Do not treat municipal permits as guaranteed public admission.

### Rebuilding the geometry

All 51 scenes use individual 1254 × 1254 originals. The original sheets are retained as source references. The depth builder checks ink beneath each perch and the presence of saturated colour. Each new print had at least 3,158 pixels qualifying for the strongest gain and its outermost colour channels measured at most 8 of 255 before contrast. These are source measurements. They cannot establish display brightness.

The portable HTML passed the full 51-scene test, including visible ink at both tilt extremes, gallery loading and Android asset selection using the simulated bridge. The gallery defers distant plates. The native renderer cancels obsolete image processing when focus changes. See the device measurements above.

Edit depth-guides.json when a scene changes. Run node depth-build.cjs to trace the guides against the actual ink. It writes the layer boundaries into landscapes.js. Rebuild both targets. The native renderer gives each of three ink planes a separate transparent bitmap with a gain map. The browser uses matching SVG clip paths. The companion is attached to one plane per scene. Run node render-test.cjs android/out-07/check/assets/Adventure.html for packaged web assets and opposing tilt proofs.

For a new high-resolution original, save ink-studies/print-ID.png using the zero-based scene ID. Use a square PNG of at least 1200 pixels per side. The target is 1536 pixels or higher. Adjust the depth guides and dragon perch to suit the composition, then run node depth-build.cjs. It samples only the tracing guide at reduced size. The full source is used for display.
## Reminder checks

Reading and journaling use separate, opt-in local alarms. The app schedules inexact reminders and rebuilds schedules after a reboot, package update, time change or time zone change. The Android notification permission is requested only when enabling a reminder. No exact alarm permission is needed.

Compile the schedule test with `javac -d android/out/source-check android/ReminderTime.java tests/ReminderTimeTest.java`. Run `java -ea -cp android/out/source-check local.achevments.app.ReminderTimeTest`. Check actual notification display, lock screen privacy, reboot, rescheduling, permission denial, completion and undo on a phone. Browser tests simulate the notification bridge.

Calendar sync now tracks provider event IDs locally alongside installation-specific markers. A missing marker on a still-existing ID stops sync. Test marker retention with the intended provider before enabling sync on a real calendar.

## Calendar and celebrations in version 0.6

The version 0.5 APK remains unchanged. Version 0.6 includes the following work. The source includes the Calendar tab, optional daily marks, dated history, share previews, sequential celebrations and two bundled sound effects. The browser shares text through the system share sheet or clipboard. Android adds PNG sharing through an app-private cache and one-way Calendar Provider export. Calendar permissions are requested when choosing a destination. Choosing a hosted or shared calendar can expose completion data outside the phone.

Run `node render-test.cjs Achevments.html` with playwright-core and Edge installed. Source checks cover Java compilation and resource linking against Android 35. Device testing still needs an update install over the existing package with the same signing key. Test permission denial and revocation, provider retention of custom event markers, reconnect, duplicate prevention, disconnect, all-day dates in different time zones, actual shared image crops, audio timing, launcher changes, HDR and tilt. Do not clear existing progress.

The project link is configured for https://github.com/rytiss78/Achevments. If the origin changes, run `node project-links.cjs` to configure the menu and rebuild the portable file. Pass an owner-verified public funding page as the sole argument only once available. The script updates README and GitHub funding configuration locally. It never publishes files.
