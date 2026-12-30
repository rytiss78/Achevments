# Achevments

A local Android achievement tracker with 2,122 real-world challenges. Your dragon earns XP when you mark a new achievement. Its next form stays hidden until you unlock it.

- **Today** offers a fresh suggestion with difficulty and topic filters.
- **Explore** offers ready-made outings and optional searches in Google Maps.
- **Collection** keeps pins, earned artwork and history.
- **Calendar** shows dated achievements alongside quieter daily reading and journaling marks. Daily check-ins never add XP.

## Local discovery

Open **Explore → Places → Find local landmarks**. Enter the English name of a city and tap **Download** to request nearby landmarks from [Wikipedia](https://www.mediawiki.org/wiki/API:Geosearch). Distances are measured from the city centre, with a radius of up to 10 km. Open a listing in Google Maps to check access or get directions.

In **Explore → Events**, choose a city and download a sample of public listings. Sources include [Vilnius municipality](https://services1.arcgis.com/usA3lHW20rGU6glp/ArcGIS/rest/services/renginiai_vilniuje_viesas/FeatureServer), [Helsinki Linked Events](https://api.hel.fi/linkedevents/v1/) and [Paris Data](https://opendata.paris.fr/explore/dataset/que-faire-a-paris-/). Public schedules can change. Check with the organiser before travelling.

Downloads are optional. Providers receive the city request and ordinary network information. No GPS coordinates, private notes or achievement history are sent. The most recent results for each tab stay on your device until replaced or cleared. Browser restrictions can block some feeds in the HTML edition. Built-in suggestions remain available offline.

## Optional Android reminders

In Calendar, open **Daily reminders** and choose Reading or Journaling. Select weekdays and a local time, then tap **Turn on**. Both reminders start off. Tapping the notification opens today’s check-ins. You can mark an activity complete, undo it or turn off its reminder without losing history.

Android can delay delivery to save battery. The app drops alerts that arrive two hours late or on another day. The offline HTML version supports check-ins without scheduling notifications.

## Privacy

No account is needed. Progress is stored on the device. Clearing app data can erase it. The offline browser edition has separate storage.

Sharing starts with a preview. The date is hidden by default. Optional Android calendar sync writes dated history and future completions as all-day events. The calendar provider may send these events to an online account. Titles and daily activity are separate choices.

## Run locally

Open `Adventure.html` with its local assets or run `node bundle.cjs` to make a portable HTML file. Run `node check.cjs` to exercise the catalogue and progression. See [build notes](BUILD.md) for the Android prototype and device checks. Keep your signing key outside version control.

## Donate

Donations are currently closed. You can help by reporting a duplicate achievement, suggesting an outing or describing a display issue. Please leave private calendar information out of reports.
