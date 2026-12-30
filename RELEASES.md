# Release Notes / История версий

[English](#english) | [Русский](#русский)

---

<a name="english"></a>
## English

### Version 1.4.1 (2026-12-28)

#### Smarter 2-Column Menu Threshold & Exact Thread Stop Boundary
* **Fixed Quote-Crop 50%/75% Leaking Replies Below & Excluded Quote-Card Carousels**:
  * Fixed the media safety-bound loop in `captureSingleTweetCanvas()` to skip elements inside `quoteCard`, preventing unclipped overflow inside `overflow: hidden` cropped quote cards (`50%` / `75%` / `Text`) from pushing `bottomY` down into replies below the post.
  * Updated `findCarouselsInTweet()` to ignore carousels nested inside quoted tweets (`quoteCard`), so `"Expand carousel"` only appears and expands for the post's own carousel without fighting quote cropping.
* **Hidden `"Rate this translation"` Row & Fixed False Video Detection on Photo Posts**:
  * Extended `hideTranslationBadges()` and `content.css` to also hide `"Rate this translation: 👍 👎"` (and localized Russian `"Оценить перевод"`) rows during capture.
  * Removed `[data-slot="xds-context-menu-trigger"]` from `checkTweetHasVideo()` (X 2026 wraps regular photos in that attribute too), so photo-only posts no longer falsely show `"Subtitles on video"` or `"Record video / GIF"` in the tweet menu.
* **Prevented Empty Second Column in Two-Column Menu**:
  * Even when `Two-column tweet menu` is enabled, the dropdown now stays in a clean single column if the right options column only has 1 checkbox (e.g. only `Hide likes & buttons`), switching to 2 columns only when there are 2+ toggles or a quote crop slider (`rightColWeight >= 2`).
* **Fixed Extra Trailing Self-Reply Captured Below Focal Post**:
  * Removed the blind same-author continuation lookahead in `captureThread()` so capturing a thread stops cleanly right at `max(focalTweet, clickedTweet)` without pulling in unrelated replies or later self-replies below the opened post.
  * Fixed `countThreadTweets()` to check `focalIdx >= 0` (instead of `> 0`) and case-insensitive reply composer selectors so the displayed thread post count matches the actual ancestor chain up to the focal post.

---

### Version 1.4.0 (2026-12-26)

#### Experimental Photo Carousel Expansion & Seamless Tall-Post Slicing
* **Experimental Toggle — Expand Photo Carousels (`expandCarousel`)**:
  * Added an experimental toggle (`EXP` badge) in both the extension popup settings (`popup.html`) and inline inside the tweet dropdown menu whenever a post contains an X 2026 horizontal media carousel (`2+` photos/videos).
  * When enabled, `expandCarouselsInTweet()` temporarily transforms X's horizontal swipe carousel (`group/carousel`) into a clean multi-image CSS Grid collage for the screenshot (smart layouts for 2, 3, 4, 5–6, and 7+ photos preserving natural aspect ratios and reading order), hides `<`/`>` carousel arrows and edge-fade vignettes, eager-loads off-screen lazy images before capture, lifts virtualized feed rows (`li[data-index]`) to prevent overlap with following tweets, and restores the carousel DOM completely after capture.
* **Two-Column Compact Tweet Menu (`multiColumnMenu`)**:
  * Added a setting in popup (`Tweet Menu & Threads` → `Two-column tweet menu (compact)`) that splits the post dropdown into 2 side-by-side columns (actions & thread slider on the left; toggles & quote crop slider on the right), cutting vertical height in half for `1366×768` and compact screens, with automatic viewport clamping.
* **Fixed 1px Subpixel Seams & Overlap Shifts on Tall Multi-Slice Captures**:
  * Overlapping consecutive viewport slices by 2 CSS px in `captureSingleTweetCanvas()` and trimming exact overlap from `sy` in `stitchSlicesOnCanvas()` eliminates both 1px black subpixel seams and duplicated bands when a tall post or expanded carousel hits the bottom of the scroll range.

---

### Version 1.3.9 (2026-12-26)

#### Higher-Resolution Threads, Full-Width Zoom & Hide Translation Badges
* **Fixed Low Pixel Resolution / Squeezed Column on Long Threads & High Zoom**:
  * Root Cause: At high zoom levels (`3x` on 1080p or `2.2x` on 1366×768), X's 72px left navigation rail stayed visible and squeezed the 600px tweet column down to `519px` (or `499px`), cutting horizontal pixels by 10–18% and forcing narrower text wrapping on long threads. Additionally, zoom was previously computed via `originalZoom * scaleFactor` using `window.screen.width` instead of true physical viewport width and OS DPR, causing under-zooming when a tab was zoomed out or unwanted downscaling on 125%/150% Windows DPI.
  * Hid the left navigation rail and right sidebar during clean capture (`preparePageForCapture()`), keeping the full `598px` tweet column intact (`~1794px` native width at `3x` on 1080p, `~1316px` at `2.2x` on 1366×768).
  * Added `applyCaptureZoom()` using true physical viewport width (`clientWidth * devicePixelRatio`), absolute target zoom (`desiredEffectiveDpr / osDpr`), DPR settle polling, and a no-downscale guard for sharper native HiDPI captures.
  * Added a **`4x Max` (~2400px)** scale option in popup settings for long threads and 1440p/4K displays, and eliminated redundant intermediate PNG encoding in `stitchThreadCanvases()` (`skipEncode: true`) to speed up long thread stitching.
* **Hidden `"Show translation"` & `"Translated from ..."` Badges**:
  * Added `hideTranslationBadges()` (in `preparePageForCapture()` and `captureSingleTweetCanvas()`) and CSS rules in `content.css` to cleanly hide `"Show translation"`, `"Translated from ..."`, `"Show original"`, `"Translate post"`, localized Russian variants (`"Показать перевод"`, `"Переведено с ..."`), and the automatic-translation gear icon (`aria-label="About automatic translation"`) across parent posts, focal posts, replies, and quoted tweets without leaving blank gaps or touching post text.

---

### Version 1.3.8 (2026-12-18)

#### MV3 Service Worker Auto-Retry & Dec 2026 X Layout Adaptation (`.embedded-tweet`)
* **Fixed `"Could not establish connection. Receiving end does not exist."` Screenshot Error**:
  * Added automatic retry with backoff (`150ms`, `350ms`) inside `sendBackgroundMessage()` to transparently wake suspended/restarting MV3 Service Workers and Firefox Event Pages before failing.
  * Added `isExtensionDisconnectedError()` so if the extension was reloaded/updated without refreshing the open X tab, the toast clearly prompts the user to press F5 instead of showing a raw connection error.
  * Hardened `background.js` message listener against null/malformed payloads and added a lightweight `ping` handler.
  * Updated `package.py` so Chrome release archives (`-chrome.zip`) contain a strictly Chrome-clean MV3 `manifest.json` (removing Firefox-only `background.scripts` and `browser_specific_settings`), while Firefox `.xpi` retains full Gecko support.
* **Adapted to Dec 2026 X/Twitter Layout Update (`.embedded-tweet` & `before:bg-hover-*`)**:
  * Updated `isQuoteTweet()` and `findQuoteCard()` to detect `.embedded-tweet` and nested `<article>` quote containers on focal quote posts (where the outer focal tweet has no `.x-middot-group` and only the quoted tweet has one).
  * Fixed `getAuthorHandle()` and `getTweetOwnStatusId()` to strictly exclude quoted tweet cards (`findQuoteCard(tweetEl)`), fixing wrong `@handle` / status ID extraction and quote-crop behavior on opened quote posts.
  * Updated hover-reset CSS (`content.css` & `preparePageForCapture()`) to neutralize new Dec 2026 `before:bg-hover-subtle` pseudo-elements and `.embedded-tweet:hover` / `hover:not-has-*` background tints during capture.

---

### Version 1.3.7 (2026-12-08)

#### Fixed Screenshot Button Appearing Inside Video Player Volume Slider
* **Prevented Action Bar Misdetection on Video/Slider Controls**:
  * Root Cause: When playing an original video inside an opened quote post and hovering the volume icon, X's 2026 Base UI mounts a volume slider inside `<div role="group">`. Previously, `findTweetActionBar()` contained a blind fallback (#3) that returned any non-poll `div[role="group"]` inside a nested quote `<article>`, causing the camera button to be injected directly into the volume slider pill.
  * Removed the blind non-poll `div[role="group"]` fallback from `findTweetActionBar()`.
  * Hardened `isGenuineActionBar()` to explicitly reject any `role="group"` inside video/media player controls (`[data-testid="videoPlayer"]`, `[data-testid="videoComponent"]`, `[data-press-control]`, `[class*="group/controls"]`) or containing sliders/progressbars/range inputs (`[role="slider"]`, `[role="progressbar"]`, `input[type="range"]`, `video`) or volume/audio aria-labels.
  * Strengthened nested quote filtering in `getAllTweetElements()` to also skip child `<article>` elements containing `quoteCard`.

---

### Version 1.3.6 (2026-11-27)

#### Fixed Compositor Frame Sync, Root Scrollbar Capture & Self-Toast Leak
* **Eliminated Sticky Header, Toast Overlay & Button Leaks in Screenshots**:
  * Root Cause: When a post already fit inside the zoomed viewport (`fitsDirectly === true`), `captureSingleTweetCanvas()` invoked `chrome.tabs.captureVisibleTab` immediately after `preparePageForCapture()` and `classList.add('tw-screenshot-capturing')` without yielding for a paint/compositor commit. As a result, Chromium captured the previous GPU front buffer still displaying the `"Preparing screenshot..."` toast, `<- Post` sticky header, `Follow`, `Grok`, and `More` buttons.
  * Added `waitForVisualCommit()` (layout flush + double `requestAnimationFrame` + 60ms settle) after activating clean-capture styles in `captureTweet()`, `captureThread()`, `recordTweetVideo()`, and right before `captureVisibleTab` in `captureSingleTweetCanvas()`, ensuring the compositor commits the clean hidden UI state before any snapshot is taken.
  * Added `.tw-screenshot-toast-container` and `.tw-screenshot-menu` directly to `preparePageForCapture()` inline hiding alongside `body.tw-screenshot-capturing` CSS, plus explicit CSS coverage for 2026 Grok/Follow selectors (`[data-icon="icon-logo-grok"]`, `button[aria-label="Explain this post"]`, `button[aria-label*="Follow @" i]`).
* **Fixed Vertical Scrollbars Appearing on Screenshots**:
  * Root Cause: On Windows Chromium, the main viewport scrollbar belongs to `<html>` (`documentElement`), whereas `content.css` previously targeted only `body.tw-screenshot-capturing` (and forced `overflow-y: auto !important` on `body`).
  * Toggled `tw-screenshot-capturing` on both `document.documentElement` and `document.body`, applied `scrollbar-width: none !important` and `::-webkit-scrollbar { display: none !important; width: 0 !important; height: 0 !important; }` across `html`, `body`, and inner scrollable containers, and clamped `captureWidth` inside `document.documentElement.clientWidth`.

---

### Version 1.3.5 (2026-11-25)

#### Clean Action Bar on Screenshots & Recordings: Hide Camera & Download Icons
* **Removed Screenshot & Third-Party Download Icons from Captured Posts/Replies**:
  * Root Cause: In `content.css`, the rule `body.tw-screenshot-capturing div[role="group"] button { display: inline-flex !important; }` had higher CSS specificity than `body.tw-screenshot-capturing .tw-screenshot-btn { display: none !important; }`, keeping our camera button visible whenever action bars were included in screenshots or video recordings. Third-party media downloader icons (such as Media Harvest `.harvester` / `[data-testid="harvester-button"]`) were also not hidden during capture.
  * Removed the conflicting `inline-flex !important` override in `content.css` and added explicit capture-hiding selectors in both `content.css` and `content.js` (`preparePageForCapture()` + `captureSingleTweetCanvas()`) for `.tw-screenshot-btn`, `.harvester`, `[data-testid="harvester-button"]`, `[data-harvest-ref]`, `[data-testid*="download" i]`, `.tmd-down`, `.tw-download-btn`, and localized download action buttons.
  * Native X/Twitter action bar buttons (Reply, Repost, Like, Bookmark, Share) remain completely untouched when `hideActionBar` is disabled.

---

### Version 1.3.4 (2026-11-25)

#### Full Codebase Audit: Bug Fixes, Concurrency Guards & Performance Optimizations
* **Bug Fixes**:
  * Fixed multi-line subtitle splitting in `drawSubtitlesOnCanvas()` (`/\r?\r\n/` -> `/\r?\n/`), ensuring Unix `\n` captions wrap line-by-line properly.
  * Fixed `getTweetMeta()` overwriting Snowflake ID dates with fallback `<time>` tags (especially from embedded quote cards).
  * Fixed `captureThread()` stopping prematurely at the main focal post when triggered from a reply below it (`reachedOrigin` check + pre-cached `originTweetId`).
  * Added `isScreenshotInProgress` concurrency guard to `captureTweet()` and `captureThread()` to prevent overlapping captures/zoom races.
  * Fixed HiDPI double-scaling in `recordTweetVideo()` by normalizing `videoScale` against CSS base width so 2x Retina displays don't record 4x-sized 2400px streams.
  * Added `Escape` key support to close full-size screenshot/video modal previews (`.tw-modal-overlay`) and delayed `URL.revokeObjectURL()` cleanup for WebM preview blobs.
  * Silenced unchecked `chrome.runtime.lastError` in `background.js` (`getZoom`) and `popup.js` (`sendQuickAction`), plus added timer debouncing to `showSaved()`.
* **Performance & Stability**:
  * Optimized `preparePageForCapture()` to filter short text candidates before calling `.closest()` / `isActionBarElement()` across thousands of DOM `<span>` nodes.
  * Optimized `findAncestorWithVideo()` via `checkTweetHasVideo(..., { fast: true })` to skip expensive full-subtree shadow DOM walks on non-video timeline tweets when opening the menu.
  * Suspended `MutationObserver` button scans during `.tw-screenshot-capturing` so scrolling/zooming during capture cannot trigger DOM rescan overhead.

---

### Version 1.3.3 (2026-11-25)

#### Fixed Duplicate Camera Buttons & Action Bar Overlap on Quote Posts with Media
* **Eliminated Infinite Button Duplication Loop**:
  * Root Cause: In Twitter's 2026 layout, media attachments inside quoted posts carry `data-engagement-action="media"`. Previously, `findTweetActionBar()` matched `[data-engagement-action]` broadly without excluding `"media"`, causing nested `<article>` quote cards containing images or videos to be misidentified as standalone tweets with their own action bar. During each feed DOM mutation, `injectButtonIntoTweet()` on the outer post found the stray button inside the quoted card first, saw `!actionBar.contains(existingBtn)`, removed it, and appended another camera button to the outer post's `shrink-0` trailing container, while the nested quote card re-injected its own stray button immediately after. Over multiple mutations, a dozen camera buttons accumulated, squeezing the `flex-1` Like/Reply/Repost icons into overlapping positions.
  * Excluded `data-engagement-action="media"` from `isGenuineActionBar()` and `findTweetActionBar()`, removed the unsafe `btn.parentElement` non-group fallback, and ensured embedded quote `<article>` elements are skipped in `getAllTweetElements()`.
  * Hardened `injectButtonIntoTweet()` with `findTrailingActionContainer()` and strict action-bar-scoped deduplication (`actionBar.querySelectorAll('.tw-screenshot-btn')`) so at most one bound screenshot button can ever exist inside any action bar.

---

### Version 1.3.2 (2026-11-24)

#### 100% Uniform Thread Line Color Across Stitched Posts
* **Fixed Color Discontinuity in Thread Connector Line ("Полоска меняет цвета")**:
  * Root Cause: When stitching thread tweets, `stitchThreadCanvases()` drew the connector segment down to the avatar using `getTwitterBorderColor()`, which was matching Tailwind's semi-transparent `[class*="border-divider"]` element (`rgba(255, 255, 255, 0.2)`). Furthermore, `startY` started 20px inside the parent tweet canvas, painting over 20px of Twitter's native dark-gray line (`rgb(38, 38, 38)`) with a light-gray stroke (`rgb(81, 81, 81)`).
  * Direct Pixel Color Sampling (`sampleThreadLineColor`): The connector line color is now dynamically sampled directly from the parent tweet canvas at the seam `(lineX, parentCanvas.height - 4)`, using background-contrast detection to extract the exact rendered color on any screen, theme, or DPI.
  * Theme Fallback Hardening: Removed semi-transparent DOM divider matching from `getTwitterBorderColor()`, strictly using solid theme colors (`rgb(207, 217, 222)` for light, `rgb(56, 68, 77)` for dim, `rgb(47, 51, 54)` for dark).
  * Seamless Seam Connection: Changed connector line `startY` from `childPos.y - 20` to `childPos.y - 1` with 1px seam overlap. The native parent line remains 100% untouched and matches the bridge segment down to the avatar with zero color transition.

---

### Version 1.3.1 (2026-11-24)

#### Flawless Thread Capture: Unified Background & Seamless Thread Connector Line
* **Unified Background Across Thread Posts ("Одинаковый цвет фона")**:
  * Root Cause: Twitter/X applies `.hover:bg-hover-faint:hover` (`--x-white-03: #ffffff08`) to ancestor tweets and hovered timeline cells. When the mouse was positioned over the parent post during capture, it was screenshotted with background `RGB(8, 8, 8)`, while the focal comment post had pure black `RGB(0, 0, 0)`, creating an unsightly split-tone seam across stitched canvases.
  * Added `pointer-events: none !important` and disabled all hover/active background tints (`.hover:bg-hover-faint`, `.hover:bg-hover-subtle`, `[class*="hover:bg-"]`, `article:hover`, `div.cursor-pointer:hover`) to `transparent !important` via both `content.css` and a dynamic `#tw-capture-hover-reset` stylesheet in `preparePageForCapture()`.
  * Guarantees all posts in a thread share the exact same uniform background color across dark, dim, and light themes.
* **Seamless Thread Connector Line ("Ровная скруглённая полоска ветки")**:
  * Root Cause: When stitching thread posts, the parent post's vertical connecting line was cut off mid-stride, while the reply post took a separate top margin containing a 1px-shifted orphan line stub that ended bluntly with a square cut 6px before the avatar. Rescaling exaggerated this into an unrounded, crooked step.
  * Enforced uniform horizontal bounds (`uniformBounds`) across all posts in a thread, guaranteeing zero horizontal shift and pixel-perfect column alignment.
  * Child posts in a thread now capture cleanly from their top edge (`captureTop = rect.top`), eliminating orphan stub captures.
  * `stitchThreadCanvases()` dynamically bridges the vertical thread connecting line with vector precision from the parent post straight to the child's avatar with `lineCap = 'round'` and matching theme border color (`rgb(47, 51, 54)` in dark mode).
  * For single tweet captures, any orphan connector line above the avatar is automatically cleared, keeping standalone posts pristine.

---

### Version 1.3.0 (2026-11-24)

#### Clean Bottom Boundary & Balanced Top Avatar Spacing
* **Elimination of Bottom Border Divider ("Полоса снизу")**:
  * Root Cause: When `hideActionBar` was enabled, `totalHeight` previously fell back to `Math.max(rect.height, ...)` which encompassed the `<article>` height down to the tweet separator line (`div.-mx-horizontal` / `border-divider my-2 border-t`), leaving an empty vertical space ending in a gray divider line across the bottom of the screenshot.
  * Explicitly hidden divider containers (`div.-mx-horizontal`, `div[class*="border-divider"][class*="border-t"]`) in CSS and JS.
  * Recalculated `totalHeight` strictly bounded to content elements (`bottomY = contentBottom + 12`), terminating cleanly 12-14px below the date/metrics row without any border stripes.
* **Balanced Top Margin Above Avatar ("Расстояние над аватаркой")**:
  * Slicing now starts from the parent container's top boundary (`captureTop = parentRect.top`, `art.top - 12px`), providing clean 12px vertical breathing space directly above the avatar circle to match the 16px lateral padding.

---

### Version 1.2.9 (2026-11-24)

#### Clean Twitter 2026 Layout Margins, Reply Box Exclusion & Native High-DPI Resolution
* **Exclusion of Inline Reply Composer ("Post your reply")**:
  * In Twitter's updated 2026 layout, the inline reply composer (`form`, `textarea`, user avatar, and `[Reply]` button) resides directly inside the post's `<article>`. Previously, this caused `rect.bottom` to encompass the composer and capture it at the bottom of the screenshot.
  * Added CSS rules and DOM isolation logic in `preparePageForCapture()` and `captureSingleTweetCanvas()` that completely hide inline reply composers (`form:has(textarea)`, `textarea[placeholder*="reply" i]`, `[data-testid="inline-reply-composer"]`).
  * Enforced a hard boundary ceiling (`composerTop`), guaranteeing screenshots terminate cleanly after the action bar / metrics row without bleeding into reply inputs.
* **Natural Horizontal Margins (Fixed Cropped Sides)**:
  * In the 2026 layout, `<article>` has 0px horizontal padding, while the 16px gutter is located on its parent column container (`px-horizontal`). Slicing purely by `article` bounds caused avatars and cards to touch the exact image borders.
  * Slicing bounds now capture the full parent container width (`captureLeft = parentRect.left`, `captureWidth = parentRect.width`, 598px total width), restoring the natural 16px left and right breathing margins.
* **Native High-DPI Vector/Font Resolution**:
  * Re-enabled browser-level DPI scaling (`chrome.tabs.setZoom`) via safe background messaging (`scaleFactor = Math.min(rawScale, maxSafeScale)`), producing true vector-sharp fonts and crisp graphics rendered directly by Chromium prior to capture, with seamless restoration in `finally`.

---

### Version 1.2.8 (2026-11-24)

#### 100% Solid Black / 1800x750 Fallback Capture Fix & Fast-Path Direct Viewport Snap
* **Fixed 1800 × 750 px Solid Black Capture Output**:
  * Root Cause: When clicking the screenshot button on focal posts, `scrollIntoView` and `window.scrollTo` caused virtualized layout detachment where `getBoundingClientRect()` produced zeros or negative height (`bottomY - rect.top <= 0`), triggering hardcoded fallback dimensions (`totalWidth = 600`, `totalHeight = 250`), which at 3x scale rendered an 1800 × 750 px canvas filled with pure black background.
  * Implemented **Fast-Path Direct Viewport Capture**: When a tweet fits completely inside the current viewport (the vast majority of user captures), scrolling is completely bypassed, eliminating DOM virtualization detachments, coordinate displacement, and layout reflows.
  * Enhanced bounding rect measurement with automatic re-validation (`!tweetEl.isConnected` or zero dimensions automatically re-binds to `findBestVisibleTweet()`).
  * Removed erroneous article traversal loop in `findClosestTweet()` that climbed out to parent containers.
  * Added fallback draw guarantee in `stitchSlicesOnCanvas` to prevent blank or empty canvas output.

---

### Version 1.2.7 (2026-11-24)

#### Black Screenshot Canvas Fix & Quote / Reply Button Injection
* **Fixed Solid Black Screenshots**:
  * Removed `header`, `header[role="banner"]`, and `[data-testid="sidebarColumn"]` from `tw-screenshot-capturing` in `content.css`, preventing Twitter's flex layout from shifting horizontally during capture and causing `drawImage` to crop empty background space.
  * Replaced `createImageBitmap` with native `Image` loading in `loadImage` for captured PNG slices, resolving data URL memory lifecycle and lifecycle rendering issues.
  * Added robust DPR scale calculation and strict boundary clamping (`sx`, `sy`, `sw`, `sh`, `dw`, `dh`) in `stitchSlicesOnCanvas`, guaranteeing slices are always accurately blitted onto the canvas.
* **Restored Screenshot Buttons on Quote Posts and Replies**:
  * Removed legacy restrictions in `isEligibleForScreenshotButton()` that blocked buttons on replies/comments (`!isAncestor`) and timeline/feed pages.
  * Enhanced `getAllTweetElements()` to cleanly support quote tweets, thread reply chains, reposts, and feed items while filtering out inner non-interactive quote cards.
  * Verified button appearance and capture across quote posts, full conversation threads, and feeds.

---

### Version 1.2.6 (2026-11-24)

#### Blank/White Regular Screenshot Preview Fix
* **Fixed Solid White Screenshot Preview and Blank Captures**:
  * Implemented `getTwitterThemeBackground()` to reliably inspect computed theme colors across `tweetEl`, ancestor containers, `document.documentElement`, and `document.body` instead of outdated inline `style.backgroundColor` / `style.colorScheme` checks that failed on Twitter's stylesheet-driven 2026 dark mode.
  * Eliminated intrusive tab zooming (`chrome.tabs.setZoom`) in `captureTweet` and `captureThread`, which caused compositor blanking, responsive layout jumps, coordinate displacement, and white screen frames during capture.
  * Streamlined high-resolution scaling exclusively via canvas bicubic resampling (`scaleCanvasToTarget`), ensuring flawless and immediate captures across all zoom levels and display scaling configurations.
  * Guaranteed horizontal scroll preservation (`window.scrollX`) during multi-step viewport slicing so tweet elements are never shifted off-canvas.

---

### Version 1.2.5 (2026-11-24)

#### Tweet Interface Disappearance Fix on Video Recording
* **Fixed Missing Tweet Interface in Recorded Video**:
  * Corrected over-broad substring selector `[class*="xt-"]` in `content.css` and `content.js` that inadvertently matched Tailwind CSS typography classes (`text-primary`, `text-secondary`, `text-body`, `text-subtext2`, `text-brand`, etc.) in Twitter's 2026 redesign.
  * Prevented tweet author, avatar, handle, tweet text, and action bar metrics from being hidden with `display: none !important` during capture.
  * Ensured static base canvas retains the complete post frame and interface with the playing video accurately embedded in its dedicated media slot.
  * Guarded video overlay cleanup from hiding image elements sharing `xds-context-menu-trigger`.

---

### Version 1.2.4 (2026-11-24)

#### Video Recording Freeze Fix & 2026 Player Support
* **Resolved "Capturing post layout" Video Recording Freeze**:
  * Fixed unbounded background IPC messages (`fetchVideoBlob`, `getTweetMediaVideo`, `captureVisibleTab`, `convertVideo`) by introducing `sendBackgroundMessage()` with strict per-action timeouts.
  * Added `fetchWithTimeout()` in background service worker to prevent external network calls (`twimg`, `fxtwitter`) from hanging indefinitely when blocked or rate-limited.
  * Bounded clean video resolution to 2000ms max with seamless fallback to in-page same-origin `<video>` playback.
* **Modernized 2026 Video Player Component Handling**:
  * Updated player container locator for 2026 Tailwind layout (`[data-press-control]`, outer rounded media cards).
  * Updated video overlay cleanup to hide 2026 Base UI play triggers (`button[data-slot="xds-button"][aria-label*="Play"]`, `svg[data-icon="icon-player-play"]`, `[data-slot="xds-context-menu-trigger"]`, controls overlay `group/controls`).
  * Updated toast progress lifecycle with dedicated subtitle (`toastSyncingMedia`) transitioning from post layout capture to video playback.

---

### Version 1.2.3 (2026-11-24)

#### Twitter 2026 Layout Redesign Adaptation
* **Full Compatibility with New 2026 X/Twitter Layout**:
  * Adapted to Twitter's complete migration from legacy React Native for Web to Tailwind CSS + Base UI.
  * Added universal tweet element resolvers supporting both legacy `article[data-testid="tweet"]` and new top-level `article` hierarchy.
  * Resolved nested article handling in repost chains and embedded quote cards.
* **Updated Action Bar Detection & Button Injection**:
  * Action bar detection now recognizes `.x-engagement-button` and `[data-engagement-action="..."]`.
  * Embedded screenshot button cleanly into trailing container (`div.flex.shrink-0.items-center`) next to native Bookmark and Share buttons.
* **Robust Author & Snowflake Timestamp Extraction**:
  * Handles author handles via new `.x-middot-group` header components.
  * Extracted exact publication timestamp from 64-bit Twitter Snowflake status IDs (`(id >> 22) + epoch`), guaranteeing accurate filenames (`<handle>-<id>-<date>.png`) even without DOM `<time>` tags.
* **Modernized UI Element Cleaning**:
  * Added cleanup for new Grok "Explain this post" action buttons (`[data-icon="icon-logo-grok"]`).
  * Updated virtual scroll item management for `li[data-index]`.

---

### Version 1.2.2 (2026-11-08)

#### Video & GIF Recording Fixes
* **Vertical Video Aspect Ratio Preservation**:
  * Fixed an issue where vertical and portrait-oriented videos/GIFs were stretched horizontally during recording. The canvas now accurately respects the natural aspect ratio of the media source.
* **Tainted Canvas & CORS Resolution**:
  * Fixed canvas taint errors (`Failed to execute 'getImageData' on 'CanvasRenderingContext2D': The canvas has been tainted by cross-origin data`) when recording tweets containing external media. Video streams and blobs are now fetched via background proxy with dynamic syndication token computation, converting them to data URLs and allowing taint-free recording.
* **Synchronized Playback Alignment**:
  * Resolved video overlap, offset positioning, and clipping artifacts when capturing tweets with parent video or GIF content.

#### Screenshot Bounding & Clean Capture
* **Removal of "Relevant" Dropdown and Reply Box**:
  * Fixed screenshot boundaries so the trailing "Relevant" sorting dropdown, separator line, and inline reply composer ("Post your reply") are cleanly excluded in both action-bar-visible and action-bar-hidden modes.
* **Text Reply Capture Fix (Black Screenshot Resolution)**:
  * Resolved an issue where screenshotting a text reply to an image or media post resulted in a black or empty canvas due to over-aggressive element hiding. The target tweet element and its ancestor tree are now strictly safeguarded.
* **Poll Option Obstruction Fix**:
  * Fixed camera button placement on poll posts where the button previously overlapped voting options. The action bar locator now cleanly differentiates poll choices from tweet action bars.

#### Extension Settings & UI Organization
* **Logical Settings Categorization**:
  * Completely reorganized the popup settings into clear sections: Extension Button, Quick Actions, Screenshot Settings, Video Recording, Tweet Menu & Threads, and File Saving.
  * Moved the "Hide camera button on tweets" toggle to the very top for immediate access.

---

### Version 1.2.0 (2026-11-03)

#### Audio & Video Recording Enhancements
* **Forced Audio Unmuting (`forceAudio`)**:
  * Twitter autoplays all video content with `muted = true`. The extension now automatically unmutes video elements (`muted = false`, `volume = 1.0`) and triggers the player unmute control when recording starts, preventing silent recordings.
  * Configurable via popup settings (enabled by default).
* **Accurate Media Type Identification**:
  * Fixed media classifier that previously flagged muted autoplayed videos as GIFs.
  * Audio tracks are now captured from all actual video posts while retaining silent loop behavior for true GIFs.
* **Synchronized Multi-Video Recording at 60 FPS**:
  * When capturing replies that contain videos alongside parent tweet videos, playback is synchronized across both elements onto a unified canvas at steady 60 fps.
* **High-Resolution Ultra HD 2x Recording**:
  * Canvas recording resolution matches the configured extension scale up to 2x (1200px canonical width), ensuring crisp typography and sharp video details across Chromium and Gecko browsers.

#### Thread Capture & Stitching Improvements
* **Thread Post Count Selector**:
  * Added an interactive slider and direct number input in the capture menu for threads of 3 or more messages.
  * Supports two capture modes:
    * **From start ("С начала")**: Captures the first N posts from the beginning of the conversation.
    * **From end ("С конца")**: Captures the last N posts leading up to the current focal tweet.
* **Root Post Thread Slicing Bugfix**:
  * Resolved an issue where initiating a thread capture from the root/parent tweet with "First N posts" terminated after capturing only the first tweet due to author continuation checks.
  * Incomplete thread slicing now captures sequentially until the exact requested post count is satisfied.
* **Anti-Seam GIF and Video Freezing**:
  * Prevents vertical seam misalignment and frame tearing when screenshotting threads containing animated GIFs or videos.
  * All media elements in the capture chain are temporarily frozen at their current playback frame while html2canvas renders the slice.

#### Modular Feature Settings & Popup Quick Actions
* **Modular Feature Toggles**:
  * Added dedicated toggle switches in the extension popup to customize visible features:
    * **Hide buttons on tweets (`hideTweetButtons`)**: Removes camera buttons from tweet action bars, shifting all capture triggers to the extension popup.
    * **Force audio on video (`forceAudio`)**: Automatically unmutes video before recording.
    * **Video / GIF recording (`showVideoRecord`)**: Toggles visibility of video recording items in the dropdown menu.
    * **MP4 conversion (`enableMp4Conversion`)**: Toggles client-side FFmpeg WASM conversion (exports WebM directly when disabled).
    * **Thread post count selector (`showThreadCount`)**: Toggles the post slider in the screenshot menu.
    * **Subtitles toggle (`showSubtitlesToggle`)**: Toggles the subtitle recording checkbox in the menu.
    * **Hide action bar toggle (`showHideActionsToggle`)**: Toggles the like/retweet bar hiding checkbox in the menu.
* **Popup Quick Action Buttons**:
  * Quick capture triggers added directly inside the popup interface:
    * **This post**: Capture visible focal tweet.
    * **Entire thread**: Capture full conversation chain.
    * **Video / GIF**: Start media recording.

#### Packaging & Distribution
* **Standardized Releases Directory**:
  * Clean release packages generated directly into the `releases/` directory:
    * `twitter-screenshoter-v1.2.0-chrome.zip` (for Google Chrome, Brave, Edge, Opera, Vivaldi)
    * `twitter-screenshoter-v1.2.0-firefox.xpi` (for Mozilla Firefox, Zen Browser, Floorp)

---

### Version 1.1.0 (2026-10-29)

* **Dual-Video Recording**:
  * Support for recording reply posts with parent videos in a single unified frame.
* **60 FPS Canvas Stream Recording**:
  * Smooth frame pacing with WebM duration metadata injection (`fix-webm-duration.js`).
* **Client-Side MP4 Conversion**:
  * Integrated FFmpeg WASM encoding for instant Telegram and Discord compatibility.
* **Gecko & Zen Browser Support**:
  * Added `browser_specific_settings.gecko` Manifest V3 compatibility.

---

### Version 1.0.0 (2026-09-29)

* **Initial Release**:
  * High-resolution post and conversation screenshoter for X (Twitter).
  * Support for single posts, quotes, and full conversation threads.
  * Quote crop slider (100%, 75%, 50%, Text-only).
  * Automatic expansion of truncated text ("Show more").
  * Stripping of clutter: Prompts, Grok buttons, analytics, follow buttons.
  * Dark / Lights Out theme matching native Twitter UI.
  * Custom scaling (1x, 1.5x, 2x, 3x).
  * Auto-copy to clipboard and PNG auto-download.
  * Complete English and Russian localization.

---

<a name="русский"></a>
## Русский

### Версия 1.4.1 (28.12.2026)

#### Умное переключение 2 столбцов в меню и точная граница треда
* **Исправлена утечка комментария при обрезке цитаты (50%/75%) и исключены карусели внутри цитат**:
  * В `captureSingleTweetCanvas()` цикл проверки медиа-границ теперь пропускает элементы внутри `quoteCard`, поэтому скрытый переполненный контент обрезанной цитаты (`overflow: hidden`) больше не растягивает `bottomY` вниз на комментарии под постом.
  * `findCarouselsInTweet()` теперь игнорирует карусели внутри цитируемого поста (`quoteCard`), чтобы опция «Развернуть карусель» не появлялась и не конфликтовала с обрезкой цитаты.
* **Скрытие «Rate this translation» и фикс ложных субтитров на постах с картинками**:
  * В `hideTranslationBadges()` и `content.css` добавлено скрытие строки `"Rate this translation: 👍 👎"` (и `"Оценить перевод"`) на время съёмки.
  * Из `checkTweetHasVideo()` убран селектор `[data-slot="xds-context-menu-trigger"]` (в X 2026 им оборачиваются и обычные картинки), поэтому на постах только с фото больше не показываются «Субтитры на видео» и «Запись видео / GIF».
* **Убран пустой второй столбец в компактном меню**:
  * При включённой настройке «Меню твита в два столбца» меню теперь остаётся в один столбец, если справа всего 1 галочка (например, только «Без лайков и кнопок»), и делится на 2 столбца только когда справа минимум 2 опции или ползунок обрезки цитаты (`rightColWeight >= 2`).
* **Исправлен захват лишнего последнего ответа ниже открытого поста**:
  * В `captureThread()` убрана автоматическая доборка следующих постов того же автора ниже открытого (focal) твита — ветка теперь останавливается ровно на открытом/выбранном посте и не цепляет лишние ответы снизу.
  * Исправлен подсчёт постов в `countThreadTweets()` (`focalIdx >= 0` и регистронезависимый поиск поля ответа), чтобы счётчик «Вся ветка (N)» точно совпадал с цепочкой до открытого поста.

---

### Версия 1.4.0 (26.12.2026)

#### Экспериментальное разворачивание каруселей фото и бесшовная склейка длинных постов
* **Экспериментальный тоггл — «Разворачивать карусель фото» (`expandCarousel`)**:
  * Добавлен переключатель с бейджем `ЭКСП` в настройках попапа ([popup.html](popup.html)) и прямо в выпадающем меню твита, когда у поста есть горизонтальная карусель X 2026 (`2+` фото/видео).
  * При включении `expandCarouselsInTweet()` на время съёмки перестраивает горизонтальный слайдер (`group/carousel`) в аккуратную сетку (умная раскладка для 2, 3, 4, 5–6 и 7+ картинок с сохранением пропорций и порядка), скрывает стрелки `<`/`>` и затемнение по краям, принудительно подгружает отложенные `loading="lazy"` слайды, поднимает виртуальную строку ленты (`li[data-index]`) поверх следующего поста и полностью восстанавливает исходную карусель после скриншота.
* **Компактное двухколоночное меню твита (`multiColumnMenu`)**:
  * В настройках (`Меню твита и ветки` → `Меню твита в два столбца`) добавлена галочка, разбивающая выпадающее меню у поста на 2 колонки (действия и ползунок ветки слева; переключатели и обрезка цитаты справа) — высота меню уменьшается примерно вдвое и удобно помещается на экранах `1366×768`.
* **Устранены 1px стыки и дублирование полос на высоких многокадровых скриншотах**:
  * Перекрытие соседних вертикальных слайсов на 2 CSS px в `captureSingleTweetCanvas()` с точным подрезанием `sy` в `stitchSlicesOnCanvas()` полностью убирает 1px чёрные полосы-стыки и сдвиги при склейке длинных постов и развёрнутых каруселей.

---

### Версия 1.3.9 (26.12.2026)

#### Повышенное разрешение длинных тредов, полный зум и скрытие бейджей перевода
* **Исправлено низкое разрешение и сжатие колонки на длинных тредах**:
  * Причина: на высоком масштабе (`3x` на 1080p или `2.2x` на 1366×768) левая панель навигации X (72px) оставалась на экране и сжимала колонку твита с 600px до `519px` (или `499px`), урезая итоговые пиксели по ширине и делая длинные треды ещё уже и длиннее. Кроме того, зум считался через `originalZoom * scaleFactor` от `screen.width`, что при уменьшенном масштабе вкладки давало мыло, а при 125%/150% DPI Windows приводило к лишнему даунскейлу.
  * Во время съёмки теперь временно скрываются левая навигационная колонка и правый сайдбар (`preparePageForCapture()`), благодаря чему колонка твита сохраняет полные `598px` (`~1794px` нативных пикселей на `3x` при 1080p).
  * Добавлена единая функция `applyCaptureZoom()` с расчётом от реальной физической ширины viewport, абсолютным зумом (`desiredEffectiveDpr / osDpr`), ожиданием применения `devicePixelRatio` и отказом от даунскейла более чётких HiDPI-снимков.
  * В настройки добавлен режим **`4x Max` (~2400px)** для длинных тредов и экранов 2K/4K, а в `stitchThreadCanvases()` убрано двойное кодирование PNG (`skipEncode: true`) для ускорения склейки длинных веток.
* **Убраны бейджи «Show translation» и «Translated from ...»**:
  * Добавлена функция `hideTranslationBadges()` (в `preparePageForCapture()` и `captureSingleTweetCanvas()`) и CSS-правила в `content.css`, полностью скрывающие строки `"Show translation"`, `"Translated from ..."`, `"Show original"`, `"Translate post"`, русские варианты (`"Показать перевод"`, `"Переведено с ..."`) и значок шестерёнки автоперевода (`aria-label="About automatic translation"`) во всех постах, ветках и вложенных цитатах без пустых отступов и без влияния на текст поста.

---

### Версия 1.3.8 (18.12.2026)

#### Автоповтор MV3 Service Worker и адаптация под декабрьское обновление вёрстки X 2026 (`.embedded-tweet`)
* **Исправлена ошибка `"Could not establish connection. Receiving end does not exist."`**:
  * В `sendBackgroundMessage()` добавлены автоматические повторные попытки с паузами (`150мс`, `350мс`) для мягкого пробуждения уснувшего MV3 Service Worker / Event Page.
  * Добавлен хелпер `isExtensionDisconnectedError()`: если расширение было обновлено или перезагружено без перезагрузки открытой вкладки X, вместо сырой ошибки соединения показывается понятное уведомление с просьбой обновить страницу (`F5`).
  * В `background.js` добавлена защита от пустых/некорректных сообщений и обработчик `ping`.
  * `package.py` теперь собирает Chrome-архив (`-chrome.zip`) с чистым Chrome MV3 `manifest.json` (без Firefox-полей `background.scripts` и `browser_specific_settings`), сохраняя их в `.xpi` для Firefox/Zen.
* **Адаптация под декабрьское обновление вёрстки X 2026 (`.embedded-tweet` и `before:bg-hover-*`)**:
  * В `isQuoteTweet()` и `findQuoteCard()` добавлено распознавание контейнера `.embedded-tweet` и вложенных `<article>` цитат на открытых quote-постах (где у внешнего поста нет `.x-middot-group`, а у цитаты есть один).
  * Исправлены `getAuthorHandle()` и `getTweetOwnStatusId()` — элементы внутри `findQuoteCard(tweetEl)` теперь строго исключаются, благодаря чему на открытых quote-постах снова определяются правильный `@handle`, ID поста и работает обрезка цитаты.
  * В `content.css` и `preparePageForCapture()` добавлено отключение новых hover-эффектов (`before:bg-hover-subtle`, `.embedded-tweet:hover`, `hover:not-has-*`) во время съёмки.

---

### Версия 1.3.7 (08.12.2026)

#### Исправлено появление кнопки скриншота вместо слайдера громкости видео
* **Исключено ложное распознавание слайдера звука и элементов плеера как панели действий**:
  * Первопричина: При воспроизведении оригинального видео внутри открытого quote-поста и наведении на иконку звука Base UI монтирует слайдер громкости внутри `<div role="group">`. В `findTweetActionBar()` срабатывал слепой fallback №3, возвращавший любой `div[role="group"]` (кроме опросов) внутри вложенного `<article>` цитаты, из-за чего кнопка камеры вставлялась прямо внутрь слайдера звука.
  * Слепой fallback на произвольный `div[role="group"]` удалён из `findTweetActionBar()`.
  * В `isGenuineActionBar()` добавлено строгое исключение любых `role="group"` внутри видеоплеера (`[data-testid="videoPlayer"]`, `[data-testid="videoComponent"]`, `[data-press-control]`, `[class*="group/controls"]`), содержащих слайдеры/ползунки (`[role="slider"]`, `[role="progressbar"]`, `input[type="range"]`, `video`) или `aria-label` звука/громкости.
  * В `getAllTweetElements()` усилена фильтрация вложенных `<article>` цитат (`art.contains(quoteCard)`).

---

### Версия 1.3.6 (27.11.2026)

#### Исправлена синхронизация кадра с композитором: убраны скроллбар, шапка и свой тост из скриншотов
* **Устранено попадание тоста «Preparing screenshot...», шапки `<- Post` и кнопок интерфейса в финальный снимок**:
  * Первопричина: Когда пост помещался в экран после зума (`fitsDirectly === true`), `captureSingleTweetCanvas()` вызывал `chrome.tabs.captureVisibleTab` в тот же момент после `preparePageForCapture()` и `classList.add('tw-screenshot-capturing')`, не дожидаясь перерисовки кадра. Из-за этого Chromium захватывал предыдущий буфер GPU-композитора со старым тостом «Preparing screenshot...», шапкой `<- Post`, кнопками `Follow`, `Grok` и `...`.
  * Добавлен вызов `waitForVisualCommit()` (сброс лэйаута + два `requestAnimationFrame` + 60мс) после включения режима чистого захвата в `captureTweet()`, `captureThread()`, `recordTweetVideo()` и перед `captureVisibleTab` в `captureSingleTweetCanvas()`.
  * Тосты `.tw-screenshot-toast-container` и `.tw-screenshot-menu` дополнительно скрываются напрямую в `preparePageForCapture()`, а в `content.css` добавлены селекторы для 2026-кнопок Grok и Follow.
* **Убран вертикальный скроллбар с правого края скриншотов**:
  * Первопричина: В Chromium на Windows полоса прокрутки принадлежит корневому элементу `<html>` (`documentElement`), тогда как правила скрытия в `content.css` применялись только к `body.tw-screenshot-capturing` (и задавали `overflow-y: auto !important`).
  * Класс `tw-screenshot-capturing` теперь добавляется и на `document.documentElement`, и на `document.body`; скроллбары скрыты на `html`, `body` и вложенных контейнерах (`scrollbar-width: none !important` + `::-webkit-scrollbar`), а `captureWidth` ограничен шириной `clientWidth`.

---

### Версия 1.3.5 (25.11.2026)

#### Чистая панель действий на скриншотах и видео: скрытие кнопок камеры и скачивания
* **Убраны иконки скриншота и скачивания со скриншотов и видеозаписей постов/ответов**:
  * Первопричина: В `content.css` правило `body.tw-screenshot-capturing div[role="group"] button { display: inline-flex !important; }` обладало более высокой специфичностью CSS, чем `body.tw-screenshot-capturing .tw-screenshot-btn { display: none !important; }`, из-за чего кнопка камеры оставалась видна на скриншотах и записях при включённой панели действий. Иконки сторонних загрузчиков медиа (например, Media Harvest `.harvester` / `[data-testid="harvester-button"]`) также не скрывались во время съёмки.
  * Конфликтующий перебивающий стиль удалён из `content.css`; добавлены явные правила скрытия в `content.css` и `content.js` (`preparePageForCapture()` и `captureSingleTweetCanvas()`) для `.tw-screenshot-btn`, `.harvester`, `[data-testid="harvester-button"]`, `[data-harvest-ref]`, `[data-testid*="download" i]`, `.tmd-down`, `.tw-download-btn` и кнопок скачивания в панели действий.
  * Нативные кнопки X/Twitter (Ответ, Репост, Лайк, Закладка, Поделиться) при выключенной опции «Без лайков и кнопок» отображаются чисто и без посторонних иконок.

---

### Версия 1.3.4 (25.11.2026)

#### Полный аудит кода: исправление багов, защита от гонок и оптимизация
* **Исправления багов**:
  * Исправлен разбор многострочных субтитров в `drawSubtitlesOnCanvas()` (`/\r?\r\n/` -> `/\r?\n/`): теперь субтитры с `\n` корректно разбиваются по строкам.
  * Исправлена ошибка в `getTweetMeta()`, из-за которой точная дата из Snowflake ID могла перезаписываться датой `<time>` из вложенной цитаты.
  * Исправлен преждевременный выход в `captureThread()`, если «Вся ветка» запускалась на комментарии ниже основного поста (`reachedOrigin` + кэширование `originTweetId` до прокрутки).
  * Добавлена блокировка одновременного запуска (`isScreenshotInProgress`) в `captureTweet()` и `captureThread()` для защиты от гонок зума и скролла.
  * Устранено двойное масштабирование видео в `recordTweetVideo()` на HiDPI/Retina-экранах (`videoScale` рассчитывается относительно базовой ширины CSS, без раздувания до 2400px+).
  * Добавлено закрытие полноэкранного предпросмотра (`.tw-modal-overlay`) по клавише `Escape` и отложенная очистка `URL.revokeObjectURL()` для WebM-превью.
  * Исправлена обработка `chrome.runtime.lastError` в `background.js` (`getZoom`) и `popup.js` (`sendQuickAction`), а также сброс таймера индикатора сохранения `showSaved()`.
* **Оптимизация и стабильность**:
  * В `preparePageForCapture()` проверка текста теперь выполняется до дорогих вызовов `.closest()` и `isActionBarElement()`, избавляя от лишнего обхода тысяч `<span>` в длинной ленте.
  * В `findAncestorWithVideo()` включён быстрый режим `checkTweetHasVideo(..., { fast: true })` без рекурсивного обхода `querySelectorAll('*')` на обычных текстовых постах при открытии меню.
  * `MutationObserver` теперь пропускает пересканирование во время активного захвата (`tw-screenshot-capturing`).

---

### Версия 1.3.3 (25.11.2026)

#### Устранение дублирования кнопок камеры и наложения иконок на quote-постах с медиа
* **Устранён бесконечный цикл добавления кнопок в панель действий**:
  * Первопричина: В новой вёрстке X/Twitter 2026 медиа-вложения внутри цитируемых постов имеют атрибут `data-engagement-action="media"`. Из-за широкого селектора `[data-engagement-action]` в `findTweetActionBar()` вложенные `<article>` цитат с картинками или видео ошибочно принимались за отдельные посты, получая скрытую кнопку прямо на медиа-контейнер. При каждой мутации DOM лента пересканировалась: `injectButtonIntoTweet()` для внешнего поста находила первую кнопку внутри цитаты (до нижней панели действий), видела, что она не в `actionBar`, удаляла её и дописывала в правый `shrink-0` блок ещё одну кнопку камеры, после чего цитата тут же получала кнопку обратно. В результате панель действий распирало десятком кнопок камеры, сжимавших `flex-1` иконки ответов, репостов и лайков в одну наложенную кучу.
  * Атрибут `data-engagement-action="media"` исключён из `isGenuineActionBar()` и `findTweetActionBar()`, удалён небезопасный fallback на произвольный `btn.parentElement`, а вложенные `<article>` внутри цитат явно фильтруются в `getAllTweetElements()`.
  * Функция `injectButtonIntoTweet()` и новый помощник `findTrailingActionContainer()` теперь проверяют кнопки непосредственно внутри `actionBar` и строго гарантируют наличие не более одной кнопки на пост.

---

### Версия 1.3.2 (24.11.2026)

#### 100% Однородный цвет вертикальной линии ветки треда
* **Устранение смены цвета полосы («Полоска меняет цвета»)**:
  * Первопричина: При склейке постов ветки `stitchThreadCanvases()` рисовал соединительную линию до аватарки цветом из `getTwitterBorderColor()`, который цеплял полупрозрачный Tailwind-разделитель `[class*="border-divider"]` (`rgba(255, 255, 255, 0.2)`). Кроме того, начальная координата `startY` начиналась на 20px выше шва (внутри родительского твита), закрашивая 20px нативной тёмно-серой линии Twitter (`rgb(38, 38, 38)`) светлым наложением (`rgb(81, 81, 81)`).
  * Прямое сэмплирование цвета (`sampleThreadLineColor`): Цвет соединительной полосы теперь считывается напрямую из холста родительского твита у самого нижнего края `(lineX, parentCanvas.height - 4)`. Алгоритм вычисляет максимальный контраст относительно фона холста и извлекает точный оттенок пикселей нативного рендера при любых DPI и темах оформления.
  * Безопасные цвета тем: Из `getTwitterBorderColor()` удалён поиск полупрозрачных DOM-разделителей; используются строгие сплошные цвета тем (`rgb(207, 217, 222)` для светлой, `rgb(56, 68, 77)` для Dim, `rgb(47, 51, 54)` для тёмной).
  * Бесшовный стык: Начало рисованной линии перенесено с `childPos.y - 20` на `childPos.y - 1` (перекрытие в 1 пиксель на границе холстов). Нативная линия родительского поста сохраняется на 100%, а соединяющий мостик до аватарки имеет в точности такой же цвет без малейших перепадов и ступеней.

---

### Версия 1.3.1 (24.11.2026)

#### Идеальный скриншот ветки: единый цвет фона и бесшовная линия треда
* **Единый цвет фона для всех постов ветки («Одинаковый цвет фона»)**:
  * Первопричина: Twitter/X применяет к родительским постам и карточкам в ленте hover-эффект `.hover:bg-hover-faint:hover` (`--x-white-03: #ffffff08`). Если во время съёмки курсор мыши находился над родительским твитом, он захватывался с фоном `RGB(8, 8, 8)`, в то время как комментарий имел чистый чёрный фон `RGB(0, 0, 0)`, что создавало резкий двухцветный стык на скриншоте.
  * В стили `body.tw-screenshot-capturing` и динамическую таблицу стилей `preparePageForCapture()` добавлено принудительное отключение hover/active подсветок (`.hover:bg-hover-faint`, `.hover:bg-hover-subtle`, `article:hover`, `div.cursor-pointer:hover`) в `transparent !important`, а также `pointer-events: none !important`.
  * Теперь все посты в треде гарантированно имеют единый, абсолютно одинаковый цвет фона во всех темах (тёмной, контрастной чёрной, мягкой Dim и светлой).
* **Бесшовная скруглённая полоска ветки («Скругление полоски ветки»)**:
  * Первопричина: При склейке постов ветки вертикальная соединительная линия родительского поста обрезалась по нижнему краю контента, а дочерний пост захватывал отдельный верхний отступ с обрубком линии, который был смещён на 1px и грубо заканчивался плоским срезом за 6px до аватарки. При масштабировании холста этот стык превращался в кривую нескруглённую лесенку.
  * Реализованы единые горизонтальные границы (`uniformBounds`) для всех постов в цепочке треда, полностью устраняющие горизонтальный сдвиг в 1px.
  * Дочерние посты теперь захватываются строго от верхней границы (`captureTop = rect.top`), не прихватывая оторванные хвостики родительской линии.
  * Функция `stitchThreadCanvases()` теперь векторно соединяет родительский пост с аватаркой дочернего комментария плавной вертикальной линией со скруглённым концом (`lineCap = 'round'`) и точным цветом границы темы (`rgb(47, 51, 54)` в тёмной теме).
  * При скриншоте одиночного поста («Этот пост») любые случайные огрызки линий над аватаркой автоматически зачищаются под цвет фона.

---

### Версия 1.3.0 (24.11.2026)

#### Устранение полосы снизу и сбалансированный отступ над аватаркой
* **Устранение серой полосы / разделителя снизу («Полоса снизу»)**:
  * Первопричина: При включённой опции «Скрыть кнопки действий» (`hideActionBar`) расчёт высоты брал `Math.max(rect.height, ...)`, что растягивало холст до полной высоты статьи, прихватывая нижнюю линию-разделитель твита (`div.-mx-horizontal` / `border-divider my-2 border-t`). В результате под строкой даты появлялась пустая чёрная полоса, оканчивающаяся серой линией.
  * Все элементы разделителей (`div.-mx-horizontal`, `div[class*="border-divider"][class*="border-t"]`) теперь полностью скрываются при съёмке.
  * Высота скриншота строго ограничена содержимым (`bottomY = contentBottom + 12`), скриншот аккуратно заканчивается ровным 12–14px отступом под строкой даты и просмотров без каких-либо полос и линий.
* **Сбалансированный отступ сверху над аватаркой («Расстояние над аватаркой»)**:
  * Захват теперь начинается с верхней границы родительского блока (`captureTop = parentRect.top`, `art.top - 12px`). Аватарка больше не упирается в край скриншота и имеет красивый отступ в 12px сверху, симметричный боковым полям 16px.

---

### Версия 1.2.9 (24.11.2026)

#### Устранение поля «Post your reply», естественные боковые отступы и нативное высокое разрешение
* **Исключение формы ответа («Post your reply»)**:
  * В новом дизайне Twitter (ноябрь 2026) встроенная форма ввода ответа (`form`, `textarea`, аватар пользователя и кнопка `[Reply]`) находится прямо внутри тега `<article>` поста. Ранее из-за этого нижняя граница захвата (`rect.bottom`) захватывала форму ответа внизу скриншота.
  * Добавлены правила в `content.css`, а также скрытие в `preparePageForCapture()` и `captureSingleTweetCanvas()` всех элементов формы ответа (`form:has(textarea)`, `textarea[placeholder*="reply" i]`, `[data-testid="inline-reply-composer"]`).
  * Введён строгий потолок границы (`composerTop`), гарантирующий, что скриншот всегда заканчивается строго на панели действий / строке даты и просмотров, исключая попадание интерфейса комментирования.
* **Естественные боковые отступы (устранение обрезки по бокам)**:
  * В вёрстке 2026 года сам `<article>` имеет нулевой внутренний отступ, а стандартный отступ 16px находится на родительском контейнере (`px-horizontal`). При захвате строго по границам `<article>` аватар автора и медиафайлы прижимались вплотную к краям изображения (0px margin).
  * Границы скриншота теперь учитывают ширину родительского контейнера (`captureLeft = parentRect.left`, `captureWidth = parentRect.width`, общая ширина ~598px), возвращая аккуратные боковые отступы по 16px слева и справа.
* **Нативное высокое разрешение (True High-DPI)**:
  * Восстановлено безопасное аппаратное масштабирование страницы (`chrome.tabs.setZoom`) через `sendBackgroundMessage` с ограничением `maxSafeScale`. Текст, шрифты и векторная графика рендерятся движком Chromium в исходном высоком DPI (чётче, чем на экране ПК), после чего зум мгновенно возвращается к исходному значению.

---

### Версия 1.2.8 (24.11.2026)

#### Устранение полностью чёрных скриншотов 1800×750 и прямой захват из видимой области
* **Исправлен сбой с полностью чёрными скриншотами размером 1800 × 750 px**:
  * Первопричина: При нажатии на кнопку скриншота на открытом твите (`/status/`), принудительный скроллинг через `scrollIntoView` и `window.scrollTo` вызывал смещение виртуализированного дерева React в Twitter. В результате `getBoundingClientRect()` возвращал нулевые размеры либо отрицательную высоту (`bottomY - rect.top <= 0`), что активировало аварийный фоллбек ширины 600px и высоты 250px (при масштабе 3x давало ровно 1800 × 750 px). Холст заливался фоном темы (`#000000`), а срез из `(0, 0)` захватывал пустую область.
  * Реализован **Direct Viewport Capture (Прямой захват видимой области)**: Если твит целиком помещается в текущем окне браузера, скроллинг полностью отключается. Захват производится в 1 кадр напрямую по координатам видимого твита — без сдвигов, без мерцаний и с нулевой вероятностью открепления элементов.
  * Добавлена автоматическая перепривязка к активному твиту (`!tweetEl.isConnected` или нулевые размеры автоматически переопределяют твит через `findBestVisibleTweet()`).
  * В `findClosestTweet()` убран некорректный цикл поиска родительских `<article>`, который приводил к выходу из внутреннего твита на внешний контейнер.
  * В `stitchSlicesOnCanvas` добавлен гарантированный аварийный рендеринг фрагмента, исключающий сохранение пустых холстов.

---

### Версия 1.2.7 (24.11.2026)

#### Исправление чёрных скриншотов и кнопки у цитат и ответов
* **Устранено появление чёрных скриншотов**:
  * Исключены `header`, `header[role="banner"]` и `[data-testid="sidebarColumn"]` из селекторов класса `.tw-screenshot-capturing` в `content.css`. Ранее скрытие левой навигации и правой колонки вызывало мгновенный сдвиг (reflow) разметки Twitter влево, из-за чего `drawImage` вырезал пустую чёрную область фона.
  * Функция `loadImage` переведена на чистую загрузку через `new Image()` вместо `createImageBitmap(blob)`, исключая сбои обработки data:URL в Manifest V3.
  * В `stitchSlicesOnCanvas` добавлен надёжный расчёт масштаба DPI и защитное ограничение координат (`sx`, `sy`, `sw`, `sh`, `dw`, `dh`), гарантирующее отрисовку элементов на холсте.
* **Восстановлены кнопки скриншота на постах с цитатами и ответах**:
  * Удалены устаревшие ограничения в `isEligibleForScreenshotButton()`, которые блокировали кнопку на любых ответах в ветке диалога (`!isAncestor`) и страницах ленты.
  * Улучшена функция `getAllTweetElements()`, поддерживающая вложенные статьи твитов-цитат, цепочки ответов, репосты и общую ленту, исключая при этом неинтерактивные карточки цитирования.
  * Обеспечено корректное появление кнопки у постов-цитат и в ветках комментариев («когда один отвечает на пост другого»).

---

### Версия 1.2.6 (24.11.2026)

#### Исправление белого экрана в предпросмотре обычных скриншотов
* **Устранено появление белого прямоугольника вместо скриншота**:
  * Реализована функция `getTwitterThemeBackground()`, определяющая реальный вычисленный цвет темы через `window.getComputedStyle()` для элемента твита, его предков, `html` и `body` вместо устаревших проверок инлайновых стилей `style.backgroundColor` / `style.colorScheme`, которые в темной теме 2026 года возвращали пустую строку и приводили к заливке холста белым цветом `#ffffff`.
  * Удалено принудительное масштабирование вкладки браузера (`chrome.tabs.setZoom`) в `captureTweet` и `captureThread`, вызывавшее перерисовку композитора Chromium, мерцание белым экраном при захвате, сбой адаптивных брейкпоинтов и горизонтальный сдвиг координат твита.
  * Масштабирование в высокое разрешение (Hi-Res 2x/3x) переведено на чистый высококачественный ресэмплинг холста (`scaleCanvasToTarget`), что гарантирует стабильный и мгновенный результат на любых экранах и DPI.
  * Добавлено сохранение горизонтальной прокрутки (`window.scrollX`) при пошаговом скроллинге длинных постов.

---

### Версия 1.2.5 (24.11.2026)

#### Исправление исчезновения интерфейса твита при записи видео
* **Восстановлено отображение интерфейса твита на записи видео**:
  * Исправлен избыточный селектор подстроки `[class*="xt-"]` в `content.css` и `content.js`, который в новом дизайне Twitter 2026 ошибочно матчил все классы типографики Tailwind (`text-primary`, `text-secondary`, `text-body`, `text-subtext2`, `text-brand` и т.д.).
  * Устранено скрытие (`display: none !important`) шапки твита (аватар, имя, @никнейм), текста твита и нижней панели действий (лайки, ретвиты, закладки, просмотры) при начале захвата.
  * Обеспечено корректное позиционирование и сохранение полного оформления твита на базовом холсте видеозаписи с динамическим воспроизведением видео строго внутри медиа-контейнера.
  * Добавлена защита от скрытия изображений при очистке оверлеев видеоплеера по триггерам контекстного меню.

---

### Версия 1.2.4 (24.11.2026)

#### Устранение зависания записи видео и поддержка плеера 2026 года
* **Исправлено зависание записи видео на этапе «Снимок оформления поста»**:
  * Заменены бесконечные промисы межпроцессного взаимодействия (`chrome.runtime.sendMessage`) на защищенную функцию `sendBackgroundMessage()` со строгими таймаутами.
  * В фоновый воркер добавлена функция `fetchWithTimeout()` с защитой через `AbortController` (до 1.8–2.5 с), исключающая вечные зависания при сетевой блокировке или таймаутах внешних API (`twimg`, `fxtwitter`).
  * Разрешение прямых потоков видео ограничено жестким дедлайном в 2 секунды с бесшовным переключением на воспроизведение оригинального элемента `<video>` со страницы.
* **Поддержка нового видеоплеера 2026 года**:
  * Обновлены селекторы карточек видео для Tailwind-разметки (`[data-press-control]`, скругленные контейнеры).
  * Реализовано корректное скрытие элементов управления и кнопок воспроизведения нового дизайна (`[data-slot="xds-context-menu-trigger"]`, `group/controls`, кнопки Base UI с `data-icon="icon-player-play"`).
  * Добавлен промежуточный статус уведомления («Подготовка медиа и воспроизведения...») для наглядного отображения этапов подготовки записи.

---

### Версия 1.2.3 (24.11.2026)

#### Адаптация к новому дизайну Twitter (ноябрь 2026)
* **Полная совместимость с обновленным layout X (Twitter)**:
  * Полная адаптация к отказу Twitter от React Native for Web и переходу на Tailwind CSS + Base UI.
  * Реализован универсальный резолвер твитов с поддержкой как старого `article[data-testid="tweet"]`, так и новой иерархии верхнеуровневых `<article>`.
  * Корректная обработка вложенных постов в репостах и карточках цитирования.
* **Обновление панели действий и точки вставки кнопки**:
  * Детектор панели действий теперь распознает `.x-engagement-button` и `[data-engagement-action]`.
  * Кнопка скриншота аккуратно встроена в хвостовой блок (`div.flex.shrink-0.items-center`) в один ряд с кнопками закладок и «Поделиться».
* **Извлечение автора и даты по Snowflake ID**:
  * Получение никнейма автора через новый компонент `.x-middot-group`.
  * Точное математическое декодирование даты публикации из 64-битного Snowflake ID твита (`(id >> 22) + epoch`), что обеспечивает точные имена файлов (`<handle>-<id>-<date>.png`) даже при полном отсутствии тегов `<time>` в DOM.
* **Обновленная очистка элементов интерфейса**:
  * Добавлено скрытие обновленной кнопки Grok «Explain this post» (`[data-icon="icon-logo-grok"]`).
  * Адаптировано скрытие элементов виртуального списка под `li[data-index]`.

---

### Версия 1.2.2 (08.11.2026)

#### Запись видео и GIF
* **Сохранение пропорций вертикальных видео**:
  * Устранено искажение и растягивание вертикальных видео и GIF при записи. Холст записи теперь строго сохраняет исходные пропорции медиафайла.
* **Устранение ошибки Tainted Canvas (CORS)**:
  * Исправлена ошибка блокировки холста (`The canvas has been tainted by cross-origin data`) при захвате твитов с гифками и видео. Медиаданные теперь загружаются через прокси в фоновом скрипте с расчетом токена синдикации и передаются в виде data URL, что исключает кросс-доменные ограничения.
* **Синхронизация и позиционирование видео**:
  * Устранены наложения, полосы и смещения кадров при записи ответов с родительскими видео и GIF.

#### Границы скриншотов и очистка интерфейса
* **Обрезка выпадающего списка «Relevant» и формы ответа**:
  * Исправлен расчет нижней границы захвата: переключатель сортировки комментариев «Relevant», разделительная полоса и поле «Ответить» (Post your reply) больше не попадают на скриншот как при включенной, так и при скрытой панели лайков/репостов.
* **Исправление скриншота текстовых ответов (черный экран)**:
  * Устранена ошибка, из-за которой скриншот текстового ответа на твит с картинкой давал черный прямоугольник из-за избыточного скрытия элементов. Целевой твит и его родители теперь защищены от скрытия.
* **Устранение перекрытия опросов**:
  * Кнопка скриншота больше не перекрывает варианты голосования в опросах благодаря строгому разделению контейнеров опросов и панели действий твита.

#### Организация настроек расширения
* **Логическая группировка параметров**:
  * Настройки в попапе структурированы по категориям: кнопка расширения, быстрые действия, скриншоты, запись видео, меню твита и треды, сохранение файлов.
  * Переключатель скрытия кнопки с постов вынесен наверх для быстрого доступа.

---

### Версия 1.2.0 (03.11.2026)

#### Запись видео и аудио
* **Принудительное включение звука (`forceAudio`)**:
  * Twitter автовоспроизводит ролики без звука (`muted = true`). Расширение теперь принудительно включает звук (`muted = false`, `volume = 1.0`) и нажимает кнопку unmute в плеере при старте записи, предотвращая запись без звуковой дорожки.
  * Опцию можно отключить в настройках попапа (по умолчанию включена).
* **Корректная классификация медиа**:
  * Исправлена ошибка, из-за которой автовоспроизводимые ролики со звуком принимались за гифки.
  * Аудиопоток гарантированно захватывается со всех видеопостов, сохраняя режим без звука только для реальных GIF.
* **Синхронизированная запись нескольких видео при 60 FPS**:
  * При записи ответов с видео вместе с родительским постом оба видеоролика синхронно воспроизводятся и объединяются в один холст с частотой 60 кадров/с.
* **Запись видео в Ultra HD 2x**:
  * Разрешение записи видео приведено в соответствие с общим масштабом расширения до 2x (каноническая ширина 1200px) для идеальной четкости текста и видео в Chromium и Firefox / Zen Browser.

#### Скриншоты тредов и склейка
* **Выбор количества постов в треде**:
  * В меню скриншота добавлен интерактивный слайдер и поле прямого ввода числа сообщений (для веток от 3 постов).
  * Два режима захвата:
    * **С начала**: Захватывает первые N сообщений от старта ветки вниз.
    * **С конца**: Захватывает последние N сообщений до текущего выбранного твита.
* **Исправление захвата ветки с родительского поста**:
  * Устранена ошибка, при которой выбор «Первые N постов» на самом первом посте ветки сохранял только 1 сообщение из-за преждевременного завершения цикла проверки автора.
  * Скрипт последовательно собирает сообщения до достижения запрошенного числа постов.
* **Предотвращение разрыва кадров GIF и видео**:
  * Устранено смещение и разрывы кадров анимаций на границах стыковки твитов в длинных тредах.
  * Все медиаэлементы в ветке временно замораживаются на текущем таймкоде на время захвата холста.

#### Модульные настройки и быстрые действия в попапе
* **Модульное отключение функций**:
  * В меню расширения добавлены независимые тумблеры:
    * **Скрыть кнопки у твитов (`hideTweetButtons`)**: Убирает кнопки скриншота из ленты твитов, перенося всё управление в попап.
    * **Принудительно включать звук видео (`forceAudio`)**: Автоматически включает звук перед записью.
    * **Запись видео и GIF (`showVideoRecord`)**: Включает/выключает пункты записи медиа в выпадающем меню.
    * **Конвертация в MP4 (`enableMp4Conversion`)**: Включает/выключает конвертацию через FFmpeg WASM (при отключении сохраняется WebM).
    * **Выбор числа постов в треде (`showThreadCount`)**: Скрывает слайдер количества твитов.
    * **Тумблер субтитров (`showSubtitlesToggle`)**: Скрывает чекбокс субтитров в меню твита.
    * **Тумблер скрытия лайков/панели (`showHideActionsToggle`)**: Скрывает чекбокс скрытия панели действий.
* **Быстрые действия в меню расширения**:
  * Кнопки прямого запуска из попапа:
    * **Этот пост**: Скриншот видимого целевого поста.
    * **Вся ветка**: Скриншот всей цепочки сообщений.
    * **Видео / GIF**: Запуск захвата видео.

#### Сборка и релизы
* **Папка releases/**:
  * Стандартизированная генерация дистрибутивов в каталог `releases/`:
    * `twitter-screenshoter-v1.2.0-chrome.zip` (для Chrome, Brave, Edge, Opera, Vivaldi)
    * `twitter-screenshoter-v1.2.0-firefox.xpi` (для Firefox, Zen Browser, Floorp)

---

### Версия 1.1.0 (29.10.2026)

* Запись видеопостов в цитатах и ответах с одновременным воспроизведением.
* Запись холста со стабильными 60 FPS и внедрением метаданных длительности WebM (`fix-webm-duration.js`).
* Клиентская конвертация в MP4 через FFmpeg WASM для Telegram и Discord.
* Полная поддержка Firefox и Zen Browser (`browser_specific_settings.gecko`).

---

### Версия 1.0.0 (29.09.2026)

* Первый публичный релиз расширения для X (Twitter).
* Скриншоты отдельных постов, цитат и длинных веток сообщений.
* Ползунок обрезки цитируемых постов (100%, 75%, 50%, только текст).
* Автоматическое раскрытие длинного текста («Показать еще»).
* Очистка от лишнего интерфейса: баннеры, Grok, аналитика, кнопка «Подписаться».
* Интеграция в темную тему Twitter.
* Пользовательский масштаб (1x, 1.5x, 2x, 3x).
* Автокопирование в буфер обмена и автоскачивание PNG.
* Полная поддержка русского и английского языков.
