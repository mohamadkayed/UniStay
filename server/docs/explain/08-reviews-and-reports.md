# Step 8: Reviews and reports

## File map
| File | Job |
|---|---|
| `src/routes/listings.routes.js` | Adds `GET` and `POST /dorms/:id/reviews` and the review rules |
| `src/controllers/reviews.controller.js` | Reads the request, calls the service, sends the answer |
| `src/services/reviews.service.js` | Review rules, averages, updating the listing, notifying the owner |
| `src/models/reviews.model.js` | The `reviews` collection and `findVisibleReviews` |
| `src/routes/reports.routes.js` | `POST /reports`, the allowed reasons and the rules |
| `src/controllers/reports.controller.js` | Calls the report service |
| `src/services/reports.service.js` | Checks the target, stops duplicates, saves the report |
| `src/services/listings.service.js` | Now gets the rating summary from `reviews.service.js` |
| `scripts/seed.js` | Also clears the reviews and reports of seeded data |
| `docs/schema-fixes/listings.json` | Adds `reviewCount` for you to paste in Compass |
| `client/src/services/reviewService.js` | Takes `reviews` out of the new `{ reviews, averages }` answer |

## Flow of one request: a student posts a review
1. `WriteReview.jsx` → `handleSubmit` calls `createReview` in `services/reviewService.js`.
2. `routes/listings.routes.js`: `POST /:id/reviews` runs the middleware in order.
3. `middleware/auth.js` → `auth` finds the logged-in user. No token gives 401.
4. `middleware/requireRole.js` → `requireRole('student')`. An owner gets 403.
5. `reviewRules` + `middleware/validate.js`: wrong stars or comment length gives 400.
6. `controllers/reviews.controller.js` → `createReview` calls the service.
7. `services/reviews.service.js` → `createReview`:
   - `toObjectId(dormId)` gives 400 for a bad id, and `findApprovedListingById` gives 404 if it isn't there.
   - `findInquiry` must have status `accepted`, otherwise 403.
   - `reviews.findOne` finds an earlier review, which gives 409.
   - `insertOne` saves it. The unique index on `inquiry` catches two clicks at the same moment (also 409).
   - `updateListingRating` saves the new `ratingAvg` and `reviewCount` on the listing.
   - `notifySafely` tells the owner.
8. The controller answers 201, and the client goes back to the dorm page.

## Key code in simple English
**`const isStars = (value) => Number.isInteger(value) && value >= 1 && value <= 5`**
A rating must be a real whole number from 1 to 5. So `"5"` (text) and `4.5` are both refused.

**`if (inquiry?.status !== 'accepted') throw new AppError(..., 403)`**
`?.` means "if there is no inquiry, don't crash". No request and a pending request are both refused here.

**`const rated = numbers.filter(Boolean)`**
Removes the categories a student skipped, so a skipped category doesn't count as 0 and pull the average down.

**`await getListingsCollection().updateOne({ _id: listingId }, { $set: { ratingAvg: average, reviewCount: count } })`**
Saves a ready copy of the rating on the listing.

**`if (error.code === DUPLICATE_KEY_CODE) throw new AppError(ALREADY_REVIEWED, 409)`**
`findOne` runs first, but two requests at the same moment could both pass it. The database's unique index stops the second, and 11000 is the code for that.

**`student: { _id: review.student, fullName: (student?.fullName || '').split(' ')[0] }`**
Only the first name leaves the server. The email and phone stay private.

**`const DATABASE_TARGET_TYPES = { dorm: 'listing', user: 'user' }`**
The client says `dorm`, but your database rules only allow `listing`. This one line translates between them.

**`body('reason').custom((value, { req }) => (REASONS[req.body.targetType] || []).includes(value))`**
The allowed reasons depend on what is being reported, so the rule reads `targetType` first. `|| []` means a wrong type has no allowed reasons.

**`status: { $in: ACTIVE_STATUSES }`**
Only `open` and `in_review` reports block a new one. After an admin closes a report, the student can report again.

## Why the rating is stored on the listing
The search page shows a rating on every card. Without a stored copy, each search would read the reviews of up to 50 dorms and calculate each average. People search far more often than they write reviews, so we calculate once when a review is saved, and every search just reads the number.

The cost is that the copy must be kept up to date. `updateListingRating` is the one place that does this, and it recalculates from the visible reviews, so the number can't slowly drift.

## 5 questions your doctor might ask
1. **Why can't every student review any dorm?**
   Only someone the owner accepted has a real link to the dorm. This keeps out fake reviews, so we check for an accepted request on the server.
2. **How do you make sure there is one review per student per dorm?**
   Twice: `findOne` gives a clear message, and the unique index on `inquiry` is the real guarantee. A student has one inquiry per dorm, so one inquiry means one review.
3. **Why store `ratingAvg` when you can calculate it?**
   Search reads it on every card, so a stored copy avoids reading all those reviews on each search. It only changes when a review is saved.
4. **What if the owner's notification fails?**
   `notifySafely` logs the error and carries on. The review is already saved, and a notification problem shouldn't make the student see a failure.
5. **Why does the server check the report reasons if the client already shows a fixed list?**
   Anyone can send a request without our screens, for example with Postman. The client's checks are for convenience, and the server's checks are for safety.
