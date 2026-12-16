# Requirements: Youth Poetry Frontend — Three Feature Improvements

## Summary

Three improvements to the Youth Poetry React frontend (`e:\Projects\Youth_Poetry\frontend`):

1. **Google SDK double-init fix** — Eliminate the browser console warning `google.accounts.id.initialize() is called multiple times` caused by both `LandingPage.js` and `SignupPage.js` rendering a `<GoogleLogin>` component simultaneously or in close succession.
2. **Image upload multi-select with dimension enforcement** — Replace the single-image upload flow with a multi-image selector that validates aspect ratios (1:1 or 4:5), shows a grid preview, and submits images as separate posts sequentially.
3. **Text post auto-pagination** — Add a live 540×540 px card preview beside the text editor that paginates content automatically, shows a page indicator, and publishes multi-page poems as separate sequential posts.

The build must exit cleanly (`npm run build` → exit code 0, no errors) after all three are in place.

---

## Assumptions

> These were inferred from the feature request text because the request did not fully specify all behaviours. The design review should validate these assumptions.

- **A1.** The double-init warning is reproduced because React strict mode in development mounts components twice, and because the user may navigate between `/` and `/signup` rapidly without a full unmount cycle. The fix using `useGoogleLogin` hook in `SignupPage` only (keeping `<GoogleLogin>` in `LandingPage`) is the intended approach as stated in the request.
- **A2.** The `uploadImage` API endpoint (`POST /posts/image`) already accepts a single file per call, so uploading 10 images means 10 sequential API calls. No batch endpoint change is in scope.
- **A3.** "1:1 (square, 1080×1080)" and "4:5 (portrait, 1080×1350)" refer to the **target display ratio** that the user must select, not actual pixel dimensions required of the uploaded file. The canvas dimension check measures the uploaded image's natural pixel dimensions to verify the aspect ratio matches the selected format; it does not resize or crop the file before upload.
- **A4.** The "warn if not matching" behaviour means a visible inline warning badge per image — the user is not blocked from uploading an out-of-ratio image; a warning is shown and the user may proceed regardless.
- **A5.** The 15 lines per page estimate applies to the existing `Cormorant Garamond, serif` font at 20px with 1.9 line-height already used in `WriteTextPage`. No font change is required unless the preview card requires a different font for legibility; a monospace font may be used inside the preview card only.
- **A6.** Each "page" of text that becomes a separate post when multi-page content is published will have the title suffixed with ` (Page N of M)`, e.g. `Raah (Page 1 of 3)`, `Raah (Page 2 of 3)`.
- **A7.** When publishing multiple posts (images or text pages), the posts are submitted one at a time in order. If an intermediate submission fails, the user is notified of the failure with the page/image number and the remaining submissions are aborted (not retried automatically).
- **A8.** The `useGoogleLogin` hook from `@react-oauth/google` triggers OAuth popup flow; on success it receives an access token, which is passed to the `googleSignup` API in the same way the credential was passed before. The API backend is expected to accept either a credential JWT or an access token — if only JWT is accepted, the hook must use `flow: 'implicit'` to get an `id_token`. The design step must resolve this detail by inspecting the backend; this requirement records both paths.
- **A9.** The existing `tags` field on `UploadImagePage` is shared for all images in a batch. Per-image titles and tags are not required; a single title and tags field applies to the entire batch submission, with each individual post receiving the same title and tags.

---

## Functional Requirements

### Feature 1 — Google SDK Double-Init Fix

**FR-1.1** The `<GoogleLogin>` component in `SignupPage.js` must be replaced with an equivalent button that uses the `useGoogleLogin` hook from `@react-oauth/google`.

**FR-1.2** The replacement button must visually resemble the standard Google sign-in button (white background, Google logo or icon, appropriate label "Sign up with Google").

**FR-1.3** The `onSuccess` callback of `useGoogleLogin` must invoke the same `handleGoogleSignup` logic already present in `SignupPage.js`, forwarding the credential/token to the `googleSignup` API call.

**FR-1.4** The `<GoogleLogin>` component in `LandingPage.js` must remain unchanged.

**FR-1.5** After the change, no `google.accounts.id.initialize() is called multiple times` warning must appear in the browser console when navigating between the landing page and the signup page.

---

### Feature 2 — Image Upload Multi-Select with Dimension Enforcement

**FR-2.1** The file input in `UploadImagePage.js` must accept `multiple` selections, allowing the user to select between 1 and 10 images in a single file-picker operation or via drag-and-drop.

**FR-2.2** If the user attempts to select more than 10 images at once, only the first 10 are accepted; a toast warning must inform the user that the selection was capped.

**FR-2.3** Each accepted image must be validated against a 10 MB size limit. Images exceeding 10 MB must be rejected with a per-image toast error naming the file; they must not be added to the selection.

**FR-2.4** The page must display a **format selector** allowing the user to choose one of two target formats before or after selecting images: `1:1 Square (1080×1080)` or `4:5 Portrait (1080×1350)`. The selector must default to `1:1`.

**FR-2.5** For each accepted image, the actual pixel dimensions must be measured using an HTML `<canvas>` element (or the `Image` object's `naturalWidth`/`naturalHeight` after load) without drawing to a visible canvas.

**FR-2.6** Each image that does not match the selected format's aspect ratio (within a ±2% tolerance) must display an inline warning badge in the preview grid (e.g., "⚠ Ratio mismatch"). Images that do match must display a green "✓ OK" badge.

**FR-2.7** Selected images must be displayed in a **grid preview** (minimum 2 columns). Each grid cell must show:
- The image thumbnail.
- The detected dimensions (e.g., "1200×900").
- A ratio match/mismatch badge (FR-2.6).
- A **Remove** button that removes that image from the selection.

**FR-2.8** The existing title and tags inputs must be retained; they apply to all images in the batch.

**FR-2.9** On submit, images must be uploaded as separate posts sequentially using the existing `uploadImage` API (`POST /posts/image`). Each call receives its own `FormData` with `file`, `title`, and `tags`.

**FR-2.10** A progress indicator must show the upload state, e.g., "Uploading 2 of 5…". A success toast appears after all uploads complete.

**FR-2.11** If any individual upload fails (FR-2.9), a toast error must name the failed file and state which number of the sequence it was. Remaining uploads must be aborted.

**FR-2.12** After all uploads succeed, the form must reset: images cleared, title and tags cleared, format selector back to default.

---

### Feature 3 — Text Post Auto-Pagination

**FR-3.1** `WriteTextPage.js` must render a **live preview panel** beside the textarea. On viewports narrower than 768 px the preview panel must stack below the editor.

**FR-3.2** The preview panel must contain a fixed-size card of **540×540 px** (CSS pixels, not scaled). The card renders the poem content in the same `Cormorant Garamond, serif` font at a size appropriate for the card (not necessarily 20 px; the design step will determine the exact value, approximately 14–16 px to fit the card).

**FR-3.3** Pagination must be calculated in JavaScript: content is split into lines (by newline characters), and lines are grouped into pages of **15 lines each**. A line that wraps within the 540 px card width counts as one logical line for this calculation (the design step must decide whether to use a character-width estimate or canvas `measureText`).

**FR-3.4** A **page indicator** must appear below the preview card: `Page N of M`, where N is the currently viewed page (1-indexed) and M is the total page count.

**FR-3.5** The user must be able to navigate between pages in the preview using **Previous / Next** buttons flanking the indicator. These buttons affect only the preview and do not alter the textarea content.

**FR-3.6** The preview card must update on every keystroke in the textarea (live update).

**FR-3.7** On publish, if the total page count M is 1, behaviour is unchanged: one `createTextPost` API call with `title` and `content`.

**FR-3.8** If M > 1, the publish action must submit M sequential `createTextPost` calls. Each call uses:
- `title`: original title suffixed with ` (Page N of M)` where N is 1-based page number and M is total pages.
- `content`: the text content for that page only.
- `tags`: same tags for all pages.

**FR-3.9** A progress indicator must show which page is being submitted, e.g., "Publishing page 2 of 4…".

**FR-3.10** If any page submission fails, a toast error must state which page failed. Remaining pages must be aborted (same behaviour as FR-2.11).

**FR-3.11** After all pages publish successfully, the editor, title, tags, and localStorage draft must all be cleared.

---

## Non-Functional Requirements

**NFR-1 Build integrity.** `npm run build` inside `e:\Projects\Youth_Poetry\frontend` must exit with code 0 and produce no errors (warnings are acceptable only if they were already present before these changes).

**NFR-2 No new dependencies.** All three features must be implemented using libraries already present in `package.json`: `@react-oauth/google`, `framer-motion`, `react-hot-toast`, and browser-native APIs (`canvas`, `Image`, `FileReader`). No new npm packages may be added.

**NFR-3 Responsive layout.** The two-column layout introduced in Feature 3 (editor + preview) must collapse to a single column on viewports ≤ 768 px wide, matching the responsive pattern used elsewhere in the codebase (e.g., `className="upload-two-col"` with CSS breakpoints in `index.css`).

**NFR-4 No regression.** The existing single-image path in `UploadImagePage`, the existing single-post text publish path in `WriteTextPage`, and Google login on `LandingPage` must all continue to work correctly.

---

## Acceptance Criteria

**AC-1** Opening Chrome DevTools console and navigating from `/` to `/signup` (or vice versa) produces no warning containing `google.accounts.id.initialize() is called multiple times`.

**AC-2** The signup page renders a visually distinct "Sign up with Google" button that calls `handleGoogleSignup` on click and completes the OAuth flow without error when valid Google credentials are provided.

**AC-3** On `UploadImagePage`, clicking the file input (or dropping files) allows selecting multiple files simultaneously; selecting 11 files results in exactly 10 being added and a toast warning appearing.

**AC-4** Selecting an image file larger than 10 MB results in a toast error naming the file and that file is not added to the preview grid.

**AC-5** The format selector defaults to `1:1 Square`. Selecting `4:5 Portrait` and then uploading a landscape image (e.g., 1200×800 px) shows a "⚠ Ratio mismatch" badge on that image in the grid.

**AC-6** Each image in the grid has a visible Remove button; clicking it removes only that image from the selection while keeping the others.

**AC-7** Clicking Publish with 3 images selected shows "Uploading 1 of 3…", then "Uploading 2 of 3…", then "Uploading 3 of 3…", followed by a success toast. Three separate `POST /posts/image` requests appear in the Network tab.

**AC-8** If the second of three uploads returns a non-2xx response, a toast error names the failed image and the third upload does not start.

**AC-9** On `WriteTextPage`, typing any content into the textarea immediately updates the preview card on the right (or below on mobile).

**AC-10** A poem with exactly 15 lines shows "Page 1 of 1". A poem with 16 lines shows "Page 1 of 2" (first page) and "Page 2 of 2" (after clicking Next in the preview).

**AC-11** Clicking Publish with a 2-page poem fires two `POST /posts/text` requests: the first with title `<title> (Page 1 of 2)` and the first 15 lines, the second with title `<title> (Page 2 of 2)` and the remaining lines.

**AC-12** `npm run build` exits with code 0 after all changes are applied.

---

## Out of Scope

- **Actual image resizing or cropping.** The feature validates ratios and warns; it does not modify the image before upload.
- **Backend changes.** No new API endpoints, schema changes, or server-side logic is required. The existing `/posts/image` and `/posts/text` endpoints are used as-is.
- **Per-image title/tags.** Each image in a batch shares the same title and tags entered in the single form fields.
- **Offline/retry queuing.** Failed uploads are aborted; there is no automatic retry or queue persistence across page reloads.
- **Canvas-rendered image export.** The preview card in Feature 3 is a DOM/CSS render, not a canvas-drawn export.
- **Drag-to-reorder images.** The grid is display-only with remove buttons; reordering is not required.
- **Text post draft pagination.** The localStorage draft saves raw content; pagination state (current preview page) is not persisted.
- **Google OAuth scope changes.** The backend integration with the Google token is unchanged; only the frontend component used to initiate the OAuth flow is replaced.
