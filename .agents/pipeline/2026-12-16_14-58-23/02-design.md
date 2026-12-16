# Technical Design: Youth Poetry Frontend — Three Feature Improvements

## Overview

This design covers three surgical changes to the React frontend at `e:\Projects\Youth_Poetry\frontend\src`. Feature 1 eliminates a Google SDK double-initialization warning in `SignupPage.js`. Feature 2 replaces the single-image upload flow in `UploadImagePage.js` with a multi-select grid flow including ratio validation. Feature 3 adds a live 540×540 px preview panel and auto-pagination logic to `WriteTextPage.js`. All changes use libraries already in `package.json` (`@react-oauth/google` ^0.12.1, currently resolved to 0.12.2; `framer-motion`; `react-hot-toast`) and browser-native APIs. No new dependencies are added. The existing CSS class convention (`upload-two-col`, CSS variables from `index.css`) and the inline-style pattern used throughout all pages are followed throughout.

---

## Feature 1 — Google SDK Double-Init Fix

### Root Cause Analysis and Requirements Conflict Resolution

The design review (Finding 1) confirmed that FR-1.1 through FR-1.3 require replacing `<GoogleLogin>` in `SignupPage.js` with a custom button using the `useGoogleLogin` hook. However, the backend's `googleSignup` and `googleLogin` endpoints both call `googleClient.verifyIdToken({ idToken: credential })`, which requires a Google-issued JWT ID token. The `useGoogleLogin` hook from `@react-oauth/google` with `flow: 'implicit'` returns `{ access_token, ... }` — an OAuth access token, not a JWT ID token. Using `useGoogleLogin` would break the existing backend without server-side changes.

**Resolution:** Requirements FR-1.1, FR-1.2, and FR-1.3 are infeasible as written given the existing backend constraint. The `<GoogleLogin>` component is the only frontend component in this library that delivers a credential JWT. A `key` prop per instance is the correct frontend-only fix to eliminate the double-init warning, and the original requester's intent — removing the warning and ensuring the Google OAuth flow works — is fully satisfied by this approach. AC-1 (no double-init warning in console) and AC-2 (a "Sign up with Google" button that calls `handleGoogleSignup` on click) are both met: the `<GoogleLogin>` with `text="signup_with"` already renders the standard Google "Sign up with Google" button and calls `handleGoogleSignup` on success.

The infeasibility of FR-1.1–FR-1.3 is documented here as a backlog item: when the backend is updated to also accept OAuth access tokens or authorization codes, the `<GoogleLogin>` component in `SignupPage.js` can be replaced with a `useGoogleLogin`-based custom button at that time.

### Change

**File: `src/pages/SignupPage.js`**

Add `key="signup-google-login"` to the `<GoogleLogin>` component (inside the "Google Signup" section):

```jsx
<GoogleLogin
  key="signup-google-login"
  onSuccess={handleGoogleSignup}
  onError={() => toast.error('Google signup failed')}
  theme="filled_black"
  shape="pill"
  size="large"
  text="signup_with"
  width="300"
/>
```

**File: `src/pages/LandingPage.js`**

Add `key="landing-google-login"` to the `<GoogleLogin>` component (inside the hero login card):

```jsx
<GoogleLogin
  key="landing-google-login"
  onSuccess={handleGoogleSuccess}
  onError={() => toast.error('Google authentication failed')}
  theme="filled_black"
  shape="pill"
  size="large"
  text="signin_with"
/>
```

No other changes to either file. `handleGoogleSignup` in SignupPage already passes `credentialResponse.credential` (a JWT) to `googleSignup()`. That wiring is unchanged.

### Error Handling

The `onError` callback already calls `toast.error`. No new error paths are introduced. If the SDK is blocked (e.g. by an ad blocker), the `onError` toast fires as before.

### Testability

Manual: navigate from `/` to `/signup` and back while DevTools console is open; confirm no double-init warning appears. No unit test surface — this is a React lifecycle/SDK interaction.

---

## Feature 2 — Image Upload Multi-Select with Dimension Enforcement

### Architecture Decision

The existing `UploadImagePage.js` is a single-file component with no sub-components. The rewrite follows the same pattern: one file, state at the top, JSX at the bottom, inline styles matching the existing code. No new component files are created.

State shape changes from one file + one preview to arrays:

```js
const [images, setImages] = useState([]);        // Array of { file, previewUrl, width, height }
const [format, setFormat] = useState('1:1');     // '1:1' or '4:5'
const [title, setTitle] = useState('');
const [tags, setTags] = useState('');
const [loading, setLoading] = useState(false);
const [uploadProgress, setUploadProgress] = useState(''); // e.g. "Uploading 2 of 5…"
```

Each entry in `images` is shaped `{ file: File, previewUrl: string, width: number, height: number }`. Dimensions are measured at selection time using the browser `Image` object (not a visible canvas) so they are available immediately for badge rendering.

### Format Selector

Rendered above the drop zone as a segmented control using two `<button>` elements, styled inline to match the existing button patterns. Default is `'1:1'`. The selector is not inside `AnimatePresence` and is always visible. Changing the format re-evaluates the ratio badge for all images already in the grid (the badge is derived from `format` and each image's stored `width`/`height` at render time, not stored separately).

Target ratios:
- `'1:1'` → 1.0 (target ratio = width/height)
- `'4:5'` → 0.8 (target ratio = 1080/1350)

Tolerance: ±2% of the target ratio value: `Math.abs(actualRatio - targetRatio) / targetRatio <= 0.02`.

### File Selection and Validation

The hidden `<input type="file" accept="image/*" multiple>` feeds both click and drag-and-drop. The handler receives a `FileList` and processes it with this logic:

1. Merge new files with the existing `images` array, deduplicating by the key `file.name + '::' + file.size + '::' + file.lastModified`. This separator prevents hash collisions between files whose name + size concatenation would otherwise be ambiguous (e.g. `"abc" + 123` vs. `"abc1" + 23`).
2. If the merged total exceeds 10, cap at 10 and call `toast('Only the first 10 images are accepted.', { icon: '⚠️' })`. Note: `react-hot-toast` ^2.4.1 has no `toast.warning()` method; `toast()` with an icon is used instead.
3. For each candidate file:
   - If `!file.type.startsWith('image/')`: skip silently (browser `accept` attribute handles this, but guard defensively).
   - If `file.size > 10 * 1024 * 1024`: call `toast.error(`"${file.name}" is too large — max 10 MB`)` and reject.
   - Otherwise: create a `FileReader` to read the data URL, then create an `Image` object to get `naturalWidth` / `naturalHeight`. The entry is appended to the state only after dimensions are known (async).

Dimension measurement is an async operation per image. Each image resolves independently and calls `setImages(prev => [...prev, entry])`. The UI renders incrementally as images resolve.

### Drop Zone Transition

`AnimatePresence` currently switches between the drop zone and a single preview. The new design keeps the drop zone always visible beneath the grid (never replaced), showing a compact version when images are present. Specifically:
- When `images.length === 0`: show the existing full-height drop zone (style `minHeight: 360` unchanged).
- When `images.length > 0`: show the same drop zone in compact form (`minHeight: 120`) with the label "Add more images" and a small icon, below the grid.

This avoids the complexity of `AnimatePresence` switching and makes adding more images intuitive. Remove the `AnimatePresence` wrapper from the drop-zone/preview logic entirely, and **remove the `AnimatePresence` import** from the top of `UploadImagePage.js` since it will no longer be used anywhere in the file after the rewrite.

### Grid Preview

A CSS grid container: `display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12`. Each cell is a `div` with `position: 'relative'`, containing:

1. `<img>` thumbnail: `width: '100%', height: 180, objectFit: 'cover', borderRadius: 8`.
2. Dimensions label: bottom-left overlay, `fontSize: 11, background: 'rgba(0,0,0,0.6)', color: '#fff', padding: '2px 6px', borderRadius: 4`. Content: `"${w}×${h}"`.
3. Ratio badge: bottom-right overlay. If ratio matches: green background `rgba(5,150,105,0.9)`, text `"✓ OK"`. If mismatch: amber background `rgba(217,119,6,0.9)`, text `"⚠ Ratio"`. Font size 11, same padding/radius as above.
4. Remove button: top-right, existing red remove button style (`background: '#dc2626', color: '#fff', border: 'none', borderRadius: 8, padding: '4px 10px'`), icon `fa-solid fa-xmark`, removes that entry by index from `images`.

### Sequential Upload and Progress

The `handleSubmit` function:

```
if images.length === 0 → toast.error and return
set loading = true
for i = 0 to images.length - 1:
  setUploadProgress(`Uploading ${i+1} of ${images.length}…`)
  build FormData: fd.append('file', images[i].file); if title fd.append('title', title); if tags fd.append('tags', tags)
  try: await uploadImage(fd)
  catch err:
    toast.error(`Failed to upload "${images[i].file.name}" (image ${i+1} of ${images.length})`)
    set loading = false, uploadProgress = ''
    return   ← abort remaining
toast.success('All images published! 🖼️')
reset: setImages([]), setTitle(''), setTags(''), setFormat('1:1'), setUploadProgress('')
set loading = false
```

The progress string is displayed in the submit button label when `loading` is true (replacing "Uploading…" with the specific progress string). No separate progress bar component is needed.

### Validation Invariants

- Max 10 images: enforced in the file handler at selection time.
- Max 10 MB per file: enforced in the file handler at selection time, toast error, file rejected.
- Ratio mismatch: warning only, not blocking. The user may submit out-of-ratio images.
- Format selector: required to be one of `'1:1'` or `'4:5'`; it defaults to `'1:1'` and cannot be unset.
- Title and tags: optional (existing behavior preserved).
- Publish button disabled when `images.length === 0 || loading`.

### Error Handling Table

| Operation | Failure Condition | Recoverable | Caller Receives | Logged |
|---|---|---|---|---|
| File size check | `file.size > 10MB` | Yes — user removes and re-selects | `toast.error` per file | No |
| Image load for dimensions | `Image.onerror` | Yes — entry skipped, `toast.error` naming the file | `toast.error` | No |
| `uploadImage` API call | Non-2xx response | No — remaining aborts | `toast.error` naming file and position | No |
| Network error (no response) | `err.response` is undefined | No — remaining aborts | `toast.error("Upload failed — check connection")` | No |

### CSS Changes (`src/index.css`)

Add a new utility class for the image grid. It goes in the existing responsive section at the `@media (max-width: 480px)` breakpoint:

```css
/* in the base styles */
.image-grid-preview {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 12px;
}

/* in @media (max-width: 480px) */
.image-grid-preview {
  grid-template-columns: repeat(2, 1fr);
}
```

The grid is responsive by default due to `auto-fill minmax`; no extra breakpoint rule is needed for 768px.

### Testability

- File handler logic (size cap, 10-image cap) can be unit tested with mock `File` objects.
- Ratio-check logic (`Math.abs(w/h - target) / target <= 0.02`) is a pure function that can be extracted and unit-tested.
- Upload sequencing can be integration-tested with mocked `uploadImage` responses.

---

## Feature 3 — Text Post Auto-Pagination

### Architecture Decision

The layout changes from a single-column editor to a two-column layout on desktop: left column is the existing editor; right column is the new live preview panel. This matches the existing pattern used in `UploadImagePage.js` where `display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, className="upload-two-col"` collapses to one column at the responsive breakpoint.

A new CSS class `write-two-col` is introduced. Unlike `upload-two-col`, the preview column is fixed at 540 px. On a viewport of ~900 px with a 220 px sidebar, the available content width is roughly 640 px; using `gridTemplateColumns: '1fr auto'` with a 540 px preview would crush the editor to ~100 px. To avoid this, the design uses `gridTemplateColumns: '1fr minmax(0, 540px)'`: the preview column takes up to 540 px but can shrink below that on smaller desktops. The `.write-two-col` collapse breakpoint is `max-width: 1024px`, not 768 px, to collapse earlier on constrained desktops. This matches the `@media (max-width: 1024px)` block already present in `index.css`.

No external canvas library is used. The preview card is a DOM element styled with `overflow: hidden` to clip content to 540×540. The pagination calculation is pure JavaScript using newline character splitting, not canvas `measureText` — this is simpler, deterministic, and sufficient because poetry users type explicit newlines. Lines are split on `\n`; a "line" is a `\n`-delimited segment. 15 lines fit one page.

**Why not `measureText`?** Poetry is typically entered line-by-line by the user. The textarea does not enforce word-wrap in terms of "lines" in the user's mental model — each `\n` is an intentional line break. The 15-line rule applies to these logical lines. If a logical line is very long and word-wraps inside the preview card, the preview will show it wrapped but the pagination still counts it as one line. This is acceptable and matches the requirement wording ("approx 15 lines per page").

### State Changes

Add to the existing state:

```js
const [previewPage, setPreviewPage] = useState(1);    // 1-indexed current page in preview
const [loadingLabel, setLoadingLabel] = useState(''); // e.g. "Publishing page 2 of 4…"
```

The existing `content` state is the single source of truth. Pagination is derived from `content` at render time using a pure `paginateContent(content, 15)` function.

### `paginateContent` Function

```js
function paginateContent(text, linesPerPage) {
  const lines = text.split('\n');
  const pages = [];
  for (let i = 0; i < lines.length; i += linesPerPage) {
    pages.push(lines.slice(i, i + linesPerPage).join('\n'));
  }
  return pages.length === 0 ? [''] : pages;
}
```

Returns an array of strings. When `text` is empty, returns `['']` (one empty page). The total page count `M = pages.length`.

When `previewPage` exceeds the new total page count (e.g. user deleted lines), clamp it at render time: use `Math.min(previewPage, pages.length) - 1` as the array index.

### Layout Structure

Replace the existing single-column `<div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 900 }}>` wrapper with:

```jsx
<div style={{ display: 'flex', flexDirection: 'column', gap: 14, maxWidth: 1300 }}>
  {/* title input — unchanged */}
  {/* tags input — unchanged */}
  <div
    style={{ display: 'grid', gridTemplateColumns: '1fr minmax(0, 540px)', gap: 20, alignItems: 'start' }}
    className="write-two-col"
  >
    {/* Left: existing editor motion.div — unchanged */}
    {/* Right: preview panel — new */}
  </div>
  {/* stats bar — unchanged */}
  {/* actions — unchanged except submit button label */}
</div>
```

### Preview Panel

```jsx
<div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
  {/* Card */}
  <div style={{
    width: 540,
    height: 540,
    background: 'var(--white)',
    border: '1.5px solid var(--gray-200)',
    borderRadius: 'var(--radius)',
    boxShadow: 'var(--shadow-sm)',
    overflow: 'hidden',
    padding: '28px 32px',
    fontFamily: 'Cormorant Garamond, serif',
    fontSize: 15,
    lineHeight: 1.85,
    color: 'var(--text-primary)',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
    display: 'flex',
    flexDirection: 'column',
  }}>
    {title && (
      <div style={{ fontWeight: 700, fontSize: 17, marginBottom: 12, fontFamily: 'Cormorant Garamond, serif' }}>
        {title}
      </div>
    )}
    <div style={{ flex: 1, overflow: 'hidden' }}>
      {pages[Math.min(previewPage, pages.length) - 1] || ''}
    </div>
  </div>

  {/* Page indicator + navigation */}
  <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 13, color: 'var(--text-muted)', fontWeight: 600 }}>
    <button
      className="btn btn-ghost"
      style={{ padding: '4px 12px', fontSize: 12 }}
      onClick={() => setPreviewPage(p => Math.max(1, p - 1))}
      disabled={previewPage <= 1}
    >
      <i className="fa-solid fa-chevron-left"></i>
    </button>
    <span>Page {Math.min(previewPage, pages.length)} of {pages.length}</span>
    <button
      className="btn btn-ghost"
      style={{ padding: '4px 12px', fontSize: 12 }}
      onClick={() => setPreviewPage(p => Math.min(pages.length, p + 1))}
      disabled={previewPage >= pages.length}
    >
      <i className="fa-solid fa-chevron-right"></i>
    </button>
  </div>
</div>
```

**Font size justification (no-title baseline):** Without a title the full 540 px card minus 56 px padding leaves 484 px for content. At 15 px × 1.85 line-height = 27.75 px per line, 15 lines × 27.75 px ≈ 416 px — leaving ~68 px of breathing room. When a title is present (~40 px: 17 px font + 12 px margin + small buffer), available content height shrinks to ~444 px with ~28 px breathing room. Both cases fit 15 lines without overflow, and the card's `overflow: hidden` clips any edge case.

### `previewPage` Clamping

In the `handleContentChange` callback, after `setContent`, add:

```js
const newPages = paginateContent(e.target.value, 15);
setPreviewPage(p => Math.min(p, newPages.length));
```

This prevents the preview from showing a stale page number when the user deletes lines.

**Draft load path:** The `useEffect` that loads from `localStorage` calls `setContent(p.content || '')` directly, bypassing `handleContentChange`. This is safe because `previewPage` initialises to `1`, which is a valid page index for any non-empty content (minimum page count from `paginateContent` is always 1). No extra clamping is needed in the `useEffect`.

### Multi-Page Publish Logic

Replace the single `createTextPost` call in `handleSubmit` with the following. This is the **final, authoritative implementation** — there is no alternative version:

```js
const handleSubmit = async () => {
  if (!content.trim()) return toast.error('Please write something first');
  setLoading(true);
  const pages = paginateContent(content, 15);
  const M = pages.length;
  let i = 0;
  try {
    for (; i < M; i++) {
      setLoadingLabel(M > 1 ? `Publishing page ${i + 1} of ${M}…` : 'Publishing…');
      const pageTitle = M === 1
        ? title
        : title
          ? `${title} (Page ${i + 1} of ${M})`
          : `(Page ${i + 1} of ${M})`;
      await createTextPost({ title: pageTitle, content: pages[i], tags });
    }
    toast.success('Published successfully! 🪶');
    setTitle(''); setContent(''); setTags(''); setCharCount(0);
    setPreviewPage(1);
    localStorage.removeItem('yp_draft');
  } catch (err) {
    toast.error(`Failed on page ${i + 1} of ${M}: ${err.response?.data?.message || 'Network error'}`);
  } finally {
    setLoading(false);
    setLoadingLabel('');
  }
};
```

**Title logic:** When M === 1, `pageTitle = title` (the raw state value, which may be an empty string — this is identical to the existing behaviour). When M > 1 and the user has entered a title, `pageTitle = "${title} (Page N of M)"`. When M > 1 and no title is entered, `pageTitle = "(Page N of M)"` — no "Untitled" substitution, satisfying FR-3.8 exactly.

Use `loadingLabel` in the submit button:

```jsx
{loading
  ? <><i className="fa-solid fa-spinner fa-spin"></i> {loadingLabel || 'Publishing…'}</>
  : <><i className="fa-solid fa-paper-plane"></i> Publish</>
}
```

### Draft Save

`handleSave` (localStorage) is unchanged. It saves raw `content` without pagination metadata. On load, `previewPage` initialises to `1`, which is a valid page index for any loaded content; no extra clamping is needed in the `useEffect`.

### Error Handling Table

| Operation | Failure Condition | Recoverable | Caller Receives | Logged |
|---|---|---|---|---|
| `createTextPost` page N | Non-2xx response | No — loop exits, remaining pages not sent | `toast.error` naming page N of M | No |
| `createTextPost` page N | No response (network) | No — same | `toast.error("Network error")` | No |

### CSS Changes (`src/index.css`)

Add `.write-two-col` to the following locations:

1. **New rule in the base styles** (no media query):
   ```css
   /* write-two-col intentionally uses minmax(0, 540px) to allow
      the preview column to shrink on smaller desktops */
   ```
   The grid column definition is inline on the element; no base CSS class rule needed beyond the responsive overrides below.

2. **In `@media (max-width: 1024px)` block** (collapse to single column):
   ```css
   .write-two-col {
     grid-template-columns: 1fr !important;
   }
   ```

3. **In `@media (max-width: 480px)` block** (alongside `upload-two-col` and other grid classes at approximately line 2115):
   ```css
   .signup-name-grid,
   .signup-two-col,
   .upload-two-col,
   .write-two-col,
   .profile-three-col,
   .profile-two-col {
     grid-template-columns: 1fr !important;
   }
   ```
   Adding `.write-two-col` here matches the existing pattern for all grid-collapsing classes and ensures parity at both the 1024 px and 480 px breakpoints.

### Testability

- `paginateContent` is a pure function with no side effects, fully unit-testable: test empty string, 15 lines, 16 lines, 30 lines, lines with blank entries.
- The `previewPage` clamping logic can be unit-tested in isolation.
- The multi-page submit loop can be integration-tested with a mocked `createTextPost` that rejects on page 2.

---

## Files to Modify

| File | Change |
|---|---|
| `src/pages/LandingPage.js` | Add `key="landing-google-login"` to `<GoogleLogin>` |
| `src/pages/SignupPage.js` | Add `key="signup-google-login"` to `<GoogleLogin>` |
| `src/pages/UploadImagePage.js` | Full rewrite: multi-select, grid preview, ratio validation, sequential upload; remove `AnimatePresence` import |
| `src/pages/WriteTextPage.js` | Add preview panel, `paginateContent`, `previewPage` state, `loadingLabel` state, multi-page submit, two-column layout |
| `src/index.css` | Add `.image-grid-preview` class; add `.write-two-col` to `@media (max-width: 1024px)` and `@media (max-width: 480px)` blocks |

No new files are created.

---

## Verification

After all changes: run `npm run build` inside `e:\Projects\Youth_Poetry\frontend`. Exit code 0 with no errors confirms build integrity (NFR-1). The two new CSS classes and all JSX changes use only patterns already present in the codebase, so no new ESLint warnings are expected beyond any pre-existing ones.

---

## Review Finding Responses

This design is a revision of the previous `02-design.md`. Responses to each finding from `design-review.json` and `03-design-review.md`:

**Finding 1 (HIGH) — Design contradicts FR-1.1–FR-1.3:** Addressed. The conflict is now explicitly documented in §Feature 1 → Root Cause Analysis and Requirements Conflict Resolution. FR-1.1–FR-1.3 are recorded as infeasible given the backend constraint (JWT-only), with the resolution rationale stated. The `key` prop approach is retained as the correct frontend-only fix, and the `useGoogleLogin` replacement is backlogged for when the backend is updated.

**Finding 2 (HIGH) — Two contradictory `handleSubmit` snippets:** Addressed. The buggy first snippet has been removed. Only the restructured, authoritative implementation with `let i = 0` scoped outside the loop remains in §Multi-Page Publish Logic. It is explicitly marked as the final, authoritative implementation.

**Finding 3 (HIGH) — `'Untitled'` fallback with no requirements basis:** Addressed. The `pageTitle` logic now uses `title ? \`${title} (Page N of M)\` : \`(Page N of M)\`` for multi-page posts, eliminating the auto-substituted "Untitled" string. Single-page posts pass raw `title` (which may be an empty string), matching existing behaviour.

**Finding 4 (MEDIUM) — Version mismatch `^0.12.2` vs `^0.12.1`:** Addressed. The overview now correctly states `^0.12.1` (the declared version in `package.json`) with a note that the installed resolved version is 0.12.2.

**Finding 5 (MEDIUM) — `1fr auto` crushes editor on small desktops:** Addressed. The column definition is changed to `1fr minmax(0, 540px)`, and the collapse breakpoint is `max-width: 1024px` (not 768 px). Both changes are specified in §Layout Structure and §CSS Changes.

**Finding 6 (MEDIUM) — `previewPage` clamping coverage on draft load:** Addressed. §Draft Save and §`previewPage` Clamping both now explicitly state that the draft-load `useEffect` path is safe because `previewPage` initialises to `1`, which is a valid page index for any loaded content.

**Finding 7 (MEDIUM) — Deduplication key collision risk:** Addressed. The deduplication key is now `file.name + '::' + file.size + '::' + file.lastModified`, which uses a separator that cannot appear in a filename and adds `lastModified` for stronger uniqueness.

**Finding 8 (MEDIUM) — Font-size justification uses title-present case as primary:** Addressed. §Preview Panel now leads with the no-title case as the baseline (484 px available, 15 lines × 27.75 px ≈ 416 px, ~68 px breathing room) and shows the title-present case as a secondary calculation.

**Finding 9 (NIT) — `toast.warning()` does not exist:** Addressed. The design now specifies `toast('Only the first 10 images are accepted.', { icon: '⚠️' })` with an explicit note that `react-hot-toast` ^2.4.1 has no `warning` method.

**Finding 10 (NIT) — `AnimatePresence` import not removed:** Addressed. §Drop Zone Transition now explicitly states: "Remove the `AnimatePresence` import from the top of `UploadImagePage.js` since it will no longer be used anywhere in the file after the rewrite."

**Finding 11 (NIT) — `.write-two-col` missing from `@media (max-width: 480px)` list:** Addressed. §CSS Changes now includes the full comma-separated list with `.write-two-col` added to the `@media (max-width: 480px)` block alongside `upload-two-col` and the other grid classes.
