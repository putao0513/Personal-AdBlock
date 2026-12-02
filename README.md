# Personal AdBlock

自用 FlClash / Mihomo 去广告规则。v1.1.0 使用 AWAvenue No.Unwelcome（广告及隐私追踪，排除额外干扰项），并增加经过筛选的实测广告/追踪域名。

## 使用方法

FlClash 覆写脚本（推荐唯一入口）：https://raw.githubusercontent.com/putao0513/Personal-AdBlock/main/flclash_script.js

v1.2.1 分组：AI专用仅引用地区组，日本优先；普通日常默认自动测速香港/台湾/新加坡（缺少这些地区时使用全部有效节点），也可手动切换所有地区。地区组独立显示，内部可选择自动优选或单个节点，自动测速子组隐藏。香港、澳门、未分类默认仅在普通日常可选；若没有任何优先 AI 地区，则 AI 组回退至所有可用地区。地区选择不代表 AI 服务资格。保留 15 个地区的中英文、大小写、国旗和国家代码识别，以及低倍率节点和未分类节点；兼容 JAPAN_01、Hong_Kong_01、France_01 等下划线命名。仅含 provider 或混合 provider 的配置不重构分组。广告规则仍使用 v1.1 增强版。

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
