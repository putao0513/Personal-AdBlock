// FlClash 手机端完整覆写脚本：原节点与 AI 分流 + Personal-AdBlock
// 2026-12-03；按用户现有脚本合并，保留原有 DNS 与策略逻辑。
function main(config) {
  const INFO_NODE_RE = /剩余流量|距离下次重置|套餐到期|过期时间|官网|网址|Traffic|Expire|Reset|请更新订阅/i;
  const HIGH_RATE_RE = /5倍消耗|3倍|2倍|倍消耗|原生-直连/i;
  const WHITELIST_RE = /(日本|台湾-IEPL 03|台湾-进阶IEPL 0[12]|台湾-中转 02|新加坡-进阶IEPL 0[34]|新加坡-直连|韩国家宽-IEPL 03|新加坡-premium-0\.5x|澳门-IEPL|马来西亚-IEPL 01|美国-进阶IEPL 01|美国-IEPL 01|香港-进阶IEPL 03|香港-IEPL 02)/i;
  const JP_RE = /日本|JP|Tokyo|Osaka/i;
  const US_RE = /美国|US|United States/i;
  const OTHER_AI_RE = /韩国|韩|KR|澳门|MO|马来西亚|马来|MY/i;
  const DAILY_RE = /香港|港|HK|台湾|台|TW|新加坡|狮城|SG/i;
  const allProxies = Array.isArray(config.proxies) ? config.proxies : [];
  const rawValidProxies = allProxies.map(p=>p && p.name).filter(name=>name && !INFO_NODE_RE.test(name) && !HIGH_RATE_RE.test(name));
  const whitelistedProxies = rawValidProxies.filter(name=>WHITELIST_RE.test(name));
  const validProxies = whitelistedProxies.length > 0 ? whitelistedProxies : rawValidProxies;
  const existingGroups = Array.isArray(config['proxy-groups']) ? config['proxy-groups'] : [];
  const existingGroupNames = new Set(existingGroups.map(g=>g && g.name).filter(Boolean));
  const isAlreadyStructured = existingGroupNames.has('🤖 AI专用') && existingGroupNames.has('🚀 普通日常');
  if (!isAlreadyStructured && validProxies.length > 0) {
    const jpNodes = validProxies.filter(n=>JP_RE.test(n));
    const usNodes = validProxies.filter(n=>US_RE.test(n));
    const otherAiNodes = validProxies.filter(n=>OTHER_AI_RE.test(n) && !JP_RE.test(n) && !US_RE.test(n));
    const dailyNodes = validProxies.filter(n=>DAILY_RE.test(n));
    const testUrl = 'http://www.gstatic.com/generate_204';
    const newGroups = [];
    const aiMembers = [];
    if (jpNodes.length > 0) {
      newGroups.push({name:'🇯🇵 日本优选',type:'url-test',url:testUrl,interval:300,tolerance:50,lazy:false,hidden:true,proxies:jpNodes});
      aiMembers.push('🇯🇵 日本优选');
    }
    if (usNodes.length > 0) {
      newGroups.push({name:'🇺🇸 美国优选',type:'url-test',url:testUrl,interval:300,tolerance:50,lazy:false,hidden:true,proxies:usNodes});
      aiMembers.push('🇺🇸 美国优选');
    }
    if (otherAiNodes.length > 0) {
      newGroups.push({name:'🌏 其他AI',type:'url-test',url:testUrl,interval:300,tolerance:50,lazy:false,hidden:true,proxies:otherAiNodes});
      aiMembers.push('🌏 其他AI');
    }
    if (aiMembers.length === 0) aiMembers.push(...validProxies);
    const aiGroup = {name:'🤖 AI专用',type:'select',proxies:Array.from(new Set([...aiMembers,...jpNodes]))};
    const dailyGroup = {name:'🚀 普通日常',type:'url-test',url:testUrl,interval:300,tolerance:50,lazy:false,proxies:dailyNodes.length>0?dailyNodes:validProxies};
    const directGroup = {name:'🎯 全球直连',type:'select',proxies:['DIRECT']};
    config['proxy-groups'] = [aiGroup,dailyGroup,directGroup,...newGroups];
  }
  const finalGroups = Array.isArray(config['proxy-groups']) ? config['proxy-groups'] : [];
  const finalGroupNames = new Set(finalGroups.map(g=>g && g.name).filter(Boolean));
  const builtinTargets = new Set(['DIRECT','REJECT','PASS','COMPATIBLE']);
  const aiTarget = finalGroupNames.has('🤖 AI专用')?'🤖 AI专用':(finalGroups.find(g=>g && !['🎯 全球直连','DIRECT','REJECT'].includes(g.name))||{}).name||'DIRECT';
  const defaultTarget = finalGroupNames.has('🚀 普通日常')?'🚀 普通日常':(finalGroups.find(g=>g && !['🎯 全球直连','DIRECT','REJECT'].includes(g.name))||{}).name||aiTarget;
  config['rule-providers'] = config['rule-providers'] || {};
  config['rule-providers'].ai_rules = {
    type:'http',behavior:'classical',format:'text',
    url:'https://gist.githubusercontent.com/putao0513/0315d7189e7812c030c71bc0997c7db9/raw/ai_rules.list',
    path:'./ruleset/ai_rules.list',interval:86400
  };
  // Personal-AdBlock：域名 YAML 规则集，优先于 AI 及原有分流。
  config['rule-providers'].PersonalAdBlock = {
    type:'http',behavior:'domain',format:'yaml',
    url:'https://raw.githubusercontent.com/putao0513/Personal-AdBlock/main/dist/adblock.yaml',
    path:'./ruleset/personal-adblock.yaml',interval:86400
  };
  const adRules = ['RULE-SET,PersonalAdBlock,REJECT'];
  const aiRules = [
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
    `DOMAIN-SUFFIX,anthropic.com,${aiTarget}`
  ];
  const ruleKey = rule=>{
    const parts=String(rule).split(',');
    return parts.length>=2?`${parts[0].trim()},${parts[1].trim()}`:String(rule).trim();
  };
  const customKeys=new Set([...adRules,...aiRules].map(ruleKey));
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
  config.rules=[...adRules,...aiRules,...baseRules];
  config['unified-delay']=true;
  config['tcp-concurrent']=true;
  config.dns=config.dns||{};
  config.dns.ipv6=false;
  config.dns.fallback=['https://doh.pub/dns-query'];
  if(!Array.isArray(config.dns['default-nameserver'])||config.dns['default-nameserver'].length===0)config.dns['default-nameserver']=['223.5.5.5','119.29.29.29'];
  if(!Array.isArray(config.dns['proxy-server-nameserver'])||config.dns['proxy-server-nameserver'].length===0)config.dns['proxy-server-nameserver']=['https://doh.pub/dns-query','https://dns.alidns.com/dns-query'];
  return config;
}
