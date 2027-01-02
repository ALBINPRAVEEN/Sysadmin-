# Enterprise expansion — development checkpoint (v68)

Dev is based on main 8b884cb971b9dead7eb6a4e01e12dd308f5d02cf (v65, Zero mode removed). Main and production must remain unchanged until tests pass.

Implemented:
- 31 additional original, source-linked enterprise lessons, 9 topic packs; 1,558 total, 558 core, 158 animated, 400 specialist cards and 1,000 optional drills. Existing lesson IDs are preserved. New IDs 1527–1557; 22 courses/140 weeks.
- Fictional case evidence, workflow diagrams, command syntax simulations, quizzes and optional projects with acceptance criteria. No actual vendor tenant or hypervisor is accessed.
- Markdown revision downloads per lesson/course and topic, browser-local optional AI with explicit activation, cancellation and offline guide (not AI); copyable prompt; no new progress storage or service API.
- Versioned offline cache, full-interface tests adapted for the removal of Zero mode; old saved mode does not hide sections.

Verified locally: curriculum/asset/prerequisite/diagram validation across 1,558 lessons; note generators, all 22 course downloads and nine topic packs; quality/progress tests; 1,000 independently computed practice answers; executable technical tests. GitHub CI v67: browser passed all 1,558 lessons, 4,918 diagram steps and 1,822 simulated commands, onboarding, responsive header and mocked AI. Reference audit: 332 reachable, 8 access-limited, 1 server error, 15 network errors, no 404/410. Accessibility scanned 164 screens and reported dark-mode contrast only, fixed using existing theme-aware chip buttons in v68; rerun pending. Actual on-device model behavior and authorized licensed real infrastructure still require manual test; CI mocks the AI contract.

Before merge: inspect all PR checks, fix any browser, accessibility, reference or technical issues, run again, review dev preview, and obtain approval. Do not represent simulations as verified real commands or claim zero defects.
