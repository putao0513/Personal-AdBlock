# V2.2 一键开屏实验合集（非稳定版）

只用于 Android FlClash 手动导入；语法沿用本仓库已使用的 hostname + URL reject-200 格式。用户使用最新版 FlClash，具体版本号及本合集真机结果未核实，不宣称兼容或成功去广告。iOS 保留原有重写订阅，避免重复；V2.0 的双端域名规则不变。

## 选择与测试顺序

推荐仅导入 [一键开屏合集](https://raw.githubusercontent.com/putao0513/Personal-AdBlock/v2-dual-client/modules/testing/v2.1/startup-all.conf)，包含淘宝、拼多多、小红书、美团、闲鱼的八条开屏候选和八个精确主机；无需逐个安装。地址沿用 v2.1 目录以便后续更新。保留现有高德成功版本，不替换、不删除；不要同时启用与本合集重叠的旧候选。独立文件仅用于发现异常后的定位；闲鱼曝光候选不纳入合集。

| 模块 | 类型 | 说明 |
|---|---|---|
| [淘宝](./taobao-guide-splash.conf) | 新端点 | 主 App 开屏候选，优先 |
| [拼多多 A](./pdd-yangkeduo-splash.conf) | 隔离 | 仅 yangkeduo 主机 |
| [拼多多 B](./pdd-pinduoduo-splash.conf) | 隔离 | 仅 pinduoduo 主机，A 未命中再试 |
| [小红书](./rednote-splash.conf) | 收紧 | 仅开屏配置路径，不碰其他系统配置 |
| [美团商城](./meituan-mall-splash.conf) | 收紧 | 仅商城，不宣称外卖有效 |
| [美团外卖](./meituan-wm-openscreen.conf) | 新候选 | 历史公开 HTTP 路径的 HTTPS 变体，必须验证当前 App 请求 |
| [闲鱼开屏 A](./goofish-splash-acs.conf) | 历史端点 | 开屏候选，加入合集 |
| [闲鱼开屏 B](./goofish-splash-gacs.conf) | 历史端点 | 备用主机，加入合集 |
| [闲鱼曝光 A](./goofish-expose-acs.conf) | 新端点 | 广告曝光请求，不代表展示被拦截 |
| [闲鱼曝光 B](./goofish-expose-gacs.conf) | 新端点 | 备用主机，仅 A 未命中再试 |

测试地址：将上述文件放在 `https://raw.githubusercontent.com/putao0513/Personal-AdBlock/v2-dual-client/modules/testing/v2.1/` 后。合集与独立文件二选一。

## 验收

1. 导入合集 URL，核对八条 URL 规则、八个主机；保持现有证书信任配置，不跳过证书校验、不绕过应用证书固定。
2. 正常使用应用即可，无需逐个冷启动或提交报告；遇到明显广告残留、网络异常、功能缺失或证书错误时反馈应用名和现象。
3. 有异常时停用整个新合集，保留原高德配置；不清数据、不重装。必要时从独立候选定位问题。
4. 未完成目标应用的真机对比与核心业务验证前，仍然是实验版；命中不等于去广告成功。不要提交完整请求、Cookie、token 或证书。

所有模块只返回空 HTTP 200，不能默认服务接受空响应；同一主机的其他 HTTPS 请求仍可能受到证书信任影响。无 Root 环境可能无法解密部分 Android 应用，无法命中时不要扩大到业务域名或降级证书校验。

## 来源及兼容性

当前历史 Gist 中墨鱼开屏官方链接（https://ddgksf2013.top/rewrite/StartUpAds.conf）在本次网页检索中只返回主页，未能取得最新有效原文。历史 2025-08-04 镜像仅用于核对公开端点名，不复制整包或运行第三方脚本；闲鱼广告曝光端点来自公开 GoofishAds 文档。美团外卖的历史规则是 HTTP；HTTPS 变体尚无当前真机证据。没有加入支付、微信、健康或汽水音乐奖励广告的 MITM 规则。

FlClash 当前源码仓库的 MITM 架构说明（https://github.com/concord-net/FlClash/blob/main/.agents/architecture.md）记录主机级解密、运行脚本与改变网络配置的风险。其当前主分支不代表用户安装版本。此处静态正则与生成测试仅证明文件一致性和预期匹配范围，不能替代实际客户端解析。

构建：`python3 scripts/build_modules.py`；校验：`python3 scripts/build_modules.py --check`。不会修改任何历史模块、域名规则或稳定产物。定时任务只校验，禁止自动发布测试模块到 stable。
