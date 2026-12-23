# V2.1 独立开屏实验（非稳定版）

只用于 Android FlClash 手动导入；语法沿用本仓库已使用的 hostname + URL reject-200 格式。当前未有用户提供的安装版本及真机反馈，不宣称兼容或成功去广告。iOS 保留原有重写订阅，避免重复；V2.0 的双端域名规则不变。

## 选择与测试顺序

按应用逐个试，每次启用一个新模块。现有高德模块按原配置保留，不替换或删除；如其它模块可能拦截同一端点，先记录原状态并暂时停用重叠模块，测试完恢复。建议先试淘宝，其次拼多多，再小红书和美团。闲鱼 expose 仅广告曝光端点，可能只影响埋点，不作为去广告成功的证明。

| 模块 | 类型 | 说明 |
|---|---|---|
| [淘宝](./taobao-guide-splash.conf) | 新端点 | 主 App 开屏候选，优先 |
| [拼多多 A](./pdd-yangkeduo-splash.conf) | 隔离 | 仅 yangkeduo 主机 |
| [拼多多 B](./pdd-pinduoduo-splash.conf) | 隔离 | 仅 pinduoduo 主机，A 未命中再试 |
| [小红书](./rednote-splash.conf) | 收紧 | 仅开屏配置路径，不碰其他系统配置 |
| [美团商城](./meituan-mall-splash.conf) | 收紧 | 仅商城，不宣称外卖有效 |
| [美团外卖](./meituan-wm-openscreen.conf) | 新候选 | 历史公开 HTTP 路径的 HTTPS 变体，必须验证当前 App 请求 |
| [闲鱼 A](./goofish-expose-acs.conf) | 新端点 | 广告曝光请求，不代表展示被拦截 |
| [闲鱼 B](./goofish-expose-gacs.conf) | 新端点 | 备用主机，仅 A 未命中再试 |

测试地址：将上述文件放在 `https://raw.githubusercontent.com/putao0513/Personal-AdBlock/v2-dual-client/modules/testing/v2.1/` 后。不要同时导入两个同应用候选。

## 验收

1. 记录 FlClash 版本、App 版本、原广告出现位置。关闭本候选冷启动三次作为基线。
2. 导入 URL，并核对仅一条 URL 规则和一个精确主机名，无脚本、无额外网络配置。只有已经可用的证书信任环境才进行 HTTPS 解密，不开启跳过证书校验、不绕过应用证书固定。
3. 若导入后规则数量为 0、证书错误、网络异常、功能缺失或启动异常，立即停用候选并恢复原配置。不清数据、不重装；不要提交完整请求、Cookie、token 或证书。
4. 启用候选冷启动三次；记录广告是否消失、规则是否命中、耗时、核心业务检查结果。仅响应被拦截但广告仍存在记为“已命中未去除”。
5. 关闭候选复验能恢复。仅在明确广告消失且业务正常后标为该版本/设备已验证。

所有模块只返回空 HTTP 200，不能默认服务接受空响应；同一主机的其他 HTTPS 请求仍可能受到证书信任影响。无 Root 环境可能无法解密部分 Android 应用，无法命中时不要扩大到业务域名或降级证书校验。

## 来源及兼容性

当前历史 Gist 中墨鱼开屏官方链接（https://ddgksf2013.top/rewrite/StartUpAds.conf）在本次网页检索中只返回主页，未能取得最新有效原文。历史 2025-08-04 镜像仅用于核对公开端点名，不复制整包或运行第三方脚本；闲鱼广告曝光端点来自公开 GoofishAds 文档。美团外卖的历史规则是 HTTP；HTTPS 变体尚无当前真机证据。没有加入支付、微信、健康或汽水音乐奖励广告的 MITM 规则。

FlClash 当前源码仓库的 MITM 架构说明（https://github.com/concord-net/FlClash/blob/main/.agents/architecture.md）记录主机级解密、运行脚本与改变网络配置的风险。其当前主分支不代表用户安装版本。此处静态正则与生成测试仅证明文件一致性和预期匹配范围，不能替代实际客户端解析。

构建：`python3 scripts/build_modules.py`；校验：`python3 scripts/build_modules.py --check`。不会修改任何历史模块、域名规则或稳定产物。定时任务只校验，禁止自动发布测试模块到 stable。
