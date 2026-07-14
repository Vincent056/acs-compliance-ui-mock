# ACS Compliance UI mock — scan status column (ROX-35712)

Interactive mock-ups for
[ROX-35712 — Display Incomplete and Failed Compliance Scan Statuses in UI](https://redhat.atlassian.net/browse/ROX-35712),
rendered from the real ACS UI components rather than hand-drawn, so the layout
matches the actual Compliance > Coverage page.

## What this shows

**The problem**: when Compliance Operator scans fail, time
out, or go stale, Central's cleanup logic discards the results and the affected
clusters silently disappear from Compliance > Coverage. The admin sees
"1-3 of 3" with no hint that three clusters are missing.

**The proposed fix**: retain every bound cluster, add a Scan status column
(Complete / Failed / Incomplete / Stale), summarize unhealthy clusters in an
inline alert, and let the user click a status label to see the root-cause
errors reported by the Compliance Operator. Unhealthy clusters keep their last
known results until a newer scan completes.

Implementation hint: the v2 API's `ComplianceClusterOverallStats` already
returns a `clusterErrors` field that the UI never renders — part of this
proposal is surfacing existing data.

## Pages

| Page | Content |
| --- | --- |
| `index.html` | Landing page linking everything below |
| `mock-before.html` | Current behavior — clusters silently dropped |
| `mock.html` | Proposed fix — scan status column, alert, error popover |
| Storybook | Component states in isolation (table before/after, labels, popover) |

## Running locally

```sh
npm ci
npm run dev-demo        # full-page mocks at http://localhost:3005/mock.html
npm run storybook       # component states at http://localhost:6006
```

Static builds: `npm run build-demo` (dist/) and `npm run build-storybook`
(storybook-static/). GitHub Pages deploys both via `.github/workflows/pages.yml`.

## What was changed

The only product-code change is in
`src/Containers/ComplianceEnhanced/Coverage/ProfileClustersTable.tsx`:

- new `Scan status` column driven by a `ClusterScanHealth` record per cluster
  (defaults to deriving FAILED/COMPLETE from the existing `clusterErrors` API
  field),
- a `ClusterScanHealthLabel` component — PatternFly `Label` plus a `Popover`
  with the Compliance Operator error messages, last successful scan time, and
  drill-down links,
- a "last known result" annotation under the Compliance progress bar.

`ProfileClustersTableBefore.tsx` is an unmodified copy of the upstream
component, kept for the before/after comparison. `src/mockEntry/` contains the
demo harness and fixtures; `.storybook/` the Storybook setup.

## Provenance

- UI code vendored from [stackrox/stackrox](https://github.com/stackrox/stackrox)
  @ `943c70eded`, `ui/apps/platform` (Apache-2.0, see LICENSE). This repo is a
  throwaway demo, not a fork intended for upstream PRs.
- Mock-ups generated with Claude Code from the prompt: "Check ROX-35712 and see
  if you can generate a mock screenshot of a potential UI fix for it. Pull the
  ACS UI code and render the mock directly from the real components."
- Not an actual product screenshot; all cluster names and scan data are
  invented.
