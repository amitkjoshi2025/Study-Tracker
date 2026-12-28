# Infrastructure portal — curriculum audit and staged upgrade

Scope: review of the public Study-Tracker repository at commit 48f995737dd904be225109e384e90e2999ad2389, on 28 December 2026. Counts describe the shipped seed, not personal progress or the contents of a private data repository. No paid service or private data was accessed. Titles/editions, publication status and external access have not been individually verified.

## Objective

Turn the resource tracker into a practical intermediate-to-advanced enterprise infrastructure architecture curriculum for an experienced professional targeting Solution Architect, Lead Architect, Enterprise Architect and technical presales roles. The proposed plan assumes two hours daily on this track, independent of the Cloud, Security and daily Presales tracks. 24 weeks x 14 h/week = 336 intended hours. Extend the plan when a checkpoint needs more work; this is not a guarantee of proficiency or equivalent to CCIE/CCDE certification.

## Baseline findings

| Domain | Reading | Watching | Existing starter labs | Proposed labs |
|---|---:|---:|---:|---:|
| Basics & Management | 2 | 0 | 0 | 4 |
| TCP/IP & System Design | 8 | 16 | 0 | 2 |
| Routing | 10 | 40 | 0 | 2 |
| Switching | 2 | 18 | 0 | 2 |
| MPLS | 4 | 10 | 0 | 1 |
| Wireless & 5G | 9 | 19 | 0 | 1 |
| SD-X, SD-WAN & SASE | 42 | 17 | 0 | 2 |
| Servers & OS | 16 | 29 | 0 | 2 |
| Virtualization | 20 | 46 | 0 | 1 |
| Storage | 9 | 4 | 0 | 1 |
| Database | 4 | 0 | 0 | 1 |
| UC & Voice | 17 | 15 | 0 | 1 |
| Data Center | 17 | 38 | 0 | 3 |
| Service Provider | 12 | 32 | 0 | 1 |
| Total | 172 | 284 | 0 | 24 |

- There are 456 seed entries and 81 marked Must. The sum of populated totals is 90,134 pages and 2,375 videos, not necessarily distinct or validated quantities. 212 entries have no total and none has a direct URL in the starter seed. At the default 50 pages/day (not a shared capacity budget), even the known page totals would take over 1,800 reading days; reading every item is not a sensible prerequisite to architecture proficiency. The tracker can log pages/videos/labs and handle daily pace, but grouping and item completion do not represent mastery.
- Normalizing titles (lowercase alphanumeric only) yields 23 groups of exact normalized duplicates; some repetition may be deliberate across domains. Audit before deduplication to preserve stable IDs, notes and existing progress.
- Classification examples to review: Service Provider contains a book titled "The early intervention teaming handbook the primary service provider approach (2022)" (a likely unrelated use of the term service provider); Wireless includes MPLS videos; Data Center entries are grouped only under Switching; Service Provider entries are grouped under Routing. Do not delete or move automatically.
- Strong foundations: 14 technical domains, existing manual ordering, priority filter, subtopics, completed separation, progress, notes, backup and optional private GitHub data sync; task planner links resource IDs; a separate curated Knowledge Intelligence portal provides cases, OEM/presales research and video briefings. Security and Cloud are independent trackers.
- Gaps: no predefined labs, no explicit prerequisite sequence, no budgeted daily rhythm spanning resource types, no test pass criteria, no evidence-based architecture deliverables, no assessment of recall or design defense, no bridge from weekly learning to relevant industry/customer scenarios.

## Changes in this proposal (Phase 1)

- Infrastructure-only Architect study plan in sidebar and Overview. Existing seed items/IDs remain unchanged; 24 stable starter lab items are appended. The inline SEED remains JSON so the separate Task Planner can read it. Lab progress uses the existing item mechanism.
- 24 weekly outcomes with optional existing library references, practical lab, acceptance criteria, artifact and fictional presales scenario. Weeks 12 and 24 integrate earlier work. 24-week plan emphasizes free/open-source lab alternatives; commercial feature validation can require authorized access. No existing video/audio generation or external integrations are changed.
- Five self-assessment checks plus an evidence reference, with completion separate from resource consumption. "Self-reviewed" requires completed starter lab, all checks and evidence; it is not independent skills verification. These records use existing meta_ keys, local storage/private backup and optional GitHub sync. User explicitly saves the checkpoint. No new service, storage system or credential.
- Schedule includes theory, labs, failure drills, design, presales, spaced review at 1 / 7 / 30 days (guidance only), and weekly reviews. Existing 81 Must priorities are not overwritten.
- Every lab is a starter exercise specification with test criteria; not a prebuilt EVE-NG topology or tested lab image. Capability limitations must be recorded.

## Proposed next phases (recommendations, not implemented here)

| Priority | Change | Acceptance criterion |
|---|---|---|
| P0 | Editorial resource audit and relevance/edition/URL validation | Each core reference verified at authoritative source with chapter/section, access type, date, link, estimated duration, prerequisites; obsolete/duplicate material tagged rather than deleted. Keep 2–3 priority items per weekly outcome and rest as reference. |
| P0 | Detailed lab packs for TCP/IP, OSPF/IS-IS, BGP, LAN, multicast, MPLS/SR, EVPN/VXLAN and SD-WAN | Each has downloadable topology or reproducible setup, addressing, steps, expected outputs, faults, cleanup and vendor/license prerequisites. Open-source fallback tested; no native OEM capability implied. |
| P0 | Adaptive placement diagnostic and spaced-revision queue | Each domain assessed initially by a design question, packet/CLI diagnosis and mini lab; fast-track only with evidence. Calendar and weekly hours account for all simultaneous tracks. |
| P1 | Architect project repository and review workflow | Portfolio milestones produce HLD, LLD, IPAM, RFx compliance, BoM/TCO assumptions, migration/MOP/rollback, RACI, UAT, operations and an executive summary. Support peer review, versioning and role-based readiness. |
| P1 | Vertical case study integration | Fictional vs published clearly separated; map cases from Manufacturing, BFSI, Healthcare, Retail, Education, IT, ISP, DC, Energy, Real Estate to constraints, requirements, architecture and test plan. Use existing evidence-review policy. |
| P1 | Enterprise technology coverage refresh | Add structured DDI, IPv6, NAC/802.1X, network assurance, observability/SRE, IaC, GitOps, APIs, AI-assisted operations, Kubernetes networking, hybrid DC/cloud, DR and resilience in explicit sections. Map CCIE/CCDE/CWNP and Cloud/Security certification objectives only after verifying official outlines. |
| P1 | Real-world comparative PoC library | Compare three actual candidates per solution (not generic ranking); publish evidence, supported versions/licensing, limitations, operational costs and test criteria. Use no fabricated prices or capabilities. |
| P2 | Task planner integration for weekly work and review | User-selectable start date, per-day plan automatically generated from weekly milestones without overwriting current tasks; due/overdue/reschedule and capacity view. |
| P2 | Improve progress metrics | Separate study consumption, practical execution, retention, portfolio completion and peer-reviewed design competence. Preserve previous data. |

## Study sequence

| Week | Outcome | Portfolio output |
|---:|---|---|
| 1 | Architecture mindset & discovery | Discovery questionnaire, current-state HLD, requirements traceability table. |
| 2 | TCP/IP & packet-level troubleshooting | Address plan, annotated packet captures and troubleshooting decision tree. |
| 3 | Enterprise DNS, DHCP, HTTP & TLS | DNS/DHCP architecture, certificate lifecycle checklist and flow diagram. |
| 4 | Resilient campus LAN | Campus HLD/LLD, VLAN and port plan, redundancy test sheet. |
| 5 | OSPF & IPv6 design | Routing LLD, IP plan, convergence report and fault log. |
| 6 | BGP policy & multihoming | BGP policy matrix, route acceptance/test cases and rollback. |
| 7 | MPLS, L3VPN & segment routing concepts | Service topology, VRF/RD/RT matrix and comparison of MPLS VPN versus SR approach. |
| 8 | Multicast, QoS & performance | Traffic profile, QoS class map and performance test report. |
| 9 | Enterprise WLAN, RF & 5G | Predictive survey worksheet, AP placement, capacity plan and validation checklist. |
| 10 | SD-WAN architecture & transport abstraction | WAN HLD, transport/traffic matrix, SLA policy and migration wave. |
| 11 | SASE, SSE, zero trust & SD-LAN | Policy matrix, SASE HLD, data-flow/control-placement diagram and acceptance test plan. |
| 12 | Checkpoint 1: resilient enterprise network | HLD, selected LLD, BoM assumptions, risk register, migration and UAT plan. |
| 13 | Linux, Windows & core services | Service inventory, health checks, operational runbook, Windows/AD validation plan. |
| 14 | Virtualization, HCI & network virtualization | Compute sizing worksheet, cluster design and host failure capacity model. |
| 15 | Storage, backup & disaster recovery | Storage-sizing worksheet, backup retention and restore test report. |
| 16 | Database infrastructure & platform reliability | Dependency diagram, backup workflow, sizing assumptions and availability design. |
| 17 | Data center fabric & EVPN/VXLAN | Fabric HLD, VNI/IP allocation, oversubscription and convergence report. |
| 18 | Service provider & internet edge | Carrier requirements matrix, handoff design, provider escalation and SLA test plan. |
| 19 | Hybrid connectivity & landing-zone architecture | Hybrid HLD, route/DNS/security matrix, cloud PoC plan and cost assumptions. |
| 20 | UC, SIP & real-time communications | UC call flow, QoS plan, survivability and escalation checklist. |
| 21 | Infrastructure automation & observability | Versioned automation, change/rollback record, alert and dashboard specification. |
| 22 | Availability, capacity, migration & operations | Capacity and availability model, dependency map, MOP/rollback, monitoring and handover checklist. |
| 23 | Enterprise architecture & technical presales | Discovery notes, architecture decisions, compliance/BoM skeleton, TCO framework, risk/assumption register. |
| 24 | Checkpoint 2: architect portfolio capstone | Complete portfolio: HLD/LLD excerpts, IP/VLAN/VRF plan, option matrix, BoM/TCO assumptions, MOP, UAT, runbook and executive deck outline. |

## Deployment boundaries

Review this change on a separate branch before merging. The existing live GitHub Pages site, private repository, video pipeline, security/cloud content, notes and user-entered progress are not intentionally modified. New lab seed IDs increase the denominator from 456 to 480 before any personal additions/deletions. Existing per-item status/log data should remain in the same keys. Full cross-device live sync and all commercial lab capabilities require separate validation.
