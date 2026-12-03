# Stage 12 — Forbidden Merge Ritual

Read AGENTS.md and the previous stage status first. Work only on this stage; preserve all previous working features. Reuse components; do not rewrite the project. Reference images are visual guidance, not production assets; original hall photo is the visual anchor. Never fabricate live data or claim unavailable functionality works. Run focused tests and typecheck, update STATUS.md with actual changes and limitations, then stop. Do not create fake Kiro evidence. Commit only if the user requests it.

## Implement
Implement actual isolated Git merge simulation in Node server runtime using git executable and execFile argument arrays (no shell). Validate GitHub owner/repo; use bounded temporary clone/fetch and exact validated commit SHAs; prevent arbitrary URLs, local paths, hooks, submodule recursion, credential leakage, untrusted scripts; timeouts, concurrency and cleanup. Use git merge-tree --write-tree with supported Git version or isolated merge with hooks disabled. Parse clean/conflicted/error separately; show actual conflict paths and available diff evidence; do not claim semantic risks as verified. Source/target selection opens ritual and spawns Watchers for confirmed conflicts. Keep simulation separate; never push. If hosting cannot run Git, use a separate Node container or document local demo, never fake live result.

## Acceptance check
Automated clean and conflicting local fixture tests; verify refs and working tree of source unchanged; malformed input rejected.

## References
Attach the three images in this folder: original architectural reference, feature trailer frame, related workflow trailer frame. Frames are stylized concept illustrations, not final screenshots.

Timebox: 95 minutes (planning cap, not guarantee). If blocked, record limitation and keep the working application.
