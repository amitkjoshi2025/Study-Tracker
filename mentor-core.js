/* AJ AI Technical Mentor: deterministic study aids, prompt boundary and pronunciation.
 * No credentials, personal tracker contents or full external pages are read here. */
(function(root){
'use strict';
const MODES={
 Technical:'Explain the foundation first, then mechanics, packet/data flow, examples, limitations, and a practical validation.',
 Architecture:'Start with requirements, assumptions, design alternatives, NFRs, failure domains, trade-offs, HLD and validation.',
 'Pre-Sales':'Clarify discovery, business outcome, sizing assumptions, RFx, BoM, risks, differentiators and acceptance.',
 Cybersecurity:'Explain trust boundaries, threats, controls, detection, operations and safe lab validation; avoid real-target exploitation.',
 Cloud:'Separate shared responsibility, IAM, networking, compute, storage, resilience, costs and portable design from OEM details.',
 English:'Explain meaning, spelling, pronunciation, usage, and a more natural professional sentence. Give a brief practice question.',
 Interview:'Answer with a concise definition, scenario, evidence, trade-offs, and a follow-up interview question.',
 Troubleshooting:'Explain symptoms, hypotheses, evidence, safe checks, isolation, rollback and verification. Do not assume an outage cause.',
 OEM:'Explain technology independently first; distinguish product-specific terminology, versions, commands and licensing; ask for vendor/version.',
 Career:'Offer concrete learning and portfolio steps aligned to experienced infrastructure professionals; do not invent market facts.'
};
const GLOSSARY=[
 ['TCP','Transmission Control Protocol','A reliable, ordered byte-stream transport protocol. TCP uses sequence numbers, acknowledgments, retransmissions, and flow/congestion control.','tee see pee','RFC 9293','https://www.rfc-editor.org/rfc/rfc9293'],
 ['UDP','User Datagram Protocol','A connectionless datagram transport with no built-in delivery or ordering guarantee. Applications can add their own reliability.','you dee pee','RFC 768','https://www.rfc-editor.org/rfc/rfc768'],
 ['IP','Internet Protocol','The network-layer protocol for addressing and forwarding packets between networks. IPv4 and IPv6 differ in header and addressing design.','eye pee','RFC 8200','https://www.rfc-editor.org/rfc/rfc8200'],
 ['DNS','Domain Name System','A distributed hierarchical database used to resolve names and other resource records, with authoritative servers, recursive resolvers and caching.','dee en ess','RFC 1034','https://www.rfc-editor.org/rfc/rfc1034'],
 ['DHCP','Dynamic Host Configuration Protocol','Assigns configuration such as IP addresses, gateway and DNS settings. DHCPv4 typically uses Discover, Offer, Request, Acknowledge.','dee aitch see pee','RFC 2131','https://www.rfc-editor.org/rfc/rfc2131'],
 ['ARP','Address Resolution Protocol','Resolves an IPv4 address to a local link-layer address. IPv6 uses Neighbor Discovery instead.','arp','RFC 826','https://www.rfc-editor.org/rfc/rfc826'],
 ['NDP','Neighbor Discovery Protocol','IPv6 neighbor/router discovery, address resolution and reachability functions using ICMPv6.','en dee pee','RFC 4861','https://www.rfc-editor.org/rfc/rfc4861'],
 ['TLS','Transport Layer Security','Protects communication through authenticated encryption and integrity. Certificate validation, protocol version and trust policy matter.','tee el ess','RFC 8446','https://www.rfc-editor.org/rfc/rfc8446'],
 ['HTTP','Hypertext Transfer Protocol','An application-level request/response protocol; HTTP semantics are shared across versions, while transports and framing differ.','aitch tee tee pee','RFC 9110','https://www.rfc-editor.org/rfc/rfc9110'],
 ['QUIC','QUIC transport protocol','A secure, multiplexed transport carried over UDP, with streams and connection migration. HTTP/3 uses QUIC.','quick','RFC 9000','https://www.rfc-editor.org/rfc/rfc9000'],
 ['BGP','Border Gateway Protocol','A policy-based inter-domain routing protocol. BGP exchanges reachability and path attributes; path selection depends on configuration and implementation.','bee gee pee','RFC 4271','https://www.rfc-editor.org/rfc/rfc4271'],
 ['OSPF','Open Shortest Path First','A link-state interior gateway protocol. Neighbors distribute link-state information; routers compute paths from a topology database. OSPF areas constrain flooding.','oh ess pee eff','RFC 2328','https://www.rfc-editor.org/rfc/rfc2328'],
 ['IS-IS','Intermediate System to Intermediate System','A link-state routing protocol commonly used in large networks. Integrated IS-IS supports IP routing.','eye ess eye ess','RFC 1195','https://www.rfc-editor.org/rfc/rfc1195'],
 ['BFD','Bidirectional Forwarding Detection','Provides rapid detection of forwarding-path failures independently of routing protocol hello intervals. Tune intervals with resource and stability constraints.','bee eff dee','RFC 5880','https://www.rfc-editor.org/rfc/rfc5880'],
 ['MPLS','Multiprotocol Label Switching','Forwards traffic using labels along label-switched paths. A label is locally significant; MPLS is not inherently an encryption mechanism.','em pee el ess','RFC 3031','https://www.rfc-editor.org/rfc/rfc3031'],
 ['SR','Segment Routing','Source routing using an ordered list of segments that represent instructions. SR-MPLS uses MPLS labels; SRv6 uses IPv6 segment identifiers.','ess ar','RFC 8402','https://www.rfc-editor.org/rfc/rfc8402'],
 ['SRv6','Segment Routing over IPv6','Represents segment-routing instructions using IPv6 segment identifiers; designs must account for MTU, hardware support and security.','ess ar vee six','RFC 8986','https://www.rfc-editor.org/rfc/rfc8986'],
 ['EVPN','Ethernet VPN','A BGP-based control plane that advertises Ethernet reachability, with multi-homing and mobility functions; it can use MPLS or VXLAN data planes.','ee vee pee en','RFC 7432','https://www.rfc-editor.org/rfc/rfc7432'],
 ['VXLAN','Virtual Extensible LAN','An overlay encapsulation that extends link-layer networks across an IP underlay using a 24-bit VNI. It is distinct from its control plane.','vee ex lan','RFC 7348','https://www.rfc-editor.org/rfc/rfc7348'],
 ['VTEP','VXLAN Tunnel Endpoint','The endpoint that encapsulates and decapsulates VXLAN traffic. It maps local segments to VNIs and remote endpoints.','vee tep','RFC 7348','https://www.rfc-editor.org/rfc/rfc7348'],
 ['VRF','Virtual Routing and Forwarding','Separate routing/forwarding tables on a device, allowing traffic isolation and overlapping address space where appropriate.','vee ar eff','RFC 4364','https://www.rfc-editor.org/rfc/rfc4364'],
 ['VLAN','Virtual LAN','Logical separation of Ethernet broadcast domains. IEEE 802.1Q specifies VLAN tagging and bridging mechanisms.','vee lan','IEEE 802.1Q','https://standards.ieee.org/standard/802_1Q-2022.html'],
 ['STP','Spanning Tree Protocol','Prevents forwarding loops in bridged Ethernet by selecting loop-free forwarding paths, with fast variants for convergence.','ess tee pee','IEEE 802.1Q','https://standards.ieee.org/standard/802_1Q-2022.html'],
 ['LACP','Link Aggregation Control Protocol','Negotiates aggregation of compatible physical links into a logical link. Hashing and failure behaviour affect usable bandwidth.','el ay see pee','IEEE 802.1AX','https://standards.ieee.org/standard/802_1AX-2020.html'],
 ['QoS','Quality of Service','Classifies, marks, queues, schedules and polices traffic to manage congestion and differentiated service.','cue oh ess','RFC 2475','https://www.rfc-editor.org/rfc/rfc2475'],
 ['SD-WAN','Software-Defined Wide Area Network','Policy-driven WAN connectivity over multiple transports; separates overlay service behaviour from underlay connectivity. Compare service requirements, path selection, HA and security.','ess dee wan','MEF 70.2','https://www.mplify.net/resources/mef-70-2-sd-wan-service-attributes-and-service-framework/'],
 ['SASE','Secure Access Service Edge','A service architecture combining connectivity and security functions for distributed users and resources. Scope and implementation vary by service provider.','sassy (common industry pronunciation)','Mplify SASE framework','https://www.mplify.net/resources/mplify-117-1-sase-service-attributes-and-service-framework-revision/'],
 ['SSE','Security Service Edge','Cloud-delivered security service functions such as secure web access, application access and policy enforcement; part of a broader SASE architecture.','ess ess ee','Mplify SSE framework','https://www.mplify.net/resources/mplify-169-security-service-edge-framework/'],
 ['ZTNA','Zero Trust Network Access','Policy-based access to specific resources using identity and context, rather than implicit trust in network location. It is one part of zero trust.','zed tee en ay','NIST SP 800-207','https://csrc.nist.gov/pubs/sp/800/207/final'],
 ['Zero Trust','Zero trust architecture','A security approach that avoids implicit trust based on location or ownership; access decisions are resource-specific and continuously informed by policy and context.','zero trust','NIST SP 800-207','https://csrc.nist.gov/pubs/sp/800/207/final'],
 ['IAM','Identity and Access Management','Processes and controls to identify principals, authenticate and authorize access, manage identities and audit permissions.','eye ay em','NIST SP 800-207','https://csrc.nist.gov/pubs/sp/800/207/final'],
 ['MFA','Multi-Factor Authentication','Uses more than one distinct factor category, such as something you know, have or are. Multiple passwords are not distinct factors.','em eff ay','NIST SP 800-63B-4','https://pages.nist.gov/800-63-4/sp800-63b.html'],
 ['DLP','Data Loss Prevention','Controls designed to discover, classify, monitor and prevent unauthorized disclosure of sensitive information across supported channels.','dee el pee','NIST glossary','https://csrc.nist.gov/glossary/term/data_loss_prevention'],
 ['CASB','Cloud Access Security Broker','A policy enforcement capability for cloud-service use, often covering visibility, data protection and access policy; deployment models vary.','cas bee','Mplify SSE framework','https://www.mplify.net/resources/mplify-169-security-service-edge-framework/'],
 ['WAF','Web Application Firewall','Inspects web application traffic against configured security rules; complements secure coding and application testing.','double you ay eff','OWASP Web Security Testing Guide','https://owasp.org/www-project-web-security-testing-guide/'],
 ['SIEM','Security Information and Event Management','Aggregates and analyzes logs/events to support detection, investigations and reporting; coverage depends on data sources and detection logic.','sim','NIST glossary','https://csrc.nist.gov/glossary/term/security_information_and_event_management'],
 ['RTO','Recovery Time Objective','Target time to restore a business function or system after disruption. It is a design target, not a guaranteed recovery time.','ar tee oh','NIST SP 800-34 Rev. 1','https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final'],
 ['RPO','Recovery Point Objective','Target maximum acceptable data loss measured in time. Replication and backup design must support it.','ar pee oh','NIST SP 800-34 Rev. 1','https://csrc.nist.gov/pubs/sp/800/34/r1/upd1/final'],
 ['NVMe','Non-Volatile Memory Express','A storage protocol designed for nonvolatile memory devices; NVMe over Fabrics extends access across supported network fabrics.','en vee em ee','NVM Express specifications','https://nvmexpress.org/specifications/'],
 ['iSCSI','Internet Small Computer Systems Interface','Transports SCSI commands over TCP/IP between initiators and targets. Design for network resilience, throughput and latency.','eye scuzzy','RFC 7143','https://www.rfc-editor.org/rfc/rfc7143'],
 ['SAN','Storage Area Network','A network providing block storage access between hosts and storage systems. It differs from file-based NAS access.','san','SNIA dictionary','https://www.snia.org/education/online-dictionary'],
 ['NAS','Network Attached Storage','Network-accessible file storage typically exposed via protocols such as SMB or NFS.','nas','SNIA dictionary','https://www.snia.org/education/online-dictionary'],
 ['OFDMA','Orthogonal Frequency Division Multiple Access','Allocates different groups of subcarriers to different users to improve shared-channel scheduling efficiency.','oh eff dee em ay','IEEE 802.11 standards','https://www.ieee802.org/11/'],
 ['MIMO','Multiple Input Multiple Output','Uses multiple transmit/receive antennas, enabling spatial streams or robustness depending on channel conditions and design.','my moh','IEEE 802.11 standards','https://www.ieee802.org/11/'],
 ['BOM','Bill of Materials','Structured list of required equipment, software, licenses and services with quantities and assumptions. Validate against current OEM documentation.','bee oh em','Study method',''],
 ['HLD','High-Level Design','Architecture document describing requirements, topology, major components, dependencies, resilience and key decisions.','aitch el dee','Study method',''],
 ['LLD','Low-Level Design','Implementation-level design including addressing, configuration details, policies, dependencies, runbooks and test criteria.','el el dee','Study method',''],
 ['RFP','Request for Proposal','Solicits a proposed solution against business, technical, commercial and compliance requirements. Distinct from RFQ (quotation) and RFI (information).','ar eff pee','Study method','']
].map(([term,full,meaning,pronunciation,source,url])=>({term,full,meaning,pronunciation,source,url}));
const clean=(s,n=1200)=>String(s??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').trim().slice(0,n);
const normal=s=>String(s??'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function glossaryMatches(question){const q=' '+normal(question)+' ';return GLOSSARY.filter(g=>q.includes(' '+normal(g.term)+' ')||q.includes(' '+normal(g.full)+' ')).sort((a,b)=>b.term.length-a.term.length).slice(0,6)}
function pronounce(text){return clean(text,18000).replace(/https?:\/\/\S+/g,'').replace(/[`*_#]/g,'').replace(/\b(SD-WAN|SD-LAN|IS-IS|SRv6|EVPN|VXLAN|VTEP|OSPF|BGP|MPLS|SASE|SSE|ZTNA|iSCSI|NVMe|OFDMA|MIMO|802\.1Q|802\.11|IPv6|IPv4|CCIE|CCNP|QoS|RTO|RPO|DNS|DHCP|TLS|HTTP|TCP|UDP|LACP|VLAN|VRF|BFD|CASB|DLP|SIEM|HLD|LLD|RFP|BoM|AWS|GCP)\b/gi,m=>{
 const special={'sase':'sassy','vxlan':'V X LAN','vtep':'V tep','sd-wan':'S D WAN','sd-lan':'S D LAN','is-is':'I S I S','srv6':'S R V six','iscsi':'eye scuzzy','nvme':'N V M E','mimo':'my moh','802.1q':'eight oh two dot one Q','802.11':'eight oh two dot eleven','ipv6':'I P version six','ipv4':'I P version four','qos':'Q O S','vlan':'V LAN','casb':'cas bee','siem':'sim'};
 return special[m.toLowerCase()]||m.toUpperCase().split('').join(' ');
});}
function contextOf(input={}){return {title:clean(input.title,250),url:/^https:\/\//i.test(input.url||'')?clean(input.url,500):'',excerpt:clean(input.excerpt,2400),source:clean(input.source,250)}}
function localAnswer(question,ctx={},mode='Technical'){
 const c=contextOf(ctx), direct=glossaryMatches(question), found=direct.length?direct:glossaryMatches(c.title);
 if(found.length)return {text:found.map(g=>`${g.term} — ${g.full}\n${g.meaning}\nPronunciation: ${g.pronunciation}.\nSource: ${g.source}${g.url?' — '+g.url:''}`).join('\n\n')+'\n\nStudy checkpoint: explain where this fits in the control, data or management plane; then validate with a personal lab or official documentation. This is a curated glossary, not a generated deep answer.',kind:'Curated glossary',sources:found.filter(x=>x.url).map(g=>({title:g.source,url:g.url}))};
 return {text:`The local study aid has no verified glossary match for this question.\n\n${c.title?'Current resource: '+c.title+'\n':''}${c.excerpt?'Use the supplied excerpt as the evidence, and open the original resource to verify the full context.\n':''}Recommended study approach: ${MODES[mode]||MODES.Technical}\n\nConnect your free Workers AI mentor for a generated explanation, or copy the prepared question into a chat you already use. No external page or video transcript has been read automatically.`,kind:'Local study guide',sources:c.url?[{title:c.title||'Original resource',url:c.url}]:[]};
}
function buildRequest(question,context,mode,depth,history){
 const c=contextOf(context), q=clean(question,1600), modeName=Object.hasOwn(MODES,mode)?mode:'Technical';
 const past=Array.isArray(history)?history.slice(-6).filter(h=>['user','assistant'].includes(h.role)&&h.text).map(h=>({role:h.role,text:clean(h.text,900)})):[];
 return {question:q,context:c,mode:modeName,depth:['Foundation','Professional','Architect'].includes(depth)?depth:'Professional',history:past};
}
function exportPrompt(req){
 return `Act as my AJ AI Technical Mentor. Mode: ${req.mode}; depth: ${req.depth}. ${MODES[req.mode]}\nBe technology-first, distinguish OEM/version-specific facts, explain abbreviations, give a practical example, ask one recall question and cite official standards/docs only when confident. Flag uncertainty. Do not claim to have read a full article/video beyond this context. Use only the non-confidential context provided.\n\nResource: ${req.context.title}\nSource: ${req.context.url}\nExcerpt: ${req.context.excerpt}\n\nQuestion: ${req.question}`;
}
const out={MODES,GLOSSARY,clean,normal,glossaryMatches,pronounce,contextOf,localAnswer,buildRequest,exportPrompt};
if(typeof module!=='undefined'&&module.exports)module.exports=out;else root.AJMentorCore=out;
})(typeof globalThis!=='undefined'?globalThis:this);
