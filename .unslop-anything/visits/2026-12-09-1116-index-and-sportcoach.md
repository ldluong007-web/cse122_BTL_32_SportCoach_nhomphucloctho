Dr. Unslopovich's diagnosis
Verdict: Keyboard users hit a wall on custom controls and dialogs, four delete buttons in the app wipe data with no undo or confirmation, and the landing page advertises three roles and commercial pricing for a four-role student prototype.
Stack: Plain HTML, CSS, vanilla JS (multi-page landing + single-file SPA prototype) for web
Reviewed: `demon/index.html` (landing / guest entry) and `demon/sportcoach.html` (login & main app SPA — first-run, teacher/student dashboards, library, tournaments); code only (Node/detector and live browser not run)
Score: 13/24 Admitted  Task path 3 · Truth 2 · Native fit ~2 · States ~2 · Access ~2 · Specificity 2
Performance: Not profiled. Static leads: `demon/sportcoach.html` is a 208 KB single-file SPA that rebuilds `#page` via `innerHTML` and tears down/remounts all Canvas players on every `refresh()` (`demon/sportcoach.html:1177-1185`).

Critical
- `demon/sportcoach.html:2192-2196`, `2204-2225` Four destructive actions (`del-question`, `tour-media-del`, `tour-del-part`, `del-tour`) splice items out of `db` immediately with neither `offerUndo(...)` nor a confirmation dialog, unlike `del-video`/`del-week`/`del-diary` -> Route all four through `offerUndo(...)` or require a confirmation dialog before deleting.
- `demon/sportcoach.html:1331-1334` `.vcard` uses `<div role="button" tabindex="0">` with nested `<button class="vtool">` elements inside it, and `keydown` (`demon/sportcoach.html:1196`) only handles `Escape` — keyboard users cannot activate video cards with `Enter` or `Space`, and nested interactive controls break screen-reader semantics -> Make the card title/thumbnail a real `<button type="button">` (or handle `Enter`/`Space` on a sibling trigger) and keep `.vtool` buttons outside it.
- `demon/index.html:192`, `demon/sportcoach.html:186,194,321` Inputs suppress the browser outline with `outline:none` while neither file defines `:focus-visible` rules for buttons, nav links, tabs, or custom cards -> Add a high-contrast `:focus-visible` outline in the palette (`var(--pine)` / `var(--lime)`) across all interactive controls.
- `demon/index.html:542-556,593-608` `#planModal` has no `role="dialog"` / `aria-modal="true"`, no `Escape` key handler, and neither `demon/index.html` nor `demon/sportcoach.html:1189-1196` moves focus into opened modals/drawers or restores focus to the trigger on close -> Use native `<dialog>` with `showModal()` or add `role="dialog"`, `aria-modal="true"`, `Escape` handling, and focus restoration.

Noticeable
- `demon/sportcoach.html:1144` The sidebar logout button renders literal `"log"` (`<span>log</span>`) inside a Vietnamese interface -> Replace `"log"` with `"Thoát"` or `"Đăng xuất"`.
- `demon/sportcoach.html:1153` Topbar status pill displays `"Đã đồng bộ"` ("Synced") even though `api.save()` (`demon/sportcoach.html:752-770`) only writes to `localStorage` -> Label it honestly as `"Lưu cục bộ"` (local storage) or `"Demo · Lưu trên trình duyệt"`.
- `demon/index.html:278,466` vs `450` Hero stats and role section say `"3 Vai trò"` (`Khách · Học sinh · Giáo viên`), contradicting `"Trang Quản trị viên"` in the Pro plan and the 4-role architecture in `demon/admin.html` / `demon/README.md` -> Align the role count and include Quản trị viên (or clarify that Admin is in `admin.html`).
- `demon/index.html:659,727` No `@media (prefers-reduced-motion: reduce)` rule exists in `demon/index.html`, and the Canvas stick-figure preview auto-plays by default regardless of OS motion preference -> Respect `window.matchMedia('(prefers-reduced-motion: reduce)')` to pause auto-play and add the reduced-motion CSS media query as `sportcoach.html:560` does.
- `demon/sportcoach.html:1240,1249` Teacher dashboard hardcodes `<b>32</b>` students and `"Soạn giáo án tuần 14 (Bản nháp · 01–06/12)"` instead of reading live `db.weeks` state -> Derive the draft week link and counts from `db`.
- `demon/index.html:72,148-156,325-390` & `demon/sportcoach.html:125,155,196,246,262,527,1234-1252` `transition:all` on buttons/chips, non-interactive `.card:hover` lift on static feature/sport cards (`index.html:148`), emoji standing in for icons (`index.html:232,326-384`), and a `"CHÀO THẦY ĐỨC! 👋"` hero strip + tinted icon-tile quick rows on `teacher/home` -> Replace `transition:all` with explicit properties, remove hover lift on non-clickable cards, and trim the welcome banner so pending grading and active lessons lead.

Minor
- `demon/index.html:251,562-565` Mobile menu button `#hamBtn` does not toggle `aria-expanded` and has no `Escape` key handler to close the drawer.
- `demon/index.html:536` Footer links directly to `README.md` (`<a href="README.md">`), which renders raw markdown or triggers a download in a static web host.
- `demon/index.html:52,140` & `demon/sportcoach.html:92,105,154` Small uppercase tracked labels (`10px–11px`, `letter-spacing:.14em–.2em`) used above every section and nav group.

Ask first
- `demon/index.html:396-459` Pricing section lists commercial tiers (`490.000đ`, `1.290.000đ`) whose buttons open a modal redirecting to the demo/feedback form — for a CSE122 course project (`BTL 32`), decide whether to keep this as a product pitch or replace it with a deployment/feature comparison for schools.

Worth keeping
- Custom SVG icon set (`I` in `demon/sportcoach.html:597-618`), Canvas stick-figure motion player with adjustable `0.5×–2×` speed, and `offerUndo(...)` (`demon/sportcoach.html:794-801`) on video, week, and diary deletions.
- `demon/sportcoach.html:560` already includes `@media (prefers-reduced-motion: reduce)` and `hashchange` routing (`line 1186`) for back/forward navigation.
- Distinct pine-green / lime court palette and `Bungee` + `Be Vietnam Pro` typography that fit a school physical-education product rather than a generic SaaS template.

Not checked
- Automated detector (`detect.js`): not run because `node` is not installed in this environment.
- DOM probe (`dom-probe.js`), contrast ratios, pointer target sizes, and visual layout at 375, 768, 1280, 1920 px, dark mode, and 200% zoom: not verified (code-only review, no running browser).
- Other pages (`demon/admin.html`, `demon/login.html`, `demon/register.html`, `demon/forgot-password.html`, `demon/no-connection.html`): out of scope for this visit.
- Performance: not profiled.
