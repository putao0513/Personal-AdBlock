# V2.0 双端兼容性与来源审查

基线 main: 8b329a6c52a24a520a516de9d6a8fb84f6970c7f。2026-12-23。
Gist: https://gist.github.com/putao0513/0315d7189e7812c030c71bc0997c7db9
历史会话已记录其脱敏配置中启用广告终结者、墨鱼白名单、通用开屏、高德、闲鱼、微信小程序、哔哩哔哩、网易云音乐、微博、知乎等规则及 Maasea YouTube 规则。本轮 Gist 直读失败，具体 URL、最新文件与启用状态尚待重新核查；不将历史记录视为当前配置，不复制完整配置/节点/凭证。

| 能力 | Quantumult X | FlClash / Mihomo | V2 决策 |
|---|---|---|---|
| 精确域名 | HOST | domain provider 精确值 | 自动转换 |
| 域名后缀 | HOST-SUFFIX | domain provider +. | 自动转换 |
| URL 正则 reject-200/dict | rewrite_remote | 现有 MITM 实验模块，版本能力待确认 | 分端手动测试，不自动发布 |
| URL 脚本 / JSON 重写 | 原生 rewrite 支持 | 运行时/API 兼容性未验证 | 不自动转换 |
| 白名单 | 生成前排除冲突 | 同左 | 不强制 DIRECT |
| 配置/代理分组/DNS/证书 | 客户端独立 | 客户端独立 | 原样保留 |

格式依据：
- https://github.com/crossutility/Quantumult-X/blob/master/sample.conf
- https://wiki.metacubex.one/config/rule-providers/content/

## 第三方来源

| 项目 | 仓库许可审查 | 本版处理 |
|---|---|---|
| [AWAvenue](https://github.com/TG-Twilight/AWAvenue-Ads-Rule) | GPL-3.0，已有快照和许可 | 保留唯一自动构建来源（No.Unwelcome） |
| [Cats-Team/AdRules](https://github.com/Cats-Team/AdRules) | 仓库标注 0BSD；汇总数据来自第三方，需逐项确认许可与覆盖范围 | 仅候选，不合并；包含 HTTPDNS 等超出既有范围的内容 |
| [ddgksf2013/Rewrite](https://github.com/ddgksf2013/Rewrite) | 仓库未显示明确许可证 | 仅参考与原链接，不再分发、转换或执行脚本 |
| Maasea 及其他历史脚本 | 具体文件及许可待核 | 不纳入发布 |

[仓库上游许可](https://github.com/TG-Twilight/AWAvenue-Ads-Rule/blob/main/LICENSE)；继续保留原快照、版权标记和 GPL-3.0。新增来源必须审查具体数据许可、白名单冲突及真机影响，不因仓库许可自动认定其聚合规则可再分发。

## 真机验收

苹果先备份原配置，仅添加独立 filter_remote；原 rewrite 保持不动。安卓仅测试独立 provider（不要与原覆写重复绑定）。分别测试冷启动三次、广告实际消失、核心功能无异常、停用可恢复。新订阅只代表格式与构建验证通过，不代表实际去广告效果。MITM 仅使用原独立模块，保留证书校验，不对微信和支付宝默认解密，不记录原始请求或个人信息。
