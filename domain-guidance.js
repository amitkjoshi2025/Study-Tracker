const CLOUD_PLAN=[
 ['found','Cloud foundations','Service models, virtualization, tenancy, elasticity and responsibility','Service-model decision matrix'],
 ['compute','Compute and platform services','VMs, container services, orchestration, serverless, scaling and service boundaries','Workload placement decision'],
 ['network','Cloud networking & DNS','CIDRs, routes, transit, private DNS, hybrid links and cloud security zones','Hybrid flow and failure-domain diagram'],
 ['data','Data, availability and recovery','Storage/database patterns, backup, replication, restore and service targets','RPO/RTO and recovery matrix'],
 ['landing','Landing zones and operating model','Governance hierarchy, resource organization, guardrails and onboarding','Landing-zone HLD'],
 ['identity','Identity and encryption','Federation, workload identity, least privilege, secrets and keys','Identity/control matrix'],
 ['migration','Migration & modernization','Discovery, dependencies, waves, coexistence, rollback and validation','Migration wave plan'],
 ['aws','AWS design','AWS resource selection and framework decisions; compare with neutral pattern','AWS architecture options'],
 ['azure','Azure design','Azure architecture, landing zones, networking and identity','Azure architecture options'],
 ['gcp','Google Cloud design','GCP projects, network, IAM, workload choice and recovery','GCP architecture options'],
 ['security','Cloud security / CCSP','Cloud risk, responsibility, data protection, recovery and control evidence','Shared responsibility/control matrix'],
 ['cnapp','CNAPP and DevSecOps','Asset/posture, workload detection, CI/CD and remediation','CNAPP PoC matrix'],
 ['finops','FinOps and operations','Costs, ownership, tagging, SLOs and visibility','TCO assumptions, monitoring and ownership'],
 ['multicloud','Multi-cloud & SaaS capstone','Regional placement, integration, tenant isolation, exit and trade-offs','End-to-end HLD & executive defense']
];
const SECURITY_PLAN=[
 ['foundation','Foundational security architecture','CIA, threats, controls, risk, layered design and trust boundaries','Threat model and control map'],
 ['crypto','Cryptography & PKI','Encryption, certificates, key custody, lifecycle and crypto agility','Trust and key lifecycle diagram'],
 ['iam','IAM, PAM & Zero Trust','Authentication, authorization, roles, identity federation, privileged workflows','Access and identity matrix'],
 ['ngfw','NGFW, IPS/IDS and segmentation','Zones, stateful policy, TLS inspection, HA and security visibility','Policy path HLD and sizing questions'],
 ['sase','SASE/SSE, SWG and RBI','Private access, internet access, inspection, WAN, policy and regional service edges','SASE access design and PoC matrix'],
 ['dlp','DLP and CASB','Classification, data channels, false positives, exceptions and governance','Data-flow and policy matrix'],
 ['appsec','WAF, APIs and AppSec','App boundary, TLS, authorization, secure SDLC and vulnerability ownership','App threat model and layered controls'],
 ['endpoint','EDR, XDR and endpoint','Device coverage, telemetry, detection and controlled containment','Endpoint coverage and response matrix'],
 ['soc','SIEM, SOAR, UEBA & SOC','Log architecture, use cases, retention, triage, ownership and staffing','SOC HLD, ingestion assumptions and response roles'],
 ['threat','Threat intelligence and hunting','Telemetry coverage, hypotheses, intelligence context and detection gaps','Detection use-case map'],
 ['vuln','Risk-based vulnerability and VAPT','Authorized scope, asset inventory, prioritization, change windows and retest','Remediation and verification matrix'],
 ['ir','Incident response and recovery','Incident command, evidence preservation, containment and recovery','Defensive tabletop and restore acceptance'],
 ['cloudsec','Cloud security and CNAPP','Shared responsibility, landing zone, posture, workloads and CI/CD','Cloud control and CNAPP coverage map'],
 ['grc','GRC and security assurance','Risk, ISMS, privacy, evidence, exceptions and audit ownership','Risk register and compliance matrix'],
 ['ot','OT/IoT security','Plant zone boundaries, safe visibility and governed remote support','Zone/conduit HLD and approval matrix'],
 ['ai','AI and supply chain capstone','Least privilege, trustworthy artifacts, untrusted inputs, monitoring and human approval','Defensive architecture review & executive pitch']
];
// Primary references, separate from the 50:50 books/course shortlist. These are reading targets, not fabricated book or video metrics.
const CLOUD_REFS=[
 ['finops','FinOps Framework','https://www.finops.org/framework/','Review operating model, maturity, allocation, optimization and accountability; use business value as the success measure.'],
 ['compute','Kubernetes Cluster Architecture','https://kubernetes.io/docs/concepts/architecture/','Understand control-plane and worker responsibilities, high availability and managed-service boundaries.'],
 ['found','NIST Definition of Cloud Computing (SP 800-145)','https://csrc.nist.gov/pubs/sp/800/145/final','Cloud characteristics, service and deployment models (2011 foundation).'],
 ['aws','AWS Well-Architected Framework','https://docs.aws.amazon.com/wellarchitected/latest/framework/definitions.html','Review pillars and requirements/trade-offs; verify current release.'],
 ['azure','Azure landing zone','https://learn.microsoft.com/azure/cloud-adoption-framework/ready/landing-zone','Resource hierarchy, governance and platform/application landing zone boundaries.'],
 ['gcp','Google Cloud Well-Architected Framework','https://docs.cloud.google.com/architecture/framework','Design recommendations and cross-pillar trade-offs.'],
 ['security','CSA Security Guidance v5','https://cloudsecurityalliance.org/artifacts/security-guidance-v5/','July 2024 guidance: cloud control architecture; review relevant domain for each workload.'],
 ['cnapp','CSA CNAPP overview','https://cloudsecurityalliance.org/blog/2021/10/25/what-is-a-cloud-native-application-protection-platform-cnapp','Conceptual foundations of CSPM/CWPP/CNAPP; not a current product comparison.'],
 ['cnapp','AWS Security Hub / Security Hub CSPM','https://docs.aws.amazon.com/securityhub/latest/userguide/what-are-securityhub-services.html','Check service distinction and current capabilities.'],
 ['cnapp','Google Security Command Center overview','https://docs.cloud.google.com/security-command-center/docs/security-command-center-overview','Verify tier lifecycle and region before design.'],
 ['identity','NIST Zero Trust Architecture','https://csrc.nist.gov/pubs/sp/800/207/final','Policy, trust boundaries, continuous verification; 2020 foundation.']
];
const SECURITY_REFS=[
 ['ot','NIST SP 800-82 Rev. 3 — Guide to OT Security','https://csrc.nist.gov/pubs/sp/800/82/r3/final','September 2023 final; Rev. 4 initial draft exists as of September 2026. Review safe segmentation, reliability and availability requirements; distinguish draft from final.'],
 ['appsec','OWASP API Security Top 10 (2023)','https://api-security.owasp.org/editions/2023/en/0x03-introduction/','Map API control ownership and secure design review to documented risks.'],
 ['ir','NIST SP 800-61 Rev. 3','https://csrc.nist.gov/pubs/sp/800/61/r3/final','2025 final incident-response community profile for CSF 2.0; design preparation, response and recovery.'],
 ['foundation','CIS Critical Security Controls v8.1','https://www.cisecurity.org/controls/v8-1','Prioritize controls and safeguards by business context.'],
 ['iam','NIST Zero Trust Architecture SP 800-207','https://csrc.nist.gov/pubs/sp/800/207/final','2020 baseline: access policy, trust and architecture.'],
 ['sase','MEF 117 SASE Service Attributes and Service Framework','https://www.mef.net/wp-content/uploads/MEF-117.pdf','Service scope and architecture; not a product datasheet.'],
 ['cloudsec','CSA Security Guidance v5','https://cloudsecurityalliance.org/artifacts/security-guidance-v5/','Cloud architecture, control domains and shared responsibility.'],
 ['cloudsec','CSA CNAPP overview','https://cloudsecurityalliance.org/blog/2021/10/25/what-is-a-cloud-native-application-protection-platform-cnapp','Conceptual posture and workload protection distinctions.'],
 ['soc','Microsoft SC-200 learning path','https://learn.microsoft.com/en-us/credentials/certifications/security-operations-analyst/','Use current training and exam objectives for official topics rather than old portal instructions.'],
 ['dlp','Netskope product portfolio','https://www.netskope.com/products','Compare which data channels, privacy and access policies are supported; verify licensing.'],
 ['ir','NIST Cybersecurity Framework','https://www.nist.gov/cyberframework','Govern, identify, protect, detect, respond and recover; align controls with risk.'],
 ['ngfw','Fortinet FortiGate Administrator syllabus','https://training.fortinet.com/local/staticpage/view.php?page=library_fortigate-administrator','Control plane, security policy, HA, logging and verification; version-specific.']
];
/* Comparison candidates are solution families to investigate, not feature-parity or performance claims. */
const CLOUD_COMPARE=[
 ['Cloud architecture and governance','Organizations / Control Tower','Management Groups / Azure Policy','Organization / Resource Manager','Compare tenancy hierarchy, identity federation, policy inheritance, exceptions and account vending.'],
 ['Compute / managed containers','EC2; ECS / EKS','VMs; AKS','Compute Engine; GKE','Compare workload fit, availability, managed responsibility, supported images, service limits and TCO.'],
 ['Serverless / application services','Lambda; ECS on Fargate','Functions; Container Apps','Cloud Run; Cloud Run functions','Compare execution limits, networking, IAM, deployment, cold-start and dependency constraints.'],
 ['Core network and hybrid','VPC; Transit Gateway; Direct Connect','VNet; Virtual WAN; ExpressRoute','VPC; Network Connectivity Center; Cloud Interconnect','Compare routing domains, overlapping IPs, DNS, path diversity, inspection and egress.'],
 ['Storage and database','S3; EBS; RDS','Blob Storage; Managed Disks; Azure SQL','Cloud Storage; Persistent Disk; Cloud SQL','Compare access semantics, durability, latency, backup/restore, data placement and pricing inputs.'],
 ['Identity and key management','IAM; KMS','Microsoft Entra ID; Key Vault','Cloud IAM; Cloud KMS','Compare federation, least privilege, workload identity, secrets/keys and recovery responsibilities.'],
 ['Observability, budgets and cost','CloudWatch; AWS Budgets','Azure Monitor; Cost Management','Cloud Monitoring; Cloud Billing','Compare telemetry retention, alerting, allocation, tagging and exports.'],
 ['Posture and security operations','Security Hub / CSPM; GuardDuty; Inspector','Defender for Cloud; Sentinel','Security Command Center; Google Security Operations','Compare coverage, permissions, findings, integrations, supported tiers and lifecycle.']
];
const SECURITY_COMPARE=[
 ['NGFW / network enforcement','Palo Alto Networks NGFW; Fortinet FortiGate; Cisco Secure Firewall; Check Point Quantum','https://www.fortinet.com/products/next-generation-firewall','Routing integration, HA/session persistence, application policy, TLS inspection constraints, capacity with features enabled.'],
 ['SSE / SASE','Zscaler ZIA/ZPA; Netskope One SSE; Palo Alto Prisma Access; FortiSASE; Cisco Secure Access','https://www.netskope.com/products','Private apps vs internet access, edge location, user/device posture, DNS, DLP, outage behavior and licensing.'],
 ['DLP / CASB','Microsoft Purview; Netskope One; Zscaler data protection; Broadcom Symantec DLP','https://www.netskope.com/products','Supported channels, SaaS API vs inline, classification, false positives, exception and privacy ownership.'],
 ['IAM / privileged access','Microsoft Entra; Okta; CyberArk; BeyondTrust','https://www.microsoft.com/en-in/security/pricing/enterprise-plans','Identity integration, MFA, conditional access, privileged session, lifecycle and recovery.'],
 ['EDR / XDR','Microsoft Defender XDR; CrowdStrike Falcon; Palo Alto Cortex XDR; Fortinet FortiEDR','https://www.fortinet.com/products/endpoint-security/fortiedr','OS/agent coverage, telemetry, containment approval, third-party integration, privacy and performance.'],
 ['SIEM / SOAR','Microsoft Sentinel; Splunk Enterprise Security / SOAR; CrowdStrike Falcon Next-Gen SIEM; Google Security Operations; Cortex XSIAM','https://www.splunk.com/en_us/products/splunk-security-orchestration-and-automation.html','Data volume, retention, parsers, detections, automation permissions, staffing and total operations cost.'],
 ['Cloud native protection','Wiz; Defender for Cloud; AWS Security Hub CSPM; Google Security Command Center; Cortex Cloud','https://www.wiz.io/academy/cloud-security/what-is-a-cloud-native-application-protection-platform-cnapp','Asset coverage, API permissions, workload/runtime, risk prioritization, CI/CD, ticketing and region/licensing.'],
 ['WAF / API protection','Cloudflare WAF; F5 BIG-IP Advanced WAF; AWS WAF; Azure Web Application Firewall; Google Cloud Armor','https://docs.cloud.google.com/architecture/framework','Application/API path, rate limits, false positives, TLS, identity integration, logging and protection scope.'],
 ['Vulnerability / exposure','Tenable; Qualys; Rapid7; Microsoft Defender Vulnerability Management','https://www.cisecurity.org/controls/v8-1','Asset scope, authenticated visibility, prioritization, safety, remediation workflow and evidence.'],
 ['OT visibility and segmentation','Claroty; Nozomi Networks; Dragos; Fortinet industrial security','https://www.cisecurity.org/controls/v8-1','Passive visibility, device compatibility, local autonomy, safety approval and regional services.']
];
