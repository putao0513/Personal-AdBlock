# 开屏过滤实验 01

仅用于免 Root 安卓 FlClash 手动测试。现有覆写脚本与每日域名更新继续运行，不自动启用以下模块。每行独立订阅，只试一个。尚未通过真机验收。

| 模块订阅 | 目标 | 恢复检查 |
|---|---|---|
| [闲鱼](https://raw.githubusercontent.com/putao0513/Personal-AdBlock/main/modules/testing/goofish.conf) | 开屏广告 | 聊天、订单 |
| [拼多多](https://raw.githubusercontent.com/putao0513/Personal-AdBlock/main/modules/testing/pdd.conf) | 开屏 | 搜索、物流 |
| [美团](https://raw.githubusercontent.com/putao0513/Personal-AdBlock/main/modules/testing/meituan.conf) | 商城开屏，非外卖 | 外卖配送、订单 |
| [高德](https://raw.githubusercontent.com/putao0513/Personal-AdBlock/main/modules/testing/amap.conf) | 仅 m5 的一条开屏路径，主机待验证 | 我的 → 出行记录、轨迹、路线规划 |
| [小红书](https://raw.githubusercontent.com/putao0513/Personal-AdBlock/main/modules/testing/rednote.conf) | 开屏配置，可能影响非广告启动图 | 搜索、笔记、私信 |
| [淘宝](https://raw.githubusercontent.com/putao0513/Personal-AdBlock/main/modules/testing/taobao.conf) | 仅带 tao_splash 标识的请求，可能不覆盖主 App | 购物车、订单、物流 |

先关闭其他 MITM 模块，移除手工添加的旧高德主机名。保留证书校验。先记录解密关闭时的表现，再从进阶配置 → MITM → 模块按 URL 导入，核对只有文件列出的主机和一条规则。无规则或范围不符就不启用。测试时开启解密，冷启动三次，对比开屏、等待时间和表中功能。一次没广告不等于命中。出错立即关闭解密并停用模块，重开应用。不清数据、不重装，不在行驶中操作。

每个模块仅返回空的 HTTP 200。路径匹配不限制证书解密范围，整个列出的主机都会受影响。无远程脚本。微信、支付宝默认不解密。华为健康助手、薄荷健康暂缺可靠独立广告路径，保留基础域名规则。其他开屏先使用现有 AWAvenue 规则，应用内缓存及倒计时无法保证处理。

## 维护

参考 [墨鱼](https://github.com/ddgksf2013/Rewrite/tree/master/AdBlock) 的 AmapAds、GoofishAds，[BlueGrave](https://github.com/BlueGrave/Surge/blob/master/Module/WhiteList.sgmodule) 的开屏路径、fmz200 小红书规则及社区美团商城、淘系开屏路径。仅按端点独立编写，未引入整包。域名库按原计划更新，实验规则手动审核。记录应用版本、冷启动次数、命中与功能异常即可，勿上传原始日志或个人信息。

## V2.0 高德历史状态（2026-12-23）

- 既有 V2-A / A1 / B 与 V3（ai、center、m5-zb、amap-aos-info-nogw）模块全部原样保留。
- 用户历史反馈：最后一轮首页广告消失，历史行程正常且不再提示网络异常；其余广告未完成。历史称 V3-D，但当前基线无此文件名，尚不能将反馈绑定到具体文件或 SHA。
- 在用户确认具体导入地址前，不升级任何高德模块至 stable，不合并高德主机范围，不将高德纳入其他应用合集。
- reject-200 为 HTTP 200 空内容，reject-dict 为 HTTP 200 空 JSON 对象；两者不可默认等价。

## V2.1 独立候选
见 [八个独立候选及验收步骤](testing/v2.1/README.md)。全部处于 testing，不能替代旧高德模块。未验证的重写不进入稳定订阅。

## V2.2 一键开屏合集

[FlClash 实验订阅](https://raw.githubusercontent.com/putao0513/Personal-AdBlock/v2-dual-client/modules/testing/v2.1/startup-all.conf)：五款应用、八条开屏候选。不含高德和曝光-only 候选；旧独立模块仅为排查备用。
