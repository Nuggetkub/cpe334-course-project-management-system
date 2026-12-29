# UI refresh — Issue #154 (post-v1.1.0)

The refreshed CPMS client preserves role-specific navigation, routes, labels, API calls, form validation and the existing workflows. It adds a responsive desktop sidebar/compact mobile navigation, decorative icons, consistent cards, forms, statuses, tables and empty/error surfaces. The OS colour-scheme preference controls light/dark mode; no preference is stored in the application. No new dependency or database change.

## Visual regression

The 18 visual checks below run separately, by hand, with `playwright.ui.config.ts`. They are **not** part of the required `test-and-docker` CI workflow, so a green CI run says nothing about them. They are also separate from the 19 Playwright E2E checks in `e2e/` (`npm run e2e`, `playwright.config.ts`): those use the real API and PostgreSQL and are also run locally rather than in `test-and-docker`, while these 18 use synthetic fixtures only.

From a repository checkout, install the committed dependencies and build the client with an empty `VITE_API_URL` (the production same-origin API setting). Install Playwright Chromium if not already available, then run the separate UI configuration:

```sh
npm --prefix client ci
npm ci
npm --prefix client run build
npm run e2e:install
npx playwright test --config playwright.ui.config.ts
```

The UI suite serves the built bundle from a synthetic origin and routes every request to local files, synthetic fixture responses, or a blocked request. It does not contact a deployed API, use real user data, or exercise database writes.

18 checks (3 viewports × 2 colour schemes × sign-in, Student and Supervisor) passed. Checks cover populated route layouts, dashboard empty/error states, long unbroken text, navigation, keyboard focus, sign-in field errors, semantic colour-token contrast and reduced motion. The 106 existing client tests and production build also passed. These are local UI results, not a formal accessibility audit or replacement for the existing real-API E2E suite.

The visual suite saves the complete set of screenshots under `test-results/ui-refresh/`. Selected unmodified captures (synthetic fixture data):

- [Supervisor overview — desktop, light](ui-refresh-154/overview-desktop-light.png)
- [Student progress — desktop, dark](ui-refresh-154/progress-desktop-dark.png)
- [Overview — mobile, light](ui-refresh-154/overview-mobile-light.png)
- [Login validation — mobile, dark](ui-refresh-154/login-mobile-dark.png)
- [Team management — mobile, light](ui-refresh-154/team-manage-mobile-light.png)
- [Milestone detail, submission, feedback and grade — desktop, light](ui-refresh-154/milestone-detail-desktop-light.png)

This is a separate staging change. The previously submitted Final PDF, assessment evidence, Cloud deployment, and Issue #24 are not modified.
