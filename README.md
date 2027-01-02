# Achevments

A local Android achievement tracker with 2,122 real-world challenges. Your dragon earns XP when you mark a new achievement. Its next form stays hidden until you unlock it.

<p align="center">
  <img src="docs/driving.png" alt="Driving lesson in red ink" width="30%">
  <img src="docs/sailing.png" alt="Sailing in cyan ink" width="30%">
  <img src="docs/guitar.png" alt="Guitar practice in amber ink" width="30%">
</p>

- **Today** offers a fresh suggestion with difficulty and topic filters.
- **Explore** offers ready-made outings and optional searches in Google Maps.
- **Collection** keeps pins, earned artwork and history.
- **Calendar** shows dated achievements alongside quieter daily reading and journaling marks. Daily check-ins never add XP.

New completions earn 10 XP for Easy, 20 for Medium, 30 for Hard and 40 for Epic. Running 10 km is Medium and finishing a marathon is Hard. Previously awarded XP stays intact.

## Moving to another phone

Open **... > Backup and restore** and save a JSON copy. Keep it private. The file includes completion dates, daily check-ins, pins and preferences in plain text. Downloaded listings, reminder schedules and calendar connections are excluded. Choose a local folder if you want to keep the file off cloud storage.

On the other device, select the file and review the counts before choosing **Replace progress**. This replaces the current history. **Review previous progress** lets you recover the last local copy. Calendar sync stays off after a restore.

## Local discovery

Open **Explore → Places → Find local landmarks**. Enter the English name of a city and tap **Download** to request nearby landmarks from [Wikipedia](https://www.mediawiki.org/wiki/API:Geosearch). Distances are measured from the city centre, with a radius of up to 10 km. Open a listing in Google Maps to check access or get directions.

In **Explore → Events**, choose a city and download a sample of public listings. Sources include [Vilnius municipality](https://services1.arcgis.com/usA3lHW20rGU6glp/ArcGIS/rest/services/renginiai_vilniuje_viesas/FeatureServer), [Helsinki Linked Events](https://api.hel.fi/linkedevents/v1/), [NYC Parks](https://data.cityofnewyork.us/d/w3wp-dpdi), [Brisbane City Council](https://data.brisbane.qld.gov.au/explore/dataset/brisbane-city-council-events/) and [Paris Data](https://opendata.paris.fr/explore/dataset/que-faire-a-paris-/). Public schedules can change. Check with the organiser before travelling.

Downloads are optional. Providers receive the city request and ordinary network information. No GPS coordinates, private notes or achievement history are sent. The most recent results for each tab stay on your device until replaced or cleared. Browser restrictions can block some feeds in the HTML edition. Built-in suggestions remain available offline.

## Optional Android reminders

In Calendar, open **Daily reminders** and choose Reading or Journaling. Select weekdays and a local time, then tap **Turn on**. Both reminders start off. Tapping the notification opens today’s check-ins. You can mark an activity complete, undo it or turn off its reminder without losing history.

Android can delay delivery to save battery. The app drops alerts that arrive two hours late or on another day. The offline HTML version supports check-ins without scheduling notifications.

## Privacy

No account is needed. Progress is stored on the device. Clearing app data can erase it. The offline browser edition has separate storage.

Sharing starts with a preview. The date is hidden by default. Optional Android calendar sync writes dated history and future completions as all-day events. The calendar provider may send these events to an online account. Titles and daily activity are separate choices.

## Run locally

Open `Adventure.html` with its local assets or run `node bundle.cjs` to make a portable HTML file. Run `node check.cjs` to exercise the catalogue and progression. See [build notes](BUILD.md) for the Android prototype and device checks. Keep your signing key outside version control.

## Contributing

[Browse the catalogue](catalogue-audit.tsv) or [suggest an achievement](https://github.com/rytiss78/Achevments/issues/new). Include a clear finish line and a suggested difficulty. For local artwork, follow the [PNG preview and import guide](ARTWORK.md).

## Donate

[☕ Support Achevments on Revolut](https://revolut.me/rytutis)

Achevments is free. Tips are optional and don’t unlock any features.

You can also help by reporting a duplicate achievement, suggesting an outing or describing a display issue. Please leave private calendar information out of reports.
