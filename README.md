# Sysadmin Academy

Free, browser-based system administration learning — from non-tech beginner to job-ready sysadmin. The curriculum starts with computer fundamentals and links to networking, security, Linux, Windows, infrastructure, and professional IT workflows.

**Live:** https://sysadmin.albinpraveen.com/ · **Dev preview:** https://dev.sysadmin-academy-3ar.pages.dev/

![Home](docs/screenshots/home.svg)

![Packet travel](docs/screenshots/packet-travel.svg)

![Practice tools](docs/screenshots/practice-tools.svg)

![Official labs](docs/screenshots/official-labs.svg)

## What's inside

- 127 animated lessons, 400 evidence cards, 1,000 practice drills (1,527 items)
- 22 courses, 140-week guided plan, 18 certification paths, 12 official vendor labs
- 500 troubleshooting ticket scenarios, 34 cheat sheets (353 entries), 8,000 interview questions with answers (1,000 per role × 8 roles)
- Practice tools: Explain like a beginner, command playground, network builder, subnet calculator, interview mock, weak-topic detector
- Pro practice studio: packet capture viewer (120 packets), AD/Entra simulator (120), log analyzer (120), config validator (120), incident game (100), cert exam simulator (125-question bank)
- Clean one-row section finder, phone header auto-minimizes while scrolling, offline support, no accounts

## Run locally
No build process or dependencies are needed. From the repository root:
```sh
python3 -m http.server 8000
```
Open http://localhost:8000. Progress and bookmarks are device-local. Terminal labs use real-shaped commands with simulated, clearly labelled output rather than pretending to run a live shell. All terminal commands and diagnostic scenarios are simulations; they never execute host commands.

## Repository layout

```text
index.html                  HTML entry point
sw.js                       Offline cache and application updates
manifest.webmanifest        Installable web app metadata
app/                        Navigation, rendering, and learner interactions
assets/                     Stylesheet and app icon
courses/
  core/                     Core lessons, concepts, and accuracy corrections
  specialist/               Topic packs and their integration
  practice/                 Applied exercises and their integration
  college.js                Course order, prerequisites and learning outcomes
  certifications.js         Credential paths and vendor setup guides
diagrams/                   Device art, network topology and concept models
labs/                       Hands-on guides, videos and troubleshooting cases
tests/                      Curriculum validation and independent answer checks
```

The application uses classic scripts without a build step. Preserve their dependency order in `index.html`; mirror the static paths in `sw.js` for offline use. Lesson IDs and progress keys are stable across structural changes.

## Curriculum
1,527 items (127 animated lessons including an advanced practical lab for every specialist module, enterprise job lessons, scripting lessons and a super-hard solo capstone; 400 focused evidence cases; and 1,000 independently calculated exercises across 50 skill series), 22 self-study courses over seven academic-style levels, 18 certification study paths, six external lab setup guides, seven tracks, 20 specialist modules, prerequisite links, a recommended journey, 1,493 interactive illustrated concept/evidence maps and device-aware animated topologies, demonstrations where useful, command practice, quizzes, guided exercises and 15 evidence-based diagnostic scenarios with related lesson links. Packet traces use illustrative addresses and sizes; they are not live captures.

## Full-time pathway
A 140-week guided schedule (seven levels, about 5–7 hours per week, roughly 630–1,070 guided hours including weekly labs) connects every item to an ordered reading assignment. Items are labelled honestly: 127 animated lessons, 400 specialist evidence cards and 1,000 practice drills. Every diagram animates continuously: the packet/marker travels visibly along the drawn lines at a slow learning pace, pauses at every hop, and shows a direction arrow and trail. Certification paths include original hands-on labs mapped to official training objective areas (no copyrighted exam content). Each week includes an original practical lab/project brief and evidence acceptance target. The final 20 weeks build and defend an enterprise capstone, with 32 original scenario-based interview questions and practical tasks. The timetable is a planning estimate, not hours of delivered lecture content; extensive independent lab work, vendor documentation and real-world supervised experience are required. No accredited credit or hiring guarantee is provided. Weekly evidence and interview checklists are device-local and self-reported.

## Privacy and study time
Learning progress, preferences, and simulated activity are stored in browser local storage, not a shared learner database. Static assets are cached for offline access; clearing site data including local storage resets progress, whereas cookies alone may not. Different origins, browsers and devices have separate progress. The HTML restricts scripts and connections to the same origin. Cloudflare still processes normal hosting and security request metadata, and external resources and voluntary GitHub issue submissions have separate privacy practices.

Individual item durations are estimated in minutes. Course, level, weekly reading, setup, lab, certification path and interview estimates distinguish Academy item time (about 149 hours) from guided lab and project time. External guide blocks are suggested study time, not verified runtimes or provider course durations.

## Corrections and contributions
Use the **Report a correction** button on any lesson or the footer feedback link to open a prefilled public GitHub issue. Learners review and submit on GitHub; no feedback data is stored by the Academy. Include the affected lesson, proposed correction and supporting official reference. Never submit credentials or private information.

## Practice simulators (100+ items each)
Every simulator ships at least 100 scenarios/items, all original and simulated locally: troubleshooting tickets (500), interview mock bank (8,000 questions with answers), packet capture viewer (120 packets), AD/Entra sign-in simulator (120 scenarios), log analyzer (120 fictional sample logs), config validator (120 sample configs), incident timeline game (100 incidents), cert exam simulator (125-question bank, 20 per session), command playground (100+ simulated commands) and network builder (100 missing-hop challenges). Generated practice variations are labelled honestly in the UI.

Navigation: a sticky one-row section finder (type "packet", "ticket", "cheat"…) plus jump chips inside Practice tools and Pro studio, active-section highlight and back-to-top keep every section one tap away on phone and desktop.

## Deploy
The Cloudflare Pages project is Git-connected to this repository's main branch and auto-deploys on push. Do not publish repository metadata or credentials.

## Technical references
- [RFC 791: Internet Protocol](https://www.rfc-editor.org/rfc/rfc791)
- [RFC 9293: TCP](https://www.rfc-editor.org/rfc/rfc9293)
- [RFC 2131: DHCP](https://www.rfc-editor.org/rfc/rfc2131)
- [RFC 1034: DNS](https://www.rfc-editor.org/rfc/rfc1034)
- [RFC 8446: TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446)
- [RFC 3021: IPv4 /31 point-to-point prefixes](https://www.rfc-editor.org/rfc/rfc3021)
- [Microsoft Learn: Test-NetConnection](https://learn.microsoft.com/powershell/module/nettcpip/test-netconnection)
- [Microsoft Learn: Get-WinEvent](https://learn.microsoft.com/powershell/module/microsoft.powershell.diagnostics/get-winevent)
- [Docker learning paths](https://docs.docker.com/learn/paths/get-started-with-docker-containers/)

The original 41 lesson IDs are preserved to maintain existing learner progress.

- [Microsoft Learn: Active Directory logical model](https://learn.microsoft.com/windows-server/identity/ad-ds/plan/understanding-the-active-directory-logical-model)
- [GNU Coreutils: file permissions](https://www.gnu.org/software/coreutils/manual/html_node/File-permissions.html)
- [Kubernetes concepts](https://kubernetes.io/docs/concepts/)

## Validation
Run `node tests/validate.mjs` and `python3 tests/verify-practice.py`. The second test independently calculates all 1,000 answers using Python and SQLite. These are simulated exercises, not a guarantee of exam readiness or a replacement for real equipment.

This independent curriculum is not an accredited degree or an official certification program. Certification and lab guides link to vendor resources and indicate retired credentials.

## Accuracy and course connections
All 83 core lesson concepts, steps and quiz explanations and 400 focused case principles/evidence/interpretations were reviewed for the January 2027 revision; the 1,000 applied exercise answers were recomputed independently. Stable IDs preserve progress. The actual course order is validated against every prerequisite. Technical references are supplied for every lesson. The site includes 29 optional hands-on lab exercises, six setup guides and 12 video/illustrated resources; external lab actions have not been run on vendor equipment or charged cloud subscriptions.

## Copyright and trademarks
© 2026–2027 Albin Praveen. Lessons, diagrams, animations, labs, quizzes and interview questions are original material written for Sysadmin Academy. No copyrighted course text, exam questions, screenshots, videos or diagrams are reproduced; official vendor documentation and training are linked to, not copied. Vendor, product and certification names (for example Microsoft, Cisco, CompTIA, ITIL) are trademarks of their respective owners and are used only to identify the technologies taught. Sysadmin Academy is not affiliated with or endorsed by any vendor or certification body, and its practice questions are original study questions, not real exam content. No licence is granted to reuse the site content; ask first.
