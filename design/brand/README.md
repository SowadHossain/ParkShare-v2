# ParkShare Black & Lime rollout

![ParkShare identity board](board.png)

Use the open P, ink and lime across all four portals. Keep warm paper for reading, long forms and dense tables. Use ink for navigation and high-emphasis sections. Reserve lime for the primary action and selected map result. The board illustrates the direction. Use the vector assets and tokens for exact colours and geometry.

Open [the offline guide](index.html) locally with its assets folder. See [CSS tokens](tokens.css), [primary logo](assets/logo.svg), [reverse logo](assets/logo-reverse.svg) and [app icon](assets/app-icon.svg).

## Scope and sequence

The baseline has 58 page files across [the portals](../../client/src/portals). Check [App.jsx](../../client/src/App.jsx) for live routes, redirects and fallback pages. Count a page as complete only when its reachable states work. Record any unused files separately.

Ship the shared layer first. Review the search and booking example on mobile and desktop before extending the patterns. Each row below can ship in a separate PR. Link evidence to the tracking issue and tick off a row after review.

| Step | Scope | Review before merging |
| --- | --- | --- |
| 1. Foundations | Map [Tailwind](../../client/tailwind.config.js) and [global CSS](../../client/src/App.css) to the kit. Reuse existing colour names where possible. Load DM Sans and JetBrains Mono with a Bengali fallback. Add the favicon and logo variants. | Compare the home page, search and a dense admin view before and after. Check the taka glyph and Bangla labels. Keep decorative muted grey out of body text. |
| 2. Shared UI | Update [existing components](../../client/src/components/UI) and the four layouts. Cover navigation, buttons, fields, tabs, steppers, badges, dialogs, loaders and empty states. Pilot with Driver SearchSpots, SpotCard, MapView and CheckoutReview. | Compare the selected marker with its list row. Reach the same result without using the map. Check disabled, loading, error and focus states. |
| 3. Public · 11 files | Home, About, How It Works, login, registration, password recovery, OAuth callback, ID submission, pending and rejected states, 404. | Test email and Google entry paths, resubmission instructions, expired sessions and role redirects. Keep valid form data on recoverable errors. |
| 4. Driver · 19 files | Welcome and dashboard, search, filters, space details, booking, checkout, payment outcomes, history, cancellation, reviews, notifications, profile and settings. | Test denied location, no results, unavailable slots and failed payment. Compare the quoted total with the payment action. Verify pending requests never appear confirmed. |
| 5. Host · 20 files | Welcome and dashboard, listing wizard, location picker, published state, inventory, edits, deletion, calendar, booking decisions, earnings, transactions, reviews and account screens. | Back through the wizard without losing entries. Verify unavailable times, overlapping requests, cancellation impact and earnings against test data. |
| 6. Admin · 8 files | Dashboard, identity requests and whitelist, user and space lists and details, review moderation. | Verify filters, long rows, empty queues, stale decisions and confirmations. Mask sensitive identifiers and keep role restrictions intact. |
| 7. Release review | Reconcile every route with screenshots and test results. Remove superseded styles once all consumers have moved. | Exercise an end-to-end booking across roles using test accounts and payment test mode. Record any blocked checks explicitly. |

## Acceptance checklist for each implementation PR

- [ ] List affected routes, states and remaining gaps. Attach before and after screenshots at 390 and 1440 px with synthetic data. Check 320 and 768 px and 200% zoom for clipped controls or obscured totals.
- [ ] Confirm keyboard navigation, visible focus, modal focus return, screen reader names and status announcements. Respect reduced motion. Provide 44 px targets, 4.5:1 contrast for normal text and 3:1 for controls and meaningful graphics.
- [ ] Exercise loading, empty, error, retry and success where applicable. Pair status colours with words. Check slow requests and double submission without making live charges.
- [ ] Run `npm run build` in `client`. Verify direct links, refresh, back navigation and unauthorised access. Keep credentials and personal data out of screenshots.
- [ ] Preserve routing, API contracts, pricing, payment confirmation, KYC decisions and permissions. File functional gaps separately. Never simulate a successful outcome to match a mockup.

## Rollback

Keep presentation changes separate from business logic and database work. Revert the affected portal PR if its checks regress. If a shared component breaks several portals, revert dependent changes in reverse order before reverting the shared layer. Re-run the affected journeys and build.
