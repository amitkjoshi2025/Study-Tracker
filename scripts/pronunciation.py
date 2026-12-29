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

# Additional engineering terminology, kept as speech rules only. Initialisms
# remain letters unless a conventional word-like reading is explicitly listed.
EXTRA_GROUPS = {
 'routing and service provider': '''RTBH ROV RTR ASPA BGPsec IRR RIR LIR IGP EGP
 EIGRP EIGRPv6 RIP RIPng RIPv2 RPL DUAL DMVPN NHRP mGRE VPLS VPWS PWE3 PW
 L2TP L2TPv3 PPP PPPoE CHAP PAP LCP IPCP LISP EID RLOC TRILL SPB
 OAM CFM Y1731 BUM DF EOR GR NSR NSF GRACE LLGR FRR PIC AIGP MED
 ASBR ABR LSA LSDB SPF SPT RPF PIM PIM-SM PIM-DM PIM-SSM ASM SSM MSDP BSR
 MSDP MVPN mVPN NG-MVPN MDT MDTs RPL RSVP-TE RSVP LSR LER FEC LFIB
 SRGB SRLB SID BSID SRH uSID G-SRv6 PCE PCEP TED CSPF TE SR-TE
 NVO3 GENEVE GUE GTP GTP-U GTP-C UPnP DLNA VRRP HSRP GLBP ECMP UCMP
 BFD LAG LACP PAGP UDLD DTP VTP BPDU RSPAN ERSPAN SPAN CoPP
 RMON WRED RED AQM FQ-CoDel ECN L4S DCBX''',
 'wireless and mobility': '''WMM EDCA DCF PCF HCCA RTS CTS NAV BSS ESS
 MBSSID BSSIDs MLO EHT HE VHT HT UHR TWT DTIM TIM DFS TPC RRM RNR
 AFC FTM RTT WPA3 SAE OWE PMF MFP EAPOL EAP-TTLS EAP-FAST LEAP
 RADIUS RADSEC WIPS WIDS WNMS WFA WLANs CAPWAP LWAPP RRM WLC
 LTE-A NSA SA eNB gNB CU DU RU mmWave CPRI eCPRI FR1 FR2 VoLTE VoNR IMS
 MEC NTN URLLC eMBB mMTC TSN CBRS SAS SIM eSIM UICC''',
 'data center compute storage': '''DASD JBOD JBOF SES SMART IOPS OLTP OLAP
 FCIP FICON VSAN NPIV NPV WWN WWPN WWNN FC-NVMe NVMe-TCP iSER
 NFSv3 NFSv4 SMB3 SMBv3 CIFS SMB Direct RSC MPIO ALUA SCSI-3
 SED TCG FTL TRIM TLC QLC SLC MLC NAND NOR COW ROW R/W WAL
 SMI-S CSP SSDs HDDs GDDR DDR DDR4 DDR5 HBM2 HBM3 LRDIMM RDIMM
 DIMM SODIMM SMT SMP UMA CC-NUMA PCI PCI-X VF PF vCPU vGPU DDA MIG
 IOMMU VT-d VT-x AMD-V SEV TDX SGX EPT NPT RAS BBU PSU OCP
 GPUaaS BGP EVPN-VXLAN VTEPs VPC VLT vPC VDS VSS VNI
 OVF OVA VIB VAMI VCSA vROps vRealize CBT VAAI VASA RDM VMX VMDK
 VTPM VMM UEFI PXE TFTP IPXE DPU IPU SPDK DPDK VPP
 FIO RBD RGW CRUSH OSDs SDSN HBA''',
 'security and identity': '''ABAC ReBAC PBAC DAC MAC DACL SACL ACE ACL
 UPN SPN ADDS ADCS LDAP LDAPS NTLM Kerberos KDC TGT TGS SAM LSASS
 EPM EAM PAM PIM JIT JEA JML SCIM SCEP EST ACME DANE DNSKEY DS NSEC NSEC3
 OCSP CRL CMP CMS X.509 PKCS PKCS11 PKCS12 PGP GPG S/MIME E2EE
 HSTS HPKP CSP CORS CORP COEP COOP SRI SOP WAF WAAP APIsec
 RASP IAST SCA SAST DAST SSDL SDLC SSDLC SSDF ASVS SAMM CWEs
 CVEs CWPP CWPPs ASPM SSPM ISPM ITDR CNAPP ADR CAASM EASM ASM CTEM
 EPP XSIAM XSOAR SOAR XDR NTA TIP TDR UEBA UAM NIDS HIDS HIPS NIPS
 IDS/IPS DPI NGIPS SWG RBI CDR DLP eDLP DSPM DDR DAM DDM FIM UEM MDM
 EMM MAM BYOD CYOD COPE COBO CASB ZTA ZT ZTP PDP PEP PIP PAP
 FDE FBE TDE KEK DEK BYOK HYOK CMK KMS HSM PQC QKD ML-KEM ML-DSA
 SLH-DSA KEM DH ECDH ECDHE ECDSA EdDSA HMAC OTP HOTP TOTP OATH
 IPSec ESP AH IKEv1 IKEv2 PFS XAuth L2TP WireGuard GCM CCM CBC CTR
 HSMs SIEMs MISP OpenIOC CAPEC OCSP CIRT PSIRT CSOC MSSP SOC2
 RMM RATs LOTL LOLBins BIA BCP BCMS ISMS ISMP PIA DPIA DPA DPO
 DLPs CERT-In NCIIPC MeitY DPDP IRDAI RBI SEBI PCI P2PE EMV PCIe''',
 'cloud platforms and automation': '''VPCe VPCs VNET VNETs VNet VNET peering
 VPC-SC PSC PrivateLink ENA EFA Fargate NACL SG ASG DMS RDS IAM IDC
 AWS IAM Identity Center GCS GCE GKE GKEs GCR CloudSQL BigQuery
 AKS AVD ARM Bicep AAD Entra ADLS ADX ADF ACI AVS Azure Arc
 VMSS AIB ASR RSV S2S P2S ER VNG UDR NSG ASG NVA VWAN
 CSP CSPs MSP CSPM IaC IaM PaaS SaaS IaaS BPaaS CaaS DBaaS
 GitHub CI/CD CICD SCM IaC IdP IdPs IaC IaC K8S k8s CRI-O
 K3s RKE RKE2 OKE OCP CAPI KEDA Karpenter HPA VPA PDB PSS PSA
 PSP CNI CSI CRD CRDs CRI PV PVC PVCs PVS SCC OPA RBAC
 SPIFFE SPIRE WASM WebAssembly eBPF XDP BCC BTF CO-RE
 OTEL OTel OpenAPI OpenTofu HCL IaC TOML INI JMESPath JQ
 ArgoCD FluxCD Tekton TektonCD NATS MQTT AMQP JMS Kafka KSQL
 SQL NoSQL NewSQL ACID BASE CAP PACELC CQRS CDC WAL MVCC BLOB
 OLTP OLAP ETL ELT DWH DBMS RDBMS DBaaS HTAP MPP S3 GCS ADLS
 KQL SPL NRQL PromQL LogQL SLOs SLIs SLAs MTTR MTTD MTBF MTTA
 MTTC SRE DORA DORA metrics APM RUM DEM ITOM ITSM CMDB ITAM SAM HAM
 SLA SLO RTO RPO BCDR DR BCP DRaaS WAF CDN CDNaaS''',
 'AI infrastructure and engineering': '''LLMs LLMs RL RLHF RLAIF RFT SFT
 DPO PPO GRPO QLoRA PEFT LoRA RAG GraphRAG HyDE BM25 HNSW ANN
 IVF PQ OPQ VDB KV cache KV FP32 FP16 BF16 FP8 INT8 INT4 QAT PTQ
 GPT BERT T5 ViT VAE VLM MLLM SLM MoE MHA MQA GQA RoPE ALiBi
 CUDA cuDNN NCCL RCCL NVLink NVSwitch NIM NGC Triton vLLM
 ONNX ORT GGUF GGML MLX TPU GPU NPU XLA MLIR TVM IREE
 A100 H100 H200 B200 GB200 MI300X UALink UltraEthernet UEC
 MCP A2A ACP AGI ASI DSPy DSP TTS STT ASR NLU NLG OCR OMR HTR
 BLEU ROUGE WER CER MOS RTF E2E E2E-TTS TTS AIoT AIOps LLMOps''',
 'presales operations and verticals': '''RFI RFP RFQ RFx RFT RFB IFB IFQ
 EOI NIT NIB ITB ICB NCB PPP EPC BOOT BOT BOO DBFO O&M OLA
 UCaaS CCaaS CPaaS IUC CSAT NPS CES FCR AHT ACW IVR ACD CTI
 SOW PWS TOR BRS BRD FRD FSD SRS SDS NFR FR TRD HLD LLD LOM
 MOP EOP SOP SDD SAD ADR ADD SoA RASCI DACI RACI RAS RAG
 OPEX CAPEX OpEx CapEx ROI ROCE ROA ROE EBITDA EBIT EPS P&L
 GAAP IFRS NPV IRR WACC DCF TCO TCV ACV ARR MRR CAC CLV LTV
 COGS GM GP ASP ASPs ASPM CRR NRR GRR QBR EBR MBR VOC VoC
 MEDDPICC MEDDIC SPIN BANT CHAMP GPCT HBR ABM MQL SQL SAL
 ICP TAM SAM SOM GTM PLG PQL RFPs RFQs RFIs OEMs VARs SIs
 MSAs NDAs SOWs POCs POC PoC UAT SIT QA QC IQ OQ PQ V&V
 FMEA FMECA FTA HAZOP HAZID SIL ALARP ISO IEC ISAE SSAE SOC1
 SOC2 SOC3 HITRUST HIPAA HL7 FHIR DICOM PACS RIS HIS EHR EMR
 LIS LIMS HIE PHI PII PHR RPM CDS CDSS MDM
 BFSI NBFC UPI NEFT RTGS IMPS SWIFT ISO20022 NPCI NPCI
 POS ATM AML KYC KYB KYT CBDC BaaS PSP TSP PSPs PCI-DSS
 ERP MRP MRP-II MES MOM PLM PDM CAD CAM CAE CNC SCADA
 OPC-UA OPC UA IIoT ISA-95 ISA-99 ISA-62443 IEC-62443
 OEE MTBF MTTR TPM TQM SPC QC QMS EAM CMMS GIS BIM BMS BEMS
 WMS TMS SCM RFID EPC GS1 EDI ASN EDI EDIFACT TMS OMS PIM
 LMS LXP SIS MOOC BYOD UGC AICTE NAAC''',
}
_EXTRA_SPOKEN = {
 'EIGRPv6':'E I G R P version six','RIPv2':'R I P version two','RIPng':'R I P N G',
 'BGPsec':'B G P sec','mGRE':'multipoint G R E','PPPoE':'P P P over Ethernet',
 'L2TPv3':'L two T P version three','PIM-SM':'P I M sparse mode',
 'PIM-DM':'P I M dense mode','PIM-SSM':'P I M source specific multicast',
 'SR-TE':'S R T E','uSID':'micro S I D','GENEVE':'gene eve',
 'CoPP':'control plane policing','FQ-CoDel':'F Q co del','Y1731':'Y seventeen thirty one',
 'WPA3':'W P A three','EAP-TTLS':'E A P T T L S','RadSec':'rad sec','CAPWAP':'cap wap',
 'mmWave':'millimeter wave','VoLTE':'voice over L T E','VoNR':'voice over N R',
 'eCPRI':'E C P R I','eSIM':'E sim','NVMe-TCP':'N V M E T C P',
 'FC-NVMe':'F C N V M E','NFSv3':'N F S version three','NFSv4':'N F S version four',
 'SMBv3':'S M B version three','SMB3':'S M B three','vPC':'virtual port channel',
 'vCPU':'virtual C P U','vGPU':'virtual G P U','vTPM':'virtual T P M',
 'vSphere':'V sphere','PXE':'pixie','iSER':'eye ser','iPXE':'eye pixie','QEMU':'Q E M U',
 'Kubernetes':'koo ber net ease','k8s':'Kubernetes','K8S':'Kubernetes','K3s':'K three S',
 'VNet':'V net','Entra':'en trah','Bicep':'bicep','CloudSQL':'cloud S Q L',
 'BigQuery':'big query','Karpenter':'car penter','ArgoCD':'argo C D','FluxCD':'flux C D',
 'OpenTofu':'open tofu','WebAssembly':'web assembly','WASM':'wasm','PromQL':'prom Q L',
 'LogQL':'log Q L','JMESPath':'james path','NATS':'nats','NoSQL':'no S Q L',
 'PostgreSQL':'post gress Q L','Redis':'red iss','NGINX':'engine X','Nginx':'engine X',
 'OpenTelemetry':'open telemetry','OTel':'O tel','SPIFFE':'spiffy','SPIRE':'spire',
 'ReBAC':'R E B A C','Kerberos':'ker ber os','LDAPS':'L D A P S','SCIM':'skim',
 'ACME':'acme','X.509':'X five oh nine','S/MIME':'S MIME','EdDSA':'ed D S A',
 'ECDHE':'E C D H E','ML-KEM':'M L K E M','ML-DSA':'M L D S A',
 'SLH-DSA':'S L H D S A','WireGuard':'wire guard','IPSec':'I P sec',
 'XAuth':'X auth','LOLbins':'L O L bins','LOLBins':'L O L bins','MITRE ATT&CK':'my ter attack',
 'CERT-In':'cert in','MeitY':'may ty','eDLP':'E D L P','XSIAM':'X S I A M',
 'XSOAR':'X soar','QLoRA':'Q low rah','GraphRAG':'graph rag','HyDE':'hide',
 'RoPE':'rope','ALiBi':'alibi','CUDA':'koo dah','cuDNN':'koo D N N',
 'NCCL':'nickel','RCCL':'rickel','NVLink':'N V link','NVSwitch':'N V switch',
 'vLLM':'V L L M','ONNX':'onnix','GGUF':'G G U F','GGML':'G G M L',
 'A100':'A one hundred','H100':'H one hundred','H200':'H two hundred',
 'B200':'B two hundred','GB200':'G B two hundred','MI300X':'M I three hundred X',
 'UALink':'U A link','FP32':'F P thirty two','FP16':'F P sixteen','BF16':'B F sixteen','FP8':'F P eight',
 'INT8':'int eight','INT4':'int four','A2A':'A two A','BM25':'B M twenty five',
 'MLOps':'M L ops','DSPy':'D S Pie','CPaaS':'C P as a service','BPaaS':'B P as a service',
 'OpEx':'operating expense','CapEx':'capital expenditure','P&L':'P and L',
 'RFIs':'R F Is','RFPs':'R F Ps','RFQs':'R F Qs',
 'OEMs':'O E Ms','PoCs':'proofs of concept','VoC':'voice of the customer',
 'FHIR':'fire','DICOM':'die com','HL7':'H L seven','HITRUST':'high trust',
 'ISO20022':'I S O twenty thousand twenty two','PCI-DSS':'P C I D S S',
 'OPC-UA':'O P C U A','ISA-95':'I S A ninety five','ISA-99':'I S A ninety nine',
 'IEC-62443':'I E C six two four four three','ISA-62443':'I S A six two four four three',
 'OEE':'O E E','RFID':'R F I D','EDIFACT':'eddy fact','DPDP':'D P D P',
}
# Only expand uppercase tokens with at least three letters, avoiding English
# words/short acronyms that are genuinely ambiguous in unrestricted prose.
_EXTRA_SKIP=set('ADD ACE AIM ARC ARM ART ASK ATM BAD BAR BAT BED BIG BLOB BOT BOX BUS BUY CAB CAD CAP CAR CAT COW CUT DAM DASH DAY DEN DIE DIS DOG DRY DUE EAR EAT EEL END ERA EYE FAT FED FIT FIX FLY FOR FOX FUN GAP GAS GAT GET GIT GNU GOD GUM HAM HAT HAY HOT HOW HUB HUE ICE IDA IMP INK INN ION JAM JAR JET JOB JOY KEY KIT LAB LAP LAW LAY LED LEG LET LID LIE LOG LOT LOW MAC MAD MAN MAP MAT MAX MAY MED MET MID MIX MOB MOM MOT MUD MUG NET NEW NIT NOD NOR NOT NOW NUN NUT OAK OAR OAT ODD OFF OIL OLD ONE OPT ORB OUT OVA OWN PAD PAN PAP PAT PAW PAY PEN PET PIE PIN PIT PLY POD POP POS POT PRO PUB PUG PUSH PUT RAM RAP RAT RAW RED REF REP RID RIM RIP ROB ROD ROT ROW RUB RUE RUN RUT RYE SAD SAM SAP SAT SAW SAX SAY SEE SET SEW SEX SHE SIP SIT SKI SKY SLY SOB SON SOW SOY SPA SPY SUM SUN TAB TAN TAP TAR TAX TEA TEE TEN THE TIE TIN TIP TOE TOP TOW TOY TRY TUB TWO URN USE VAN VAT VET VIA VIE VOW WAR WAS WAX WAY WEB WET WHO WHY WIG WIN WIT WON WOW YAM YES YET YOU ZIP'.split())
for group,words in EXTRA_GROUPS.items():
    for word in words.split():
        if re.fullmatch(r'[A-Z][A-Z0-9/-]{2,14}',word) and word not in _EXTRA_SKIP:
            TERMS.setdefault(word,' '.join('slash' if c=='/' else c for c in word if c!='-'))
            SOURCE_GROUP.setdefault(word,group)
TERMS.update(_EXTRA_SPOKEN)
CURATED_TERMS=dict(TERMS)
# Daily rules are never arbitrary spoken strings from scraped content: only
# strictly validated uppercase initialisms, then spell their own letters.
def validated_daily_rules(payload):
    if not isinstance(payload,dict):return {}
    entries=payload.get('terms',{})
    if not isinstance(entries,dict):return {}
    return {k:' '.join(k) for k,v in list(entries.items())[:600]
            if isinstance(k,str) and re.fullmatch(r'[A-Z]{3,8}',k)
            and k not in CURATED_TERMS and k not in _EXTRA_SKIP
            and isinstance(v,dict) and v.get('status')=='evidence-linked initialism'}
def load_daily():
    import json
    from pathlib import Path
    try:return validated_daily_rules(json.loads((Path(__file__).resolve().parents[1]/'latest/data/pronunciation-learned.json').read_text()))
    except (OSError,ValueError):return {}
LEARNED_TERMS=load_daily()
TERMS.update(LEARNED_TERMS)
PATTERN=re.compile(r'(?<![\w])(?:'+'|'.join(re.escape(t) for t in sorted(TERMS,key=len,reverse=True))+r')(?![\w])')
