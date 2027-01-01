'use strict';
// Original study pathways; use linked official exam blueprint for full and current objectives.
const CERT_PATHS=[
 ['CCNA 200-301','Cisco networking associate','SA102 SA201 SA301 SA203 SA204','Network infrastructure, MAC/VLAN/trunks, IP routing, services, security and programmability.','https://learningnetwork.cisco.com/s/ccna-exam-topics','v1.1 ends Feb 2, 2027; v2.0 starts Feb 3. Check the new topics before testing.','https://learningnetwork.cisco.com/s/ccna-v2-exam-topics'],
 ['CCNP Enterprise','ENCOR + concentration','SA201 SA301 SA502 SA503 SA403 SA203','Enterprise architecture, virtualization/VRFs, routing, assurance, security and automation; ENARSI focus on advanced routing and services.','https://learningnetwork.cisco.com/s/ccnp-enterprise','Core exam plus a concentration; larger topologies and real IOS feedback are essential.'],
 ['AZ-802','Windows Server Administrator Associate','SA202 SA401 SA402 SA501 SA601 SA503','AD DS, hybrid administration, Hyper-V/VMs, networking, storage, security and service monitoring.','https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-802','Current Windows Server pathway. Practice Azure Arc and Windows Admin Center in a permitted environment.'],
 ['AZ-800 / AZ-801','Legacy Windows Server hybrid skills','SA202 SA401 SA501 SA601 SA503','Core server roles, hybrid identity and advanced recovery, security and troubleshooting.','https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-800','Retired September 30, 2026. Study these skills, but follow AZ-802 for current exam preparation.','https://learn.microsoft.com/en-us/credentials/resources/study-guides/az-801'],
 ['MCSA / MCSE','Legacy Microsoft systems administration','SA101 SA202 SA401 SA501 SA204','Windows Server, Active Directory, DNS, DHCP, file services, virtualization and PowerShell.','https://learn.microsoft.com/en-us/credentials/','Retired credential family. Do not book obsolete exam codes; use role-based certifications.'],
 ['AZ-900','Azure Fundamentals','SA101 SA601 SA203','Shared responsibility, cloud service models, resources, subscriptions, cost and governance.','https://learn.microsoft.com/en-us/credentials/certifications/exams/az-900/','First cloud pathway; no deployment required to learn fundamentals.'],
 ['AZ-104','Azure Administrator','SA202 SA601 SA501 SA503 SA403','Resource governance, identity, VNets, compute, storage, monitoring and recovery.','https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-104','Use the official objectives and supervised cloud lab. Actual Azure resources may cost money.'],
 ['SC-300','Identity and Access Administrator','SA202 SA203 SA401 SA603','Identity lifecycle, authentication, access evaluation, workload identities and governance.','https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/sc-300','Some features require qualifying Entra licensing.'],
 ['MD-102','Endpoint Administrator','SA101 SA202 SA203 SA401','Device enrollment, endpoint protection, application deployment and updates.','https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/md-102','Intune features require appropriate licensing and test devices.'],
 ['CompTIA A+','Desktop and support fundamentals','SA101 SA102 SA103 SA202 SA302','Hardware, operating systems, network basics, security, troubleshooting and operational procedures.','https://www.comptia.org/certifications/a','Check both current exam objective documents.'],
 ['CompTIA Network+','Vendor-neutral networking','SA102 SA201 SA301 SA502','Network models, installation, operations, security and troubleshooting.','https://www.comptia.org/certifications/network','Use Wireshark and isolated LAN labs.'],
 ['CompTIA Security+','Security operations foundations','SA203 SA303 SA202 SA503','Threats, controls, architecture, operations, governance and incident response.','https://www.comptia.org/certifications/security','Use safe defensive simulations and current exam objectives.'],
 ['CompTIA Server+','Server operations','SA101 SA401 SA402 SA501 SA503','Server hardware, administration, storage, recovery, availability and troubleshooting.','https://www.comptia.org/certifications/server','Practise recovery and diagnostics in disposable virtual machines.'],
 ['RHCSA EX200','Red Hat system administration','SA103 SA402 SA501 SA203','Shell, packages, services, permissions, filesystem, networking and security controls.','https://www.redhat.com/en/services/training/ex200-red-hat-certified-system-administrator-rhcsa-exam','Performance-based; use the RHEL version specified by Red Hat.'],
 ['LFCS','Linux Foundation system administration','SA103 SA402 SA501 SA503','Command line, system operations, networking, storage and users.','https://training.linuxfoundation.org/certification/linux-foundation-certified-sysadmin-lfcs/','Use hands-on Linux VMs and practise without answer hints.'],
 ['CKA','Kubernetes administration','SA403 SA602 SA503 SA601','Cluster architecture, workloads, scheduling, networking, storage and troubleshooting.','https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/','Use a local disposable cluster; terminal proficiency is essential.'],
 ['AWS Cloud Practitioner / SysOps','AWS operations pathway','SA601 SA203 SA501 SA503 SA403','Cloud models, IAM, network and compute, monitoring, backups and cost.','https://aws.amazon.com/certification/','Check the current AWS certification catalog for exam names and objectives.'],
 ['ITIL','Service management','SA302 SA303 SA503 SA701','Incidents, requests, change enablement, service levels and continual improvement.','https://www.peoplecert.org/','Use vendor materials for official definitions and the current syllabus.']
];
const LAB_GUIDES=[
 ['Azure for students (eligible learners)','https://azure.microsoft.com/en-ca/free/students/',[
 'Check current eligibility and verify student status using your school account. The offer describes US $100 credit for eligible students; no credit card is required for that student offer. Do not use someone else’s academic identity.',
 'Open portal.azure.com; confirm the directory, subscription type, remaining credit and expiration before creating anything.',
 'Start with read-only exploration: subscriptions, resource groups, Azure Policy, IAM and virtual networks. No cloud access? Study SA601 using browser simulations.',
 'If creating a lab, inspect the pricing estimate, region and SKU first. Keep a separate lab resource group and do not expose management ports publicly.',
 'After practice, delete only your dedicated lab resource group; review remaining disks, public IPs, snapshots, backups and billing.']],
 ['Azure free account (new eligible customers)','https://azure.microsoft.com/en-us/pricing/purchase-options/azure-account',[
 'Use the official signup page with your own account. Eligibility and verification vary; review the terms. The free account advertises US $200 credit for 30 days.',
 'Select the free account rather than pay-as-you-go if available. Free service amounts depend on SKU, region and duration; credit is not unlimited free usage.',
 'Before deploying, open Cost Management + Billing, review credit and create an actual/forecast budget alert. A budget is a notification, not an automatic spending cap.',
 'Follow SA601 labs: resource group → VNet and subnet design → identity and RBAC → optional VM or storage after checking price. Prefer simulated or local practice when avoiding any charges.',
 'Do not upgrade to paid billing unless you explicitly accept charges. Deallocating a VM alone may leave billable disks and IPs. Delete your lab resources and recheck cost.']],
 ['Microsoft 365 developer sandbox (eligibility required)','https://learn.microsoft.com/en-us/office/developer-program/microsoft-365-developer-program-faq',[
 'Join only through a legitimate eligible path, such as a qualifying Visual Studio subscription or eligible partner program. General registration does not guarantee an E5 sandbox.',
 'Complete the developer profile and verification; if offered, choose Set up E5 subscription on the developer dashboard. Read current billing requirements first. Stop if paid enrollment or removal of a spending limit is required and you do not accept charges.',
 'Enable MFA, use fictitious accounts and separate the sandbox from any workplace tenant. Developer sandboxes are temporary and for development/testing; renewal is not guaranteed.',
 'Use SA202 and SA603 for identity, groups, delegated access, mail flow and device concepts. Account features depend on available licensing.']],
 ['Cisco Packet Tracer — beginner network labs','https://skillsforall.com/resources/lab-downloads',[
 'Create a Cisco Networking Academy account, obtain Packet Tracer through Cisco’s official resources and install for your supported OS. Do not download unofficial installers.',
 'Build an isolated LAN: add two PCs and a Layer 2 switch; connect each PC to a switch Ethernet port. Set PC1 192.168.10.10/24 and PC2 192.168.10.20/24.',
 'From PC1 command prompt run ping 192.168.10.20. On the switch run show mac address-table after traffic. In Simulation mode inspect ARP followed by ICMP.',
 'Extend this lab with a router and two VLANs after SA201. Verify trunk VLANs, gateway IPs and inter-VLAN connectivity before changing anything else.']],
 ['Cisco Modeling Labs Free — enterprise practice','https://developer.cisco.com/docs/modeling-labs/cml-free/',[
 'Register for CML-Free, inspect host requirements and install the official version. CML 2.11 permits five network-device nodes plus five auxiliary nodes; verify your installed version.',
 'Use only bundled or properly licensed images. CML images are licensed for CML; do not move them into other emulators.',
 'Create an isolated two-router topology. Assign 10.10.10.1/30 and 10.10.10.2/30 to directly connected routed interfaces, enable interfaces, then verify ping and show ip interface brief. Add separate loopback addresses and configure OSPF in area 0 on both routers; verify show ip ospf neighbor and show ip route.',
 'Save topology, export configuration evidence, stop nodes after the lab. Follow SA502 and SA301.']],
 ['GNS3 and local Linux/Windows VMs','https://docs.gns3.com/docs',[
 'GNS3 is free and open source; device images can have separate licensing. Install from the official site, use legal images and the GNS3 VM if required.',
 'For server practice, use a supported local hypervisor and official OS installation/evaluation media under their license terms. Start with one Linux VM and an isolated virtual network.',
 'Snapshot before a change; use fictional users; configure and verify a service using SA103/SA402. For Windows AD, use a dedicated isolated Windows Server plus a client VM as described in SA202/SA401.',
 'Never bridge experimental DHCP, DNS, identity or routing services onto a workplace or home LAN without authorization.']]
];
let activeCert=0;
function renderCertifications(){
 const E=programEscape;
 $('#certGrid').innerHTML=CERT_PATHS.map((c,i)=>'<button class="cert-card '+(i===activeCert?'on':'')+'" data-cert="'+i+'" aria-pressed="'+(i===activeCert)+'"><strong>'+E(c[0])+'</strong><small>'+E(c[1])+'</small></button>').join('');
 $('#certGrid').querySelectorAll('[data-cert]').forEach(b=>b.onclick=()=>{activeCert=+b.dataset.cert;renderCertifications()});
 const c=CERT_PATHS[activeCert];
 $('#certDetail').innerHTML='<h3>'+E(c[0])+' · '+E(c[1])+'</h3><p>'+E(c[3])+'</p><p class="muted">'+E(c[5])+'</p><div class="cert-courses">'+c[2].split(' ').map(code=>'<button class="chip-btn" data-cert-course="'+code+'">'+E(code+' '+courseOf(code).title)+'</button>').join('')+'</div><p><a target="_blank" rel="noopener noreferrer" href="'+E(c[4])+'">Official exam objectives / certification catalog ↗</a>'+(c[6]?' · <a target="_blank" rel="noopener noreferrer" href="'+E(c[6])+'">Additional official blueprint ↗</a>':'')+'</p><p class="muted">Complete these courses, then compare every objective against the official blueprint and practise any missing vendor-specific features in a real lab.</p>';
 $('#certDetail').querySelectorAll('[data-cert-course]').forEach(b=>b.onclick=()=>{const p=courseOf(b.dataset.certCourse);programTerm=p.term;selectedCourse=p.code;activeAssessment=null;renderProgram();$('#programSection').scrollIntoView({block:'start'})});
 if(!$('#cloudGuides').childElementCount)$('#cloudGuides').innerHTML='<p class="muted">These are optional external labs. The Academy does not embed Cisco software, connect to your cloud account or execute commands on real systems. All account and software setup happens directly with the vendor. Offers checked January 2027.</p>'+LAB_GUIDES.map(([title,url,steps])=>'<details class="cloud-guide"><summary>'+E(title)+'</summary><p><a target="_blank" rel="noopener noreferrer" href="'+E(url)+'">Official setup and requirements ↗</a></p><ol>'+steps.map(s=>'<li>'+E(s)+'</li>').join('')+'</ol></details>').join('');
}
