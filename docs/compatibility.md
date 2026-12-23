# V2.0 双端兼容性与来源审查

基线 main: 8b329a6c52a24a520a516de9d6a8fb84f6970c7f。2026-12-23。
Gist: https://gist.github.com/putao0513/0315d7189e7812c030c71bc0997c7db9
通过浏览器读取脱敏配置 `quantumult_20261202092705_redacted.conf`（Gist revision 0ec37c63eef002bc0d97deaef5a0669d0aa35ddd），确认下列公开资源在快照中启用。仅记录广告相关公开 URL，不复制完整配置、节点、证书或凭证。当前手机状态仍需真机确认。

| 引用 | URL | 类型、状态 |
|---|---|---|
| 广告终结者 | https://raw.githubusercontent.com/Cats-Team/AdRules/main/qx.conf | filter_remote，启用 |
| 规则修正 | https://raw.githubusercontent.com/ddgksf2013/Filter/master/Unbreak.list | filter_remote，启用，direct |
| 通用开屏 | https://ddgksf2013.top/rewrite/StartUpAds.conf | rewrite_remote，启用 |
| 高德 | https://github.com/ddgksf2013/Rewrite/raw/master/AdBlock/AmapAds.conf | rewrite_remote，启用 |
| 闲鱼 | https://github.com/ddgksf2013/Rewrite/raw/master/AdBlock/GoofishAds.conf | rewrite_remote，启用 |
| 微信小程序 | https://raw.githubusercontent.com/ddgksf2013/Rewrite/refs/heads/master/AdBlock/Applet.conf | rewrite_remote，启用 |
| 小红书 | https://ddgksf2013.top/rewrite/XiaoHongShuAds.conf | rewrite_remote，启用 |
| 哔哩哔哩 | https://ddgksf2013.top/rewrite/BiliBiliAds.conf | rewrite_remote，启用 |
| 哔哩哔哩 Lite | https://ddgksf2013.top/rewrite/BiliBiliAdsLite.conf | rewrite_remote，启用；注意重叠 |
| 网易云 | https://github.com/ddgksf2013/Rewrite/raw/master/AdBlock/NeteaseAds.conf | rewrite_remote，启用 |
| 微博 | https://ddgksf2013.top/rewrite/WeiboEnhanced.conf | rewrite_remote，启用 |
| 知乎 | https://ddgksf2013.top/scripts/zhihu.ads.js | rewrite_remote，启用；依赖解析器 |
| 彩云 | https://github.com/ddgksf2013/Rewrite/raw/master/AdBlock/CaiYunAds.conf | rewrite_remote，启用 |
| YouTube | https://github.com/ddgksf2013/Rewrite/raw/master/AdBlock/YoutubeAds.conf | rewrite_remote，启用；标注 Maasea |
| 百度网盘净化 | https://ddgksf2013.top/scripts/bdpan.ads.js | rewrite_remote，启用；依赖解析器 |

历史 filter_local 明确把 ad.12306.cn 与 sdkapp.uve.weibo.com 设为 direct，两者均在原始 AWAvenue 输出中。V2 候选把这两个精确域名加入共享 allow.txt，避免迁移时破坏原有例外；不会强制改变出口。其他第三方白名单需核查许可与语义，不直接整包引入。原 Gist 中证书校验跳过设置不复制到本项目。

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
