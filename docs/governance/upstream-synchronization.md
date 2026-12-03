# Upstream synchronization

Available signals: site version and change log (rendered only in a browser), sitemap.xml, npm versions of platformscode packages, new Figma exports, DGA news. No official token API was found.

1. Monthly: compare sitemap, change log and npm versions.
2. On change: export the Figma files again and decode variables and component properties.
3. Diff against the last snapshot and against the live CSS variables.
4. List changed tokens and added, changed or removed components; assess breaking impact.
5. Update backlog and matrix; implement by reviewed pull request; run browser and accessibility tests; write migration notes; release.

Never overwrite implemented components automatically. The decoder used on 2026-12-03 is a one-off script outside the repository;
turning it into a maintained tool depends on the licensing outcome.
