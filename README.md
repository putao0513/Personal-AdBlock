# Personal AdBlock

自用 FlClash / Mihomo 去广告规则。v1.1.0 使用 AWAvenue No.Unwelcome（广告及隐私追踪，排除额外干扰项），并增加经过筛选的实测广告/追踪域名。

## 使用方法

FlClash 覆写脚本（推荐唯一入口）：https://raw.githubusercontent.com/putao0513/Personal-AdBlock/main/flclash_script.js

地区识别支持中英文、大小写、国旗和国家代码；日本优选默认排首，香港/台湾/新加坡供普通日常自动测速，其他有效节点均可在 AI专用 中手选（不代表所有地区都具备 AI 服务资格）。未识别节点保留。仅含 provider 或混合 provider 的配置不重构分组。

规则集方式与脚本方式二选一，不要重复绑定。

独立规则订阅地址：https://raw.githubusercontent.com/putao0513/Personal-AdBlock/main/dist/adblock.yaml

FlClash 规则集名称 PersonalAdBlock，behavior domain，format yaml，type http，interval 86400；附加规则 `RULE-SET,PersonalAdBlock,REJECT` 放在广泛分流及 MATCH 前。使用规则模式，保留原订阅与节点。若有误拦截先停用附加规则。

## 更新与维护

每天北京时间 03:37 计划更新，实际执行可能延迟。构建失败保留上一版。规则数量变化超过 20% 停止发布并人工核验。
- custom/block.txt：实测广告域名
- custom/allow.txt：实测误拦截域名
- 一行一个精确域名或 +.域名（含子域）。白名单冲突时保守移除整条拦截规则，不强制更改出口。
- dist/adblock.yaml：生成规则；upstream/awavenue.yaml：原始快照。
- 禁止提交个人访问日志、订阅、凭证。

## 来源与许可

规则衍生自 [AWAvenue Ads Rule](https://github.com/TG-Twilight/AWAvenue-Ads-Rule)，保留上游原始快照、版权及许可。修改为本地白名单过滤、增补和去重。生成规则及构建源按 GPL-3.0 提供，见 LICENSE。真机兼容性需验证。
