# Repository checks

These scripts build packages and test their installed consumers. They are not SDK runtime modules.

Run `node scripts/agent-consumer/check.mjs` on Node 22 or 24 to check the
headless investigation API and CLI with AgentFootprint 21.0.0-rc.0,
FootPrintJS 14.11.0 and Foottrace 3.3.1. It creates a temporary npm install,
verifies the three archive identities and all unchanged lock entries, checks
for duplicate physical packages, builds the current source and runs the
existing headless tests. It removes the temporary copy on exit. This covers
the development consumer only. The beta archive and Python helper retain
their own stable checks and dependencies.

`native-copies.mjs` reads installed package identities for both the npm and Python installation checks. Aliases, scopes, hidden containers and nested `node_modules` are included; physical directory links are deduplicated. A manifest on a scope or `node_modules` container is ambiguous and refuses the census. Each directory is checked through the filesystem: if `node_modules` resolves but no entry has that literal name, the census refuses. This includes Unicode and case folding without a spelling list; non-resolving payload names retain their ordinary role. It reads manifests without importing package code. Unknown manifests, unreadable or external directory links, and an incomplete census refuse the singleton claim. `native-copies-cli.mjs` is the Python check's data adapter. Fixtures live beside the inspector and run through the normal Node test entry.
