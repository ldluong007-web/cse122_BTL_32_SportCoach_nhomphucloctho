# Dr. Unslopovich's diagnosis

- **Verdict:** Desktop layouts and JS runtime are clean, but both `index.html` and `#/teacher/grading` overflow horizontally at `375px` mobile width and standalone stylesheets still rely on `transition: all` without `prefers-reduced-motion`.
- **Stack:** Vanilla HTML5, modular CSS (`demon/style/`), modular Vanilla JS (`demon/js/`), static HTTP server (`localhost:8080`)
- **Reviewed:** `demon/index.html`, `demon/sportcoach.html#/student/home`, `demon/sportcoach.html#/teacher/grading` (code scan + live browser at `375x812` & `1280x800`)
- **Score:** 18/24 Outpatient — Task path 3 · Truth 4 · Native fit 3 · States 3 · Access 2 · Specificity 3
- **Performance:** Not profiled. Static review only.

## Critical
- `demon/style/index/index.css` (`demon/index.html` at `375x812`): Horizontal overflow (`maxRight: 500.7 > 375`) clips the top-right `Tạo tài khoản` button off-screen -> wrap `.nav` / `.nav-cta` cleanly below `640px` and constrain grid/flex children with `min-width: 0`.
- `demon/style/sportcoach/pages.css` (`#/teacher/grading` at `375x812`): `.card.grade-panel` (`473.4px`), `.rubric` (`427.8px`), and `.card.grade-bot` (`473.4px`) overflow past `375px` -> add `min-width: 0` on grid items and stack `.grade-layout` / `.grade-filters` to 1 column under `768px`.

## Noticeable
- `demon/js/sportcoach/pages-teacher.js:162`: `.vcard` uses `<div class="vcard" data-action="open-video" role="button">` instead of a native `<button>` [`clickable-div`] -> convert to `<button type="button">` or add `tabindex="0"` + `Enter`/`Space` key handler.
- `demon/style/error/error.css:51,224,262`, `demon/style/index/index.css:62,112`, `demon/style/login/login.css:69`: `transition: all` used instead of explicit properties [`transition-all`] -> animate only `transform, opacity, border-color, background-color`.
- `demon/style/index/index.css`, `error.css`, `login.css`, `admin.css`: missing `@media (prefers-reduced-motion: reduce)` fallback [`reduced-motion`] -> mirror the `pages.css:487` rule in shared/standalone stylesheets.

## Minor
- `demon/style/error/error.css:210`: `outline: none;` without a matching `:focus-visible` rule on error page controls -> add `:focus-visible` outline in palette.

## Worth keeping
- `demon/style/sportcoach/base.css:23` & `pages.css:21`: clear `:focus-visible` rings (verified on `index.html` Tab stops 1–5).
- Zero `<img>` missing `alt`, zero `maximum-scale` / `user-scalable=no`, `#/student/home` passes `375x812` and `1280x800` with zero overflow, and 0 JS console errors.

## Not checked
- `scripts/detect.js` (`node` not installed in PATH).
- Performance profiling, dark mode, 200% zoom, and standalone pages (`admin.html`, `login.html`, `register.html`, `404.html`).
