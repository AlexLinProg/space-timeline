# Space Timeline

A small page with key space missions on one timeline, from Sputnik in 1957 to the last few years. I wanted to see them all in one place and in order, and also to build something nice in plain JS without any frameworks.

![screenshot](docs/screenshot.png)

## What it does

- 48 missions grouped by decade, each card has the date, country, target and a short story
- filter by type (rover, lander, crewed and so on), by years with a double slider, and a search
- filters go into the URL, so you can bookmark a view or send it to someone, like `index.html#type=rover&from=1990`
- stars on canvas slowly move, sometimes a shooting star flies by
- glass cards with a light glare that follows the mouse
- works on a phone too (one column)
- if "reduce motion" is on in your system, the sky stays still and the cards don't animate

## How to run

Just open `index.html` in a browser. Double click is enough, no server and no build.

## Data

All missions are in `data/missions.js`. It's normal JSON, only wrapped in `window.MISSIONS = [...]`. The reason: browsers don't let `fetch()` read local files when the page is opened from disk, but a script tag works fine.

One mission looks like this:

```json
{
  "id": "sputnik-1",
  "name": "Sputnik 1",
  "date": "1957-10-04",
  "type": "satellite",
  "country": "USSR",
  "target": "Earth orbit",
  "summary": "The first artificial satellite...",
  "link": "https://en.wikipedia.org/wiki/Sputnik_1"
}
```

- `date` is the launch date in UTC
- `type` is one of: crewed, station, satellite, telescope, flyby, orbiter, lander, rover, sample return, impactor (a new type also works, it just goes to the end of the list)
- `link` is optional

To add a mission, add an object to the list and reload the page. Order in the file does not matter, the page sorts by date.

## Files

- `index.html` - the page
- `css/style.css` - all styles
- `js/stars.js` - the sky
- `js/filters.js` - filter logic, no DOM in it
- `js/app.js` - cards, filters UI, URL
- `test.html` - open it to run the tests for `filters.js`

## What next

Maybe a small detail view with photos for each mission, and more missions from the 2020s. For now it's enough)
