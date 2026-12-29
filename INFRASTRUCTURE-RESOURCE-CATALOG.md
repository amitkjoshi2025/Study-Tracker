# Infrastructure 2027 — proposed curated learning catalog

**Prepared 28 December 2026 · Review only · PR #11 · No live deployment**

Target: experienced enterprise infrastructure professional, solution/enterprise/lead architect and technical presales. Prioritize vendor-neutral foundations, architect-level design judgement, implementation and measurable troubleshooting; use the separate Cloud, Security and daily Presales plans for specialist depth.

This proposal lists **62 books, 44 courses/guided learning entries, and 9 standards or technical references** (including alternatives and complementary references). It is a curated proposed addition/reclassification, not a replacement of the 456 original tracker entries or existing personal completion records. Some resource rows link to the provider's catalog/announcement rather than individual lessons. Each book title/edition and course/provider selection is supported by publisher or provider catalog research; access, account entitlements, course viewing quality, all redirects, exact lesson runtimes and regional pricing have not been independently tested. The dates are publication/copyright or version indicators, not a guarantee that an edition is the absolute latest in every market.

## How to use the catalog

- **Core:** first-pass study choices; read or watch selected relevant sections, not every page or course hour. Core lists multiple resources to select from, not a full-completion requirement.
- **Deep:** later specialization, design details and advanced troubleshooting; use after the relevant checkpoint.
- **Alternative:** choose instead of the overlapping course (e.g., INE vs CBT Nuggets vs free foundation).
- **Reference:** targeted lookup or official specifications; retain classics when conceptual material remains valid, validate current implementation against official docs.
- First-pass 24-week roadmap assumes 2 hours/day, 14 hours/week, approximately 336 hours. Do not attempt 44 complete courses or all 62 books. Aim for roughly 35% book/video study, 50% lab/failure drills, 15% design artifacts/recall. Within a topic choose one primary book + one primary course; use other titles only for gaps. Use diagnostic tests for existing knowledge.
- Motivation: foundation diagnostic first (subnetting, TCP/IP/packet capture, routing and switching, DNS/TLS, Linux processes), then progressively tougher design, implementation, verification, failure testing and explanation. For every lesson save notes, a real configuration/capture, validation and rollback; complete one weekly evidence-based checkpoint.
- **Course choices:** INE as deep technical primary, CBT Nuggets as concise alternative or targeted design/SD-WAN/data-center modules; O'Reilly as primary reading platform, CWNP for RF/WLAN design, Orhan Ergun/ipSpace for architecture and SP/EVPN, Linux Foundation/SNIA/Microsoft/AWS/DevNet for platform expertise. Select subscriptions only after comparing available catalogs and existing licenses.
- Use EVE-NG with authorized images, Linux/FRR, Wireshark, containerlab, Proxmox and official OEM sandboxes where applicable. Do not claim hands-on validation for unavailable licensed features. Production or paid cloud labs require cost controls and authorization.

## Week alignment

| Weeks | Main objectives | Evidence |
|---|---|---|
| 1–3 | Architecture discovery, protocol foundations, DNS/DHCP/HTTP/TLS | Discovery worksheet, annotated packet traces, service diagram |
| 4–8 | Campus LAN, OSPF/BGP, MPLS, multicast/QoS | Campus HLD/LLD, route policy, convergence and failure tests |
| 9–12 | WLAN/5G, SD-WAN, SASE/SSE, resilient network checkpoint | RF/capacity plan, WAN/edge comparison, acceptance matrix |
| 13–16 | Servers, OS, virtualization, storage, database | Resource sizing, HA, restore and failover report |
| 17–20 | EVPN/VXLAN, SP/Internet edge, hybrid cloud, UC | Fabric and routing diagrams, hybrid plan, SIP call flow |
| 21–24 | Automation, reliability, migration, technical presales, capstone | Versioned IaC, observability/SLOs, migration and rollback, executive proposal |

## Catalog by learning domain

### Architecture & presales

**Books**

| ID / priority | Title / edition / source | Published | Author / publisher | Focus and use |
|---|---|---|---|---|
| B01 · Core | [Solution Architecture Foundations, 2nd Edition](https://www.oreilly.com/library/view/solution-architecture-foundations/9781780177359/) · `9781780177359` | Aug 2026 | Mark Lovatt · BCS | Stakeholder requirements, architecture lifecycle, viewpoints, option selection, governance, sign-off. Start here; create discovery and decision templates. |
| B02 · Core | [Solutions Architect's Handbook, Fourth Edition](https://www.oreilly.com/library/view/solutions-architects-handbook/9781806114139/) · `9781806114139` | Nov 2026 | Saurabh Shrivastava & Neelanjali Srivastav · Packt | Architecture role, design patterns, scalability, security, cloud and modern AI architecture. Select architecture and NFR sections, not all 814 pages. |
| B03 · Core | [The Art of Network Architecture: Business-Driven Design](https://www.oreilly.com/library/view/the-art-of/9780133259223/) · `9780133259223` | Apr 2014 | Russ White & Denise Donohue · Cisco Press | Business-to-technical requirements, modularity, resilience, design trade-offs. Durable classic; modernize product examples. |
| B04 · Deep | [Cisco Certified Design Expert (CCDE 400-007) Official Cert Guide](https://www.ciscopress.com/store/cisco-certified-design-expert-ccde-400-007-official-9780137601042) · `9780137601042` | 2023 | Cisco Press | Routing, campus, WAN, DC, design decision-making. Pair with current v3.1 blueprint; not full current exam coverage. |
| B05 · Deep | [CCDE v3 Practice Labs: Preparing for the Cisco Certified Design Expert Lab Exam](https://www.ciscopress.com/store/ccde-v3-practice-labs-preparing-for-the-cisco-certified-9780137499854) · `9780137499854` | Jul 2022 | Martin J. Duggan · Cisco Press | Scenario analysis, requirements, architectural trade-offs. Design case practice, not device configuration labs; supplement current blueprint. |
| B06 · Core | [Mastering Technical Sales: The Sales Engineer's Handbook, Fourth Edition](https://uk.artechhouse.com/Mastering-Technical-Sales-The-Sales-Engineers-Handbook-Fourth-Edition-P2175.aspx) · `9781630818722` | 2022 | John Care · Artech House | Discovery, qualification, RFP, value, demo and executive communication. Use separately in daily 30-minute presales track. |

**Courses and guided learning**

| ID / priority | Provider / resource | Version / length where known | Access type | Study focus |
|---|---|---|---|---|
| C01 · Core | CBT Nuggets · [Cisco CCNP Enterprise Design (300-420 ENSLD)](https://www.cbtnuggets.com/it-training/cisco/300-420-ensld) | v1.1 | Subscription | Campus, WAN, routing design and business requirements |
| C02 · Deep | Orhan Ergun · [Self-paced CCDE course](https://orhanergun.net/courses/self-paced-ccde-course) | CCDE v3.1 AI | Paid course | Design tradeoffs, scenario reasoning, CCDE-style case studies |

### TCP/IP & system design

**Books**

| ID / priority | Title / edition / source | Published | Author / publisher | Focus and use |
|---|---|---|---|---|
| B07 · Core | [Computer Networking: A Top-Down Approach, 9th Edition](https://www.pearson.com/en-us/subject-catalog/p/computer-networking-a-top-down-approach/P200000013385?view=educator) · `9780135415603` | Jun 2025 · ©2026 | James Kurose & Keith Ross · Pearson | Application, HTTP/DNS, transport, control/data plane, link layer, wireless, security. Best current broad protocol foundation; selected chapters only. |
| B08 · Deep | [TCP/IP Illustrated, Volume 1: The Protocols, 2nd Edition](https://www.oreilly.com/library/view/tcp-ip-illustrated-volume/9780132808200/) · `9780132808200` | Nov 2011 | Kevin R. Fall & W. Richard Stevens · Addison-Wesley | ARP, IP/ICMP, UDP, TCP connections, flow/congestion control, packet behavior. Classic deep reference; supplement QUIC, HTTP/3 and modern TLS through current docs. |
| B09 · Core | [Practical Packet Analysis, 3rd Edition](https://www.oreilly.com/library/view/practical-packet-analysis/9781492020356/) · `9781492020356` | Mar 2017 | Chris Sanders · No Starch Press | Capture/filter, ARP, DNS, TCP anomalies, latency and baseline analysis. Use current Wireshark releases; book screenshots may differ. |
| B10 · Deep | [Managing Mission-Critical Domains and DNS](https://www.oreilly.com/library/view/managing-mission/9781789135077/) · `9781789135077` | Jun 2018 | Mark E. Jeftovic · Packt | DNS hierarchy, authoritative/recursive services, delegation, record design, operational resilience. Pair with NIST SP 800-81 Rev.3 (2026) and current BIND docs. |
| B11 · Deep | [SSL and TLS: Theory and Practice, Third Edition](https://us.artechhouse.com/SSL-and-TLS-Theory-and-Practice-Third-Edition-P2346.aspx) · `9781685690151` | 2023 | Rolf Oppliger · Artech House | TLS, DTLS, handshake, certificates and protocol security. Use current TLS configuration docs; theory reference. |
| B12 · Reference | [Bulletproof TLS and PKI, Second Edition](https://www.feistyduck.com/books/bulletproof-tls-and-pki/) | 2022 | Ivan Ristić · Feisty Duck | Server TLS, certificate validation, PKI and deployment. Practical alternative to full reading of Oppliger; version maintained by publisher. |
| B13 · Deep | [IPv6 Fundamentals: A Straightforward Approach to Understanding IPv6, 2nd Edition](https://www.oreilly.com/library/view/ipv6-fundamentals-a/9780134670584/ch04.html) · `9780134670584` | 2017 | Rick Graziani · Cisco Press | Addressing, NDP, SLAAC/DHCPv6, routing and coexistence. Use selected chapters; check newer IETF updates. |

**Courses and guided learning**

| ID / priority | Provider / resource | Version / length where known | Access type | Study focus |
|---|---|---|---|---|
| C03 · Core | O’Reilly · [TCP/IP Fundamentals LiveLessons, 2nd Edition](https://www.oreilly.com/library/view/tcpip-fundamentals-livelessons/9780137658909/) | 2021; 8h 53m | Subscription | Ethernet, TCP/IP, addressing, subnetting and protocol behavior |
| C04 · Core | O’Reilly · [Packet Analysis Fundamentals with Wireshark](https://www.oreilly.com/videos/packet-analysis-fundamentals/0636920959205/) | 2023; 2h 10m | Subscription | Capture and interpret TCP, DNS, basic application traffic |
| C05 · Deep | ISC · [BIND 9 webinar series](https://www.isc.org/blogs/bind-management-webinar-series-2021/) | 2021 | Public webinars | DNS zones, authoritative/recursive service; pair with current BIND docs |

**Standards / documentation / labs**

| ID | Reference | Version | Focus |
|---|---|---|---|
| R01 | [NIST SP 800-81 Rev. 3 · Secure Domain Name System (DNS) Deployment Guide](https://csrc.nist.gov/pubs/sp/800/81/r3/final) | Mar 2026 | DNS architecture, encrypted DNS, DNSSEC, protective DNS; check errata |

### Routing & switching

**Books**

| ID / priority | Title / edition / source | Published | Author / publisher | Focus and use |
|---|---|---|---|---|
| B14 · Core | [CCNA 200-301 Official Cert Guide, Volume 1, 2nd Edition](https://www.ciscopress.com/store/ccna-200-301-official-cert-guide-volume-1-9780138229702) · `9780138229702` | 2024 | Cisco Press | Ethernet, switching, IPv4, IPv6, routing fundamentals. Foundation refresher only; Cisco CCNA v2.0 exam from Feb 2027. |
| B15 · Reference | [CCNA 200-301 Official Cert Guide, Volume 2, 2nd Edition](https://www.ciscopress.com/store/ccna-200-301-official-cert-guide-volume-2-9780138214951) · `9780138214951` | 2024 | Cisco Press | IP services, FHRP, basic wireless, security and automation. Read targeted sections only. |
| B16 · Core | [CCNP and CCIE Enterprise Core ENCOR 350-401 Official Cert Guide, 2nd Edition](https://www.ciscopress.com/store/ccnp-and-ccie-enterprise-core-encor-350-401-official-9780138216764) · `9780138216764` | Oct 2023 | Brad Edgeworth, Ramiro Garza Rios, Jason Gooley & David Hucaby · Cisco Press | L2, STP/LACP, L3, redundancy, multicast/QoS, wireless and network virtualization. Excellent core reading; supplement current ENCOR v1.2 with updated course. |
| B17 · Core | [CCNP Enterprise Advanced Routing ENARSI 300-410 Official Cert Guide, 2nd Edition](https://www.ciscopress.com/store/ccnp-enterprise-advanced-routing-enarsi-300-410-official-9780138217525) · `9780138217525` | 2023 | Cisco Press | OSPF, EIGRP, BGP, redistribution, route policy, VPN concepts and troubleshooting. Use lab-led, not exam memorization. |
| B18 · Deep | [Routing TCP/IP, Volume I, 2nd Edition](https://www.ciscopress.com/store/routing-tcp-ip-volume-i-9781587052927) · `9781587052927` | Oct 2005 | Jeff Doyle & Jennifer DeHaven Carroll · Cisco Press | IGP mechanics, OSPF, IS-IS, convergence, route redistribution. Classic reference; use current implementation docs for modern platforms. |
| B19 · Deep | [Routing TCP/IP, Volume II, 2nd Edition](https://www.ciscopress.com/store/routing-tcp-ip-volume-ii-ccie-professional-development-9780134192789) · `9780134192789` | Sep 2016 | Jeff Doyle · Cisco Press | BGP, path selection, policy and multicast. Read relevant chapters; pair with topology tests. |
| B20 · Deep | [Troubleshooting BGP: A Practical Guide to Understanding and Troubleshooting BGP](https://www.ciscopress.com/store/troubleshooting-bgp-a-practical-guide-to-understanding-9781587144646?w_ptgrevartcl=BGP+Fundamentals_2756480) · `9781587144646` | 2016 | Cisco Press | BGP session faults, path policy, troubleshooting workflows. Keep as deep fault-isolation reference. |
| B21 · Reference | [OSPF Network Design Solutions, 2nd Edition](https://www.ciscopress.com/store/ospf-network-design-solutions-9781587050329) · `9781587050329` | Apr 2003 | Cisco Press | Design logic, hierarchies and area considerations. Legacy classic; not a current platform deployment manual. |
| B22 · Deep | [Computer Networking Problems and Solutions](https://www.oreilly.com/library/view/computer-networking-problems/9780134762814/) · `9780134762814` | Dec 2017 | Russ White & Ethan Banks · Addison-Wesley | Control plane, graph theory, forwarding, routing architecture, design problems. Useful architect-level synthesis after core foundations. |

**Courses and guided learning**

| ID / priority | Provider / resource | Version / length where known | Access type | Study focus |
|---|---|---|---|---|
| C06 · Core | CBT Nuggets · [Cisco CCNA (200-301)](https://www.cbtnuggets.com/it-training/cisco/ccna) | v2 course; 56h, 43 labs; exam v2 scheduled Feb 2027 | Subscription | Foundation diagnostic; select switching and routing topics, not entire course |
| C07 · Core | INE · [Cisco CCNP Enterprise ENCOR learning path](https://ine.com/newsroom/ine-launches-fully-revamped-cisco-ccnp-enterprise-encor-v12-learning-path-for-certification-success) | v1.2; refreshed Apr 2026; nearly 200h, 116 labs | Subscription | Primary advanced path: choose relevant lessons and labs |
| C08 · Alternative | CBT Nuggets · [Cisco CCNP Enterprise Core (350-401 ENCOR)](https://www.cbtnuggets.com/it-training/cisco/ccnp-enterprise-core) | v1.2; 67h, 37 labs | Subscription | Concise alternative to INE, not additional mandatory viewing |
| C09 · Core | CBT Nuggets · [Cisco CCNP Enterprise Advanced Routing (300-410 ENARSI)](https://www.cbtnuggets.com/it-training/cisco/ccnp-enterprise-routing) | 300-410 | Subscription | Route filtering, redistribution, OSPF, BGP, troubleshooting |
| C10 · Deep | NetworkLessons · [BGP lessons](https://networklessons.com/bgp) | Current online course | Mixed access | Policy, attributes, path selection, route reflection; configuration examples |
| C11 · Deep | INE · [40 Weeks to CCIE — Enterprise Infrastructure training guide](https://ine.com/newsroom/40-weeks-to-ccie-ine-releases-guide-to-achieving-leading-network-certification) | 40-week provider path | Subscription | Post-first-pass specialist path; not a 24-week completion target |
| C44 · Alternative | Jeremy’s IT Lab · [CCNA course and lab resources](https://www.jeremysitlab.com/ccna-resources/) | Compare against current exam objectives | Free YouTube option; paid alternatives optional | CCNA foundation remediation, Packet Tracer labs, active recall; substitute for CBT CCNA if needed. |

**Standards / documentation / labs**

| ID | Reference | Version | Focus |
|---|---|---|---|
| R08 | [FRRouting · FRRouting User Guide](https://docs.frrouting.org/en/latest/index.html) | Version matched to lab | Open routing lab reference, OSPF, BGP, IS-IS, EVPN; feature support varies |

### Multicast & QoS

**Books**

| ID / priority | Title / edition / source | Published | Author / publisher | Focus and use |
|---|---|---|---|---|
| B23 · Deep | [IP Multicast, Volume I: Cisco IP Multicast Networking](https://www.ciscopress.com/store/ip-multicast-volume-i-cisco-ip-multicast-networking-9780134399614) · `9780134399614` | 2016 | Cisco Press | IGMP, PIM, RPF, trees and troubleshooting. Core multicast reference paired with labs. |
| B24 · Reference | [IP Multicast, Volume II: Advanced Multicast Concepts and Large-Scale Multicast Design](https://www.ciscopress.com/store/ip-multicast-volume-ii-advanced-multicast-concepts-9780133784947) · `9780133784947` | 2018 | Cisco Press | Advanced multicast architectures and large networks. Only after Volume I concepts and labs. |
| B25 · Deep | [End-to-End QoS Network Design: Quality of Service for Rich-Media & Cloud Networks, 2nd Edition](https://www.ciscopress.com/store/end-to-end-qos-network-design-quality-of-service-for-9780133116106) · `9780133116106` | 2013 | Cisco Press | Classification, marking, queues, congestion, traffic policing and shaping. Principles remain useful; validate hardware/platform limits today. |

**Courses and guided learning**

| ID / priority | Provider / resource | Version / length where known | Access type | Study focus |
|---|---|---|---|---|
| C12 · Core | INE · [ENCOR learning path — multicast and QoS selected lessons](https://ine.com/newsroom/ine-launches-fully-revamped-cisco-ccnp-enterprise-encor-v12-learning-path-for-certification-success) | v1.2 | Subscription | IGMP, PIM, RP and queueing; build and troubleshoot multicast lab |

### MPLS & service provider

**Books**

| ID / priority | Title / edition / source | Published | Author / publisher | Focus and use |
|---|---|---|---|---|
| B26 · Core | [MPLS Fundamentals](https://www.ciscopress.com/store/mpls-fundamentals-9781587053191) · `9781587053191` | 2006 original | Luc De Ghein · Cisco Press | Labels, forwarding, LDP, VPN architecture. Classic foundation, not a new 2016 edition; pair with 2024 books. |
| B27 · Core | [Segment Routing in MPLS Networks](https://www.oreilly.com/library/view/segment-routing-in/9781836203216/) · `9781836203216` | Nov 2024 | Hemant Sharma · Packt | MPLS/LDP recap, SR-MPLS, interworking and lab verification. Efficient practical starting point. |
| B28 · Deep | [Segment Routing for Service Provider and Enterprise Networks](https://www.oreilly.com/library/view/segment-routing-for/9780138231248/) · `9780138231248` | Nov 2024 | Florian Deragisch, Leonir Hoxha, Rene Minder, Matthys Rabe & Kateel Vijayananda · Cisco Press | SR-MPLS/SRv6, service design, traffic engineering and migration. Use selected chapters from 1,253-page reference. |

**Courses and guided learning**

| ID / priority | Provider / resource | Version / length where known | Access type | Study focus |
|---|---|---|---|---|
| C13 · Core | Orhan Ergun · [Self-paced Segment Routing Training](https://orhanergun.net/courses/self-paced-sr-training) | 11h 25m; 28 lectures | Paid course | SR-MPLS, SID, TI-LFA, traffic engineering |
| C14 · Deep | Orhan Ergun · [Self-paced Service Provider Training](https://orhanergun.net/courses/self-paced-serviceprovider-training) | 6h 16m; 30 lectures | Paid course | SP architecture and transport; pair with MPLS L3VPN practice |

**Standards / documentation / labs**

| ID | Reference | Version | Focus |
|---|---|---|---|
| R02 | [RFC 8402 · Segment Routing Architecture](https://www.rfc-editor.org/rfc/rfc8402) | 2018 | Architectural terminology and segment types |
| R03 | [RFC 9256 · Segment Routing Policy Architecture](https://www.rfc-editor.org/rfc/rfc9256) | 2022 | Candidate paths, constraints and SR policy |

### Wireless & 5G

**Books**

| ID / priority | Title / edition / source | Published | Author / publisher | Focus and use |
|---|---|---|---|---|
| B29 · Core | [CWNA-110 Study and Reference Guide: Digital Edition](https://www.cwnp.com/product/cwnadigitalstudyguide110de/) | 2026 syllabus | CWNP | RF, standards, Wi-Fi architecture, WLAN planning and security. Current foundation; replaces old CWNA-108/109 as primary. |
| B30 · Core | [Wi-Fi 7 In Depth: Your guide to mastering Wi-Fi 7, the 802.11be protocol, and their deployment](https://www.oreilly.com/library/view/wi-fi-7-in/9780135323519/) · `9780135323519` | Nov 2024 | Jerome Henry et al. · Cisco Press | Wi-Fi 7 features, RF and deployment/capacity considerations. Use after CWNA foundation. |
| B31 · Deep | [CWDP-305 Study and Reference Guide](https://www.cwnp.com/cwdp305sg/) | 2024 syllabus | CWNP | Discovery, predictive/active/passive surveys, capacity and validation. For design portfolio. |
| B32 · Reference | [5G Technology: 3GPP Evolution to 5G-Advanced, 2nd Edition](https://www.wiley.com/en-us/5g-technology-3gpp-evolution-to-5g-advanced-2nd-edition-p-9781119816089) · `9781119816089` | 2024 | Wiley | Radio/core evolution, 5G Advanced, use cases and architecture. Read only private-network, radio and architecture sections relevant to enterprise. |

**Courses and guided learning**

| ID / priority | Provider / resource | Version / length where known | Access type | Study focus |
|---|---|---|---|---|
| C15 · Core | CWNP · [CWNA-110 video training](https://www.cwnp.com/products/cwnaelearning110/) | CWNA-110 | Paid training | RF, WLAN standards, channels, frame types, survey methodology |
| C16 · Deep | CWNP · [CWDP-305 eLearning](https://www.cwnp.com/cwdpelearning305/) | CWDP-305 objectives | Paid training | Capacity design, survey reports, roaming and RF design |
| C17 · Deep | CWNP · [CWAP-405 certification and training](https://www.cwnp.com/cwap/) | CWAP-405 | Official certification resources | Protocol analysis, troubleshooting; use capture files |
| C18 · Deep | CWNP · [CWSP-208 certification and training](https://www.cwnp.com/cwsp/) | CWSP-208 | Official certification resources | 802.1X, EAP, WPA3, enterprise WLAN security |

### SD-WAN, SD-LAN & SASE

**Books**

| ID / priority | Title / edition / source | Published | Author / publisher | Focus and use |
|---|---|---|---|---|
| B33 · Core | [Software-Defined Wide Area Network Architectures and Technologies](https://www.routledge.com/Software-Defined-Wide-Area-Network-Architectures-and-Technologies/Sheng-Bai-Sun/p/book/9780367699673) · `9780367699673` | 2021 | Cheng Sheng, Jie Bai & Qi Sun · Routledge | Underlay/overlay, control/management, service design. Use MEF 70.2 as vendor-neutral service baseline. |
| B34 · Core | [Cisco Catalyst SD-WAN: Design, Deploy and Secure your WAN, 2nd Edition](https://www.oreilly.com/library/view/cisco-catalyst-sd-wan/9780138313876/) · `9780138313876` | Oct 2024 | Anastasiya Volkova, Osvaldo Tovar, Constantin Mohorea & Dustin Schuemann · Cisco Press | Topology, control/data plane, policies, high availability, migration. Replaces first-edition Cisco SD-WAN as core. |
| B35 · Core | [SSE, SASE, and Zero Trust: Mastering Security Beyond Borders with Next-Gen Edge Technologies](https://www.oreilly.com/library/view/sse-sase-and/9780138344931/) · `9780138344931` | Mar 2026 | Gustavo Medina, Oscar Ramirez & Ryan Shoemaker · Cisco Press | Identity, SSE/SASE components, zero trust integration and use cases. Primary recent reference; pair with Mplify and NIST standards. |
| B36 · Deep | [Cisco Software-Defined Access](https://www.oreilly.com/library/view/cisco-software-defined-access/9780136448341/) · `9780136448341` | 2020 | Cisco Press | Fabric, access segmentation, LISP, VXLAN, policy and management. Check current Catalyst Center docs for implementation. |

**Courses and guided learning**

| ID / priority | Provider / resource | Version / length where known | Access type | Study focus |
|---|---|---|---|---|
| C19 · Core | CBT Nuggets · [Cisco Enterprise SD-WAN (300-415 ENSDWI)](https://www.cbtnuggets.com/it-training/cisco/ensdwi-300-415) | v1.2 | Subscription | Underlay/overlay, control planes, policy, HA, segmentation |
| C20 · Deep | Fortinet · [Fortinet Training Institute — SD-WAN core and enterprise](https://training.fortinet.com/) | Current course catalog | Official training; access varies | Vendor comparison, application SLA, multipath and troubleshooting |
| C21 · Deep | Fortinet · [FortiSASE training](https://training.fortinet.com/) | Current catalog | Official training; access varies | Secure edge deployment; compare with Cisco and vendor-neutral standards |

**Standards / documentation / labs**

| ID | Reference | Version | Focus |
|---|---|---|---|
| R04 | [MEF 70.2 · SD-WAN Service Attributes and Service Framework](https://www.mplify.net/resources/mef-70-2-sd-wan-service-attributes-and-service-framework/) | 2023 | Vendor-neutral service attributes, SLAs and RFP requirements |
| R05 | [Mplify 117.1 · SASE Service Attributes and Service Framework Revision](https://www.mplify.net/resources/mplify-117-1-sase-service-attributes-and-service-framework-revision/) | Rev. 117.1 | SASE boundaries and procurement terminology |
| R06 | [Mplify 169 · Security Service Edge Framework](https://www.mplify.net/resources/mplify-169-security-service-edge-framework/) | Feb 2026 | SSE functions and use cases; vendor-neutral evaluation |
| R07 | [NIST SP 800-207 · Zero Trust Architecture](https://csrc.nist.gov/pubs/sp/800/207/final) | 2020 | Zero trust principles and logical components |

### Servers & operating systems

**Books**

| ID / priority | Title / edition / source | Published | Author / publisher | Focus and use |
|---|---|---|---|---|
| B37 · Core | [How Linux Works, 3rd Edition](https://www.oreilly.com/library/view/how-linux-works/9781098128913/) · `9781098128913` | 2021 | Brian Ward · No Starch Press | Boot, kernel, processes, systemd, disks, networking and administration. Primary Linux foundation; practice on local Linux VM. |
| B38 · Deep | [Modern Operating Systems, 5th Edition](https://www.pearson.com/en-us/subject-catalog/p/Tanenbaum-Modern-Operating-Systems-RENTAL-EDITION-5th-Edition/P200000003295?view=educator%2F1000) | 2022 publication / 2023 edition | Andrew Tanenbaum & Herbert Bos · Pearson | Processes, memory, filesystem, virtualization, distributed OS concepts. Target architecture foundations rather than full textbook. |
| B39 · Core | [Systems Performance, 2nd Edition](https://www.oreilly.com/library/view/systems-performance-2nd/9780136821694/) · `9780136821694` | Dec 2020 | Brendan Gregg · Addison-Wesley | CPU, memory, disk, network, methodology, metrics and bottlenecks. Essential troubleshooting reference; focus on evidence rather than exhaustive tools. |
| B40 · Deep | [Mastering Windows Server 2025](https://www.packtpub.com/en-in/product/mastering-windows-server-2025-9781837029907) · `9781837029907` | 2025 · Fifth Edition | Packt | AD, DNS, server roles, security, storage and hybrid operations. Current server product, use in a permitted VM lab. |

**Courses and guided learning**

| ID / priority | Provider / resource | Version / length where known | Access type | Study focus |
|---|---|---|---|---|
| C22 · Core | Linux Foundation · [Introduction to Linux (LFS101)](https://training.linuxfoundation.org/training/introduction-to-linux/) | Current | Free audit/official access may vary | Linux CLI, filesystem, processes, networking, security |
| C23 · Deep | Linux Foundation · [Linux System Administration (LFS207)](https://training.linuxfoundation.org/training/linux-system-administration-lfs207/) | Current | Paid training | Systemd, users, permissions, logs, services, troubleshooting |
| C24 · Core | Microsoft Learn · [Windows Server hybrid administrator training](https://learn.microsoft.com/en-us/credentials/certifications/exams/az-802/) | AZ-802 | Official self-paced; sandbox access varies | AD DS, DNS, DHCP, Windows Server security and hybrid administration |

### Virtualization & HCI

**Books**

| ID / priority | Title / edition / source | Published | Author / publisher | Focus and use |
|---|---|---|---|---|
| B41 · Core | [Virtualization Essentials, 3rd Edition](https://www.oreilly.com/library/view/virtualization-essentials-3rd/9781394181568/) · `9781394181568` | 2023 | Matthew Portnoy · Wiley | Hypervisors, CPU/memory/storage/network virtualization and VM sizing. Vendor-neutral principles, product examples. |
| B42 · Deep | [LPIC-3 Virtualization and Containerization Study Guide: Certification Companion for the LPIC-3 305 Exam](https://www.oreilly.com/library/view/lpic-3-virtualization-and/9798868810800/) · `9798868810800` | 2024 | Antonio Vazquez · Apress | KVM, Xen, Proxmox, Open vSwitch and containers. Use open-source alternatives for practice. |
| B43 · Reference | [VCP-DCV for vSphere 8.x Cert Guide, 5th Edition](https://www.pearsonitcertification.com/store/vcp-dcv-for-vsphere-8.x-cert-guide-9780138169886) · `9780138169886` | 2023 | Pearson IT Certification | vSphere 8 architecture, networking, compute/storage, HA and operations. Use for vSphere 8 estates only; verify current VCF capabilities using official source. |

**Courses and guided learning**

| ID / priority | Provider / resource | Version / length where known | Access type | Study focus |
|---|---|---|---|---|
| C25 · Core | CBT Nuggets · [VMware vSphere Foundation Administrator](https://www.cbtnuggets.com/it-training/vmware/vcp-vvf-administrator) | VVF administrator | Subscription | Hypervisor, virtual networking, storage, clusters; complement current version docs |
| C26 · Deep | Proxmox · [Proxmox VE official training](https://www.proxmox.com/en/services/training) | Current catalog | Official training | KVM, LXC, clusters, backup and HA; practical open ecosystem |
| C27 · Reference | Broadcom · [VMware Cloud Foundation official education](https://www.broadcom.com/support/education/vmware) | Current VCF training | Official catalog | Check current product version and entitlement before enrolling |

### Storage & DR

**Books**

| ID / priority | Title / edition / source | Published | Author / publisher | Focus and use |
|---|---|---|---|---|
| B44 · Core | [Data Storage Architectures and Technologies](https://link.springer.com/book/10.1007/978-981-97-3534-1) · `9789819735341` | Aug 2024 | Jiwu Shu · Springer | Storage layers, distributed/storage systems, media and architectures. Core conceptual foundation; SNIA webcasts for practice. |
| B45 · Reference | [Storage Networking Protocol Fundamentals](https://www.oreilly.com/library/view/storage-networking-protocol/1587051605/) · `1587051605` | 2006 | James Long · Cisco Press | SCSI, Fibre Channel, iSCSI, SAN concepts. Classic; supplement with SNIA current NVMe-oF, object and data protection. |

**Courses and guided learning**

| ID / priority | Provider / resource | Version / length where known | Access type | Study focus |
|---|---|---|---|---|
| C28 · Core | SNIA · [Everything You Wanted to Know About Storage — Geek Out on Storage Basics](https://www.snia.org/geekout/everything-you-wanted-to-know) | Webcast series | Public webcast | Block, file, object, RAID, NVMe, SAN/NAS and performance |

### Database infrastructure

**Books**

| ID / priority | Title / edition / source | Published | Author / publisher | Focus and use |
|---|---|---|---|---|
| B46 · Core | [Designing Data-Intensive Applications, 2nd Edition](https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/) · `9781098119058` | Feb 2026 | Martin Kleppmann & Chris Riccomini · O'Reilly Media | Data system trade-offs, models, replication, partitioning, consistency, reliability. Priority architecture text; relevant chapters plus database lab. |
| B47 · Core | [Learn PostgreSQL, Second Edition](https://www.oreilly.com/library/view/learn-postgresql/9781837635641/) · `9781837635641` | Oct 2023 | Luca Ferrari & Enrico Pirozzi · Packt | Database administration, SQL essentials, indexing, backup/recovery and replication. Pair with current PostgreSQL docs; avoid upcoming unreleased books. |

**Courses and guided learning**

| ID / priority | Provider / resource | Version / length where known | Access type | Study focus |
|---|---|---|---|---|
| C29 · Core | PostgreSQL · [PostgreSQL official tutorial and documentation](https://www.postgresql.org/docs/current/tutorial.html) | Current stable documentation | Free official docs / tutorial | SQL, data model, queries and transactions; extend to backup, replication |
| C30 · Deep | Microsoft Learn · [Explore fundamental relational data concepts](https://learn.microsoft.com/en-us/training/modules/explore-relational-data-offerings/) | 37-minute guided module | Official self-paced | Relational concepts, database selection, workloads |

### UC & Voice

**Books**

| ID / priority | Title / edition / source | Published | Author / publisher | Focus and use |
|---|---|---|---|---|
| B48 · Core | [SIP: Understanding the Session Initiation Protocol, Fourth Edition](https://uk.artechhouse.com/SIP-Understanding-the-Session-Initiation-Protocol-Fourth-Edition-P1758.aspx) · `9781608078646` | 2015 copyright | Alan B. Johnston · Artech House | SIP signaling, SDP, registration, dialogs, call flows, interworking. Protocol classic; update with current security and product documents. |
| B49 · Reference | [SIP Trunking](https://www.ciscopress.com/store/sip-trunking-9781587059469) · `9781587059469` | 2010 | Cisco Press | SBC, SIP trunk design, deployment trade-offs. Older product details; conceptual reference only. |
| B50 · Deep | [MS-700 Managing Microsoft Teams Exam Guide, Third Edition](https://www.oreilly.com/library/view/ms-700-managing-microsoft/9781835883945/) · `9781835883945` | Aug 2024 | Nate Chamberlain & Peter Rising · Packt | Teams administration, architecture and operational considerations. Use official MS-721 learning for Teams Phone/SBC design. |

**Courses and guided learning**

| ID / priority | Provider / resource | Version / length where known | Access type | Study focus |
|---|---|---|---|---|
| C31 · Core | CBT Nuggets · [Cisco Collaboration Core (350-801 CLCOR)](https://www.cbtnuggets.com/it-training/cisco/ccnp-collaboration-core) | v2 | Subscription | SIP, RTP, dial plans, codecs, QoS, collaboration architecture |
| C32 · Core | Microsoft Learn · [Plan and configure Teams Phone](https://learn.microsoft.com/en-us/training/paths/plan-configure-teams-voice/) | Current Microsoft learning path | Official self-paced | Calling plans, SBC, direct routing and enterprise voice |
| C33 · Deep | The SIP School · [SIP School Certified Associate (SSCA)](https://www.thesipschool.com/) | Current program | Paid training | Deep SIP signaling and real-world interoperability |

### Data center

**Books**

| ID / priority | Title / edition / source | Published | Author / publisher | Focus and use |
|---|---|---|---|---|
| B51 · Core | [Cloud Native Data Center Networking](https://www.oreilly.com/library/view/cloud-native-data/9781492045595/) · `9781492045595` | Nov 2019 | Dinesh G. Dutt · O'Reilly Media | Clos, leaf-spine, BGP, EVPN, VXLAN, performance and container networking. High-value conceptual design text; current implementations/docs supplement. |
| B52 · Deep | [Building Data Centers with VXLAN BGP EVPN: A Cisco NX-OS Perspective](https://www.ciscopress.com/store/building-data-centers-with-vxlan-bgp-evpn-a-cisco-nx-9780134514901) · `9780134514901` | 2017 | Cisco Press | EVPN route types, VTEPs, overlays, multi-tenancy. Keep as Cisco design reference; contemporary product doc needed. |
| B53 · Core | [Deploying Juniper Data Centers with EVPN VXLAN](https://www.oreilly.com/library/view/deploying-juniper-data/9780138225438/) · `9780138225438` | May 2024 | Aninda Chatterjee · Pearson | Modern fabric underlay, overlays, EVPN operational deployment. Alternative OEM implementation; enhances multi-vendor perspective. |
| B54 · Deep | [Mastering Advanced Juniper Data Centers](https://www.oreilly.com/library/view/mastering-advanced-juniper/9780135336311/) · `9780135336311` | May 2026 | Aninda Chatterjee · Pearson | Advanced fabrics, multi-vendor considerations and newer data-center workloads. Use after 2024 foundational book; not a replacement for protocol basics. |
| B55 · Reference | [CCNP and CCIE Data Center Core DCCOR 350-601 Official Cert Guide, 2nd Edition](https://www.ciscopress.com/store/ccnp-and-ccie-data-center-core-dccor-350-601-official-9780138228088?w_ptgrevartcl=Implementing+Data+Center+Overlay+Protocols_3192411) · `9780138228088` | 2024 | Cisco Press | Networking, compute, storage and automation. Version-aligned current training takes precedence. |
| B56 · Reference | [Data Center Handbook, 2nd Edition](https://www.oreilly.com/library/view/data-center-handbook/9781119597506/) · `9781119597506` | May 2021 | Hwaiyu Geng · Wiley | Physical DC, power/cooling, facilities, availability and management. For HLD/customer discovery, not protocol configuration. |

**Courses and guided learning**

| ID / priority | Provider / resource | Version / length where known | Access type | Study focus |
|---|---|---|---|---|
| C34 · Core | CBT Nuggets · [Cisco CCNP Data Center Core (350-601 DCCOR)](https://www.cbtnuggets.com/it-training/cisco/ccnp-data-center-core) | v1.2 | Subscription | Leaf-spine, switching, VXLAN/EVPN, storage networking |
| C35 · Core | Orhan Ergun · [EVPN-VXLAN Training (Toni Pasanen)](https://orhanergun.net/courses/self-paced-evpn-vxlan-training) | Self-paced | Paid course | BGP EVPN route types, VXLAN overlay, multihoming, troubleshooting |
| C36 · Deep | ipSpace · [Webinars and data center networking courses](https://www.ipspace.net/Webinars/) | Topic-specific sessions | Mixed access | Vendor-neutral fabric design, operational tradeoffs and failure domains |

### Hybrid cloud & system design

**Books**

| ID / priority | Title / edition / source | Published | Author / publisher | Focus and use |
|---|---|---|---|---|
| B57 · Core | [Cloud Networking and Resilience: Designing Scalable, Fault-Tolerant, and Highly-Available Cloud Network Architectures](https://www.oreilly.com/library/view/cloud-networking-and/9798868824364/) · `9798868824364` | May 2026 | Cristian Critelli · Apress | DNS, cloud routing, service connectivity, availability, resilience, DR. Transfer concepts to Azure/GCP with official guides. |
| B58 · Deep | [Enterprise Cloud Strategy and Architecture in the Age of AI: Timeless Principles and Practical Frameworks for Architects and Technology Leaders](https://www.oreilly.com/library/view/enterprise-cloud-strategy/9798868826160/) · `9798868826160` | Oct 2026 | Sanjay Narang · Apress | Multicloud decisions, operating model, architecture, workload placement. Study in separate cloud track as appropriate. |

**Courses and guided learning**

| ID / priority | Provider / resource | Version / length where known | Access type | Study focus |
|---|---|---|---|---|
| C37 · Core | Microsoft Learn · [Azure Network Engineer Associate learning material](https://learn.microsoft.com/en-us/credentials/certifications/exams/az-700/) | AZ-700 | Official self-paced | VNet, ExpressRoute, VPN, private endpoints, traffic distribution |
| C38 · Core | AWS Skill Builder · [AWS Certified Advanced Networking – Specialty learning plan](https://aws.amazon.com/certification/certified-advanced-networking-specialty/) | ANS-C01; confirm latest exam guide | Official courses; mixed access | VPC, Transit Gateway, Direct Connect, routing, DNS, hybrid |

### Automation, reliability & cloud-native

**Books**

| ID / priority | Title / edition / source | Published | Author / publisher | Focus and use |
|---|---|---|---|---|
| B59 · Core | [Network Programmability and Automation, 2nd Edition](https://www.oreilly.com/library/view/network-programmability-and/9781098110826/) · `9781098110826` | Aug 2023 | Matt Oswalt, Christian Adell, Scott S. Lowe & Jason Edelman · O'Reilly Media | Python, Git, APIs, data models, Ansible, Nornir, Terraform, CI. Build a version-controlled configuration lab. |
| B60 · Deep | [Infrastructure as Code, 3rd Edition](https://www.oreilly.com/library/view/infrastructure-as-code/9781098150341/) · `9781098150341` | Mar 2025 | Kief Morris · O'Reilly Media | Declarative infrastructure, environments, testing, delivery and drift. Practice without paid cloud where possible. |
| B61 · Deep | [Networking and Kubernetes](https://www.oreilly.com/library/view/networking-and-kubernetes/9781492081647/) · `9781492081647` | Sep 2021 | James Strong & Vallery Lancey · O'Reilly Media | Container networking, CNI, Services, ingress and cloud networking. Use current Kubernetes/CNI docs for specifics. |
| B62 · Core | [Site Reliability Engineering, 2nd Edition](https://www.oreilly.com/library/view/site-reliability-engineering/9798341607675/) · `9798341607675` | Sep 2026 | Betsy Beyer et al. · O'Reilly Media | SLOs, incident response, monitoring, capacity and reliability governance. Use selected sections for operations architecture. |

**Courses and guided learning**

| ID / priority | Provider / resource | Version / length where known | Access type | Study focus |
|---|---|---|---|---|
| C39 · Core | Cisco DevNet · [Learning Labs](https://developer.cisco.com/learning/) | Current lab catalog | Official learning labs; login may be needed | RESTCONF, NETCONF, APIs, YANG, Python |
| C40 · Core | Linux Foundation · [Kubernetes and Cloud Native Essentials (LFS250)](https://training.linuxfoundation.org/training/kubernetes-and-cloud-native-essentials-lfs250/) | Current training | Official paid course | Container fundamentals, Kubernetes networking and orchestration |
| C41 · Deep | HashiCorp · [Terraform tutorials](https://developer.hashicorp.com/terraform/tutorials) | Current | Free official tutorials; commercial infrastructure costs may apply | State, modules, IaC workflow, plan/apply and safe change |
| C42 · Deep | Cisco U. · [Designing and Implementing Enterprise Network Assurance](https://u.cisco.com/) | v1.1; 2026 update | Official course; access varies | Network assurance, telemetry, fault detection and correlation |
| C43 · Deep | Google Skills · [SRE culture and reliability learning](https://www.skills.google/) | Current | Official training; access varies | SLI, SLO, error budgets, incident response and postmortems |

**Standards / documentation / labs**

| ID | Reference | Version | Focus |
|---|---|---|---|
| R09 | [Containerlab · Containerlab Quickstart](https://containerlab.dev/quickstart/) | Current | Topology automation and lab reproducibility; licensed NOS images may be needed |

## Important update and scope notes

- Cisco CCNA v2 exam is scheduled for February 3, 2027; current course refresh and existing 2024 books need objective-level mapping before using for that exam. Current ENCOR v1.2 content should complement existing 2nd edition guide.
- CWNA-110 is the current reference syllabus selected; CWDP-305, CWAP-405 and CWSP-208 are specialist tracks, not prerequisites to finish in one week.
- PostgreSQL: use published Learn PostgreSQL 2e plus current official docs; a pre-announced future edition should not be counted as available now.
- Current VCF/vSphere deployment guidance overrides dated platform-specific books, and the vSphere 8.x study guide is not a VCF 9 guide.
- Older protocol/design books are paired with modern standards, documentation and labs; memorize neither outdated vendor CLI nor exam trivia.

## Suggested portal integration after owner review

Keep existing IDs, progress, notes and backups untouched. Add a resource metadata layer instead of duplicating existing entries: catalog ID, matched existing ID, domain/subtopic, foundation/advanced, priority, provider, checked-on, year/version, ISBN/catalog ID (where known), source URL, access type, estimated *selected* study minutes, exact modules/chapters, prerequisite, linked weekly outcome/lab, test and evidence. Add separate 'primary/alternative' and 'current/legacy/reference' filters. Audit title matches manually, including edition changes, before relinking any old resource. Keep the current resource database unchanged until scope and subscriptions are approved.

The companion CSV is for planning/import mapping only; it is **not** a production data import. IDs B/C/R belong exclusively to this staged catalog.
