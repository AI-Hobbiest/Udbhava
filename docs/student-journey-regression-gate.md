# Udbhava Student Journey Regression Gate

## Why this gate exists

New functionality is paused until the existing learner and assessment journeys remain stable across page loads, role previews, themes and mobile layouts. A green unit-test run is not sufficient by itself: browser-level integration failures must also be caught.

## Automated regression matrix

| Area | Critical behaviour | Automated coverage |
|---|---|---|
| Identity and role routing | Student sign-in, session restore, role-based navigation and Admin Student Preview routing | `student-journey.test.js`, `app-shell.test.js`, `route-access.test.js` |
| Learner dashboard | Four learning metrics, activated subject links, assigned-test empty/loading/error states, small-screen layout and dark-theme layout | `assigned-tests-dashboard.test.js`, `student-journey-browser-smoke.test.js`, `gamification.test.js`, `student-subject-catalog.test.js` |
| MCQ practice | Subject routing, question rendering, answer selection, scoring and results | `quiz-engine.test.js`, `science-integration.test.js`, `mathematics-browser-smoke.test.js`, `english-browser-smoke.test.js` |
| Timed examination | Approved profile loading, paper generation, strict repeat-history persistence, answer autosave, reload recovery, timer restore and submission review | `exam-paper-release.test.js`, `five-paper-repeat-protection.test.js`, `student-journey-browser-smoke.test.js` |
| Parent/Teacher assessments | Assignment creation, student ownership, frozen paper snapshots, attempt limits, submission and evaluation state | `assessment-manager.test.js`, `parent-experience.test.js`, `assigned-tests-dashboard.test.js` |
| Admin authoring and MCQ Studio | Question authoring, validation, profile-aware bank handling, metrics and theme selectors | `admin-workspace.test.js`, `cbse-mcq-review.test.js`, `exam-paper-release.test.js`, `app-shell.test.js` |
| Browser storage | Local-storage failure handling, same-tab fallback, durable repeat history and session recovery | `browser-memory.test.js`, `exam-paper-release.test.js`, `student-journey-browser-smoke.test.js` |

## Mandatory mobile browser checks

The CI browser smoke uses a 390 × 844 CSS-pixel viewport with touch and high device scale factor. It must verify:

- Dashboard metric cards remain a balanced two-column grid and do not extend beyond the viewport.
- The Assigned tests panel leaves its initial loading state and displays the correct preview, empty or populated state.
- Light-to-dark theme switching does not introduce horizontal overflow.
- Class 10 Science paper generation works when a write of the large active-paper snapshot to `localStorage` fails.
- The rolling 50-paper repeat history is still written to durable `localStorage`; it must never silently degrade to session-only storage.
- The active paper and answers can be restored after reloading the same tab when the recovery snapshot falls back to `sessionStorage`.

## Release checklist

A release candidate is not ready while any of these conditions is true:

1. A required page remains on a loading placeholder after its data or role context has resolved.
2. A learner cannot generate, resume, answer, reload or submit an eligible examination.
3. A storage fallback silently weakens repeat protection or claims recovery when only in-memory data exists.
4. A primary mobile layout clips controls, overflows horizontally or obscures content in light or dark theme.
5. A browser page error, failed CI check or unexplained visual regression remains open.

Before production release, manually repeat the dashboard and timed-paper journey in real iPhone Safari and Android Chrome. The automated Chromium mobile viewport is a regression guard, not a substitute for testing the actual Safari storage and viewport implementation.

## Working rule

Keep this regression branch and the separate MCQ typography/metric-card PR isolated. Do not merge or deploy either change until the relevant automated checks are green and the affected journeys have been reviewed on the target devices. Feature work resumes only after the regression checklist is clear.
