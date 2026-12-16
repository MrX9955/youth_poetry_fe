# Design Review: Youth Poetry Frontend — Three Feature Improvements

**Review Date:** 2026-12-16  
**Design File:** `02-design.md`  
**Requirements File:** `01-requirements.md`  
**Verdict:** CHANGES_REQUESTED

---

## Findings

### Finding 1 — HIGH: Design directly contradicts FR-1.1, FR-1.2, FR-1.3 (Feature 1 approach)

**Where:** Design §"Feature 1 — Google SDK Double-Init Fix", Change section.

**Problem:** FR-1.1 explicitly requires that the `<GoogleLogin>` component in `SignupPage.js` be **replaced** with a custom button using the `useGoogleLogin` hook. FR-1.2 requires the replacement button to visually resemble a standard Google sign-in button. FR-1.3 requires the hook's `onSuccess` callback to invoke `handleGoogleSignup`.

The design instead proposes adding a `key="signup-google-login"` prop to the existing `<GoogleLogin>` component and **not** using `useGoogleLogin` at all. This directly contradicts three functional requirements.

The design's reasoning — that `useGoogleLogin` returns an access token (not a JWT ID token) and would break the backend — is **correct** (verified against `backend/src/controllers/authController.js`: both `googleLogin` and `googleSignup` call `googleClient.verifyIdToken({ idToken: credential })`, which requires a JWT ID token, not an OAuth access token or auth code). However, the correct resolution is to call this out as a requirements conflict to the requester, not to silently implement a different approach. The design acknowledges the conflict in §A1 of the requirements but then proceeds without resolving it.

Additionally, the design's root-cause analysis for the double-init warning is plausible but unverified. A `key` prop prevents component identity changes but does not guarantee single-mount during React Router transitions. The actual fix for a double-init SDK warning is typically `GoogleOAuthProvider` initialization (already present in `index.js` or `App.js`) or unmounting before remounting — a `key` prop alone is not a documented fix for the Google Identity Services SDK warning.

**Concrete fix:**  
The design must either:
1. Explicitly flag FR-1.1/FR-1.2/FR-1.3 as infeasible given the backend constraint (JWT-only), propose to the requester that the requirements be updated to allow the `key` prop approach, and get sign-off before implementing; or
2. If requirements stand as written, implement `useGoogleLogin` with `flow: 'implicit'` and extract `id_token` from the response (which some configurations of the implicit flow return alongside the access token), but verify this works with the backend.

The design cannot proceed without documenting and resolving this conflict. As written it will implement something that satisfies no functional requirement (FR-1.1 is not met, FR-1.2 is not met because no custom button is created, and AC-2 is not met because no "Sign up with Google" custom button appears).

---

### Finding 2 — HIGH: `loadingLabel` state referenced in `handleSubmit` but `i` variable scoping makes the catch error message silently empty (Feature 3)

**Where:** Design §"Feature 3 — Multi-Page Publish Logic", `handleSubmit` pseudocode and final restructured snippet.

**Problem:** The design first shows a `handleSubmit` with a `catch` block referencing `/* current i */` as a placeholder comment and an empty string concatenation. The "restructure" snippet immediately following introduces a `let i = 0` scoped outside the loop — this is the fix. However, the two snippets are contradictory: the first snippet is presented as production code and contains a bug (empty string for the page number), and the second snippet is presented as a correction but it's unclear which one is authoritative for implementation. An implementer reading this sequentially will produce the broken first version.

**Concrete fix:**  
Remove the first (buggy) `handleSubmit` snippet entirely. Only the restructured version with `let i = 0` scoped outside the loop should appear in the design. Mark it unambiguously as the final implementation:

```js
let i = 0;
try {
  for (; i < M; i++) {
    setLoadingLabel(M > 1 ? `Publishing page ${i + 1} of ${M}…` : 'Publishing…');
    const pageTitle = M === 1 ? (title || '') : `${title || 'Untitled'} (Page ${i + 1} of ${M})`;
    await createTextPost({ title: pageTitle, content: pages[i], tags });
  }
  toast.success('Published successfully! 🪶');
  // reset state...
} catch (err) {
  toast.error(`Failed on page ${i + 1} of ${M}: ${err.response?.data?.message || 'Network error'}`);
} finally {
  setLoading(false);
  setLoadingLabel('');
}
```

---

### Finding 3 — HIGH: FR-3.7 single-page title behaviour is unspecified for empty title (Feature 3)

**Where:** Design §"Multi-Page Publish Logic", `pageTitle` assignment.

**Problem:** When M === 1 the design sets `pageTitle = M === 1 ? (title || '') : ...`. This means a single-page post with no title sends an empty string as the title to `createTextPost`. The existing `WriteTextPage.js` passes `{ title, content, tags }` where `title` is whatever the user typed (could be empty). The design's replacement **explicitly passes an empty string `''`** for a no-title single-page post, which differs from the existing behaviour of passing the raw `title` state value (also empty string in that case — so it matches). This is not a bug but the equivalence is not stated, making it a potential confusing divergence. More importantly, the multi-page path sets `title || 'Untitled'` when no title is given, which produces `"Untitled (Page 1 of 2)"` — an auto-generated title the user never entered. The requirements (FR-3.8) only say to suffix the original title; they do not say to substitute "Untitled". The design silently introduces this fallback with no requirements basis.

**Concrete fix:**  
Change the multi-page title generation to use the raw title without substitution:

```js
const pageTitle = M === 1
  ? title
  : title
    ? `${title} (Page ${i + 1} of ${M})`
    : `(Page ${i + 1} of ${M})`;
```

This matches FR-3.8 literally (suffix applied to original title), allows untitled multi-page posts, and does not invent content the user never typed.

---

### Finding 4 — MEDIUM: `@react-oauth/google` version mismatch between package.json and design claim

**Where:** Design §Overview, first paragraph: "libraries already in `package.json` (`@react-oauth/google` ^0.12.2 ...)".

**Problem:** `package.json` specifies `^0.12.1`, not `^0.12.2`. The installed version is `0.12.2` (resolved by npm's semver range from `^0.12.1`). The design misquotes the declared dependency. This is a minor factual error but could cause confusion if an implementer checks package.json and assumes the design refers to a different version.

**Concrete fix:**  
Change the design's claim to `^0.12.1` (matching package.json) and note that `0.12.2` is currently installed.

---

### Finding 5 — MEDIUM: `write-two-col` layout uses `gridTemplateColumns: '1fr auto'` which causes the 540 px preview card to be wider than the viewport on small desktops (Feature 3)

**Where:** Design §"Feature 3 — Layout Structure", outer grid definition.

**Problem:** The design specifies `gridTemplateColumns: '1fr auto'` with the preview panel having a fixed `width: 540`. On a viewport of, say, 900 px with a 220 px sidebar, the available content width is roughly 640 px. The editor gets `1fr` = ~100 px and the preview gets the fixed 540 px, crushing the editor into an unusable width before the 768 px breakpoint kicks in. The `auto` column sizing takes the preview's natural width (540 px) regardless of available space. The two-column grid should switch to single-column at a wider breakpoint or the preview should use `min-content` / `minmax`.

**Concrete fix:**  
Either:
- Change the CSS breakpoint for `.write-two-col` to `max-width: 1024px` (not 768 px) to collapse earlier, matching the existing `@media (max-width: 1024px)` already in `index.css`; or
- Change the preview column to `minmax(0, 540px)` instead of `auto`: `gridTemplateColumns: '1fr minmax(0, 540px)'`. This allows the preview to shrink below 540 px on smaller desktops while still being capped at 540 px on large screens.

Add the `.write-two-col` collapse rule to the `@media (max-width: 1024px)` block in `index.css` as well.

---

### Finding 6 — MEDIUM: `paginateContent('')` returns `['']` but the design's clamping in `handleContentChange` only fires when content changes, leaving `previewPage` unclamped on initial draft load (Feature 3)

**Where:** Design §"`previewPage` Clamping" and §"Draft Save".

**Problem:** The design adds the clamping logic inside `handleContentChange`. However, `WriteTextPage.js` loads a draft from `localStorage` via `useEffect` and calls `setContent(p.content || '')`. This `setContent` call does not go through `handleContentChange`. If a user loads a draft that was previously 3 pages, then shortens it to 1 page and saves, then reloads — the loaded content is 1 page but `previewPage` initialises to 1 (safe). But if a user has the page open, publishes (which resets `previewPage` to 1 — the design handles this), that's fine. The gap is specifically when `previewPage` is on page 3 and the user bulk-deletes content via keyboard shortcuts (select-all + delete), which triggers `handleContentChange` with the new empty value — this is handled correctly. So the clamping coverage is complete for keyboard input. However, the design should also explicitly note that the draft load path is safe because `previewPage` starts at 1 and draft content can only produce ≥1 page. This is a documentation gap rather than a functional bug, but it's a missing detail that could confuse an implementer.

**Concrete fix:**  
Add one sentence to the §"Draft Save" section: "On draft load via `useEffect`, `previewPage` is always initialised to `1`, which is a valid page index for any non-empty content; no extra clamping is needed in the `useEffect`."

---

### Finding 7 — MEDIUM: Deduplication by `file.name + file.size` is specified but no separator is used, creating a hash-collision risk (Feature 2)

**Where:** Design §"File Selection and Validation", step 1: "deduplicating by `file.name + file.size`".

**Problem:** String concatenation without a separator means a file named `"abc"` with size `123` and a file named `"abc1"` with size `23` produce the same key: `"abc123"`. While collisions between real image filenames are rare, the deduplication logic as written is incorrect.

**Concrete fix:**  
Use a separator that cannot appear in a filename: `file.name + '::' + file.size`. Or, since `File` objects have a `lastModified` property, use `file.name + '::' + file.size + '::' + file.lastModified` for stronger deduplication.

---

### Finding 8 — MEDIUM: Preview panel overflow calculation assumes title is always rendered; when title is absent the available line count is higher than 15, potentially showing more than one page of content (Feature 3)

**Where:** Design §"Preview Panel", paragraph beginning "Font size 15px with line-height 1.85 is chosen because…".

**Problem:** The design calculates available height for content as `~444px` (after subtracting the title block). But when there is no title, the available height is `~484px`, which fits ~17 lines at the stated font metrics. With a 15-line page budget, page N will have 15 lines of content that fits in ~416 px, leaving ~68 px of empty space below — this is acceptable. The issue is the inverse: the design implies the title block always consumes space, but the JSX only renders `{title && <div>...</div>}`. When no title is present, the content div gets more space than the design's calculation assumes. The 15-line page budget is still safe (15 lines × 27.75 px = ~416 px < 484 px available), so this is not a visual overflow bug. But the stated reasoning is inaccurate.

**Concrete fix:**  
Revise the font-size justification paragraph to use the no-title case as the baseline: "Without a title, available height for content is 484 px; at 15 lines × 27.75 px ≈ 416 px, there is ~68 px of breathing room. With a title (~40 px), content height shrinks to ~444 px with ~28 px breathing room. Both cases fit 15 lines." This removes the misleading implication that the title is always present in the layout calculation.

---

### Finding 9 — NIT: Design says `toast.warning` for the 10-image cap but `react-hot-toast` has no `toast.warning` method

**Where:** Design §"File Selection and Validation", step 2.

**Problem:** `react-hot-toast` ^2.4.1 (the installed version) does not expose `toast.warning()`. The available methods are `toast()`, `toast.success()`, `toast.error()`, `toast.loading()`, and `toast.custom()`. Calling `toast.warning(...)` will throw at runtime.

**Concrete fix:**  
Use `toast('Only the first 10 images are accepted.', { icon: '⚠️' })` or simply `toast.error('Only the first 10 images are accepted.')`.

---

### Finding 10 — NIT: Design describes `AnimatePresence` removal as "entirely" but only the drop-zone/preview AnimatePresence wrapper is removed; the existing `motion.div` on the main card in `UploadImagePage` is unaffected

**Where:** Design §"Drop Zone Transition".

**Problem:** The statement "Remove the `AnimatePresence` wrapper from the drop-zone/preview logic entirely" is imprecise. The import of `AnimatePresence` from `framer-motion` should also be removed if it is no longer used anywhere in the file, to avoid a lint warning. The design does not explicitly address the import line.

**Concrete fix:**  
Add: "Remove the `AnimatePresence` import from the top of `UploadImagePage.js` since it will no longer be used in the file after this rewrite."

---

### Finding 11 — NIT: The design's Feature 3 layout uses a new CSS class `write-two-col` but does not include it in the `@media (max-width: 480px)` block, while the analogous `upload-two-col` is listed there

**Where:** Design §"Layout Structure", CSS addition: only `@media (max-width: 768px)` and `@media (max-width: 480px)` are mentioned, but the 480px block in the design is redundant (`1fr !important` is already set by the 768px rule).

**Problem:** This is harmless but inconsistent. The design should also add `write-two-col` to the existing `@media (max-width: 480px)` block in `index.css` alongside `upload-two-col` for parity, since `upload-two-col` is listed there explicitly (line 2115 in `index.css`).

**Concrete fix:**  
Add `.write-two-col` to the existing comma-separated list at line 2115 of `index.css`:
```css
.signup-name-grid,
.signup-two-col,
.upload-two-col,
.write-two-col,      /* ← add this */
.profile-three-col,
.profile-two-col {
  grid-template-columns: 1fr !important;
}
```

---

## Verified Assumptions

- **A2 (uploadImage single-file):** Confirmed. `src/utils/api.js` exports `uploadImage = (formData) => API.post('/posts/image', formData)`. No batch endpoint exists. Ten images → ten sequential calls is correct.
- **A6 (title suffix `Page N of M`):** Confirmed in design §FR-3.8 and design §"Multi-Page Publish Logic". The design implements `(Page N of M)` suffix. *(See Finding 3 for the "Untitled" fallback issue.)*
- **A7 (abort on failure):** Confirmed. Both Feature 2 and Feature 3 error-handling tables specify `return` / loop exit on first failure, with no retry.
- **A9 (shared title/tags for batch):** Confirmed. The `UploadImagePage` rewrite design uses one `title` and `tags` state applied to all images. FR-2.9 and FR-2.8 are satisfied.
- **Backend accepts only JWT ID tokens:** Confirmed by reading `backend/src/controllers/authController.js`. Both `googleLogin` and `googleSignup` call `googleClient.verifyIdToken({ idToken: credential })`. The design's statement on this is correct.
- **`framer-motion` already imported in `UploadImagePage.js`:** Confirmed (`import { motion, AnimatePresence } from 'framer-motion'`). No new import needed.
- **`upload-two-col` CSS class exists and collapses at 768 px:** Confirmed in `index.css` lines 1978 and 2115.
- **`createTextPost` and `uploadImage` API functions exist with the correct signatures:** Confirmed in `src/utils/api.js`.
- **CSS variables `--white`, `--gray-200`, `--radius`, `--shadow-sm`, `--text-primary`, `--text-muted` exist:** Confirmed in `index.css` `:root` block.
- **`charCount` state exists in `WriteTextPage.js`:** Confirmed (line 13). The design correctly preserves it and resets it in the multi-page submit path.

---

## Unverified / Wrong Assumptions

- **A1 (double-init root cause and `key` prop fix):** The design claims React Router v6 "may keep the leaving route mounted" causing simultaneous SDK initialisation. This is plausible but the `key` prop fix is undocumented for the Google Identity Services SDK. The GIS SDK warning `google.accounts.id.initialize() is called multiple times` is typically suppressed by ensuring `GoogleOAuthProvider` is mounted once at the app root (which is standard usage). The `key` prop may work by forcing unmount/remount sequence, but is not a canonical fix. More critically, using `key` does not satisfy FR-1.1 (replace with `useGoogleLogin`). **Status: design contradicts requirements — see Finding 1.**
- **A5 (font size for preview card):** Requirements A5 says "15 lines per page estimate applies to the existing Cormorant Garamond at 20px with 1.9 line-height". The design correctly says the preview card uses a smaller font (15px / 1.85) and justifies why (card height constraint). The design's justification math is essentially correct but uses the title-present case as the primary scenario — see Finding 8 for detail.
- **A8 (useGoogleLogin returns access token not JWT):** Correct per the installed library code (`useGoogleLogin` with `flow: 'implicit'` returns `{ access_token, ... }`). The `id_token` is not returned in the implicit flow response from `@react-oauth/google ^0.12.x`. The design's reasoning is accurate, but the conclusion (keep `<GoogleLogin>`) bypasses the requirements rather than resolving the conflict explicitly.
- **Design claim that `@react-oauth/google ^0.12.2` is in `package.json`:** Wrong. `package.json` declares `^0.12.1`. Installed resolved version is `0.12.2`. — see Finding 4.
- **`toast.warning()` exists in `react-hot-toast`:** Wrong. `react-hot-toast` ^2.4.1 has no `warning` method. — see Finding 9.
