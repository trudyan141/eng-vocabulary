# Tailwind CSS parsing fix

2026-10-15. Repository `eng-vocabulary`, branch `main`, starting HEAD `a0c4a4e5ac0a5d94723dacf41b9d41bdead2f835`; starting diff clean. Local work only.

User reported generated `--tw-shadow: var(--)` and an invalid control character stopping `/vocabulary/my-words`. Reproduced HTTP 500 on the existing Next 16.1.1 dev server at localhost:3001. The authored shadow utilities are valid; automatic Tailwind discovery includes files beyond application source. The precise transient file/candidate causing the malformed rule was not isolated.

Decision: constrain the Tailwind import in `src/app/globals.css` to `source("../")`, relative to that stylesheet (the `src` tree). This prevents reports, generated output, docs and tooling from supplying application utility candidates. No component, storage or dependency changes.

Validation passed:
- Existing dev server, same route: HTTP 500 before → 200 after.
- Isolated Playwright Chromium context on that dev route: HTTP 200, no CSS error overlay and no page errors. Screenshot `.local/css-source-fix/my-words.png`; synthetic empty browser context, no provider request or learner data.
- Node 24.14.1 / npm 11.11.0: `NEXT_DIST_DIR=.local/css-source-fix/build npm run build` passed using Turbopack, including TypeScript and static route generation. Build ID `WO5Ax1nG781h9gwr3c0NE`; log `.local/css-source-fix/build.log`. Next's generated tsconfig include entries for this temporary output were removed after the successful build.
- `git diff --check` passed.

Affected input SHA-256:
- `src/app/globals.css`: `6a99f6993c173f561a29de46cd274f493d7aeaa98643085342038b65f2dbc30c`
- `postcss.config.mjs`: `dfac7ac2d86d326a0e5adb024e7943c181393ed17a5fcb8f0315b24c7da6ddde`
- `next.config.ts`: `074b1e5b337880c548b36a98f93a2207800681c04c93da4434294d0cec499c45`
- `package-lock.json`: `76904d4991911d8b9f489c022a1bc618b5aa13940cab08049b3dec86b154996d`

Complete. Browser verification used development; production compilation passed, production browser/device/provider acceptance was outside this compiler fix. Future application templates outside `src` will need an explicit Tailwind source. Next operation: refresh the user's existing page; no cache or browser data reset is required.
