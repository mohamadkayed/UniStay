# Step 03: Universities and listings

## File map

| File | Job |
|---|---|
| `src/routes/universities.routes.js` | `GET /api/universities`. |
| `src/controllers/universities.controller.js` | Calls the service and sends the list. |
| `src/services/universities.service.js` | Joins universities and campuses, one row per campus. |
| `src/routes/listings.routes.js` | `GET /api/dorms` with its query rules, and `GET /api/dorms/:id`. |
| `src/controllers/listings.controller.js` | Calls the service and sends the answer. |
| `src/services/listings.service.js` | Builds the filter, sorts, cuts pages, loads the owner and ratings. |
| `src/services/listingView.js` | Turns a database listing into the "dorm" the client expects. |
| `src/services/cost.service.js` | The true cost formula. |
| `src/utils/distance.js` | Straight-line km (Haversine). |
| `scripts/seed.js`, `scripts/seedData.js`, `scripts/seedUsers.js` | Demo data, safe to run again. |
| `client/public/seed-photos/` | The photos the demo listings use. |

## Flow: searching near a university, by distance

`GET /api/dorms?university=<campusId>&sort=distance&page=1&limit=9`

1. **`routes/index.js`** sends `/dorms` to **`listings.routes.js`**.
2. **`searchRules`** check each query value, and **`validate.js` → `validate`** answers 400 if one is wrong.
3. **`listings.controller.js` → `searchDorms`** calls the service with `req.query`.
4. **`listings.service.js` → `searchDorms`** works out `page` and `limit`, capped at 50.
5. **`listingView.js` → `loadKeyMaps`** reads `roomTypes` and `amenities` to translate keys and ids.
6. The service finds the campus in the `campuses` collection, and **`buildFilter`** creates the MongoDB filter.
7. `listings.find(filter).toArray()` loads the matches. **`addDistance`** calls **`distance.js` → `getDistanceKm`** for each one.
8. JavaScript sorts by `distanceKm` and `slice` cuts one page.
9. **`listingView.js` → `toDorm`** shapes each one, and adds `costSummary` from **`cost.service.js`**.
10. The controller sends `{ dorms, total, page, pages }`.

## Key code explained

### `cost.service.js`: the same formula as the client

```js
const extrasTotal = costs.reduce((sum, cost) => sum + cost.amount, 0)
return rent + extrasTotal + transportCost
```

`reduce` adds up the extra costs: generator, electricity, water and internet. Semester is × 4 and year is × 12. The test imports the client's file too and checks that both give the same numbers.

### `universities.service.js`: one row per campus

```js
name: `${university.name} – ${campus.name}`,
lat: campus.location.lat,
```

The client needs a location for each choice, and locations live on campuses. So `_id` is the campus id, and that's what the `university` filter receives.

### `listingView.js`: ids and keys

```js
idToKey: new Map(items.map((item) => [item._id.toString(), item.key || item.name])),
keyToId: new Map(items.map((item) => [item.key, item._id])),
```

The database stores ids, and the client uses `'single'` or `'wifi'`. A `Map` is a lookup table. One direction reads a filter from the client, and the other prepares the answer.

### `listingView.js`: only monthly costs

```js
return (listing.extraCosts || []).filter((cost) => cost.frequency === 'monthly')
```

The client adds up everything in `extraCosts`, so a one-time cost would look monthly and make the total wrong.

### `listings.service.js`: the amenities filter

```js
filter.amenities = { $all: amenityIds }
```

`$all` means the listing must have **every** chosen amenity. `$in` would accept just one of them.

### `listings.service.js`: an unknown key

```js
filter.roomType = keyMaps.roomTypes.keyToId.get(query.roomType)
if (!filter.roomType) return null
```

If the key doesn't exist, nothing can match. Without this, `undefined` could make MongoDB ignore the filter and return everything. So the service returns an empty result.

### `listings.service.js`: distance sort in JavaScript

```js
const matches = await listings.find(filter).toArray()
found = matches
  .map((listing) => addDistance(listing, campus))
  .sort((first, second) => first.distanceKm - second.distanceKm)
  .slice(start, start + limit)
```

Distance isn't stored, because it depends on which campus was chosen. MongoDB can't sort by it, so we load all the matches first. That would be slow with millions of listings, but this project has a few hundred at most. The other sorts let MongoDB use `.sort().skip().limit()`.

### `listings.service.js`: the page math

```js
const start = (page - 1) * limit
pages: Math.max(1, Math.ceil(total / limit)),
```

Page 2 with limit 9 starts after 9 dorms. `ceil` rounds up, so 15 dorms at 9 per page make 2 pages. `Math.max(1, ...)` means no results still counts as 1 page.

### `listings.service.js`: the owner

```js
const [owner, ratings, keyMaps] = await Promise.all([findUserById(listing.owner), getRatingSummary(listing._id), loadKeyMaps()])
```

A second query is simpler than `$lookup`: one line reuses a helper we already have, and it's easy to explain. The answer then picks only 4 owner fields, so the password hash and email can't leak.

### `seed.js`: safe to run again

```js
await db.collection(name).deleteMany({ isSeed: true })
```

Everything the seed creates is marked `isSeed: true`, and only those documents are deleted. Your own universities, campuses and admin are kept.

```js
{ $setOnInsert: { name, shortName, isActive: true, ...stamp } },
{ upsert: true },
```

`upsert` means "create it if it's missing". `$setOnInsert` only writes when it creates, so an existing document doesn't change.

## 5 questions my doctor might ask

1. **How does a student see only approved listings?**
   `buildFilter` always starts with `status: 'approved'`, and the details route uses `findApprovedListingById`. Any other status answers 404.

2. **Why calculate `costSummary` on the server if the client can do it?**
   So any client gets the same answer. Both use the same formula, and a test compares them.

3. **Why Haversine and not real road distance?**
   Routing APIs are out of scope. Haversine gives the straight-line distance on a sphere, so the client labels it "(straight line)".

4. **Why is `limit` capped at 50?**
   Otherwise one request could ask for everything and slow the server. A bigger number isn't an error: it's quietly reduced to 50.

5. **Why is Hamra not a city in the filter?**
   Hamra is an area of Beirut, so its listings have `city: 'Beirut'` and Hamra in the address. A student searching Beirut finds them all.
