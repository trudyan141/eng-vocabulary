# Search and design revision

User reports indefinite vocabulary loading and rejects generic blue rounded-card UI. Keep current local branch, all previous changes and browser data. No push/deploy.

Evidence: reproduced serendipity on local browser; no result after extended wait, no console error. Same dictionary endpoint returned HTTP 200 in 0.21s from terminal. Browser dictionary fetch and translations have no deadline. Search loading remains active throughout optional translation/pronunciation. Previous E2E used immediate successful mocks and missed stalled-provider behavior.

Next: bounded same-origin dictionary route; cancel stale requests; progressive optional enrichment; regression tests for stalled/error/overlap. Study Inspo real captures/design systems and implement a distinct language workspace, then review real search and responsive themes. Skills: project-maintenance, frontend-design, ui-ux-pro-max.
