// FlClash Personal-AdBlock integration v1.1.0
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
  const info = /剩余流量|剩餘流量|距离下次重置|距離下次重置|套餐到期|过期时间|過期時間|官网|官網|网址|網址|Traffic|Expire|Reset|请更新订阅/i;
  const costly = /(?:^|[^\d.])(?:[2-9]|[1-9]\d+)(?:\.\d+)?\s*(?:倍|[xX×](?![a-z]))|原生-直连/i;
  const regions = [
    ['JP','🇯🇵 日本优选',/🇯🇵/,/日本|东京|東京|大阪|名古屋|福冈|福岡|埼玉|横滨|橫濱|\b(?:Japan|Tokyo|Osaka|Nagoya|Fukuoka|Yokohama|Saitama)\b/i,/JP/],
    ['US','🇺🇸 美国优选',/🇺🇸/,/美国|美國|洛杉矶|洛杉磯|纽约|紐約|西雅图|西雅圖|旧金山|舊金山|\b(?:United[\s_-]*States|America|Los[\s_-]*Angeles|San[\s_-]*Jose|Seattle|New[\s_-]*York|San[\s_-]*Francisco|Dallas|Chicago)\b/i,/USA?/],
    ['KR','🇰🇷 韩国优选',/🇰🇷/,/韩国|韓國|首尔|首爾|釜山|\b(?:South[\s_-]*Korea|Korea|Seoul|Busan|Incheon)\b/i,/KOR|KR/],
    ['IN','🇮🇳 印度优选',/🇮🇳/,/印度|孟买|孟買|新德里|班加罗尔|班加羅爾|\b(?:India|Mumbai|Bombay|Delhi|Bangalore|Bengaluru|Chennai)\b/i,/IND|IN/],
    ['FR','🇫🇷 法国优选',/🇫🇷/,/法国|法國|巴黎|马赛|馬賽|\b(?:France|Paris|Marseille|Lyon)\b/i,/FRA|FR/],
    ['IT','🇮🇹 意大利优选',/🇮🇹/,/意大利|義大利|意国|義國|米兰|米蘭|罗马|羅馬|\b(?:Italy|Italia|Milan|Milano|Rome|Roma)\b/i,/ITA|IT/],
    ['HK','🇭🇰 香港优选',/🇭🇰/,/香港|\b(?:Hong[\s_-]*Kong|Hongkong|Kowloon)\b/i,/HKG|HK/],
    ['TW','🇹🇼 台湾优选',/🇹🇼/,/台湾|台灣|台北|臺北|\b(?:Taiwan|Taipei)\b/i,/TWN|TW/],
    ['SG','🇸🇬 新加坡优选',/🇸🇬/,/新加坡|狮城|獅城|\bSingapore\b/i,/SGP|SG/],
    ['MO','🇲🇴 澳门优选',/🇲🇴/,/澳门|澳門|\b(?:Macau|Macao)\b/i,/MAC|MO/],
    ['MY','🇲🇾 马来西亚优选',/🇲🇾/,/马来西亚|馬來西亞|\b(?:Malaysia|Kuala[\s_-]*Lumpur)\b/i,/MYS|MY/],
    ['GB','🇬🇧 英国优选',/🇬🇧/,/英国|英國|伦敦|倫敦|\b(?:United[\s_-]*Kingdom|Britain|London|England)\b/i,/GBR|UK|GB/],
    ['DE','🇩🇪 德国优选',/🇩🇪/,/德国|德國|法兰克福|法蘭克福|\b(?:Germany|Deutschland|Frankfurt|Berlin)\b/i,/DEU|DE/],
    ['CA','🇨🇦 加拿大优选',/🇨🇦/,/加拿大|多伦多|多倫多|温哥华|溫哥華|\b(?:Canada|Toronto|Vancouver)\b/i,/CAN|CA/],
    ['AU','🇦🇺 澳大利亚优选',/🇦🇺/,/澳大利亚|澳大利亞|澳洲|悉尼|雪梨|\b(?:Australia|Sydney|Melbourne)\b/i,/AUS|AU/],
  ];
  const raw = Array.isArray(config.proxies) ? config.proxies : [];
  const valid = Array.from(new Set(raw.map(p=>p&&p.name).filter(n=>typeof n==='string'&&n&&!info.test(n)&&!costly.test(n))));
  // Preserve existing provider-backed groups and routing when proxy names are not enumerable.
  if (!valid.length || (config['proxy-providers'] && Object.keys(config['proxy-providers']).length)) return;
  const classify = name => {
    const n = name.normalize('NFKC').replace(/([a-z])(?=\d)/gi,'$1 ');
    const flags=regions.filter(r=>r[2].test(n));
    if(flags.length===1)return flags[0][0];
    if(flags.length>1)return 'OTHER';
    const words=regions.filter(r=>r[3].test(n));
    if(words.length===1)return words[0][0];
    if(words.length>1)return 'OTHER';
    const codes=regions.filter(r=>new RegExp('(?:^|[^a-z])(?:'+r[4].source+')(?=$|[^a-z])','i').test(n));
    return codes.length===1?codes[0][0]:'OTHER';
  };
  const buckets=new Map();
  for(const n of valid){const id=classify(n);if(!buckets.has(id))buckets.set(id,[]);buckets.get(id).push(n);}
  const url='http://www.gstatic.com/generate_204';
  const group=(name,nodes,hidden=true)=>({name,type:'url-test',url,interval:300,tolerance:50,lazy:false,hidden,proxies:nodes});
  const sub=regions.filter(r=>buckets.has(r[0])).map(r=>group(r[1],buckets.get(r[0])));
  if(buckets.has('OTHER'))sub.push(group('🌐 未分类节点',buckets.get('OTHER')));
  const dailyCodes=['HK','TW','SG'];
  const preferred=sub.filter(g=>!regions.some(r=>dailyCodes.includes(r[0])&&r[1]===g.name));
  const daily=dailyCodes.flatMap(id=>buckets.get(id)||[]);
  const orderedGroups=[...preferred,...sub.filter(g=>!preferred.includes(g))];
  // All valid individual nodes remain selectable. Japan is first when available.
  const allOrdered=[...regions.flatMap(r=>buckets.get(r[0])||[]),...(buckets.get('OTHER')||[])];
  config['proxy-groups']=[
    {name:'🤖 AI专用',type:'select',proxies:Array.from(new Set([...orderedGroups.map(g=>g.name),...allOrdered]))},
    {...group('🚀 普通日常',daily.length?daily:valid,false)},
    {name:'🎯 全球直连',type:'select',proxies:['DIRECT']},
    ...sub
  ];
}
