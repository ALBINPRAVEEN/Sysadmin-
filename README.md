<div align="center">

# Sysadmin Academy

**Learn it. Practice it. Understand it.**

A free, interactive path from non-technical beginner to the foundations of
system administration — networking, Windows, Linux, Microsoft 365,
security, cloud and real enterprise workflows.

### ▶ [Start learning — sysadmin.albinpraveen.com](https://sysadmin.albinpraveen.com/)

Mirror: [sysadmin-academy.vercel.app](https://sysadmin-academy.vercel.app/)

No account · No installation · No tracking · Progress stays in your browser

![Sysadmin Academy home](docs/screenshots/home.svg)

</div>

## Why Sysadmin Academy

Most courses tell you *what* to type. Sysadmin Academy shows you *how it
works*: every diagram animates at a slow learning pace, with the packet
travelling visibly along the illustrated example line — Client → Switch → Router →
Firewall → Internet → Server, and back — pausing at every hop to explain
what happens there. The animation follows the chosen example; actual network topology and return paths can differ.

- **Beginner first** — plain-English explanations, a detailed read-first
  section on every lesson, commands taught before every lab, one clear
  journey from zero to advanced.
- **Honest counts** — items are labelled for what they are: animated
  lessons, specialist evidence cards and practice drills.
- **Real skills early** — helpdesk, Entra ID, Intune, Microsoft 365 and
  Defender arrive early in the journey, not at the end.
- **Enterprise depth** — advanced practical labs for every specialist
  module and a super-hard solo capstone project.

![Packet travelling along the line, hop by hop](docs/screenshots/packet-travel.svg)

## What's inside

| | |
|---|---|
| **158** animated lessons | OSI, networking, DHCP/DNS/TCP/HTTPS, Windows & AD, Linux, PowerShell, security, cloud, enterprise job lessons |
| **400** specialist evidence cards | Focused real-world cases with evidence, interpretation and a lab |
| **1,000** practice drills | Independently verified calculation and command exercises |
| **22** courses | One beginner → advanced journey, prerequisites always in order |
| **140-week** guided plan | Flexible part-time schedule with weekly labs and evidence targets |
| **18** certification paths | Original labs mapped to official objective areas, realistic prep times |
| **8,000** interview questions | 1,000 per role across 8 roles, with answers, plus 60 curated cases |
| **12** official vendor labs | Cisco Packet Tracer, Microsoft Learn, AWS, Google Cloud and more |
| **500** ticket scenarios | Troubleshooting simulator with search, category filters and random tickets |
| **34** cheat sheets · **351** entries | Search, copy, download all (.md) and print |
| **7** practice tools | Explain like a beginner, ticket simulator, command playground, network builder, subnet visual calculator, interview mock mode, weak-topic detector |
| **6** Pro studio simulators | Packet capture viewer, AD/Entra sign-in, log analyzer, config validator, incident timeline, cert exam — 100+ original items each |

Plus: real-world checklists, glossary, placement check,
spaced-repetition review queue, XP/stars progress, dark/light themes,
installable PWA with offline support, and a clean phone layout.

![Practice tools — simulator, playground, builder and more](docs/screenshots/practice-tools.svg)

![Pro practice studio — packet capture viewer and more](docs/screenshots/pro-studio.svg)

## How learning works here

1. **Watch** the workflow animate — Network view and Sequence view, with
   step details and a packet-flow table.
2. **Learn the commands** — each command is explained in plain English
   before you touch the terminal.
3. **Practice** in the safe in-browser lab. Commands are simulated and
   clearly labelled; nothing ever runs on your machine.
4. **Check yourself** — quizzes with no leaked answers, course
   assessments with given evidence, and a review queue that brings back
   what you got wrong.
5. **Go further** — official vendor labs and deep links to the exact
   official documentation page for every topic.

## Run locally

No build step or dependencies. From the repository root:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Repository layout

```text
index.html            HTML entry point
sw.js                 Offline cache and app updates
manifest.webmanifest  Installable web app metadata
app/                  Navigation, rendering, learner interactions
assets/               Stylesheet and app icon
courses/              Core lessons, specialist packs, practice drills,
                      course order and certification paths
diagrams/             Device art, network topology, concept models
labs/                 Hands-on guides and troubleshooting scenarios
docs/screenshots/     Screenshots used in this README
tests/                Curriculum validation and answer checks
```

## Validation

```sh
node tests/validate.mjs
python3 tests/verify-practice.py
node tests/quality.mjs
```

The second test independently recomputes all 1,000 practice answers.

## Deploy

The Cloudflare Pages project is Git-connected to this repository's
`main` branch and auto-deploys on every push:

- **Live:** <https://sysadmin.albinpraveen.com/> (production release follows main)
- Mirror (Vercel, also auto-deploys from `main`): <https://sysadmin-academy.vercel.app/>
- Mirror (Cloudflare Pages): <https://sysadmin-academy-3ar.pages.dev/>
- Preview: the `dev` branch deploys to
  <https://dev.sysadmin-academy-3ar.pages.dev/> for testing before merge

## Privacy

Progress, bookmarks and preferences are stored only in your browser's
local storage — there is no learner database and no tracking. Clearing
site data resets progress. External links go to the vendor's own site
and follow that vendor's privacy practices.

## Corrections

Found an error? Use the **Report a correction** button on any lesson to
open a prefilled GitHub issue. Include the lesson, the correction and an
official reference. Never submit credentials or private information.

## Honest limits

Sysadmin Academy is an independent, free educational project. It is not
an accredited degree, an official certification program, or a hiring
guarantee. Terminal labs are simulations, packet traces use illustrative
addresses, and certification practice questions are original study
questions — not real exam content. Real equipment, vendor documentation
and supervised experience still matter.


## Subpages

Home stays clean — welcome, start-here and a hub. Everything else lives on its own interconnected page: **Courses**, **Lessons**, **Practice**, **Advanced practice**, **Cheat sheets**, **Labs** and **Interviews** (`#page/courses`, `#page/practice`, …). Old section links (e.g. `#cheatSection`) still work and open the right page.

## Pro practice studio

A separate **Pro practice studio** section, every simulator with 100+ original items, simulated locally:

- Packet capture viewer — 120 packets, Wireshark-style filters, layer breakdown
- AD / Entra sign-in simulator — 120 scenarios, Conditional Access verdicts
- Log analyzer — 120 fictional sample logs, paste your own (never paste secrets)
- Config validator — 120 sample Cisco / PowerShell / YAML configs
- Incident timeline game — 100 major-incident scenarios
- Cert exam simulator — 125-question original bank, 20 timed per session, domain scores

Plus clean one-row section finder, jump chips, and a solid phone header
(no blur see-through) that auto-minimizes while scrolling. Live:
https://sysadmin.albinpraveen.com/ · Dev preview:
https://dev.sysadmin-academy-3ar.pages.dev/

## Copyright and trademarks

© 2026–2027 Albin Praveen. Lessons, diagrams, animations, labs, quizzes
and interview questions are original material written for Sysadmin
Academy. No copyrighted course text, exam questions, screenshots, videos
or diagrams are reproduced; official vendor documentation and training
are linked to, not copied. Vendor, product and certification names (for
example Microsoft, Cisco, CompTIA, ITIL) are trademarks of their
respective owners and are used only to identify the technologies taught.
Sysadmin Academy is not affiliated with or endorsed by any vendor or
certification body.

## Licence

MIT — see [LICENSE](LICENSE). Copyright (c) 2027 Albin Praveen. You may
use, copy, modify and distribute this project, including commercially,
as long as the copyright and licence notices are kept. The vendor
trademarks named above remain the property of their respective owners
and are not covered by this licence.

<div align="center">

![Sysadmin Academy on phone](docs/screenshots/phone.svg)

## Where the 1,558 items live in the code

| Items | Count | Source files |
|---|---|---|
| Animated lessons | 158 | `courses/core/lessons.js` (41) + `courses/core/curriculum.js` (42) + `courses/college.js` job lessons (7) + `app/v20-data.js` advanced labs/job/script/capstone + `courses/enterprise.js` (31)s (37) |
| Evidence cards | 400 | 20 modules × 20 topics in `courses/specialist/pack-*.js`, built by `courses/specialist/expansion.js` + `expansion-integrate.js` |
| Practice drills | 1,000 | 50 series × 20 generated cases in `courses/practice/practice.js`, built by `courses/practice/practice-integrate.js` |
| Course order | 22 courses | `courses/college.js` (order, prerequisites) + `app/v20-data.js` (interleaving) |
| Diagrams | 1,558 | `diagrams/concepts.js` + `diagrams/diagram-devices.js` |

## Latest development (v71)

Search-friendly public course outlines (22) and study guides (24) render real curriculum content without JavaScript. The 55-URL sitemap includes both public catalogs, six legacy track pages, and the academy. Run `node scripts/build-seo.mjs` after editing curriculum data; CI checks generated pages, canonical URLs and internal links. The existing interactive routes and student storage are unchanged.

## v70

Initial navigation now keeps the home and lesson surfaces hidden until the requested route is ready; direct links, fresh visits, and slow loads show a neutral loading state rather than flashing the wrong page.

## v69

Expanded reference library: 558 original plain-English definitions, hundreds of searchable linked specialist topic summaries, contextual glossary on every lesson, topic filters, pagination, and downloadable Markdown. 46 cheat sheets (425 entries), including practical enterprise diagnostics and safety caveats; outdated or misleading command descriptions corrected.

## v68

31 source-linked enterprise lessons in nine packs, covering Microsoft 365/Entra/Intune, infrastructure automation, virtualization, private access, resilience, monitoring, ITSM, security and documentation. Download Markdown notes from every lesson or course, and topic cheat sheets. Optional browser-local AI works only on supported devices; its outputs require verification. Offline study guides remain available without AI. No API key or automatic prompt submission to a remote AI provider.

## v65

Removed the Zero mode and Simple view toggles: all lessons, tools and
advanced pages now show for everyone, including anyone who had Zero
mode or Simple view saved in their browser.

## v64

SEO and discoverability: canonical URL, Open Graph / Twitter cards with a
share image, structured data (WebSite, Course, FAQ), static landing pages
for each track (`/networking/`, `/linux/`, `/windows/`, `/security/`,
`/workflow/`, `/interview-questions/`), an expanded sitemap, `llms.txt`
for AI search engines, and IndexNow indexing. The Zero mode / Show
everything toggle now states the current mode and what tapping does,
with matching explanatory text in both modes; the Simple view toggle
uses the same unambiguous wording.

## v60

Shared computers are safe: if this browser already has saved progress, Home names it (SA101 x/46), shows the one real next lesson, and offers “Not you? Reset progress & start fresh” plus “Open Lesson 1 without clearing”. In Zero mode the Advanced practice and Interviews links are hidden entirely (Show everything brings them back; nothing is locked), and the Lessons Continue button always points at your actual next SA101 lesson.

## v61 student regression fixes

Zero mode recommends a core path without overriding selected courses or filters. Drill filters and counts apply before pagination. Reviewed items and mastered lessons are distinguished; progress, preferences and existing lesson IDs are preserved. Mode changes reload safely, and the next core item skips optional drills.

## v62 mobile header stability

The sticky header stays the same size while scrolling. Use Minimize header or Show to change it manually; your choice is remembered. The quick navigation follows the actual header height, including on narrow screens.

## Topics and keywords

Free sysadmin course · system administration · system administrator ·
computer networking for beginners · OSI model · subnetting · VLSM · DHCP ·
DNS · TCP/IP · routing · switching · VLAN · VPN · Wireshark · Linux
administration · bash · systemd · SSH · Windows Server · Active Directory ·
Group Policy · Microsoft Entra ID · Intune · Microsoft 365 · PowerShell ·
IT support · helpdesk · desktop support · ITIL · cybersecurity · IT
security fundamentals · MFA · firewall · Microsoft Defender · SIEM ·
troubleshooting labs · sysadmin interview questions · IT interview
questions · CompTIA A+ · CompTIA Network+ · CompTIA Security+ · CompTIA
Server+ · CCNA · AZ-900 · AZ-104 · MD-102 · SC-300 certification study paths.

#SysAdmin #SystemAdministration #Networking #Linux #WindowsServer
#ActiveDirectory #PowerShell #Microsoft365 #EntraID #Intune #ITSupport
#Helpdesk #CyberSecurity #CompTIA #CCNA #Subnetting #DNS #Troubleshooting
#ITCareers #LearnIT #FreeCourse #InterviewQuestions

Landing pages: [Networking](https://sysadmin.albinpraveen.com/networking/) ·
[Linux](https://sysadmin.albinpraveen.com/linux/) ·
[Windows & AD](https://sysadmin.albinpraveen.com/windows/) ·
[Security](https://sysadmin.albinpraveen.com/security/) ·
[Workflow](https://sysadmin.albinpraveen.com/workflow/) ·
[Interview questions](https://sysadmin.albinpraveen.com/interview-questions/)

If Sysadmin Academy helps you, a ⭐ on this repository helps other
beginners find it.
