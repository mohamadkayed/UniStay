# Screen 19: Write review & rating

## File map

| File | Job |
|---|---|
| `pages/dorms/WriteReview.jsx` | The page: dorm summary, star inputs, comment, validation, sending. |
| `pages/dorms/reviews/DormReviews.jsx` | Reviews section on the dorm page: averages, list, and the "Write a review" button. |
| `pages/dorms/reviews/ReviewItem.jsx` | One review: name, date, stars, comment, owner's reply. |
| `pages/dorms/DormDetails.jsx` | Shows `DormReviews` (screen 07). |
| `components/ui/StarRating.jsx` | Stars: read-only, or as inputs when it gets `onChange`. |
| `services/reviewService.js` | `getReviews`, `createReview`. |
| `services/requestService.js` | `getMyRequests`, to check for an accepted request. |
| `services/dormService.js` | `getDorm`, for the summary at the top. |
| `utils/constants.js` | `REVIEW_CATEGORIES`: the four categories. |
| `utils/getErrorMessage.js` | Reads the server's message from a failed request. |
| `routes/AppRoutes.jsx` | `/dorms/:id/review`, for students only. |

## Flow: submitting a review

1. The student presses Submit review → **`WriteReview.jsx` → `handleSubmit`**.
2. **`validate(form)`** checks there's an overall rating and at least 20 characters. If not, errors show under the fields and nothing is sent.
3. `setIsSending(true)` shows the spinner and disables the button.
4. **`reviewService.createReview(id, {...})`** → **`api.js`** → `POST /api/dorms/:id/reviews`.
5. The backend checks its two rules: an accepted request, and only one review per dorm.
6. On success, **`navigate('/dorms/:id', { replace: true })`** goes back to the dorm page.
7. **`DormReviews.jsx`** loads the reviews again. The new one is listed, the averages change, and the button is gone.
8. On failure, `catch` shows the server's message in an `Alert` above the button, and the form keeps what was typed.

## Key code explained

### `WriteReview.jsx`: checking the form

```js
if (!form.rating) errors.rating = 'Choose an overall rating'
if (form.comment.trim().length < MIN_COMMENT_LENGTH) errors.comment = `Write at least ${MIN_COMMENT_LENGTH} characters`
```

A rating starts at 0, and `!0` is true, so no choice counts as an error. `trim()` removes spaces, so 20 spaces don't pass. The maximum of 500 is enforced by `maxLength` on the textarea, and a counter shows how many are used.

### `WriteReview.jsx`: skipped categories

```js
cleanliness: form.cleanliness || undefined,
```

Only overall is required. 0 isn't a real rating, so `|| undefined` turns it into `undefined`, and JSON doesn't send undefined fields.

### `WriteReview.jsx`: one state for all the stars

```jsx
{REVIEW_CATEGORIES.map((category) => (
  <StarRating key={category.value} label={category.label} name={category.value} value={form[category.value]}
    onChange={(stars) => setForm({ ...form, [category.value]: stars })} />
))}
```

`[category.value]` uses the variable's value as the field name, so one line handles all four categories. `name` keeps each group of radio buttons separate.

### `WriteReview.jsx`: `replace`

```js
navigate(`/dorms/${id}`, { replace: true })
```

`replace` swaps the form for the dorm page in the browser history. So pressing Back doesn't return to a form that was already sent.

### `DormReviews.jsx`: when the button shows

```js
const hasAcceptedRequest = (requests || []).some((request) => request.dorm._id === dormId && request.status === 'accepted')
const hasReviewed = reviews.some((review) => review.student._id === user?._id)
const canReview = isStudent && hasAcceptedRequest && !hasReviewed
```

These are the same two rules as the backend. `some` asks "is at least one item like this?". The button only helps the student, and the backend still checks, because a student can open the URL directly.

### `DormReviews.jsx`: the average

```js
const rated = numbers.filter(Boolean)
if (rated.length === 0) return null
const total = rated.reduce((sum, number) => sum + number, 0)
return Math.round((total / rated.length) * 10) / 10
```

`filter(Boolean)` drops empty values, so a skipped category doesn't count as 0 and pull the average down. `reduce` adds them up. × 10, round, ÷ 10 keeps one decimal, like 4.3.

### `DormDetails.jsx`: its own component

```jsx
<DormReviews dormId={dorm._id} />
```

Reviews load on their own, so if they fail, only this section shows an error and the rest of the dorm page still works. The page stays short too.

## React concepts used

- **`useState`**: `form`, `errors`, `errorMessage`, `isSending`.
- **Controlled inputs**: the stars and the textarea take their values from `form`.
- **`useFetch`**: the dorm, the reviews and the requests load separately.
- **`useParams` + `useNavigate`**: read the dorm id, and go back after success.
- **`useAuth` (Context)**: `DormReviews` reads the logged-in user.
- **Props**: `StarRating` works in two modes, depending on whether it gets `onChange`.
- **Derived values**: `canReview` and the averages are calculated on each render.
- **Fragment**: `<>...</>` groups the summary and the list.
- **`ProtectedRoute`**: only students can open the form.

## 5 questions my doctor might ask

1. **Who can write a review?**
   A student with an accepted request for that dorm, and only once. The backend enforces it, and the button hides when the rules aren't met.

2. **If the button is hidden, why does the form still show errors?**
   A student can type the URL directly. Hiding a button isn't security, so the server decides and the form shows its message in an Alert.

3. **How are the averages calculated?**
   In the browser from the list of reviews: add them up, divide by how many, and keep one decimal. Skipped categories aren't counted.

4. **Why is the comment limited to 20–500 characters?**
   Under 20 is usually not useful to other students, and 500 keeps the page easy to read. The counter shows the student how much is used.

5. **Can visitors read reviews?**
   Yes, they help anyone choosing a dorm, so the section works without logging in. Only the button and the form need a student account.
