'use strict';
const PRACTICE_LAB={
 'ipv4-hosts':['bash',a=>'ip addr show eth0'],'ipv4-network':['bash',a=>'ip addr show eth0'],
 'ipv4-broadcast':['bash',a=>'ip addr show eth0'],'ipv4-host-range':['bash',a=>'ip addr show eth0'],
 'prefix-fit':['bash',a=>'ip addr show eth0'],'equal-subnets':['bash',a=>'ip addr show eth0'],
 'longest-prefix':['bash',a=>'ip route show'],'route-summary':['bash',a=>'ip route show'],
 'ipv6-subnets':['bash',a=>'ip -6 addr show eth0'],
 'tcp-ack':['bash',a=>'ss -tin dst 192.168.1.10'],'tcp-wrap':['bash',a=>'ss -tin dst 192.168.1.10'],
 'dns-ttl':['bash',a=>'dig example.com A'],
 'wire-speed':['bash',a=>'curl -o /dev/null -w "%{speed_download}\n" https://example.com/file.bin'],
 'packet-loss':['bash',a=>'ping -c '+a.sent+' 192.168.1.1'],
 'mode-decode':['bash',a=>"stat -c '%a %A %n' notes.txt"],
 'umask-file':['bash',a=>'umask'],'umask-dir':['bash',a=>'umask'],
 'acl-mask':['bash',a=>'getfacl notes.txt'],'disk-percent':['bash',a=>'df -h /'],
 'inode-exhaustion':['bash',a=>'df -i /'],'cron-daily':['bash',a=>'crontab -l'],
 'journal-retention':['bash',a=>'journalctl --disk-usage'],
 'raid5-capacity':['bash',a=>'cat /proc/mdstat'],'raid6-capacity':['bash',a=>'cat /proc/mdstat'],
 'raid10-capacity':['bash',a=>'cat /proc/mdstat'],'vm-fit':['bash',a=>'free -h'],
 'thin-headroom':['bash',a=>'lvs -o lv_name,lv_size,data_percent'],
 'aws-subnet':['bash',a=>'aws ec2 describe-subnets --subnet-ids subnet-lab'],
 'azure-subnet':['bash',a=>'az network vnet subnet show -g lab -n app --vnet-name lab-vnet'],
 'k8-cpu':['bash',a=>'kubectl get pods -n lab -o wide'],
 'k8-memory':['bash',a=>'kubectl get pods -n lab -o wide'],
 'k8-fit':['bash',a=>'kubectl get pods -n lab -o wide'],
 'k8-surge':['bash',a=>'kubectl get deployment web -n lab'],
 'k8-unavailable':['bash',a=>'kubectl get deployment web -n lab'],
 'terraform-subnet':['terraform',a=>'cidrsubnet("'+a.parent+'/16", '+a.bits+', '+a.index+')'],
 'backup-duration':['bash',a=>'restic snapshots --latest 5'],
 'rpo-gap':['bash',a=>'restic snapshots --latest 5'],
 'rto-restore':['bash',a=>'restic snapshots --latest 5'],
 'backup-retention':['bash',a=>'restic snapshots --latest 5'],
 'availability':['bash',a=>'curl -s "http://localhost:9090/api/v1/query?query=up"'],
 'error-budget':['bash',a=>'curl -s "http://localhost:9090/api/v1/query?query=up"'],
 'burn-rate':['bash',a=>'curl -s "http://localhost:9090/api/v1/query?query=up"'],
 'counter-rate':['bash',a=>'curl -s "http://localhost:9090/api/v1/query?query=up"'],
 'capacity-days':['bash',a=>'curl -s "http://localhost:9090/api/v1/query?query=up"'],
 'sql-count':['sql',a=>'SELECT serial_number FROM inventory;'],
 'sql-sum':['sql',a=>'SELECT size_gib FROM inventory;'],
 'sql-average':['sql',a=>'SELECT size_gib FROM inventory;'],
 'sql-join':['sql',a=>'SELECT key FROM left_table;'],
 'python-range':['bash',a=>'python3 -c "print(range('+a.start+', '+a.stop+', '+a.step+'))"'],
 'access-intersection':['powershell',a=>'Get-SmbShareAccess -Name Docs']
};
function practiceLabFor(s,c){
 const [shell,make]=PRACTICE_LAB[s.key]||['bash',()=>'systemctl status app.service'];
 const command=make(c.args||{});
 const tool=command.split(' ')[0].toLowerCase();
 return {shell,command,
  teach:(TOOL_TEACH[tool]||'This command reads information only — it changes nothing.')+' The output gives you the numbers for this question.',
  output:'Simulated output (fictional lab machine):\n'+c.evidence+'\n\nUse these values and the rule above to work out the answer. Then answer the quick check.'};
}
for(const s of PRACTICE_SERIES){
 for(let k=0;k<s.cases.length;k++){
  const c=s.cases[k],id=LESSONS.length;
  const lab=practiceLabFor(s,c);
  const wrong=[...new Set(c.choices)].filter(v=>v!==c.answer);
  for(const f of ['Not enough information in the stated model','The stated model does not determine a single value','A different model assumption is required first'])if(wrong.length<3&&!wrong.includes(f))wrong.push(f);
  const options=wrong.slice(0,3);const correct=id%(options.length+1);
  options.splice(correct,0,c.answer);
  const l=L(s.track,s.level,s.title+' — '+c.label,6,s.rule,
   ['Series: '+s.title+'.','Given: '+c.evidence,'Goal: '+c.question],[],
   'Show your calculations or decision rule in the ticket, and check the stated assumptions before applying this in production.',
   'Do not apply a simplified model outside its assumptions, or confuse nominal estimates with measured results.',
   {title:lab.shell,prompt:'Read the command guide first. Then type the command yourself, read the output, and calculate the answer before choosing. The worked solution appears after the knowledge check.',goal:[lab.command],teach:[lab.teach],output:lab.output,hint:'Start with the command in the guide above the terminal.'},
   Q(c.question,options,correct,c.worked));
  Object.assign(l,{id,module:s.module,source:s.source,conceptOnly:true,practiceOnly:true,evidence:c.evidence,principle:s.rule,interpretation:c.answer,practiceKey:s.key,practiceIndex:k,practiceArgs:c.args,nodes:[['Input','Fictional scenario'],['Rule','Model']]});
  LESSONS.push(l);LEARNING_ORDER.push(id);PREREQ[id]=[s.prereq];
 }
}
sorted.length=0;visiting.clear();for(const id of LEARNING_ORDER)visit(id);LEARNING_ORDER.splice(0,LEARNING_ORDER.length,...sorted);
