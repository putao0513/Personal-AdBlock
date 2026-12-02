// FlClash Personal-AdBlock integration v1.0.1
// Based on the complete phone script provided by the owner; original Gist retained for AI rule source.
function main(config) {
  rebuildGroups(config);
  const finalGroups=Array.isArray(config['proxy-groups'])?config['proxy-groups']:[];
  const finalGroupNames=new Set(finalGroups.map(g=>g&&g.name).filter(Boolean));
  const builtinTargets=new Set(['DIRECT','REJECT','PASS','COMPATIBLE']);
  const aiTarget=finalGroupNames.has('🤖 AI专用')?'🤖 AI专用':(finalGroups.find(g=>g&&!['🎯 全球直连','DIRECT','REJECT'].includes(g.name))||{}).name||'DIRECT';
  const defaultTarget=finalGroupNames.has('🚀 普通日常')?'🚀 普通日常':(finalGroups.find(g=>g&&!['🎯 全球直连','DIRECT','REJECT'].includes(g.name))||{}).name||aiTarget;
  config['rule-providers']=config['rule-providers']||{};
  config['rule-providers'].ai_rules={type:'http',behavior:'classical',format:'text',url:'https://gist.githubusercontent.com/putao0513/0315d7189e7812c030c71bc0997c7db9/raw/ai_rules.list',path:'./ruleset/ai_rules.list',interval:86400};
  // Personal-AdBlock: only add a provider and prioritize its REJECT rule.
  config['rule-providers'].personal_adblock={type:'http',behavior:'domain',format:'yaml',url:'https://raw.githubusercontent.com/putao0513/Personal-AdBlock/main/dist/adblock.yaml',path:'./ruleset/personal-adblock.yaml',interval:86400};
  const aiRules=[
    `RULE-SET,ai_rules,${aiTarget}`,
    `DOMAIN,accounts.google.com,${aiTarget}`,
    `DOMAIN-SUFFIX,googleapis.com,${aiTarget}`,
    `DOMAIN-SUFFIX,antigravity.google,${aiTarget}`,
    `DOMAIN-SUFFIX,googleusercontent.com,${aiTarget}`,
    `DOMAIN-SUFFIX,gstatic.com,${aiTarget}`,
    `DOMAIN-SUFFIX,gemini.google.com,${aiTarget}`,
    `DOMAIN-SUFFIX,aistudio.google.com,${aiTarget}`,
    `DOMAIN-SUFFIX,makersuite.google.com,${aiTarget}`,
    `DOMAIN-SUFFIX,ai.google.dev,${aiTarget}`,
    `DOMAIN-SUFFIX,deepmind.google,${aiTarget}`,
    `DOMAIN-SUFFIX,labs.google,${aiTarget}`,
    `DOMAIN-SUFFIX,notebooklm.google.com,${aiTarget}`,
    `DOMAIN-SUFFIX,notebooklm.google,${aiTarget}`,
    `DOMAIN-SUFFIX,openai.com,${aiTarget}`,
    `DOMAIN-SUFFIX,chatgpt.com,${aiTarget}`,
    `DOMAIN-SUFFIX,oaistatic.com,${aiTarget}`,
    `DOMAIN-SUFFIX,oaiusercontent.com,${aiTarget}`,
    `DOMAIN-SUFFIX,chatgpt.livekit.cloud,${aiTarget}`,
    `DOMAIN-SUFFIX,sora.com,${aiTarget}`,
    `DOMAIN-SUFFIX,ai.com,${aiTarget}`,
    `DOMAIN-SUFFIX,claude.ai,${aiTarget}`,
    `DOMAIN-SUFFIX,anthropic.com,${aiTarget}`,
  ];
  const ruleKey=rule=>{const parts=String(rule).split(',');return parts.length>=2?`${parts[0].trim()},${parts[1].trim()}`:String(rule).trim();};
  const adRule='RULE-SET,personal_adblock,REJECT';
  const customKeys=new Set([adRule,...aiRules].map(ruleKey));
  const remapRuleTarget=rule=>{
    const parts=String(rule).split(',').map(s=>s.trim());
    if(parts.length<2)return rule;
    const type=parts[0].toUpperCase();
    const targetIndex=type==='MATCH'||type==='FINAL'?1:2;
    if(parts.length<=targetIndex)return rule;
    const target=parts[targetIndex];
    if(builtinTargets.has(target)||finalGroupNames.has(target))return parts.join(',');
    parts[targetIndex]=/直连|direct/i.test(target)?(finalGroupNames.has('🎯 全球直连')?'🎯 全球直连':'DIRECT'):(/ai|gpt|gemini|openai|claude/i.test(target)?aiTarget:defaultTarget);
    return parts.join(',');
  };
  const baseRules=(Array.isArray(config.rules)?config.rules:[]).filter(rule=>!customKeys.has(ruleKey(rule))).map(remapRuleTarget);
  config.rules=[adRule,...aiRules,...baseRules];
  config['unified-delay']=true;
  config['tcp-concurrent']=true;
  config.dns=config.dns||{};
  config.dns.ipv6=false;
  config.dns.fallback=['https://doh.pub/dns-query'];
  if(!Array.isArray(config.dns['default-nameserver'])||config.dns['default-nameserver'].length===0)config.dns['default-nameserver']=['223.5.5.5','119.29.29.29'];
  if(!Array.isArray(config.dns['proxy-server-nameserver'])||config.dns['proxy-server-nameserver'].length===0)config.dns['proxy-server-nameserver']=['https://doh.pub/dns-query','https://dns.alidns.com/dns-query'];
  return config;
}

function rebuildGroups(config) {
  const INFO_NODE_RE = /剩余流量|距离下次重置|套餐到期|过期时间|官网|网址|Traffic|Expire|Reset|请更新订阅/i;
  const HIGH_RATE_RE = /5倍消耗|3倍|2倍|倍消耗|原生-直连/i;
  const WHITELIST_RE = /(日本|台湾-IEPL 03|台湾-进阶IEPL 0[12]|台湾-中转 02|新加坡-进阶IEPL 0[34]|新加坡-直连|韩国家宽-IEPL 03|新加坡-premium-0\.5x|澳门-IEPL|马来西亚-IEPL 01|美国-进阶IEPL 01|美国-IEPL 01|香港-进阶IEPL 03|香港-IEPL 02)/i;
  const JP_RE = /🇯🇵|日本|东京|東京|大阪|名古屋|福冈|福岡|埼玉|横滨|橫濱|Japan|Tokyo|Osaka|Nagoya|Fukuoka|Yokohama|Saitama|(?:^|[^a-z])JP(?=$|[^a-z])/i;
  const US_RE = /🇺🇸|美国|美國|United States|America|Los Angeles|San Jose|Seattle|New York|(?:^|[^a-z])US(?:A)?(?=$|[^a-z])/i;
  const OTHER_AI_RE = /🇰🇷|🇲🇴|🇲🇾|韩国|韓國|澳门|澳門|马来西亚|馬來西亞|Korea|Seoul|Macau|Macao|Malaysia|(?:^|[^a-z])(?:KR|MO|MY)(?=$|[^a-z])/i;
  const DAILY_RE = /🇭🇰|🇹🇼|🇸🇬|香港|台湾|台灣|新加坡|狮城|獅城|Hong Kong|Taiwan|Taipei|Singapore|(?:^|[^a-z])(?:HK|TW|SG)(?=$|[^a-z])/i;
  const allProxies=Array.isArray(config.proxies)?config.proxies:[];
  const valid=Array.from(new Set(allProxies.map(p=>p&&p.name).filter(n=>typeof n==='string'&&n&&!INFO_NODE_RE.test(n)&&!HIGH_RATE_RE.test(n))));
  // Provider-only subscriptions: do not destroy existing groups when the node names are unavailable.
  if(!valid.length) return;
  const prefer=(nodes)=>{const selected=nodes.filter(n=>WHITELIST_RE.test(n));return selected.length?selected:nodes;};
  // Japan must be selected before applying any non-Japan whitelist.
  const jp=valid.filter(n=>JP_RE.test(n));
  const us=prefer(valid.filter(n=>!JP_RE.test(n)&&US_RE.test(n)));
  const other=prefer(valid.filter(n=>!JP_RE.test(n)&&!US_RE.test(n)&&OTHER_AI_RE.test(n)));
  const daily=prefer(valid.filter(n=>!JP_RE.test(n)&&!US_RE.test(n)&&!OTHER_AI_RE.test(n)&&DAILY_RE.test(n)));
  const url='http://www.gstatic.com/generate_204';
  const groups=[],ai=[];
  const add=(name,nodes)=>{if(nodes.length){groups.push({name,type:'url-test',url,interval:300,tolerance:50,lazy:false,hidden:true,proxies:nodes});ai.push(name);}};
  add('🇯🇵 日本优选',jp);
  add('🇺🇸 美国优选',us);
  add('🌏 其他AI',other);
  if(!ai.length)ai.push(...valid);
  const aiGroup={name:'🤖 AI专用',type:'select',proxies:Array.from(new Set([...ai,...jp]))};
  const dailyGroup={name:'🚀 普通日常',type:'url-test',url,interval:300,tolerance:50,lazy:false,proxies:daily.length?daily:valid};
  const directGroup={name:'🎯 全球直连',type:'select',proxies:['DIRECT']};
  config['proxy-groups']=[aiGroup,dailyGroup,directGroup,...groups];
}
