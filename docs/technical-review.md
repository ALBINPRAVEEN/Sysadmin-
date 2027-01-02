# Technical accuracy review — January 1, 2027

Scope: 22 courses, 527 core lesson items (including 400 specialist cards), 1,000 generated drills; 1,527 total lesson records. Stable lesson IDs, requirements, and progress keys are preserved.

## Evidence and changes

| Area | Result |
|---|---|
| Generated applied problems | All 1,000 independently recomputed with Python, ipaddress, stat and SQLite; 50 problem series. |
| Lesson structure | All 1,527 records checked for quiz options, answer indices, explanations, evidence, lab syntax/mapping, diagrams and prerequisites. |
| Editorial review | Reviewed core teaching topics, specialist principles/case interpretations and practice rules; targeted official-documentation checks and corrections below. Not an independent expert review of every statement. |
| Simulator | All 1,400 card/drill case records distinguish given hypothetical evidence from actual tool stdout. Previously, first-token-based templates could display unrelated output (e.g. a VLAN table for BGP or an A record for MX). No real external commands run in the simulator. |
| Scripting | Six scenario-based replacement quizzes and explicit sample results; Python CSV/JSON examples executed, Bash syntax and Git state tested in an isolated temporary directory. |
| Network/authentication | Corrected IPv4 ARP, UDP guarantees, IPv6 lab and RA/SLAAC, route selection, WireGuard AllowedIPs, DNSSEC, TCP listener platform, DHCP renewal, ping/traceroute interpretations and certificate verification. |
| Platform exceptions | Corrected RAID, umask with default ACL, Docker localhost publication version caveat, Kubernetes PDB scope, SQLite primary and foreign key behavior, CVE IDs and trace interpretation. |
| Microsoft | Clarified Conditional Access, Intune retire/wipe, Teams channel storage, Defender/firewall triage, DMARC alignment and limited Get-HotFix inventory. |
| Release | Versioned offline assets; no intended change to course IDs, progress format or routing. |

## Primary reference documents for targeted corrections

- [RFC 4861 — IPv6 Neighbor Discovery](https://www.rfc-editor.org/rfc/rfc4861)
- [RFC 4862 — IPv6 stateless address autoconfiguration](https://www.rfc-editor.org/rfc/rfc4862)
- [RFC 3021 — IPv4 /31 point-to-point links](https://www.rfc-editor.org/rfc/rfc3021)
- [RFC 9293 — TCP](https://www.rfc-editor.org/rfc/rfc9293)
- [RFC 8446 — TLS 1.3](https://www.rfc-editor.org/rfc/rfc8446)
- [WireGuard cryptokey routing](https://www.wireguard.com/#cryptokey-routing)
- [OpenSSL s_client options](https://docs.openssl.org/master/man1/openssl-s_client/)
- [Linux umask](https://man7.org/linux/man-pages/man2/umask.2.html)
- [Docker port publishing](https://docs.docker.com/engine/network/port-publishing/)
- [Kubernetes disruptions](https://kubernetes.io/docs/concepts/workloads/pods/disruptions/)
- [SQLite CREATE TABLE and primary keys](https://www.sqlite.org/lang_createtable.html)
- [SQLite foreign key enforcement](https://www.sqlite.org/foreignkeys.html)
- [Microsoft Get-HotFix](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/get-hotfix)
- [Microsoft Teams and SharePoint interaction](https://learn.microsoft.com/en-us/microsoftteams/sharepoint-onedrive-interact)
- [Conditional Access overview](https://learn.microsoft.com/en-us/entra/identity/conditional-access/overview)
- [Intune remote wipe](https://learn.microsoft.com/en-us/intune/intune-service/remote-actions/devices-wipe)
- [PowerShell common parameters](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_commonparameters)
- [Python CSV](https://docs.python.org/3/library/csv.html), [JSON](https://docs.python.org/3/library/json.html)
- [GNU Bash manual](https://www.gnu.org/software/bash/manual/bash.html), [Git status](https://git-scm.com/docs/git-status)

## Reproduce

```sh
node tests/validate.mjs --export-review
node tests/quality.mjs
python3 tests/verify-practice.py
python3 tests/verify-technical.py
```

The validation workflow also runs browser smoke tests and the separate student review workflow runs broader student checks. Passing these tests is not evidence every external command was executed on its supported platform or every teaching sentence is factually correct. The Linux-based executable checks are scoped to disposable files, local Git, Python, Bash and SQLite; Windows, AD, Cisco, Microsoft cloud, Kubernetes, and all vendor environments require separately authorized version-specific labs. Supplementary interview answers, weekly plans and linked resources are not independently fact-checked sentence by sentence. Treat the course as a learning guide, not a certification of operational competence.
