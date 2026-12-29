/* Infrastructure only. Static curriculum; learner evidence uses existing tracker storage. */
const ARCH_WEEKS = [
  {
    "week": 1,
    "tab": "basic",
    "topic": "Architecture mindset & discovery",
    "focus": "Requirements, current-state inventory, business outcomes, non-functional requirements, constraints, assumptions, success measures.",
    "lab": "Create an as-is diagram and host/service inventory for a fictional 250-user office. Use a diagram editor or plain Markdown; document critical flows and assumptions.",
    "test": "Reconcile every endpoint/service to the diagram; identify three unavailable facts and five measurable acceptance criteria.",
    "artifact": "Discovery questionnaire, current-state HLD, requirements traceability table.",
    "presales": "Retail: reconcile guest Wi-Fi, POS uptime and budget; separate supplied facts from assumptions.",
    "resources": [
      "basic-5",
      "routing-15"
    ],
    "source": "Lab",
    "id": "archlab-v1-01"
  },
  {
    "week": 2,
    "tab": "tcpip",
    "topic": "TCP/IP & packet-level troubleshooting",
    "focus": "IPv4/IPv6 subnetting, ARP/ND, TCP handshake/retransmissions, UDP, ICMP, path MTU.",
    "lab": "Build two routed Linux networks in EVE-NG or Linux network namespaces; capture DNS and a TCP session in Wireshark. Induce a wrong gateway and an MTU mismatch in isolation.",
    "test": "Capture normal SYN/SYN-ACK/ACK and a failing flow; correct the gateway/MTU and show a successful retest.",
    "artifact": "Address plan, annotated packet captures and troubleshooting decision tree.",
    "presales": "Education: explain a slow learning platform using latency, loss and application measurements.",
    "resources": [
      "tcpip-9",
      "tcpip-26"
    ],
    "source": "EVE-NG",
    "id": "archlab-v1-02"
  },
  {
    "week": 3,
    "tab": "tcpip",
    "topic": "Enterprise DNS, DHCP, HTTP & TLS",
    "focus": "Recursive vs authoritative DNS, TTL, DHCP, TLS certificates, HTTP and reverse-proxy flow.",
    "lab": "Use local Linux VMs/containers with a DNS resolver, DHCP or static clients and a local HTTPS service using a test CA. Simulate a bad record and certificate name mismatch.",
    "test": "Resolve the expected names; demonstrate certificate validation, capture a failed request and fix it without disabling verification.",
    "artifact": "DNS/DHCP architecture, certificate lifecycle checklist and flow diagram.",
    "presales": "Healthcare: map availability and trust requirements for internal clinical applications.",
    "resources": [
      "tcpip-10",
      "tcpip-11",
      "tcpip-38"
    ],
    "source": "Lab",
    "id": "archlab-v1-03"
  },
  {
    "week": 4,
    "tab": "switching",
    "topic": "Resilient campus LAN",
    "focus": "VLANs, trunks, LACP, RSTP/MST, inter-VLAN routing, first-hop redundancy, access controls.",
    "lab": "Build a three-switch campus and two routed VLANs using authorized EVE-NG images or a supported virtual switch lab. Test a redundant path and isolate guest traffic.",
    "test": "Demonstrate expected VLAN reachability and isolation; disconnect a redundant link, measure interruption and verify loop-free recovery.",
    "artifact": "Campus HLD/LLD, VLAN and port plan, redundancy test sheet.",
    "presales": "Manufacturing: segment corporate users, guests and an illustrative OT zone; define the safe change window.",
    "resources": [
      "switching-5",
      "switching-21",
      "switching-24"
    ],
    "source": "EVE-NG",
    "id": "archlab-v1-04"
  },
  {
    "week": 5,
    "tab": "routing",
    "topic": "OSPF & IPv6 design",
    "focus": "OSPF areas, route summarization, adjacency, cost and convergence; IPv6 addressing and OSPFv3.",
    "lab": "Build a multi-area topology with FRRouting/Linux or licensed routers; configure IPv4 and IPv6 where supported. Break an adjacency and test alternate path convergence.",
    "test": "Verify adjacencies and route tables; measure failover and diagnose a deliberately introduced area or timer inconsistency.",
    "artifact": "Routing LLD, IP plan, convergence report and fault log.",
    "presales": "IT services: compare flat vs multi-area campus/WAN growth designs.",
    "resources": [
      "routing-5",
      "routing-27",
      "routing-28"
    ],
    "source": "EVE-NG",
    "id": "archlab-v1-05"
  },
  {
    "week": 6,
    "tab": "routing",
    "topic": "BGP policy & multihoming",
    "focus": "eBGP/iBGP, next hop, local preference, MED, communities, prefix filters, route redistribution and leak prevention.",
    "lab": "Use a private-AS four-router lab to emulate two upstreams. Manipulate selected exit and inbound advertisements with explicit filters; withdraw a link.",
    "test": "Prove preferred path, alternate path and filtering of an unauthorized prefix in the isolated topology.",
    "artifact": "BGP policy matrix, route acceptance/test cases and rollback.",
    "presales": "BFSI: explain dual-carrier resilience and routing policy to a risk committee.",
    "resources": [
      "routing-7",
      "routing-12",
      "routing-13"
    ],
    "source": "EVE-NG",
    "id": "archlab-v1-06"
  },
  {
    "week": 7,
    "tab": "mpls",
    "topic": "MPLS, L3VPN & segment routing concepts",
    "focus": "Labels, LDP, VRFs, MP-BGP, RD/RT, SR-MPLS and SRv6 concepts; underlay and overlay dependency.",
    "lab": "Build a small PE/P/CE topology with an MPLS-capable authorized platform. If unavailable, emulate VRF isolation with Linux namespaces/FRR and explicitly mark label forwarding untested.",
    "test": "Validate customer isolation and intended route import; record label/route state when supported; break and restore one route policy.",
    "artifact": "Service topology, VRF/RD/RT matrix and comparison of MPLS VPN versus SR approach.",
    "presales": "ISP: translate private WAN requirements into isolation, resilience and SLA tests.",
    "resources": [
      "mpls-5",
      "mpls-8",
      "mpls-20"
    ],
    "source": "EVE-NG",
    "id": "archlab-v1-07"
  },
  {
    "week": 8,
    "tab": "switching",
    "topic": "Multicast, QoS & performance",
    "focus": "IGMP/MLD, PIM concepts, replication, DSCP, classification, shaping vs policing, latency/jitter/loss.",
    "lab": "Generate synthetic unicast/multicast traffic in an isolated Linux lab; use iperf3 and Linux traffic control to introduce congestion and test marked traffic, using multicast receivers where supported.",
    "test": "Compare baseline and congested throughput, latency, loss and markings; verify intended recipients; label PIM as design-only if unsupported.",
    "artifact": "Traffic profile, QoS class map and performance test report.",
    "presales": "Media/voice: negotiate measurable service levels instead of promising bandwidth alone.",
    "resources": [
      "tcpip-41",
      "switching-26"
    ],
    "source": "Lab",
    "id": "archlab-v1-08"
  },
  {
    "week": 9,
    "tab": "wireless",
    "topic": "Enterprise WLAN, RF & 5G",
    "focus": "RF, channel reuse, airtime, roaming, capacity, authentication, Wi-Fi 6/7 and private 5G trade-offs.",
    "lab": "Draw a floor plan; estimate AP placements and survey points; measure signal/channel use with tools on your own authorized Wi-Fi. Document a simulated design if no hardware exists.",
    "test": "Identify three coverage/capacity risks; compare observations with assumed target RSSI/SNR and explain limitations. Do not claim roaming was validated without hardware.",
    "artifact": "Predictive survey worksheet, AP placement, capacity plan and validation checklist.",
    "presales": "Hospital: distinguish clinical roaming, IoT and guest requirements; compare Wi-Fi vs private cellular.",
    "resources": [
      "wireless-5",
      "wireless-7",
      "wireless-11"
    ],
    "source": "Lab",
    "id": "archlab-v1-09"
  },
  {
    "week": 10,
    "tab": "sdx",
    "topic": "SD-WAN architecture & transport abstraction",
    "focus": "Underlay/overlay, control and management planes, application steering, link SLA, direct internet and HA.",
    "lab": "Build dual routed transports and a simple overlay using GRE/WireGuard or virtual routing. Inject delay/loss with Linux tc; exercise a documented path-selection rule.",
    "test": "Show baseline and alternate path experience; measure failover and identify control/data-plane dependencies. Do not equate emulation with an OEM SD-WAN validation.",
    "artifact": "WAN HLD, transport/traffic matrix, SLA policy and migration wave.",
    "presales": "Retail: choose primary/secondary circuits for distributed branches and size headroom.",
    "resources": [
      "sdx-9",
      "sdx-12",
      "sdx-25"
    ],
    "source": "EVE-NG",
    "id": "archlab-v1-10"
  },
  {
    "week": 11,
    "tab": "sdx",
    "topic": "SASE, SSE, zero trust & SD-LAN",
    "focus": "Identity-aware policy, segmentation, ZTNA/SWG/CASB concepts, breakout, policy placement, log visibility.",
    "lab": "Model a branch-to-app and internet path; implement least-privilege allow/deny policies in a local test firewall or Linux namespaces. Capture permitted and denied flows; model cloud SSE controls on paper.",
    "test": "Verify an authorized flow succeeds, an unauthorized flow fails and the deny is logged; state untested SSE features and planned PoC tests.",
    "artifact": "Policy matrix, SASE HLD, data-flow/control-placement diagram and acceptance test plan.",
    "presales": "BFSI: clarify data residency, identity integration, branch fail-open/fail-closed policy.",
    "resources": [
      "sdx-14",
      "sdx-16",
      "sdx-17"
    ],
    "source": "Lab",
    "id": "archlab-v1-11"
  },
  {
    "week": 12,
    "tab": "basic",
    "topic": "Checkpoint 1: resilient enterprise network",
    "focus": "Integrate campus, wireless, routing, WAN, DDI, segmentation, QoS, operations and security dependencies.",
    "lab": "Design a fictional HQ + two branches with two carriers. Reuse prior labs for end-to-end reachability, failover, and baseline service tests. Run a 10-minute design defense.",
    "test": "Demonstrate at least three normal flows, one prohibited flow, one failure/recovery and trace each requirement to evidence or an explicitly open test.",
    "artifact": "HLD, selected LLD, BoM assumptions, risk register, migration and UAT plan.",
    "presales": "Education campus: present two right-sized options and trade-offs to a CIO.",
    "resources": [
      "routing-15",
      "sdx-12"
    ],
    "source": "Lab",
    "id": "archlab-v1-12"
  },
  {
    "week": 13,
    "tab": "server",
    "topic": "Linux, Windows & core services",
    "focus": "Linux processes/systemd, CPU/memory/I/O, permissions, Windows/AD concepts, NTP, DNS dependency and basic automation.",
    "lab": "Use two Linux VMs for service deployment, shared time, authentication and monitoring. Stop a service and introduce a permission error; design AD dependencies if no licensed Windows lab.",
    "test": "Show service and log diagnosis, recover without broadening unnecessary permissions, verify time and name resolution.",
    "artifact": "Service inventory, health checks, operational runbook, Windows/AD validation plan.",
    "presales": "Manufacturing: consider shared directory/DNS outages and maintenance sequencing.",
    "resources": [
      "server-13",
      "server-14",
      "server-22"
    ],
    "source": "Lab",
    "id": "archlab-v1-13"
  },
  {
    "week": 14,
    "tab": "virt",
    "topic": "Virtualization, HCI & network virtualization",
    "focus": "Hypervisors, contention, HA, live migration, vSwitches, resource sizing and HCI vs traditional design.",
    "lab": "Use KVM/QEMU, a local hypervisor or authorized Proxmox to create two VMs, test bridge segmentation and a VM snapshot/restore. Model a host failure if only one host is available.",
    "test": "Demonstrate isolation and restoration; measure CPU/memory usage; distinguish snapshot from independent backup and mark HA untested when appropriate.",
    "artifact": "Compute sizing worksheet, cluster design and host failure capacity model.",
    "presales": "Healthcare: calculate N+1 capacity and evaluate VM recovery requirements.",
    "resources": [
      "virt-6",
      "virt-12",
      "virt-32"
    ],
    "source": "Lab",
    "id": "archlab-v1-14"
  },
  {
    "week": 15,
    "tab": "storage",
    "topic": "Storage, backup & disaster recovery",
    "focus": "Block/file/object, iSCSI/NFS, IOPS/latency/throughput, redundancy, backup, immutability and restores.",
    "lab": "Create a local NFS file share or loop-backed iSCSI target plus a separate backup copy. Generate non-sensitive test data, run a small fio workload and restore a deleted file from backup.",
    "test": "Capture performance under documented workload, verify restored checksum, elapsed restore time and assumptions about RPO.",
    "artifact": "Storage-sizing worksheet, backup retention and restore test report.",
    "presales": "Data center: compare shared SAN/NAS vs HCI storage including operational trade-offs.",
    "resources": [
      "storage-5",
      "storage-7",
      "storage-8"
    ],
    "source": "Lab",
    "id": "archlab-v1-15"
  },
  {
    "week": 16,
    "tab": "database",
    "topic": "Database infrastructure & platform reliability",
    "focus": "Relational vs distributed storage, connections, indexes, replication, backup, consistency and RTO/RPO.",
    "lab": "Deploy a small local PostgreSQL database with synthetic records; compare an indexed query, back it up, restore to a second instance and measure recovery.",
    "test": "Reconcile row counts, compare query timings in the same conditions, demonstrate restore to a defined point and document replication as untested if omitted.",
    "artifact": "Dependency diagram, backup workflow, sizing assumptions and availability design.",
    "presales": "Retail: distinguish POS transaction recovery requirements from analytics.",
    "resources": [
      "database-6",
      "database-7"
    ],
    "source": "Lab",
    "id": "archlab-v1-16"
  },
  {
    "week": 17,
    "tab": "dc",
    "topic": "Data center fabric & EVPN/VXLAN",
    "focus": "Spine-leaf, ECMP, underlay routing, VTEPs, VNIs, EVPN control plane, east-west security.",
    "lab": "Build a spine-and-two-leaf topology in FRR or an authorized EVPN-capable network OS. If EVPN is unavailable, use Linux VXLAN tunnels and document missing control-plane tests.",
    "test": "Show underlay reachability, tenant isolation and resilience; verify VNI/EVPN state if supported. Remove a path and record outcome.",
    "artifact": "Fabric HLD, VNI/IP allocation, oversubscription and convergence report.",
    "presales": "Colocation: design small/medium growth options and east-west capacity.",
    "resources": [
      "dc-6",
      "dc-7",
      "dc-21"
    ],
    "source": "EVE-NG",
    "id": "archlab-v1-17"
  },
  {
    "week": 18,
    "tab": "sp",
    "topic": "Service provider & internet edge",
    "focus": "Carrier access, customer handoff, BGP/IS-IS, peering/transit, redundancy, L2/L3 services and segment routing positioning.",
    "lab": "Use a mock service-provider topology with private IP/AS and isolated clients. Compare two handoffs, filter prefixes, simulate local circuit outage and measure service restoration.",
    "test": "Verify policy and separate customer reachability; prove failover and document the SLA measurements; map conceptual SR options.",
    "artifact": "Carrier requirements matrix, handoff design, provider escalation and SLA test plan.",
    "presales": "ISP: prepare a customer-facing SLA and distinguish committed service capabilities.",
    "resources": [
      "sp-5",
      "sp-6",
      "sp-8"
    ],
    "source": "EVE-NG",
    "id": "archlab-v1-18"
  },
  {
    "week": 19,
    "tab": "dc",
    "topic": "Hybrid connectivity & landing-zone architecture",
    "focus": "Cloud network boundaries, IPAM, DNS, hub-and-spoke, private endpoints, VPN/direct connectivity, shared routing, cost and identity integration.",
    "lab": "Emulate two cloud spokes and on-premises with routed segments, VPN, DNS and a restricted application endpoint. Map the reference architecture to AWS/Azure/GCP in the Cloud tracker; no paid cloud resources needed.",
    "test": "Validate route isolation, private app resolution, allowed reachability and outage path; explicitly label cloud platform behaviors as not deployed.",
    "artifact": "Hybrid HLD, route/DNS/security matrix, cloud PoC plan and cost assumptions.",
    "presales": "IT: design migration connectivity and estimate egress exposure without guessing current prices.",
    "resources": [
      "dc-15",
      "routing-15"
    ],
    "source": "EVE-NG",
    "id": "archlab-v1-19"
  },
  {
    "week": 20,
    "tab": "voice",
    "topic": "UC, SIP & real-time communications",
    "focus": "SIP signaling, RTP, SBC, codec/QoS, NAT, local survivability, Teams/contact center architecture concepts.",
    "lab": "Use local Asterisk or equivalent open-source SIP server and two test endpoints. Make a local test call, capture signaling, inject delay and diagnose a failed registration.",
    "test": "Prove local call establishment and media; compare latency/loss; record which SBC, Teams and CCaaS integrations were design-only.",
    "artifact": "UC call flow, QoS plan, survivability and escalation checklist.",
    "presales": "Contact center: translate call quality, queues and remote-agent needs into acceptance criteria.",
    "resources": [
      "voice-6",
      "voice-8",
      "voice-16"
    ],
    "source": "Lab",
    "id": "archlab-v1-20"
  },
  {
    "week": 21,
    "tab": "server",
    "topic": "Infrastructure automation & observability",
    "focus": "Git, declarative configuration, Python/Ansible basics, telemetry, syslog, metrics, baselines, change safety.",
    "lab": "Use Git and a simple Ansible playbook or Python script to configure test Linux hosts idempotently. Collect logs/metrics and intentionally change one service setting.",
    "test": "Run twice with no unintended change; detect drift, roll back and validate service recovery. Keep credentials out of files and Git.",
    "artifact": "Versioned automation, change/rollback record, alert and dashboard specification.",
    "presales": "Managed services: describe change accountability, alert ownership and recurring toil reduction.",
    "resources": [
      "server-14",
      "tcpip-6"
    ],
    "source": "Lab",
    "id": "archlab-v1-21"
  },
  {
    "week": 22,
    "tab": "dc",
    "topic": "Availability, capacity, migration & operations",
    "focus": "Failure domains, N+1, SLOs/SLAs, headroom, dependency mapping, change windows, RTO/RPO and operational handover.",
    "lab": "Create a fictional multi-site capacity model and run a local workload/restore/failover test using earlier labs. Perform a tabletop change with a failed acceptance criterion and rollback decision.",
    "test": "Reconcile model assumptions and observed metrics; demonstrate rollback/recovery and state residual risks or SLA gaps.",
    "artifact": "Capacity and availability model, dependency map, MOP/rollback, monitoring and handover checklist.",
    "presales": "Energy: design for maintenance windows, isolated sites and operational support.",
    "resources": [
      "virt-12",
      "dc-13",
      "dc-16"
    ],
    "source": "Lab",
    "id": "archlab-v1-22"
  },
  {
    "week": 23,
    "tab": "basic",
    "topic": "Enterprise architecture & technical presales",
    "focus": "Business capability mapping, current/target architecture, options and ADRs, RFI/RFP/RFQ, compliance matrix, sizing/BoM, TCO and proposal boundaries.",
    "lab": "Run a mock discovery for a fictional 500-user company; compare two vendor-neutral solution patterns and three candidate OEMs by evidence-led criteria. Validate one differentiator in a local PoC or mark it as pending.",
    "test": "Trace at least ten requirements to design options, test criteria and assumptions; no invented prices/capabilities. Present three-minute executive recommendation.",
    "artifact": "Discovery notes, architecture decisions, compliance/BoM skeleton, TCO framework, risk/assumption register.",
    "presales": "Real estate: demonstrate fit, commercial boundaries, phasing and customer-facing communication.",
    "resources": [
      "routing-15",
      "basic-5"
    ],
    "source": "Lab",
    "id": "archlab-v1-23"
  },
  {
    "week": 24,
    "tab": "basic",
    "topic": "Checkpoint 2: architect portfolio capstone",
    "focus": "Integrate private cloud, campus/WAN, security, operations, migration, commercial case and delivery governance.",
    "lab": "Design a fictional distributed enterprise with HQ, data center, branches, remote users and hybrid apps. Reuse representative labs for network, segmentation, restore and monitoring; prepare a timed walkthrough.",
    "test": "Defend requirements, design trade-offs, capacity, HA, security and rollback; show four test evidences and identify remaining PoC items. Obtain peer feedback if available, otherwise label self-reviewed.",
    "artifact": "Complete portfolio: HLD/LLD excerpts, IP/VLAN/VRF plan, option matrix, BoM/TCO assumptions, MOP, UAT, runbook and executive deck outline.",
    "presales": "Choose BFSI, healthcare or manufacturing and tailor regulatory/customer questions; validate externally before real deployment.",
    "resources": [
      "routing-15",
      "dc-15",
      "sp-14"
    ],
    "source": "Lab",
    "id": "archlab-v1-24"
  }
];
const ARCH_GATES = [["explain","Explain the concept and dependencies without notes"],["design","Defend the design and at least one trade-off"],["implement","Validate a key architecture behavior through design review, demo, trace or optional lab; record what was and was not verified"],["troubleshoot","Diagnose a failure or explicitly document an untested failure scenario"],["presales","Explain the business value and acceptance criteria to a customer"]];
let archWeek = null;
function archKey(w){return 'meta_archplan_v1_'+String(w).padStart(2,'0')}
function archRecord(week){return docs[archKey(week)]||{}}
function archReady(item,record){
 const mode=record.validationMode;
 const validated=mode==='walkthrough'||mode==='demo'||mode==='trace'||(mode==='lab'||!mode)&&item?.status==='completed';
 return !!validated && typeof record.evidence==='string' &&
  record.evidence.trim().length>0 && ARCH_GATES.every(([key])=>record.gates?.[key]===true);
}
function archState(w){const item=getItem(w.id),record=archRecord(w.week);return {item,record,ready:archReady(item,record)}}
function archItemButton(id,label){
 const item=getItem(id);
 return item?'<button type="button" data-port="'+esc(id)+'" class="arch-resource">'+esc(label||item.title)+'</button>':
 '<span class="arch-muted">Resource removed from your tracker</span>';
}
function renderArchitectPlan(){
 const entries=ARCH_WEEKS.map(w=>({...w,...archState(w)}));
 const ready=entries.filter(w=>w.ready).length;
 const done=entries.filter(w=>w.item?.status==='completed').length;
 if(!entries.some(w=>w.week===archWeek))archWeek=(entries.find(w=>!w.ready)||entries[entries.length-1]).week;
 const w=entries.find(x=>x.week===archWeek);
 const r=w.record, mode=r.validationMode??(r.evidence||w.item?.status==='completed'?'':'walkthrough'), stage=w.week<=12?'Enterprise network architecture':'Integrated infrastructure architecture';
 const root=$('main');
 root.innerHTML=`<div class="head"><h1>Architect study plan</h1>${syncLine()}</div>
 <section class="panel arch-hero">
  <div><p class="arch-kicker">24 weeks · 2 hours/day · 336 planned hours</p><h2>From protocol knowledge to customer-ready design</h2>
  <p>Work through one weekly outcome at a time. This is a suggested intermediate-to-advanced plan, not a certification or a guarantee of proficiency. Move faster on topics you can already explain and defend; spend longer where gaps remain. Labs are optional validation, not configuration-engineer training.</p></div>
  <div class="arch-score"><strong>${ready}/24</strong><span>self-reviewed checkpoints</span><progress max="24" value="${ready}" aria-label="Self-reviewed checkpoints"></progress><small>${done}/24 starter labs marked complete</small></div>
 </section>
 <section class="panel arch-schedule">
 <h2>Daily rhythm (120 minutes)</h2>
 <div class="arch-rhythm"><div><b>Mon–Tue</b><span>45m theory · 55m flow/design · 20m recall</span></div><div><b>Wed–Thu</b><span>35m selected video · 65m customer design · 20m validation</span></div><div><b>Fri</b><span>25m recall · 55m integration/fault analysis · 40m acceptance plan</span></div><div><b>Sat</b><span>30m requirements · 60m scaled design · 30m presales</span></div><div><b>Sun</b><span>30m spaced recall · 60m case/interview · 30m checkpoint</span></div></div>
 <p class="arch-muted">Recall previous topics after 1, 7 and 30 days. Keep Sunday as catch-up/review rather than piling on new topics. Your separate cloud, security and 30-minute presales tracks are outside this two-hour infrastructure allocation.</p>
 </section>
 <div class="arch-layout"><section class="panel arch-picker"><h2>Curriculum</h2><p class="arch-muted">Pick any week. Green indicates a completed self-review, not independent verification.</p>
 ${[1,13].map(start=>`<h3>${start===1?'01–12 · Network core':'13–24 · Integrated architecture'}</h3><ol start="${start}" class="arch-weeks">${entries.slice(start-1,start+11).map(x=>`<li><button type="button" data-arch-week="${x.week}" aria-pressed="${x.week===archWeek}" class="${x.ready?'arch-ready':''}"><span>${esc(x.topic)}</span><small>${x.ready?'Reviewed':x.item?.status==='completed'?'Lab done':'To do'}</small></button></li>`).join('')}</ol>`).join('')}
 </section><section class="panel arch-detail">
 <p class="arch-kicker">Week ${w.week} of 24 · ${esc(stage)}</p><h2>${esc(w.topic)}</h2>
 <div class="arch-section"><h3>Learn</h3><p>${esc(w.focus)}</p><button type="button" class="ajm-resource" data-ajm-resource="week">Ask mentor about this week</button>${typeof catOpenWeek==='function'?'<div class="arch-actions"><button type="button" class="pri" id="archCurated">Browse this week’s curated books, courses and references</button></div>':''}<p class="arch-muted">Existing library references — use relevant chapters/segments, not entire books. Titles and editions are inherited and have not been independently verified; resources may require access. Use free official docs or equivalent material if needed.</p><div class="arch-resources">${w.resources.map(id=>archItemButton(id)).join('')}</div></div>
 <div class="arch-section"><h3>Architecture validation — optional lab</h3><p>Use the lab below as a reference test scenario. Instead of building it yourself, review an authorized demo, sample capture or whiteboard packet/dependency walkthrough and record expected versus observed outcomes. Do not claim an unexecuted test passed.</p><p>${esc(w.lab)}</p><p><strong>Validation criteria (for executed tests):</strong> ${esc(w.test)}</p><div class="arch-actions">${w.item?archItemButton(w.id,'Open starter lab in tracker'):'<span class="arch-muted">Starter lab was deleted.</span><button type="button" id="archRestore">Restore starter lab</button>'} <span class="arch-muted">Lab status: ${w.item?esc(STATUS[status(w.item)]||'Unknown'):'Removed'}</span></div></div>
 <div class="arch-section"><h3>Design & presales</h3>${typeof practiceOpenWeek==='function'?'<button type="button" id="archPractice">Customer architecture, integrations & interview case</button>':''}<p><strong>Portfolio output:</strong> ${esc(w.artifact)}</p><p><strong>Scenario (fictional):</strong> ${esc(w.presales)}</p></div>
 <div class="arch-section"><h3>Self-assessment & evidence</h3><p class="arch-muted">Select your validation method, save an evidence reference and check each criterion honestly. An actual lab is required only when you choose the hands-on method; design-only reviews must identify untested production behavior. Use fictional or sanitized evidence only; do not include customer secrets or credentials. If a feature is design-only, record that limitation and arrange validation before using it in production.</p>
 <form id="archForm"><label for="archValidation">Validation method</label><select id="archValidation" name="validationMode"><option value="" ${!mode?'selected':''}>Legacy checkpoint / completed lab</option>${[['walkthrough','Architecture walkthrough / design review'],['demo','Vendor demo or recorded PoC review'],['trace','Sample trace / test-evidence review'],['lab','Hands-on lab (optional)']].map(([k,n])=>'<option value="'+k+'" '+(mode===k?'selected':'')+'>'+n+'</option>').join('')}</select><fieldset><legend>Competency checklist</legend>${ARCH_GATES.map(([key,label])=>`<label class="arch-check"><input type="checkbox" name="${key}" ${r.gates?.[key]===true?'checked':''}><span>${esc(label)}</span></label>`).join('')}</fieldset><label for="archEvidence">Evidence / artifact reference and remaining gaps</label><textarea id="archEvidence" name="evidence" rows="4" maxlength="2000" placeholder="e.g. Lab folder, capture, test results, architecture document and untested items">${esc(r.evidence||'')}</textarea>
 <div class="arch-actions"><button class="pri" type="submit">Save checkpoint</button><span role="status" class="arch-muted">${w.ready?'Self-review complete':'Evidence or criteria still outstanding'}</span></div></form></div>
 <div class="arch-actions arch-pager"><button type="button" data-arch-week="${w.week-1}" ${w.week===1?'disabled':''}>Previous week</button><button type="button" data-arch-week="${w.week+1}" ${w.week===24?'disabled':''}>Next week</button></div>
 </section></div>
 <section class="panel arch-note"><h2>Optional lab access and validation</h2><p>Start with design reviews and representative evidence; use EVE-NG only where it helps validate a gap. Use authorized images only; Linux namespaces, FRRouting, Wireshark, QEMU/KVM and other open-source tools can cover many outcomes without paid training. Wireless, commercial SD-WAN/SSE, hypervisor clustering and native cloud behavior may require hardware, licensed images or vendor sandboxes. Keep emulated or design-only results separate from real product validation. No new paid service is required by this plan.</p><p><a href="cloud/">Cloud tracker</a> · <a href="security/">Security tracker</a> · <a href="latest/intelligence/">Industry case studies</a> · <a href="latest/intelligence/presales.html">Presales intelligence</a> · <a href="tasks/">Task planner</a></p></section>`;
 root.querySelectorAll('[data-arch-week]').forEach(b=>b.addEventListener('click',()=>{archWeek=Number(b.dataset.archWeek);renderArchitectPlan();root.querySelector('.arch-detail h2')?.scrollIntoView({block:'nearest'});root.querySelector('.arch-weeks [aria-pressed="true"]')?.focus({preventScroll:true})}));
 const practice=$('#archPractice');if(practice)practice.onclick=()=>practiceOpenWeek(w.week);
 const curated=$('#archCurated');if(curated){curated.onclick=()=>catOpenWeek(w.week);if(typeof focusOpenWeek==='function'){const button=document.createElement('button');button.type='button';button.textContent='Focused chapters / lessons';button.dataset.focusWeek=String(w.week);curated.after(button)}}
 const form=$('#archForm');
 form.onsubmit=e=>{
  e.preventDefault();
  put(archKey(w.week),{evidence:form.elements.evidence.value.trim(),validationMode:form.elements.validationMode?.value||'',gates:Object.fromEntries(ARCH_GATES.map(([key])=>[key,form.elements[key].checked]))});
  renderArchitectPlan();toast(storageOK?'Checkpoint saved':'Local storage unavailable; check Backup & sync');
  $('#archForm button[type="submit"]')?.focus({preventScroll:true});
 };
 const restore=$('#archRestore');if(restore)restore.onclick=()=>{const item=seedMap[w.id];if(item){saveItem({...item,...(docs['item_'+w.id]||{}),deleted:false});renderArchitectPlan();renderNav();toast('Starter lab restored')}};
}
