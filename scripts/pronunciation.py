"""Curated technical speech lexicon, independently maintainable from source text.

Speech forms are editorial defaults (English), not a claim of a uniquely correct
pronunciation. Ambiguous acronyms stay spelled out unless context is explicit.
"""
import re

# Initialisms are spoken letter by letter, not treated as unknown English words.
# Source groups are starting points for human verification in the review queue.
GROUPS = {
 'networking': ('https://www.rfc-editor.org/', '''
ARP NDP ICMP ICMPv6 IGMP MLD DHCP DHCPv6 DNS DNSSEC DoH DoT DNS64
NAT PAT CGNAT SNAT DNAT TCP UDP SCTP MTU MSS PMTUD TTL ECN DSCP
QoS CoS ToS ACL PBR OSPF OSPFv3 BGP MP-BGP iBGP eBGP BGP-LS RPKI ROA
VRF MPLS LDP RSVP RSVP-TE SR-MPLS SRv6 BFD LFA TI-LFA L2VPN L3VPN
EVPN VXLAN VTEP VNI IRB ESI MAC FIB RIB ECMP MC-LAG MLAG LACP STP RSTP
MSTP PVST PVST+ RSTP LLDP CDP PoE PoE+ PoE++ PTP NTP SNMP NETCONF
RESTCONF YANG gNMI gRPC IPFIX sFlow DCI WAN LAN MAN WLAN WWAN SD-WAN
SD-LAN SD-WLAN SDA SDN NFV NFVI VNF CNF SFC GRE IPsec IKE IKEv2
WLC SSID BSSID RSSI SNR MCS OFDM OFDMA MU-MIMO EAP PEAP EAP-TLS
PSK WPA WPA2 WPA3 OWE 5G NR LTE EPC RAN O-RAN UPF AMF SMF
'''),
 'security': ('https://csrc.nist.gov/glossary', '''
CVE CVSS CWE CPE CISA KEV NVD EPSS MITRE ATT&CK SIEM SOAR SOC CSIRT CERT
EDR XDR MDR NDR AV NGFW WAF IPS IDS UTM DLP CASB SSE SASE ZTNA SDP
IAM PAM IGA MFA SSO SAML OAuth OIDC JWT JWK JWKS RBAC ABAC PBAC
PKI CA CSR CRL OCSP HSM TPM TEE AES RSA ECC ECDSA SHA HMAC KDF
TLS SSL mTLS HTTPS HTTP SSH SCP SFTP FTP VPN VDI DNSSEC
CSPM CWPP CIEM CNAPP SSPM DSPM DAST SAST SCA SBOM VEX SLSA
NAC DDoS DoS APT IOC IOA TTP YARA STIX TAXII OSINT CTI DFIR IR
RAT RCE XSS CSRF SSRF SQLi BEC MFA FIDO FIDO2 U2F UBA UEBA
OT IT ICS IIoT IoT SCADA PLC DCS HMI IEC ISA PCI DSS GDPR HIPAA
NIS2 DORA ISO NIST CIS OWASP CMMC FedRAMP FIPS
'''),
 'cloud': ('https://docs.aws.amazon.com/', '''
AWS GCP VPC VNet IAM EC2 S3 EBS EFS RDS ECS EKS AKS GKE ACR ECR
SQS SNS KMS STS AZ VM VMSS AMI ENI ALB NLB ELB TGW VPN DX
IaC CI/CD CD CI API REST SOAP SDK CLI GUI JSON YAML XML HTML
SaaS PaaS IaaS FaaS DBaaS CaaS CDN DNS SRE SLI SLO SLA
HPA VPA CNI CSI CRI OCI OOM RBAC PVC PV CRD ETCD
FinOps AIOps DevOps GitOps MLOps
'''),
 'datacenter': ('https://www.snia.org/education/online-dictionary', '''
CPU GPU TPU NPU DPU NIC SmartNIC HBA FPGA ASIC SRAM DRAM HBM
RAM ROM ECC SSD HDD NVMe NVMe-oF SAS SATA SCSI iSCSI FC FCoE
SAN NAS DAS RAID LUN SMB NFS DFS Ceph RBD OSD HCI SDS
RDMA RoCE RoCEv2 iWARP PFC ETS DCB PCIe CXL NUMA SR-IOV
BMC IPMI UEFI BIOS UPS PDU CRAC CRAH PUE DCIM
ESXi VMFS vSAN NSX VCF VCP vCenter VMDK VHDX KVM QEMU
VDI VDI DRS HA FT vMotion RPO RTO BCP DR DRaaS
'''),
 'presales': ('https://www.acquisition.gov/', '''
RFx RFX RFI RFP RFQ RFC RFT ITT EOI PQQ SOW MSA NDA LOI
BoM BOM BoQ BOQ WBS HLD LLD SoW PoC POC PoV POV MVP
SLA SLO KPI KRI ROI TCO NPV IRR CAPEX OPEX TAM SAM SOM
RACI RAID SWOT PESTLE BANT MEDDIC MEDDPICC CRM ERP CPQ ARR MRR
CIO CTO CISO CFO CEO COO CDO VP ITSM ITIL ITOM CMDB CAB UAT FAT SAT
RCA PIR SOP MOP EOL EOS EOSL GA LTS OEM VAR MSP MSSP SI ISV
SMB SME BFSI B2B B2C CX CCaaS UCaaS UC VoIP SIP SBC PSTN
'''),
 'ai': ('https://www.nist.gov/itl/ai-risk-management-framework', '''
AI ML DL NLP LLM SLM RAG GenAI LLMOps RLHF DPO PEFT LoRA
MCP VLM LMM MoE ANN RNN CNN GAN GNN GPU TPU NPU TOPS FLOPS
'''),
}
# Word-like names, mixed-case terms, and difficult letters keep approved readings.
# These override the generic letter spell-out list.
SPOKEN = {
 'SASE':'sassy','SIEM':'seem','SOAR':'soar','SOC':'S O C','CISA':'sissa',
 'SSE':'S S E','QUIC':'quick','IPsec':'I P sec','IPv4':'I P version four','IPv6':'I P version six',
 'SD-WAN':'S D WAN','SD-LAN':'S D LAN','SD-WLAN':'S D W LAN',
 'LAN':'LAN','WAN':'WAN','WLAN':'W LAN','VLAN':'V LAN','VXLAN':'V X LAN',
 'IS-IS':'I S I S','BGP-LS':'B G P L S','MP-BGP':'M P B G P',
 'iBGP':'internal B G P','eBGP':'external B G P','SRv6':'S R version six',
 'OSPFv3':'O S P F version three','ICMPv6':'I C M P version six',
 'DNSSEC':'D N S sec','DHCPv6':'D H C P version six','DDoS':'D D O S',
 'DoS':'D O S','RFx':'R F X','RFX':'R F X','PoC':'proof of concept','POC':'proof of concept',
 'PoV':'proof of value','POV':'P O V','TCO':'total cost of ownership','ROI':'R O I',
 'BoM':'bill of materials','BOM':'B O M','BoQ':'bill of quantities','BOQ':'B O Q',
 'SOW':'S O W','SoW':'statement of work','MFA':'M F A','NAC':'N A C',
 'CASB':'cas bee','CNAPP':'C N app','CSPM':'C S P M','OAuth':'O auth','SAML':'sam el',
 'SCADA':'skay duh','TACACS+':'tack axe plus','IoT':'I O T','IIoT':'industrial I O T',
 'NIST':'nist','HIPAA':'hip uh','PCI DSS':'P C I D S S','MITRE ATT&CK':'my ter attack',
 'MITRE':'my ter','MITRE ATTACK':'my ter attack','CVSS':'C V S S','EPSS':'E P S S',
 'SaaS':'sass','IaaS':'I A A S','PaaS':'pass','FaaS':'F A A S','IaC':'infrastructure as code',
 'NaaS':'network as a service','UCaaS':'U C as a service','CCaaS':'C C as a service',
 'DRaaS':'disaster recovery as a service','REST':'rest','RESTCONF':'rest conf',
 'NETCONF':'net conf','YANG':'yang','gNMI':'G N M I','gRPC':'G R P C',
 'JSON':'jay son','YAML':'yam el','XML':'X M L','SQL':'S Q L',
 'Kubernetes':'koo ber net ease','kubectl':'cube control','K8s':'Kubernetes',
 'Istio':'iss tee oh','Envoy':'en voy','Prometheus':'pro mee thee us','Grafana':'grah fah na',
 'Terraform':'terraform','Ansible':'an si bul','OpenTelemetry':'open telemetry',
 'OpenConfig':'open config','GitOps':'git ops','DevOps':'dev ops','FinOps':'fin ops',
 'AIOps':'A I ops','MLOps':'M L ops','LLMOps':'L L M ops','GenAI':'generative A I',
 'LoRA':'low rah','RAG':'rag','MoE':'M O E','RoCE':'rocky','RoCEv2':'rocky version two',
 'NVMe':'N V M E','NVMe-oF':'N V M E over fabrics','iSCSI':'eye scuzzy','SCSI':'scuzzy',
 'FCoE':'F C over Ethernet','iWARP':'eye warp','PCIe':'P C I express','SR-IOV':'S R I O V',
 'Ceph':'sef','QEMU':'Q E M U','ESXi':'E S X I','vSAN':'V san','vSphere':'V sphere',
 'vCenter':'V center','vMotion':'V motion','VMware':'V M ware','Nutanix':'new tan ix',
 'Cisco':'sis co','Meraki':'meh rah kee','RUCKUS':'ruck us','Ruckus':'ruck us',
 'Arista':'ah ris tah','Juniper':'joo ni per','Fortinet':'fort ih net','FortiGate':'forti gate',
 'FortiOS':'forti O S','Zscaler':'zee scaler','Netskope':'net scope','Palo Alto':'Palo Alto',
 'PAN-OS':'pan O S','Prisma Access':'prisma access','Check Point':'check point',
 'F5':'F five','Citrix':'sit riks',
 'MikroTik':'my kro tick','Ubiquiti':'you bik wi tee','HPE':'H P E','H3C':'H three C',
 'Huawei':'wah way','Huawei Cloud':'wah way cloud','Azure':'azh er','Google Cloud':'Google Cloud',
 'OpenShift':'open shift','Proxmox':'prox mox','InfiniBand':'in fini band',
 'EtherChannel':'ether channel','Wi-Fi':'why fie','Wi-Fi 6E':'why fie six E',
 'Wi-Fi 7':'why fie seven','5G':'five G','4G':'four G','3GPP':'three G P P',
 'IEEE':'I triple E','IETF':'I E T F','CNCF':'C N C F','APNIC':'A P NIC',
 'Mplify':'em plify','MEF':'M E F','OWASP':'oh wasp','eBPF':'E B P F',
 'FIDO2':'fido two','YARA':'yah rah','STIX':'sticks','TAXII':'taxi',
 'SQLi':'S Q L injection','sFlow':'S flow','iPerf':'eye perf','iperf':'eye perf',
 'gNMIc':'G N M I C','sFlow':'S flow','RPKI':'R P K I','BoM':'bill of materials',
 'Gbps':'gigabits per second','Mbps':'megabits per second','Tbps':'terabits per second',
 'Kbps':'kilobits per second','GB':'gigabytes','TB':'terabytes','MB':'megabytes','ms':'milliseconds',
}

# Simple initialisms can safely be pronounced character by character. Digits and
# mixed-case special forms have explicit overrides above or remain untouched.
TERMS={}
SOURCE_GROUP={}
for group,(url,words) in GROUPS.items():
    for word in words.split():
        if re.fullmatch(r'[A-Z][A-Z0-9+/-]{1,14}',word):
            TERMS[word]=' '.join('plus' if c=='+' else ' slash ' if c=='/' else c for c in word if c!='-')
        SOURCE_GROUP.setdefault(word,group)
TERMS.update(SPOKEN)
# Short words which collide with normal English are never auto-expanded.
for word in ('IT','IR','CA','AM','PM','AS','IS','AT','OR','DO','NO'):
    TERMS.pop(word,None)
# Semantic ambiguity is handled explicitly, not by a global expansion.
TERMS.update({'RFC':'R F C','SMB':'S M B','RAID':'raid','SLA':'S L A'})
PATTERN=re.compile(r'(?<![\w])(?:'+'|'.join(re.escape(t) for t in sorted(TERMS,key=len,reverse=True))+r')(?![\w])')
def normalize(text):
    # Domains: prefer explicit context, preserve an acronym if not clear.
    text=re.sub(r'\bRFC\s*(?=\d{3,5}\b)','R F C ',text)
    return PATTERN.sub(lambda m:TERMS[m[0]],text)
