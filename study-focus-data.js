/* Study recommendations, 29 Dec 2026. Identifiers and locator facts verified against public TOCs/outlines; topic descriptions are our own summaries. No textbook content or private syllabus reproduced. */
const FOCUS_CHECKED='2026-12-29';
const focusBlock=(id,priority,locator,topic,extent='')=>({id,priority,locator,topic,extent});
const F=(source,blocks)=>({source,blocks});
const focusB=focusBlock;
const FOCUS_VERIFIED={
 B03:F('https://www.oreilly.com/library/view/the-art-of/9780133259223/',[
 focusB('a','must','Ch. 1–3','Translate business goals into requirements; change management and operational design'),
 focusB('b','must','Ch. 6–9','Modular design, failure containment and security'),
 focusB('c','must','Ch. 10, 13–14','Design validation, routing decisions and complexity trade-offs'),
 focusB('d','review','Ch. 4–5, 11–12','Models and supporting design details'),
 focusB('e','review','Ch. 15–18','Mobility, cloud, SDN and data center design; validate modern products separately')]),
 B07:F('https://www.pearson.com/en-us/pearsonplus/p/9780135415603',[
 focusB('a','must','Ch. 1','Packet switching, delay, loss, throughput and encapsulation'),
 focusB('b','must','Ch. 2–3','HTTP/QUIC, DNS, sockets, UDP/TCP, reliability and congestion'),
 focusB('c','must','Ch. 4–6','Forwarding, routing control plane, Ethernet and LANs'),
 focusB('d','review','Ch. 7–8','Wireless, mobile access and security; study in their dedicated weeks'),
 focusB('e','defer','Ch. 2 programming exercises','Defer coding exercises if you can explain application protocol traces; return for automation')]),
 B08:F('https://www.oreilly.com/library/view/tcp-ip-illustrated-volume/9780132808200/toc.xhtml',[
 focusB('a','must','Ch. 2–6, 8','IP addressing, Ethernet, ARP, IP, DHCP and ICMP'),
 focusB('b','must','Ch. 10–11','UDP, fragmentation and DNS'),
 focusB('c','must','Ch. 12–16','TCP behavior, sessions, retransmission, windows and congestion'),
 focusB('d','review','Ch. 7, 9, 17–18','NAT, multicast, keepalive and security; pair with contemporary RFCs'),
 focusB('e','defer','Front matter','Use as a protocol reference rather than cover-to-cover reading')]),
 B09:F('https://nostarch.com/download/PPA3_TOC.pdf',[
 focusB('a','must','Ch. 3–5','Capture, display filters, stream analysis and Wireshark statistics','pp. 37–102'),
 focusB('b','must','Ch. 7–8','ARP/IP/ICMP and TCP/UDP trace analysis','pp. 119–162'),
 focusB('c','must','Ch. 9 (selected)','DHCP, DNS and HTTP packet examples','pp. 163–186'),
 focusB('d','must','Ch. 10–11','Diagnose connectivity and latency from traces','pp. 199–256'),
 focusB('e','review','Ch. 6','CLI capture with tcpdump/TShark','pp. 103–118'),
 focusB('f','review','Ch. 12–13','Security and wireless traces in their dedicated weeks','Ch. 12 starts p. 257; Ch. 13 starts p. 295'),
 focusB('g','defer','Ch. 9 SMTP examples','Mail-focused inspection; defer unless UC/mail is part of the requirement','starts p. 187')]),
 B14:F('https://www.ciscopress.com/store/ccna-200-301-official-cert-guide-library-9780138221393',[
 focusB('a','must','Ch. 1–3, 5','TCP/IP, Ethernet, WAN routing and frame forwarding'),
 focusB('b','must','Ch. 8–10','VLANs, spanning tree, RSTP and LAG'),
 focusB('c','must','Ch. 11–15, 17','Subnet design, masks, static routes'),
 focusB('d','review','Ch. 4, 6–7, 16','CLI and basic device setup; use placement test first'),
 focusB('e','defer','Exam practice / final review','Only defer if configuration and troubleshooting foundations are demonstrated')]),
 B16:F('https://www.ciscopress.com/store/ccnp-and-ccie-enterprise-core-encor-350-401-official-9780138216764',[
 focusB('a','must','Ch. 1–6','Forwarding, STP variants, trunks, bundles and IP route selection'),
 focusB('b','must','Ch. 8–12','OSPF, OSPFv3, BGP and policy'),
 focusB('c','must','Ch. 13–16','Multicast, QoS, network services and overlays'),
 focusB('d','must','Ch. 22–24, 27–29','Enterprise architecture, fabrics, assurance, virtualization and programmability'),
 focusB('e','review','Ch. 7, 17–21, 25–26','EIGRP, wireless and security; revisit in corresponding technology tracks'),
 focusB('f','defer','Ch. 30–31','Exam-specific final preparation and update material; review if targeting the exam')]),
 B17:F('https://www.ciscopress.com/store/ccnp-enterprise-advanced-routing-enarsi-300-410-official-9780138217525',[
 focusB('a','must','Ch. 6–10','OSPF fundamentals, LSAs, areas, path choice and IPv4/IPv6 troubleshooting','pp. 222–425'),
 focusB('b','must','Ch. 11–14','BGP sessions, filtering, communities, selection and fault isolation','pp. 426–619'),
 focusB('c','must','Ch. 15–17','Route policy and redistribution; lab loops and failure conditions','pp. 620–723'),
 focusB('d','must','Ch. 18','VRF and MPLS L3VPN architecture','pp. 724–765'),
 focusB('e','review','Ch. 1–5','Addressing and EIGRP; test baseline before rereading','pp. 2–221'),
 focusB('f','review','Ch. 19–23','DMVPN, IPsec, ACLs, infrastructure hardening and operations','pp. 766–943'),
 focusB('g','defer','Ch. 24–25','Exam preparation/update notes, unless certifying','pp. 944–957')]),
 B27:F('https://www.oreilly.com/library/view/segment-routing-in/9781836203216/',[
 focusB('a','must','Ch. 1–4','MPLS labels and LDP baseline, SR-MPLS and coexistence'),
 focusB('b','must','Ch. 5–9','TI-LFA, protection paths and microloop avoidance'),
 focusB('c','review','Ch. 10–14','Node/shared-risk protection and path tie-break choices; advanced resilience'),
 focusB('d','defer','Repeated lab boilerplate','Do not repeat identical setup once baseline is saved; still test each failure condition')]),
 B30:F('https://www.oreilly.com/library/view/wi-fi-7-in/9780135323519/',[
 focusB('a','must','Ch. 1–4','RF foundations, Wi-Fi 6 constraints and 802.11be motivation'),
 focusB('b','must','Ch. 5–7','EHT PHY/MAC behavior and multi-link operation'),
 focusB('c','must','Ch. 8','Enterprise network planning, capacity and deployment'),
 focusB('d','review','Ch. 9','Forward-looking features; distinguish standards from shipping devices')]),
 B34:F('https://www.oreilly.com/library/view/cisco-catalyst-sd-wan/9780138313876/',[
 focusB('a','must','Ch. 1–3','Components, controller roles, control/data communication'),
 focusB('b','must','Ch. 5–9','Topology migration, centralized policy and application-aware steering'),
 focusB('c','must','Ch. 11, 14','Security, monitoring, failure diagnosis and operations'),
 focusB('d','review','Ch. 4, 10, 12–13','Provisioning, edge policy, cloud integration and programming'),
 focusB('e','defer','Appendix A','Certification-oriented answer review, not core design reading')]),
 B37:F('https://nostarch.com/download/samples/HLW3rd_DTOC.pdf',[
 focusB('a','must','Ch. 3–4','Devices, disks and filesystem architecture','Ch. 3 starts p. 47; Ch. 4 starts p. 69'),
 focusB('b','must','Ch. 5–7','Boot, systemd, logs, time, users and service recovery','Ch. 7: pp. 167–198'),
 focusB('c','must','Ch. 8–9','Process metrics, cgroups, Linux IP and routing','pp. 199–268'),
 focusB('d','must','Ch. 10, 17','Network services and VM/container architecture','Ch. 10 starts p. 269; Ch. 17 pp. 401–418'),
 focusB('e','review','Ch. 1–2, 11–13','Command fundamentals, scripting, transfer and environment'),
 focusB('f','defer','Ch. 14–16','Desktop/printing, developer tools and source builds; return for OS engineering','Ch. 15 starts p. 363; Ch. 16 starts p. 385')]),
 B46:F('https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/',[
 focusB('a','must','Ch. 1–2','Architectural trade-offs, latency, reliability, scalability and maintainability'),
 focusB('b','must','Ch. 4, 6–10','Storage engines, replication, partitioning, transactions, distributed faults and consensus'),
 focusB('c','review','Ch. 3, 5','Models and schema/data evolution'),
 focusB('d','defer','Ch. 11–14','Batch/stream processing and broader data-system issues; return for analytics architecture')]),
 B51:F('https://www.oreilly.com/library/view/cloud-native-data/9781492045595/ch07.html',[
 focusB('a','must','Ch. 1–2, 5–6','Why Clos, oversubscription, routing and virtual network design'),
 focusB('b','must','Ch. 8–9, 14–17','Multicast, border connectivity, BGP and EVPN fabric implementation'),
 focusB('c','must','Ch. 10–12, 18','Automation, observability, design validation'),
 focusB('d','review','Ch. 3–4, 7, 13','Disaggregation, NOS, container networking and OSPF deployment'),
 focusB('e','defer','Ch. 19','Closing commentary; prioritize design and lab evidence')]),
 B59:F('https://www.oreilly.com/library/view/network-programmability-and/9781098110826/',[
 focusB('a','must','Ch. 2–3, 5–6','Automation workflow, Linux environment and Python foundations'),
 focusB('b','must','Ch. 8–11','Data serialization/modeling, templates, APIs and Git'),
 focusB('c','must','Ch. 12–14','Automation tools, tests/CI and architecture'),
 focusB('d','review','Ch. 1, 4','Industry context and cloud; review prior experience'),
 focusB('e','defer','Ch. 7','Go language; defer unless your automation project requires Go')]),
 Z01:F('https://www.oreilly.com/library/view/zero-trust-networks/9781492096580/',[
 focusB('a','must','Ch. 1–4','Trust model, context and policy decisions'),
 focusB('b','must','Ch. 5–6, 8–9','Device/user identity, traffic protection, microsegmentation and migration'),
 focusB('c','must','Ch. 11','Standards and evaluation framework'),
 focusB('d','review','Ch. 7, 10, 12','Application supply chain, adversarial view and future concerns')]),
 C03:F('https://www.oreilly.com/videos/tcpip-fundamentals-livelessons/9780137658909/',[
 focusB('a','must','Lesson 3.1–3.4','TCP/IP protocol layers','4 clips · 25m 37s'),
 focusB('b','must','Lesson 5.1–5.3, 5.5','MAC/ARP principles and demonstration','4 clips · 30m 34s'),
 focusB('c','must','Lesson 6.1–6.2, 6.4–6.5, 6.7; Lesson 7','IPv4/CIDR, packet structure and IPv6','5 selected IPv4 clips + full IPv6 lesson (38m shown)'),
 focusB('d','must','Lesson 8.1–8.2, 8.4–8.5; 10.1–10.4; 11.1–11.5','ICMP, TCP, UDP and QUIC'),
 focusB('e','must','Lesson 12.1, 12.3–12.4, 12.6–12.9','DNS, DHCP, SNMP, HTTP(S) and trace demos','7 clips · 71m 16s'),
 focusB('f','review','Lessons 1–2, 9.1, 9.3–9.6','Fundamental checks and routing overview; deeper routing elsewhere'),
 focusB('g','defer','Lesson 4; 5.4; 6.3, 6.8; 9.2; 12.2, 12.5','PPP, RARP, classful history, old routing and FTP/mail unless required')]),
 C01:F('https://www.cbtnuggets.com/it-training/cisco/300-420-ensld',[
 focusB('a','must','Search skills: addressing; OSPF; IS-IS','Addressing and IGP design','1h 19m; 1h 4m; 1h 17m respectively'),
 focusB('b','must','Search skills: BGP design; BGP scalability','BGP topology/policy and scalability','1h; 1h 24m'),
 focusB('c','must','Search skills: campus high availability; campus L2; multicampus L3','Design resilient campus networks','1h 18m; 59m; 55m'),
 focusB('d','must','Search skills: WAN options; WAN HA; SD-WAN design','Transport selection and continuity','48m; 49m; 1h 3m'),
 focusB('e','must','Search skills: end-to-end QoS; multicast design','Service requirements and performance','1h; 1h 20m'),
 focusB('f','review','Search skills: BGP best path; SD-Access; YANG; telemetry','Deepen implementation in matching weeks'),
 focusB('g','defer','EIGRP design; exam practice','Defer EIGRP if your targets have no EIGRP; do not skip routing foundations')]),
 C09:F('https://www.cbtnuggets.com/it-training/cisco/ccnp-enterprise-routing',[
 focusB('a','must','Search skills: OSPFv4 network types; OSPFv4 areas; OSPF path preference','OSPF topology and path faults','54m; 1h 14m; 25m'),
 focusB('b','must','Search skills: BGP scalability; filtering; best path; common issues','BGP policy and troubleshooting','1h 24m; 1h 11m; 1h 10m; 35m'),
 focusB('c','must','Search skills: route manipulation; VRF-Lite; BFD','Policy, isolation and detection','1h 48m; 46m; 33m'),
 focusB('d','must','Search skills: MPLS operations; MPLS L3VPN','Label forwarding and VPN design','42m; 1h 56m'),
 focusB('e','review','Search skills: OSPFv6 and authentication; NetFlow; IP SLA; CoPP','IPv6, telemetry and hardening'),
 focusB('f','defer','EIGRP-only skills; DMVPN','Return for an EIGRP or DMVPN environment; do not omit IPv6, security or route policy')]),
 N10:F('https://cms.ipspace.net/bin/list?id=SDWAN',[
 focusB('a','must','Introduction: SD-WAN definition + reference design','Service architecture and why an overlay is needed','2 videos · 27:30'),
 focusB('b','must','Architecture: backend + CPE','Controller/management plane and branch edge','2 videos · 42:36'),
 focusB('c','must','Architecture: security + cloud/PoP integration','Secure transport, distributed security and cloud access','2 videos · 17:47'),
 focusB('d','review','Wrap-up / questions','Consolidate understanding','1 video · 6:59')]),
 N02:F('https://www.oreilly.com/videos/dns/9781836202059/',[
 focusB('a','must','Course Ch. 1–2','Query tools and host records','1h 4m; 1h 2m'),
 focusB('b','must','Course Ch. 4–6','Delegation, zones, replication','1h 28m; 1h 23m; 1h 56m'),
 focusB('c','must','Course Ch. 8–9','Linux authoritative and recursive resolver practice','1h 47m; 2h 9m'),
 focusB('d','review','Course Ch. 7','Windows DNS; important in AD environments','1h 38m'),
 focusB('e','defer','Course Ch. 3','Mail-specific records and services; return when designing mail','54m')]),
 C35:F('https://orhanergun.net/courses/self-paced-evpn-vxlan-training',[
 focusB('a','must','Modules 1–2','Overlay motivations and topology design'),
 focusB('b','must','Modules 3–4','BUM behavior and control/data-plane mechanics'),
 focusB('c','must','Modules 5–6','Compare vPC-based and ESI-based multihoming'),
 focusB('d','must','Modules 7–8','Firewall insertion and border design'),
 focusB('e','review','Course quiz','Confirm architecture understanding; build your own lab because configurations are not supplied by provider')]),
 B19:F('https://www.ciscopress.com/store/routing-tcp-ip-volume-ii-ccie-professional-development-9781587054709',[
 focusB('a','must','Ch. 1–3','Inter-domain routing fundamentals, BGP sessions and reachability','pp. 1–236'),
 focusB('b','must','Ch. 4–6','BGP policy, scale and MP-BGP','pp. 237–712'),
 focusB('c','review','Ch. 7–9','Multicast architecture, PIM and scaling','pp. 713–930'),
 focusB('d','defer','Ch. 10','NAT44 details; review when required for a migration','starts p. 931')]),
 B20:F('https://www.ciscopress.com/store/troubleshooting-bgp-a-practical-guide-to-understanding-9781587144646',[
 focusB('a','must','Ch. 1–3','BGP foundations, methodical diagnosis and session issues','pp. 1–144'),
 focusB('b','must','Ch. 4–5','Advertisement, policy, convergence and fault isolation','pp. 145–250'),
 focusB('c','must','Ch. 7–9','Scaling, edge design and route security','pp. 283–480'),
 focusB('d','review','Ch. 6, 10','Platform resource issues and VPN route behavior','Ch. 6 pp. 251–282; Ch. 10 starts p. 481'),
 focusB('e','defer','Repeated platform-specific commands','Skip memorization only; validate route and failure evidence on your lab NOS')]),
 B23:F('https://www.ciscopress.com/store/ip-multicast-volume-i-cisco-ip-multicast-networking-9780134399614',[
 focusB('a','must','Ch. 1–3','Multicast baseline, IGMP and L2/L3 forwarding','pp. 1–120'),
 focusB('b','must','Ch. 4–5','PIM, tree selection, deployment design','pp. 121–238'),
 focusB('c','must','Ch. 7','Operational visibility and troubleshooting','starts p. 283'),
 focusB('d','review','Ch. 6','IPv6 group delivery; required for IPv6 fabrics','pp. 239–282')]),
 B25:F('https://www.ciscopress.com/store/end-to-end-qos-network-design-quality-of-service-for-9780133116106',[
 focusB('a','must','Ch. 1–5','QoE and classification, marking, policing, shaping and queueing','pp. 1–98'),
 focusB('b','must','Ch. 10–13','Application requirements, QoS strategy, business case and campus design','pp. 163–246'),
 focusB('c','review','Ch. 6–7','Reservations and IPv6 QoS','pp. 99–116'),
 focusB('d','defer','Ch. 8–9, 14–15','Older media/application tooling and hardware-specific examples; validate current devices','Ch. 8–9 pp. 117–162; Ch. 14 starts p. 247; Ch. 15 starts p. 275')]),
 B36:F('https://www.oreilly.com/library/view/cisco-software-defined-access/9780136448341/',[
 focusB('a','must','Ch. 1–2, 4','Campus drivers, fabric and overlay principles'),
 focusB('b','must','Ch. 5–7','Identity, policy, troubleshooting and advanced fabric behavior'),
 focusB('c','review','Ch. 3, 8–9','Controller/assurance operation; translate DNA Center naming to current Catalyst Center'),
 focusB('d','defer','Repeated GUI workflows','Review only on a supported controller release; retain fabric fundamentals')]),
 B52:F('https://www.ciscopress.com/store/building-data-centers-with-vxlan-bgp-evpn-a-cisco-nx-9781587144677',[
 focusB('a','must','Ch. 2–4','EVPN and VXLAN foundations, packet forwarding and underlay','pp. 21–120'),
 focusB('b','must','Ch. 5–8','Tenant isolation, unicast/BUM, border routing','pp. 121–212'),
 focusB('c','must','Ch. 9–10','Multiple fabrics, DCI and service insertion','pp. 213–272'),
 focusB('d','review','Ch. 1, 11','Programmable fabric introduction and management','Ch. 1 pp. 1–20; Ch. 11 starts p. 273')]),
 C04:F('https://www.oreilly.com/videos/packet-analysis-fundamentals/0636920959205/',[
 focusB('a','must','Lessons 1.1–1.4','TCP handshake, capture file format, OSI and Wireshark'),
 focusB('b','must','Lessons 2.1–2.2, 3.2','Follow flows, command-line work and capture filters'),
 focusB('c','review','Lessons 2.3–2.4, 3.1','Application data examples, media and HTTP authentication; use only training captures'),
 focusB('d','defer','Lessons 3.3, 4.1–4.3','Security-specific analysis; return in the security study track')]),
 N07:F('https://www.oreilly.com/videos/kubernetes-step-by-step/9780135313022/',[
 focusB('a','must','Lessons 1–3','Container foundations and cloud orchestration','15m; 23m; 20m'),
 focusB('b','must','Lessons 4–6','Workload deployment, service access and storage','34m; 25m; 30m'),
 focusB('c','review','Lessons 7–8','Externalize configuration and microservice design','25m; 24m'),
 focusB('d','defer','Repeat setup only','Skip redundant installation if your sandbox works; verify commands against the Kubernetes version used')])
};
/* Guidance for resources where the accessible source did not expose a verified index: search terms, not assertions of chapter placement. */
const FOCUS_DOMAINS={
 'Architecture & presales':['Requirements, constraints, NFRs, decision records, HLD/LLD and acceptance','Defer certification format, sales scripts and already-mastered introductory terminology until a specific need.','Produce a requirements-to-design traceability matrix and two-option design with trade-offs.'],
 'TCP/IP & system design':['Packet path, headers, ARP/ND, IPv4/IPv6, DNS, HTTP/TLS and performance','Defer protocol history, obsolete mechanisms and duplicate configuration demonstrations only after packet-trace validation.','Explain one captured DNS lookup, TCP handshake and failure using a packet trace.'],
 'Routing & switching':['Forwarding, loop prevention, convergence, policy, redundancy and failure testing','Defer OEM CLI drills already demonstrated, exam trivia and legacy-only protocols not present in target networks.','Build redundant VLAN/IGP/BGP topology and verify convergence after loss of a link.'],
 'Multicast & QoS':['Group membership, RPF, distribution trees, marking, queueing and policing/shaping','Defer platform-specific queue limits and narrow legacy media examples until a customer design requires them.','Validate multicast receiver join and voice QoS under congestion.'],
 'MPLS & service provider':['Labels, control plane, VRF/RD/RT, traffic engineering, SR and protection','Defer obsolete service variants and vendor CLI repetitions; retain LDP basics for migration.','Trace labeled forwarding and document failure recovery in a small VPN/SR lab.'],
 'Wireless & 5G':['RF, channel reuse, roaming, authentication, capacity, survey, validation and radio/core architecture','Defer consumer configuration, certification drill and radio math beyond design needs; retain RF calculations.','Produce a capacity/survey plan and explain roaming and coverage risks.'],
 'SD-WAN, SD-LAN & SASE':['Underlay/overlay, policy, application steering, path failover, identity and security services','Defer GUI walkthroughs for unselected SKUs, marketing and duplicate onboarding.','Compare two providers using topology, SLA, failure, security and operations criteria.'],
 'Servers & operating systems':['Compute sizing, memory, disk, services, Linux/Windows networking, identity and troubleshooting','Defer desktop customization and programming details outside infrastructure; retain logs and resource telemetry.','Trace a service startup fault and size CPU/memory/storage from metrics.'],
 'Virtualization & HCI':['Hypervisor, vCPU/memory, vSwitch, storage, migration, HA and capacity','Defer product-install wizards once verified; avoid repeating every SKU or exam question.','Compare HA and failure-domain sizing; demonstrate VM migration/recovery where available.'],
 'Storage & DR':['Block/file/object, redundancy, IOPS/latency, snapshots/replication, RPO/RTO and recovery','Defer consumer NAS UI, obsolete media and vendor-specific feature menus unless selected.','Design backup/restore and DR with measured RPO/RTO and recovery test.'],
 'Database infrastructure':['Data models, storage, indexes, replication, consistency and backup','Defer advanced application SQL and analytics pipeline details outside the infrastructure requirement.','Demonstrate replication/failover reasoning and test backup/restore in a sandbox.'],
 'UC & Voice':['SIP signaling, SDP/RTP, dial plans, SBCs, QoS, security and HA','Defer end-user UI, meeting features and PBX-specific provisioning unless in scope.','Trace a SIP call, establish media path and document failure/quality checks.'],
 'Data center':['Clos, ECMP, underlay, EVPN/VXLAN, multihoming, external access and validation','Defer legacy overlays, detailed platform SKU catalogs and controller UI until a migration needs them.','Design leaf-spine fabric; verify route types, tenant isolation and failure recovery.'],
 'Automation, reliability & cloud-native':['APIs, Git, models, idempotency, validation, CI, observability, SLOs and containers','Defer alternative languages/tools and repeated setup tutorials unless implementation requires them.','Build a reproducible change with pre/post tests, rollback and SLO evidence.'],
 'Hybrid cloud & system design':['Address spaces, private connectivity, routing, hybrid DNS, load balancing, availability and segmentation','Defer certification exam drills and console screenshots that are not relevant to your chosen cloud; verify current service status.','Draw redundant hybrid connectivity and perform route/DNS validation in an authorized lab.']
};
