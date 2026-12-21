# DeskScout · Hyderabad

A local directory of 18 coworking spaces in nine Hyderabad areas, checked on 21 December 2026. This is a selection of public listings. It does not cover every workspace in the city.

## Run locally

Open `index.html` in a modern browser. The app uses plain HTML, CSS and JavaScript. All listing data, images and icons are local. No installation, account, API key or build step is needed.

For a consistent browser origin for saved spaces, run the following inside the `hyderabad-coworking` folder with Python 3.

```sh
python3 -m http.server 8017 --bind 127.0.0.1
```

Open [DeskScout locally](http://127.0.0.1:8017/). Stop the server with Control-C. Only external source links need an internet connection. Saved IDs stay in the current browser's local storage when available. Private browsing and file URLs may limit persistence. Comparison selections last until the page reloads.

## Explore and compare

- Search for a name, area or landmark. Combine the area, daily budget and minimum rating filters. Results update as you type. Search moves the results into view.
- Open a card for its desk type, pricing notes, rating details, source and check date. Use the heart to save a space.
- Select **+ Compare** for two or three spaces. Change the search as needed. Selections persist across filters. Open **Compare** to view the table. On smaller phones, swipe the three-space table horizontally.
- Numeric filters exclude unknown values. Price and rating sorts put unknowns last. Default order follows the data file.

## Coverage and sources

- [CoKarma Financial District](https://www.cokarma.in/office-spaces/Day-Pass/hyderabad/financial-district) lists a day pass **from ₹500** at Myscape Weave. Its page needs JavaScript. GST treatment and the location rating are unknown on that page.
- [The Hive Corporate Capital](https://hiveworkspaces.com/hyderabad/gachibowli/) describes hot desks in Gachibowli. The page does not confirm a one-day pass, a price or a rating. All unconfirmed amounts and scores display as **Unknown**.
- The other 16 records link directly to individual [GoFloaters](https://gofloaters.com/coworking-spaces/hyderabad/) desk listings. Prices reflect the displayed INR day rate for one person, including any displayed discount, before 18% GST. Each score and review count comes from the Google reviews line near the heading of the individual listing. Other scores on the directory, booking platform or operator's brand page may differ.
- Price comparisons use the advertised amounts. Tax, availability, promotions, date, access hours and booking channel can affect the actual offer. Desk types can differ. No monthly rate is converted to a daily price. Results are snapshots without live availability or bookings.
- Areas follow each source's primary locality. For example, The Hive is grouped under Gachibowli and is also searchable by Financial District.
- Card photography is from the corresponding GoFloaters directory cards or the two operators' pages. Photos may be illustrative. Each record keeps the image URL for attribution. The original photos belong to their respective owners. The skyline and brand mark are local SVG artwork.

## Update a listing

Edit [spaces.js](spaces.js). The file contains one object per listing in display order. Copy a record when adding a space.

1. Check the public page for the exact location and desk type. Record its `source`, public HTTPS `url` and the date actually checked in `checked` (YYYY-MM-DD). Keep the unique `id` stable so saves keep working. Use lowercase letters, numbers or hyphens.
2. Set `name`, `area`, `desk` and any verified search aliases in `keywords`. Area options are generated automatically.
3. Use a numeric `dayINR` for a published one-person daily price. Add `startingAt: true` for a stated minimum. Enter a location-specific Google `rating` out of five and `reviews` count only when visible on the linked page. Use `null` for any unknown number. Never substitute zero, a brand average or an estimate.
4. Put the matching local image in `assets/spaces/`. Set `photo` to its filename and `photoURL` to the original source. Add a short `note` to explain special conditions. For a different rating or GST convention, update the tax and attribution text in `app.js` too.
5. Refresh the page and inspect the card, filters, details and comparison. Rerun the tests. Update snapshot assertions in `directory.test.js` if a verified source changes. Update coverage and source notes here as needed.

## Test

Run with the existing Node.js runtime from this folder.

```sh
node --test directory.test.js
```

The offline tests check required fields, identifiers, photo files, URL and date formats, the two operator examples, search combinations, price boundaries, missing values and ordering. They do not fetch sources. Recheck the external links manually when refreshing the data.

For a browser smoke test, search for CoKarma, filter to ₹500 and then select a minimum rating. Confirm that the unknown score is excluded. Clear the filters, compare the Financial District result with The Hive and a rated result, and confirm the links and dates. Check the saved list after a reload and try both card layouts at phone width.
