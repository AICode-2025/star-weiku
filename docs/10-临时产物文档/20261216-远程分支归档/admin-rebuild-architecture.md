# 星辰微库 · 管理后台重建架构与 C 端契约约束分析

> 分析对象：`star-weiku` 仓库 `origin/master`（提交 `eeaa811`，2026-12-16 快照，3037 个文件）。
> 分析方式：只读静态分析 + 路由/表结构/调用链核对；未启动 PHP、未连接数据库、未执行前端编译。
> 边界：C 端 `ZWXC-Star` 代码与行为不变；C 端 API 必须保持兼容。本文不修改代码、不部署、不 commit。
> 结论口径：所有判断尽量给出 `文件:行号` 或命令输出；无法从代码确认的标「推断」。

---

## 目录

0. 执行摘要
1. C 端契约面（API、字段、鉴权、上传、支付、不能动清单、扩展点）
2. 现状耦合（共享模型/服务/表/鉴权、连带影响、隔离缺陷）
3. 重建方案矩阵（A/B/C/D + A0，含优点/代价/风险/技能/运维/回滚/工作量）
4. 数据模型与业务能力（34 张表、内容运营能力、改表建议、多应用与 CMS）
5. 可行性判断（现实/陷阱、迁移顺序、验证实验）
6. 需求假设汇总（推断 + 必须拍板的问题）
7. 决策框架（不替用户选方案）

---

## 0. 执行摘要

1. **C 端契约面比想象中小，但“怪癖”比接口数量更危险。** `route.php` 共 103 条路由（公开 40 + JwtAuth 63），`ZWXC-Star/api` 32 个模块覆盖其中 101 条，另有 `Upload/upload` 走独立 multipart 通道，`SucaiOrder/notify` 是服务端支付回调（`xcwk-server/app/api/route/route.php:8-90`、`ZWXC-Star/common/request.ts:44-105`）。
2. **后台不是“API + SPA”，而是服务端模板 + Vue2/Element UI + axios 直调控制器。** 61 个顶层控制器 + 8 个 CMS 文件、约 144 个 public 方法，其中 45 个控制器继承 `AdminCrud`；后台直接 `Db::name()` 读写业务表（`xcwk-server/app/admin/view/common/container.html:6-13`、`AdminCrud.php:346-358`）。
3. **C 端与后台的代码耦合很弱，数据/语义耦合很强。** 后台只有 5 个文件、7 处引用 `app\api` 服务；没有共用模型、没有共用鉴权。真正的耦合是 MySQL 表、字段格式、`app_id` 归属、配置编码、订单/提现副作用（`WithdrawApply.php:6`、`AppWechat.php:5-7`、`AuthorApply.php:80`、`SpreadApply.php:83`）。
4. **现有约 59 张表能支撑 CRUD，但支撑不了“内容运营工作台”。** 批量只有同步逐条更新，审核只覆盖申请/举报/提现，审计只有请求参数日志，报表只有计数，CMS 没有 `app_id`，多应用隔离存在多处漏口（`AdminCrud.php:259-280`、`schema.sql:636-649`、`Workbench.php:13-16`）。
5. **方案可行性排序（仅风险判断，不是选型）：A/C 现实，B 有条件现实，D 基本是陷阱，A0“只换 UI”是演示陷阱。** 详见第 3、5 节。
6. **本文不替用户拍板。** 需要先回答第 6.2 节的 12 个问题，尤其是“是否需要严格多应用隔离”“审核是否允许改变 C 端发布行为”“旧后台是否必须并行”。

---

## 1. C 端契约面

### 1.1 C 端调用链与请求层

- 前端工程：`ZWXC-Star`，67 个 `.uvue`，`pages` 15 个一级目录 + `pagesSub/{author,trade,user}` 三个分包，32 个 `api/*.ts` 模块。
- 唯一请求入口：`ZWXC-Star/common/request.ts:44-86`；全站 POST，URL 为 `env.apiUrl + '/' + path`（`:56`）。
- 请求头：`Content-Type`、`X-App-Code`、`X-Client-Platform`、可选 `Authorization`（`:46-52`）。
- 唯一上传入口：`ZWXC-Star/common/request.ts:89-105`，`uni.uploadFile`，字段名 `file`，始终带 `Authorization`（即使为空串）。
- 环境与基址：`ZWXC-Star/common/env.ts:10` 当前 `ENV='prod'`；`:20-33` 的 `DIST` 固定 `host=wk.zwxc.cc`、`apiPrefix=/api`、`appCode='kb'`；`:53-72` 派生 `dev/prod`。
- C 端没有任何 `admin`、`Cms` 调用（全目录 grep 无命中）；C 与后台的边界是干净的 HTTP/DB 边界，不是代码边界。

### 1.2 API 模块、endpoint 与前端消费字段

标记：○=公开（可无 token），●=JwtAuth，◐=公开但可选 token。

| 域 / 前端模块 | endpoint（route.php 全量） | 前端实际消费的关键字段 / 形态 |
|---|---|---|
| 用户 `user.ts` | ○ `User/qrcodeLogin`、`User/qrcodeBind`、`User/mockLogin`、`User/find`、`User/getUserInfo`、`User/updateQrcodeLoginStatus`、`User/updateQrcodeBindStatus`、`User/smsLogin`、`User/sendSmsCode`、`User/h5OauthUrl`、`User/h5OauthLogin`；● `User/refreshUserInfo`、`User/saveProfile`、`User/getUserMobile`、`User/isUsernameExist`、`User/upgradeUser`、`User/findSpreadUserList` | 登录包同时给 `userinfo`、`data`、`token`；`User/find` 额外给 `userinfo` 自引用；H5 给 `auth_url/state/scope/expires_in` 与 `redirect/is_new_user/bind_type`；资料字段 `nickname/headimg/user_sign/user_background/sex`（`ZWXC-Star/api/user.ts:21-174`） |
| 素材 `sucai.ts` | ○ `Sucai/findList`、`Sucai/find`、`Sucai/getIndexSuggestSucaiList`、`Sucai/fieldCountInc`；● `Sucai/getMySucaiList`、`Sucai/publishSucai`、`Sucai/getAuthorSucaiList`、`Sucai/getAuthorSucaiCount`、`Sucai/getSubscribeSucaiList` | 列表 `{data,total,page,limit}`；详情为素材对象本体，追加 `is_access/access_type/access_tips/unlock_list/is_fav/sucai`；推荐直接返回数组；计数返回标量（`ZWXC-Star/api/sucai.ts:22-119`、`xcwk-server/app/api/controller/Sucai.php:39-176`） |
| 分类 `sucaiCat.ts` | ○ `SucaiCat/find`、`SucaiCat/findList`、`SucaiCat/getCatTree` | `sucai_cat_id/name/sucai_cat_name/sucai_cat_icon/pid/sort/child/children`；`find` 额外给 `cat` 自引用（`ZWXC-Star/api/sucaiCat.ts:4-32`） |
| 素材类型 `sucaiType.ts` | ○ `SucaiType/findList`、`SucaiType/find` | 注意双层包裹：`body.data.data`；`find` 外层再包一层 `data`（`ZWXC-Star/api/sucaiType.ts:2-12`、`xcwk-server/app/api/controller/SucaiType.php:29-51`） |
| 专题 `sucaiTopic.ts` | ○ `SucaiTopic/findList`、`SucaiTopic/find`、`SucaiTopic/findTopicSucaiList` | `sucai_topic_id/title/cover/sucai_topic_title/sucai_topic_cover/sucai_topic_price/sucai_topic_score/is_paid/sucai_count`（`ZWXC-Star/api/sucaiTopic.ts:5-17`） |
| 社群 `socialGroup.ts` | ○ `SocialGroup/findList`、`SocialGroup/find` | `name/qrcode/keyword/desc/url/status`；`findList` 固定只返回 `status=1`（`ZWXC-Star/api/socialGroup.ts:1-12`） |
| 会员 `vip.ts` | ○ `Vip/getVipList`、`Vip/find`、`Vip/getNextVip`、`Vip/getVipCardInfo`；● `Vip/exchangeByCard` | `vip_id/vip_name/vip_level/validity_day/vip_days/vip_price/vip_intro/vip_icon/free_times/pay_rate`；`getNextVip` 返回 `nextVip/currentVip/code`；卡密预览是扁平对象（`ZWXC-Star/api/vip.ts:4-39`、`Common.php:147-162`） |
| 会员订单 `vipOrder.ts` | ● `VipOrder/createVipOrder`、`VipOrder/wechatPayVip`、`VipOrder/mockPayVip` | 先建单返回 `vip_order_no/price/vip_name/is_paid`，再拿支付参数；支付参数顶层摊平（`ZWXC-Star/api/vipOrder.ts:5-34`） |
| 会员额度 `vipUnlock.ts` | ● `VipUnlock/add`、`VipUnlock/getTotalUnlock`、`VipUnlock/getTodayUnlock`、`VipUnlock/getVipUnlock` | 后三个返回标量数字/0-1（`ZWXC-Star/api/vipUnlock.ts:1-21`） |
| 素材订单 `sucaiOrder.ts` | ○ `SucaiOrder/notify`；● `SucaiOrder/wechatPay`、`SucaiOrder/getSucaiStatus`、`SucaiOrder/getAuthorOrderCount`、`SucaiOrder/findList`、`SucaiOrder/findPurchasedList`、`SucaiOrder/mockPay` | 下单返回顶层支付参数；订单列表 `{data,total}`；已购列表是**扁平 sucai 行** + `unlock_type/unlock_time`；作者订单数返回标量（`ZWXC-Star/api/sucaiOrder.ts:18-64`） |
| 专题订单 `topicOrder.ts` | ● `TopicOrder/wechatPay`、`TopicOrder/createTopicScoreOrder`、`TopicOrder/find`、`TopicOrder/getTopicOrderStatus`、`TopicOrder/mockPay` | 订单行为扁平行 + `order` 自引用；未解锁/无订单返回 `data:null`；积分单号前缀 `TS`（`ZWXC-Star/api/topicOrder.ts:5-56`） |
| 统一订单 `order.ts` | ● `Order/queryStatus` | `order_type: sucai/topic/vip`、`pay_status/is_paid/is_unlock/access_type/tips/title/price/pay_time/transaction_id/expiretime`（`ZWXC-Star/api/order.ts:4-31`） |
| 积分 `scoreRecord.ts` / `scoreOrder.ts` | ● `ScoreRecord/findList`、`ScoreRecord/getTodayScore`、`ScoreRecord/sign`；● `ScoreOrder/createScoreOrder`、`ScoreOrder/findByUser` | 今日积分同时存在 `todayScore/today_score`、`userScore/user_score`、`is_sign/sign_score` 等别名；兑换查询 `code/is_exchange/order`（`ZWXC-Star/api/scoreRecord.ts:5-32`、`scoreOrder.ts:4-15`） |
| 分润 / 提现 `rebateRecord.ts` / `withdrawApply.ts` | ● `RebateRecord/findRebateRecordList`；● `WithdrawApply/findList`、`WithdrawApply/withdraw`、`WithdrawApply/getAlreadyWithdraw` | 分润 `money/rebate_type/user.nickname`；提现 `apply_money/pay_type/wx_realname/alipay_account/ali_realname`；已提现返回标量（`ZWXC-Star/api/rebateRecord.ts:4-18`、`withdrawApply.ts:5-26`） |
| 入驻申请 `spreadApply.ts` / `authorApply.ts` | ● `SpreadApply/apply`、`SpreadApply/findByUserId`；● `AuthorApply/apply`、`AuthorApply/findByUserId` | `realname/mobilephone/wechat/status/is_spread/is_author`；未申请返回 `null`，不套 `data`（`ZWXC-Star/api/spreadApply.ts:4-13`、`authorApply.ts:4-13`） |
| 收藏 / 关注 `userFav.ts` / `subscribe.ts` | ● `UserFav/findList`、`UserFav/addFav`、`UserFav/deleteFav`、`UserFav/find`；● `Subscribe/findList`、`Subscribe/subscribe`、`Subscribe/cancel`、`Subscribe/getSubscribeIds`、`Subscribe/isSubscribe` | `find`/`isSubscribe` 返回标量 1/0；`getSubscribeIds` 返回逗号字符串，空为 `''`（`ZWXC-Star/api/userFav.ts:20-23`、`subscribe.ts:21-32`） |
| 任务 / 邀请 `taskRecord.ts` / `inviteRecord.ts` | ● `TaskRecord/createTaskRecord`、`TaskRecord/getTaskRecord`、`TaskRecord/finishVideoTask`、`TaskRecord/getDayVideoFinishCount`；● `InviteRecord/createInviteRecord`、`InviteRecord/getUserDayHelpCount` | 任务记录额外给 `record` 自引用；无记录返回 `task_record_id:0`；日次数返回标量（`ZWXC-Star/api/taskRecord.ts:5-33`、`inviteRecord.ts:4-12`） |
| 运营配置 | ○ `Swiper/findList`、`HotKeyword/getTopHotKeyword`、`HotKeyword/updateHotKeyword`、`DocIcon/findList`、`MyStyle/findDefault`、`MiniProgram/getMiniprogramConfig`、`MiniProgram/getMiniQrcode`、`MiniProgram/getDetailMiniQrcode` | 热搜字段名是 `hot_keyword_name`；小程序配置是 `[{name,data}]` + `config` KV；小程序码返回字符串/空串（`ZWXC-Star/api/swiper.ts:4-15`、`hotKeyword.ts:4-19`、`miniProgram.ts:4-24`） |
| 举报 / 浏览 / 消息 | ○ `SucaiReportType/findAll`、`ViewLog/add`；● `SucaiReport/add`、`SubscribeMsg/getTemplateIds`、`SubscribeMsg/report` | 举报类型直接返回数组；浏览可传 `sucai_id` 或 `view_page`；订阅消息 `ids/fields/configured`（`ZWXC-Star/api/sucaiReportType.ts:4-14`、`viewLog.ts:4-7`、`subscribeMsg.ts:4-25`） |
| 上传 | ● `Upload/upload`（multipart） | `data` 直接是文件 URL 字符串；`formData` 可带 `upload_config_id`（`ZWXC-Star/api/upload.ts:1-9`、`xcwk-server/app/api/controller/Base.php:27-43`） |

> 计数核对：`grep -c "^  /" openapi.yaml` = 103；`grep -c "^    post:" openapi.yaml` = 103；`route.php` 解析出 103 条；前端 `api/*.ts` 覆盖 101 条，剩余 `Upload/upload`（独立通道）与 `SucaiOrder/notify`（服务端回调）。

### 1.3 鉴权、应用与错误码

| 契约项 | 现状 | 证据 |
|---|---|---|
| 鉴权头 | `Authorization: <token>`，**没有 `Bearer ` 前缀** | `xcwk-server/app/api/middleware/JwtAuth.php:18-24`、`ZWXC-Star/common/request.ts:51-52` |
| JWT claims | `uid`、`app_id`、`app_code`、`tenant_id`、`exp` | `xcwk-server/app/api/controller/Common.php:73-90`、`JwtAuth.php:36-42` |
| 有效期 | 30 天 | `xcwk-server/config/my.php:43` |
| 公开接口 | 显式 `security: []`；部分公开接口用可选 token 识别当前用户 | `openapi.yaml:6-15`、`Common.php:330-345` |
| 应用标识 | `X-App-Code: kb/psy`；与 JWT 内 `app_id` 冲突返回 403 | `Common.php:46-49`、`app/api/service/AppService.php:40-47` |
| 平台标识 | `X-Client-Platform: ios/android/harmony/mp-weixin/h5`，仅统计/分端下单，不拦截 | `AGENTS.md:131-135`、`Common.php:348-361` |
| 响应包 | `{status,msg,data?,token?}`；HTTP 始终 200 | `Common.php:71-92`、`request.ts:62-78` |
| 错误码 | `200` 成功；`201` 缺 token/格式错或业务错误；`101` 过期；`102` token 失效；`403` 应用不一致；`411` 校验失败；`500` 运行时 | `AGENTS.md:133`、`JwtAuth.php:18-51` |
| 前端登录判定 | 依赖精确文案：`token不能为空`、`token格式错误`、`token失效`、`登录过期，请重新打开小程序` | `ZWXC-Star/common/request.ts:15-22` |

> 注意：`201` 同时承担“缺 token”和“业务错误”，前端用文案区分。后台重写若统一错误码，会直接改变 C 端登录跳转逻辑。

### 1.4 上传契约

- C 端 `uni.uploadFile`，`name='file'`，`header` 带 `X-App-Code`、`X-Client-Platform`、`Authorization`（`request.ts:89-105`）。
- 后端取第一个 `$_FILES` 键，校验 `config('my.api_upload_ext')` 与 `api_upload_max`，按 MD5 命中 `cd_file` 复用路径，否则本地/OSS 上传，`data` 返回 URL 字符串（`xcwk-server/app/api/controller/Base.php:27-43`、`config/my.php:87-93`）。
- 后台另有一套上传：返回 `{status, data, filestatus}`，并且 `cd_file` 查询/写入带 `app_id`（`app/admin/controller/Upload.php:28-80`）。
- **已知不一致**：C 端上传查 `cd_file` 只按 `hash`、插入不带 `app_id`（`Base.php:37-39,59`）；后台按 `app_id + hash` 去重（`admin/Upload.php:37,69`）。结果：C 端上传的文件行默认落到 `app_id=1`，psy 后台看不到、去重也不一致。

### 1.5 支付契约

- 仅微信支付；C 端按编译期分支收敛：小程序 JSAPI、App、H5 MWEB（`ZWXC-Star/platform/pay.ts:37-53`）。
- 下单接口返回**顶层摊平**参数，不是 `pay_params` 包裹；同时存在 `timeStamp` 与 `timestamp` 两个键（`SucaiOrder.php:81-86`、`ZWXC-Star/types/models.ts:206-257`）。
- 小程序/微信内 H5：`timeStamp/nonceStr/package/signType/paySign`；App：`appid/partnerid/prepayid/package/noncestr/timestamp/sign`；H5 浏览器：`mweb_url`（`types/models.ts:211-234`）。
- 会员先 `createVipOrder` 再 `wechatPayVip`；素材/专题可直接下单拿支付参数（`api/vipOrder.ts:14-26`、`api/sucaiOrder.ts:39-46`）。
- 订单号前缀决定支付回调分派：`V` 会员、`T` 专题（含 `TS` 积分）、其他素材（`SucaiOrder.php:309-314`；`CODE_WIKI.md:834-842`）。
- 回调是公开接口 `SucaiOrder/notify`，先按订单号查所属 `app_id`，再用该应用的微信凭据验签（`SucaiOrder.php:287-336`）。
- 开发期 `mockPay/mockPayVip/mockPay` 受 `my.pay_mock` 控制，前端 `pay.ts:57-76` 按 `mockKind` 分派。

### 1.6 字段与响应形态的“怪癖”（重建时最容易踩）

| # | 契约点 | 现状 | 证据 |
|---|---|---|---|
| F1 | `sucai_images` 类型不一致 | 列表接口返回 JSON **字符串**；详情接口返回 `[{url,name}]` 数组 | `Common.php:180-198`、`Sucai.php:65-70,102`、`types/models.ts:47-48` |
| F2 | 金额类型 | `sucai_price/sucai_virtual_price/sucai_score` 被 `money()` 格式化为两位小数字符串 | `Common.php:119-121,185-187` |
| F3 | `vip_id` 类型 | 被强转为字符串，前端会 `.split(',')` | `Common.php:183`、`types/models.ts:70` |
| F4 | 详情自引用 | 详情返回 `sucai` 字段指向自身；分类返回 `cat`；订单返回 `order`；任务返回 `record`；用户返回 `userinfo` | `Sucai.php:127`、`sucaiCat.ts:21-24`、`topicOrder.ts:5-17`、`taskRecord.ts:10-23`、`user.ts:121-126` |
| F5 | 列表形态不统一 | 大多数是 `{data,total,page,limit}`；推荐位/举报类型直接数组；作者数/额度/已提现直接标量；`SucaiType` 双层 `data.data` | `Sucai.php:65-70,175`、`SucaiType.php:29-51`、`sucaiType.ts:2-8` |
| F6 | 解锁方式字段 | 后端 `AccessService::methods()` 返回 `method/label/price/score/invite_num`；前端类型写的是 `type/title/desc`，页面同时兼容两套 | `app/api/service/AccessService.php:138-158`、`sucai.ts:48-60`、`pages/sucai/detail.uvue:688-696` |
| F7 | 已购列表 | `findPurchasedList` 返回扁平素材行 + `unlock_type/unlock_time`，不是订单行嵌套素材 | `api/sucaiOrder.ts:18-23`、`SucaiOrder.php:243-251` |
| F8 | 订单号前缀 | `V` / `T` / `TS` / 纯时间戳；回调按前缀分派 | `SucaiOrder.php:309-314`、`CODE_WIKI.md:834-842` |
| F9 | 错误文案 | 前端用精确文案判断登录失效；部分业务也依赖 `msg`（如“订单已支付”） | `request.ts:15-22`、`pay.ts:57-76` |
| F10 | DECIMAL 序列化 | `openapi.yaml` 对未显式格式化的 DECIMAL 用 `oneOf` 的 `string`/`number` 联合，仍有 2 类 `x-todo` | `openapi.yaml:6-16` |

### 1.7 “不能动”的契约清单

> 这些项一旦改变，C 端即使代码不变也会出现登录失效、字段空白、支付失败、订单错乱或数据越权。

| ID | 不能动的内容 | 证据 | 破坏后果 |
|---|---|---|---|
| C1 | 103 条 URL 路径与 `{Controller}/{Method}` 形式，全部 POST | `route.php:8-90`、`request.ts:55-59` | 404/405，C 全站不可用 |
| C2 | `{status,msg,data?,token?}` 响应包与 HTTP 200 | `Common.php:71-92` | 前端拦截器无法解析 |
| C3 | `status` 数值语义：200/201/101/102/403/411/500 | `AGENTS.md:133` | 登录跳转/错误提示错乱 |
| C4 | `Authorization` 原值、无 `Bearer ` 前缀 | `JwtAuth.php:18` | 全部鉴权失败 |
| C5 | JWT claims `uid/app_id/app_code/tenant_id/exp` 与 30 天有效期 | `Common.php:73-90`、`my.php:43` | 老 token 失效或应用错乱 |
| C6 | `X-App-Code`、`X-Client-Platform` 头；`tenant_id` 不由前端传 | `request.ts:46-50`、`AppService.php:40-75` | 403 或数据串应用 |
| C7 | 登录失效文案四件套 | `request.ts:15-22` | 不跳登录页/误 toast |
| C8 | 素材字段名与 `sucai_images` 双形态 | `Common.php:180-198`、`Sucai.php:65-70` | 封面/详情空白、JSON.parse 失败 |
| C9 | 金额两位小数字符串、`vip_id` 字符串 | `Common.php:119-121,183-187` | 价格显示/比较错误 |
| C10 | 列表/详情/标量/双层包裹的既有形态 | 见 F5 | 页面取不到数据 |
| C11 | 详情 `is_access/access_type/access_tips/unlock_list/is_fav/sucai` | `Sucai.php:120-127` | 解锁面板/付费内容判定失效 |
| C12 | 未解锁时清空 `pay_content/sucai_pan/sucai_doc/sucai_video/sucai_audio` | `Sucai.php:92-100` | 付费内容泄露 |
| C13 | 支付参数顶层摊平与 `timeStamp/timestamp` 双键 | `SucaiOrder.php:81-86`、`types/models.ts:237-257` | 支付参数缺失，无法拉起支付 |
| C14 | 订单号前缀 `V/T/TS` 与回调分派 | `SucaiOrder.php:309-314` | 支付成功不入账/错账 |
| C15 | `SucaiOrder/notify` 公开回调与按 `app_id` 验签 | `route.php:35-36`、`SucaiOrder.php:316-336` | 回调失败、重复支付风险 |
| C16 | 上传 `file` 字段、`data` 为 URL 字符串、`api_upload_ext/max` | `request.ts:89-105`、`Base.php:27-43` | 上传失败/前端拿不到 URL |
| C17 | `cd_config`/`cd_miniprogram` 的键与 JSON 编码语义 | `MiniConfig.php:21-45`、`MiniProgram.php:46-96` | 积分/分润/开关/小程序配置全错 |
| C18 | `cd_sucai` 的 `app_id` 归属与 `sucai_status=1` 可见语义 | `Sucai.php:144-147,291,307` | 内容不可见或串应用 |
| C19 | 订单/提现/积分的副作用链（支付奖励、分润、打款、订阅消息） | `SucaiOrder.php:430-503`、`WithdrawService.php:43-137`、`AuthorApply.php:80` | 资金/积分/通知错账 |
| C20 | CMS 不生成站点根 `public/index.html` | `决策台账.md:19`（D-012）、`Cms/DoHtml.php:27-39` | 覆盖 H5 首页 |

### 1.8 可兼容的扩展点

| ID | 扩展方式 | 兼容理由 | 约束 |
|---|---|---|---|
| E1 | 只新增响应字段，不改既有字段类型/含义 | 前端按字段取值，未知字段被忽略 | 新字段必须可空；不要改 `data` 既有键 |
| E2 | 新增独立前缀的后台接口（如 `/admin-api/*` 或独立域名） | C 只调用 `/api/{Controller}/{Method}` | 不得占用现有 103 条路径 |
| E3 | 新增表、新增可空/有默认值的列 | C 的 INSERT 不写新列也能成功 | 对 C 会写入的表，禁止无默认值的 NOT NULL 列 |
| E4 | 新增可选请求头（如 `X-Admin-Request-Id`） | C 不传也不影响 | 不得要求 C 传新头 |
| E5 | 新增可选请求参数 | `Request::param()` 取默认值 | 不得改变既有参数默认语义 |
| E6 | 新增 `status` 业务码前先确认前端兜底 | 前端未知码走 toast | 不得复用 101/102/201 的既有含义 |
| E7 | 通过服务层包装复用 `AccessService/WithdrawService/WechatPayService` | 不改变 HTTP 契约 | 新后台不得绕过这些服务直接改表 |
| E8 | 读模型/报表表/审计表独立建设 | C 不读这些表 | 通过事件/双写同步，不改 C 表语义 |
| E9 | 新增 `app_id` 到 CMS 表（可空） | C 不调用 CMS | 需先决定 CMS 是否多应用 |
| E10 | 契约版本号 + 契约测试 + 影子读 | `openapi.yaml` 已是 1.1.0 | 变更顺序仍按 D-014：契约→后端→前端 |

### 1.9 契约基线现状与缺口

- `openapi.yaml` 已是 OpenAPI 3.1.0、`info.version=1.1.0`，paths=103、operations=103（`openapi.yaml:4`、`:6`、`grep` 计数）。
- **文档漂移**：`决策台账.md:21` 的 D-014 行仍写“101 条、1.0.0”，而 `openapi.yaml:4` 与 D-015 已是 103/1.1.0（`决策台账.md:22,63`）。说明“契约真源”目前仍靠人工同步。
- **无运行时契约测试**：仓库没有 CI 配置、没有针对 103 条响应的 golden 测试；`openapi.yaml` 只做结构校验，不做字段级回归（`openapi.yaml:6-16` 自述）。
- **后台接口没有契约**：后台 144 个 public 方法是“控制器/动作 + 视图约定”，不是 OpenAPI；新后台若直接复用，会把隐式契约固化。

---

## 2. 现状耦合

### 2.1 两套应用的真实结构

| 维度 | C 端 API | 管理后台 | 是否共享 |
|---|---|---|---|
| 入口 | `public/index.php` → `app/api` | 同一入口 → `app/admin`（默认应用 `admin`，`config/app.php:19`） | 同一 PHP 应用、同一部署 |
| 鉴权 | JWT + `cd_user` | Session + `cd_admin_user/cd_role/cd_access/cd_node` | **不共享** |
| 数据访问 | 5 个模型 + `Db::name()` + 9 个 service | `Db::name()` 直写 + 少量 admin model | **共享 MySQL 表** |
| 响应 | JSON `{status,msg,data}` | 多数返回 HTML 视图；axios 动作返回 JSON | 不共享 |
| 支付 | `WechatPayService` / `AppWechatConfig` | 后台 `AppWechat` 配置页复用 API 服务 | **共享服务** |
| 提现 | `WithdrawApply` 申请 | 后台审核复用 `WithdrawService` | **共享服务** |
| 配置 | `MiniConfig` 读 `cd_config/cd_miniprogram` | `Base::config`、`MiniProgram` 写 | **共享表/语义** |
| CMS | 不调用 | `Cms/*` + `app/index` 模板 + 静态文件 | 仅后台 |
| 文件 | `Base::upload` 写 `cd_file` | `Upload` 写 `cd_file` | **共享表，规则不一致** |

证据：`app/api` 目录 36 个控制器、5 个模型、9 个 service；`app/admin` 61 个顶层控制器、104 个视图文件；后台仅 5 个文件、7 处引用 `app\api` 服务（`WithdrawApply.php:6`、`AppWechat.php:5-7`、`MiniUpload.php:6`、`AuthorApply.php:80`、`SpreadApply.php:83`）。

### 2.2 共享面矩阵

| 共享对象 | C 端用法 | 后台用法 | 耦合度 | 重写连带风险 |
|---|---|---|---|---|
| `cd_sucai` | 列表/详情/发布/解锁判定 | CRUD、批量上下架、批量改属性、导出 | **高** | 字段格式、`app_id`、`sucai_status` 语义 |
| `cd_sucai_cat/type/topic/topic_sucai` | 分类树、类型、专题素材 | CRUD、专题关联 | 高 | 排序/状态/关联关系 |
| `cd_user` | 登录、资料、会员、余额、积分 | CRUD、重置密码、改状态 | **高** | 直接改 `user_score/money/vip_id` 会绕过流水 |
| `cd_config` | 积分、分润、开关、站点配置 | `Base::config` 全量键值写入 | **高（语义）** | 键名/编码变化导致 C 全错 |
| `cd_miniprogram` | 小程序 appid/secret、业务开关 | `MiniProgram::save` JSON 编码 | **高（语义）** | 编码不一致导致 `MiniConfig` 解析失败 |
| 订单三表 | 创建、查询、支付回调 | 列表/详情/导出/改状态 | **高** | 直接改 `pay_status` 会绕过入账/分润 |
| `cd_withdraw_apply` | 申请、列表 | 审核、打款、同步 | **高** | 绕过 `WithdrawService` 会重复打款/错账 |
| `cd_author_apply/spread_apply` | 申请、查询 | 审核、批量审核 | 中高 | 审核通过要同步 `is_author/is_spread` 和订阅消息 |
| `cd_vip/vip_card/vip_unlock` | 套餐、卡密、额度 | CRUD、批量生成卡密 | 中高 | 卡密状态/额度规则 |
| `cd_sucai_report` | 提交举报 | 处理状态 | 中 | 处理结果不影响 C 读取，但审核台依赖 |
| `cd_file` | 上传写 | 上传写/文件库 | 中 | `app_id` 去重规则不一致 |
| `cd_log` | iOS 购买日志写入 | 后台操作/登录日志 | 中 | 加 NOT NULL 列会让 C 写入失败 |
| `cd_app/app_feature/admin_app/app_domain` | `AppService` 解析应用 | `AppContext` 切换/授权/功能开关 | **高** | 应用上下文错误会 403 或串数据 |
| CMS 五表 | 不读 | 栏目/内容/碎片/位置/静态化 | 低（对 C） | 站点根覆盖、静态页失效 |
| `cd_view_log` | 浏览上报 | 报表/租户面板 | 低 | 报表口径 |

### 2.3 重写 admin 时可能连带影响 C 的点（按严重度）

**P0：会直接破坏 C 端可用性或资金安全**

1. **字段类型/格式漂移**：`sucai_images` 字符串 vs 数组、金额字符串、`vip_id` 字符串、列表/详情形态差异（见 1.6）。后台新 API 若“规范化”为数字/数组，C 端解析失败。
2. **`app_id` 写错或漏写**：后台新写入不按当前应用写 `app_id`，或按请求参数信任 `app_id`，会导致 C 端按 `X-App-Code` 查不到内容；后台现状是服务端写入、拒绝前端 `app_id`（`AdminCrud.php:173-176,411-412`）。
3. **订单/提现/积分绕过服务层**：后台通用 CRUD 可直接改 `sucai_order.pay_status`、`vip_order.pay_status`、`withdraw_apply.pay_status`、`user.user_score/money`。现状审核提现已强制走 `WithdrawService`（`WithdrawApply.php:42-118`），重写若丢失该约束，会重复打款或错账。
4. **支付配置明文/加密格式变化**：`AppWechat` 用 AES-256-GCM 密文（`database/20261121-patch-app-wechat.sql:13-38`、`AppWechat.php:5-7`）。新后台直接写明文，C 支付验签/解密失败。
5. **配置编码变化**：`cd_miniprogram.data` 由后台 `json_encode`，`MiniConfig::normalize()` 负责还原裸值（`MiniConfig.php:21-45`）。新后台若存裸值/数组，积分、分润、开关读取错乱。
6. **对 C 写入表加无默认值 NOT NULL 列**：C 的 `publishSucai`、`SucaiOrder/wechatPay`、`ViewLog/add`、`logIosPurchase` 等 INSERT 不会写新列，迁移会直接 500（`Sucai.php:289-312`、`SucaiOrder.php:57-66`、`Common.php:367-373`）。
7. **CMS 覆盖站点根**：D-012 明确 `public/index.html` 归 H5，CMS 不生成根首页（`决策台账.md:19`、`Cms/DoHtml.php:27-39`）。新后台若“恢复首页生成”，H5 入口被覆盖。

**P1：会造成数据错乱或运营事故**

8. **上传 `cd_file` 的 `app_id` 规则不一致**：C 端不带 `app_id`，后台按 `app_id` 去重（`Base.php:37-59`、`admin/Upload.php:37,69`）。
9. **`cd_log` 写入不带 `app_id`**：`DoLog` 插入只写 `application_name/username/url/ip/useragent/content/type/create_time`（`DoLog.php:33-42`），而 `patch_app_id.sql:98` 给 `cd_log` 加了 `app_id` 默认 1；psy 后台审计会看到 app_id=1 的错归属。
10. **权限快照语义**：后台权限是登录时快照（`Login.php:66-71`、`Admin.php:45-49`），改节点/角色需重新登录。新后台若即时鉴权，行为变化；若沿用快照，权限变更仍有延迟。
11. **订阅消息副作用**：创作者/推广审核通过会调用 `SubscribeMessageService::verifyNotice`（`AuthorApply.php:80`、`SpreadApply.php:83`）。新后台只改状态不触发通知，C 端收不到审核结果。
12. **CMS 与素材双通道**：素材走 API 实时；CMS 走静态化（`AGENTS.md:139`）。新后台如果把 CMS 内容塞进 `cd_sucai`，会污染 C 列表；反之把素材静态化，会绕过权益判定。

**P2：可观测性与运维**

13. **审计日志缺失 before/after**：`cd_log.content` 只是请求参数 JSON，且跳过 `index/getExtends`（`DoLog.php:18-43`）。新后台若继续复用，无法追责“谁把价格改了”。
14. **文件缓存**：默认 file cache（`config/cache.php:10`），后台配置有 60 秒缓存（`Admin.php:53`）。新后台直接写库后，旧配置最多 60 秒内仍生效。
15. **部署脚本强依赖目录与迁移顺序**：`deploy/pull.sh` 稀疏检出 `xcwk-server/app|config|database|extend|public|tools|uploads|wxapp`，`MIGRATE_FILES` 顺序固定，`schema.sql` 被移出自动迁移（`deploy/pull.sh:63-100,222-251`）。新后台若新增目录（如 `admin-api`），必须同步 `SPARSE_PATHS`，否则线上不会部署。

### 2.4 现状多应用隔离的已知缺陷（重写前必须知道）

> 结论：**“30 张表有 `app_id`”不等于“已经严格多应用隔离”。** 重写时不能把现状当正确答案照抄。

| # | 缺陷 | 证据 | 影响 |
|---|---|---|---|
| I1 | C 端按 ID 查素材不带 `app_id` | `Sucai.php:83`（`where('sucai_id',$sucaiId)`） | 可跨应用读取素材详情 |
| I2 | C 端下单按 ID 查素材不带 `app_id` | `SucaiOrder.php:35` | 可跨应用下单 |
| I3 | `MiniConfig::raw()` 默认 `appId=0`，多数调用不传 appId | `MiniConfig.php:26-45`；`SucaiOrder.php:441,515` | 配置实际是全局读取，不是按应用 |
| I4 | `cd_config` 部分直查不带 `app_id` | `SucaiOrder.php:441,515` | 分润/积分配置串应用 |
| I5 | C 端上传 `cd_file` 不写 `app_id` | `Base.php:37-39,59` | 文件归属默认 1 |
| I6 | `DoLog` 不写 `app_id` | `DoLog.php:33-42` + `patch_app_id.sql:98` | 审计归属错误 |
| I7 | `cd_user.openid` 仍是全局唯一 | `schema.sql:47`；`20261121-patch-app-base.sql:6-8` 明确未改 | 同一 openid 不能跨应用共存；`oa_openid` 也是全局唯一（`20261216-patch-user-oa-openid.sql:23-27`） |
| I8 | CMS 表没有 `app_id` | `patch_cms_tables.sql:8-64`；`Workbench.php:13-16` 直接标“全局” | CMS 无法按应用隔离 |
| I9 | `cd_content.class_id` 是 `tinyint`，`cd_catagory.pid` 是 `tinyint` | `patch_cms_tables.sql:11,56` | 栏目/内容规模上限 127，扩展前必须改类型 |
| I10 | `app_id` 在 30 张业务表 + 6 张补列 | `patch_app_id.sql:71-100`、`20261121-patch-app-scope.sql:43-48` | 覆盖不全/默认值掩盖问题 |

---

## 3. 重建方案矩阵

> 说明：以下“工作量”用相对规模 S/M/L/XL 表示，并列出工作量构成（页面数、接口数、迁移数），不承诺工期。

### 3.1 方案 A：新 admin UI + 同一 ThinkPHP 应用内新 admin API（复用 model/service）

```
新后台 SPA ──HTTP──> /admin-api/*（ThinkPHP 新应用/新控制器）
                         ├─ 复用 app/api/service（AccessService/WithdrawService/WechatPayService…）
                         ├─ 复用/包装 app/api/model
                         └─ MySQL（与 C 共用）
C 端 ──/api/*──> 现有 103 条路由（完全不动）
```

| 维度 | 判断 |
|---|---|
| 形态 | 同一代码库、同一部署；新增 `app/adminapi`（或 `app/admin/api`）+ 新前端产物；旧 `/admin` 保留并行 |
| 优点 | 单库单部署，事务边界清晰；可直接复用支付/提现/权益服务；迁移/回滚成本最低；团队 PHP 技能可复用 |
| 代价 | 需要新写一套后台 API 契约（预计 40-60 个 endpoint）；要建后台鉴权（Session 或独立 JWT）；要约束“不得直接操作 C 写表”；旧后台视图与菜单要逐步下线 |
| 风险 | 中。最大风险是新 API 绕过服务层直接写 `sucai_order/withdraw_apply/user`；其次是字段格式漂移 |
| 团队技能匹配 | 高（PHP/TP6 + Vue/React 任一）；若团队只会 Vue2，前端要补现代框架 |
| 运维复杂度 | 低（1 个 PHP 应用、1 个 DB、1 套部署） |
| 迁移/回滚 | 新前缀 `/admin-api` + 新前端路由；按模块切菜单；回滚=隐藏新入口、恢复旧菜单，DB 只增不删 |
| 工作量（相对） | **M**：15-25 个页面、40-60 个后台接口、3-6 个迁移脚本、1 套后台鉴权 |
| 适用前提 | 接受继续用 PHP/TP6；后台与 C 同生命周期；需要最低运维成本 |
| 不适用 | 团队要彻底去 PHP；后台需要独立扩缩容/独立发布 |

### 3.2 方案 B：新 admin UI + 独立 admin 服务共享数据库

```
新后台 SPA ──> 独立 admin 服务（Node/Java/Go…）──> 同一 MySQL
C 端 ──> 现有 ThinkPHP /api（不动）
```

| 维度 | 判断 |
|---|---|
| 形态 | 两个运行时、两个部署、同一库；admin 服务可独立扩缩容 |
| 优点 | 技术栈自由；前后端分离彻底；后台可独立发布/扩容；长期可演进为独立领域服务 |
| 代价 | 共享数据库=分布式单体；跨服务事务缺失；两套鉴权/权限；两套迁移；两套密钥/证书/文件存储；监控与排障成本翻倍 |
| 风险 | 高。双写、并发、缓存失效、支付/提现事务、字段漂移、迁移顺序都可能出错；`app_id`/`cd_config` 语义容易被第二个服务解释错 |
| 团队技能匹配 | 中低（需要后端多语言 + DevOps + DBA 协作）；PHP 团队需要补新栈 |
| 运维复杂度 | 高（2 个服务、2 套 CI/CD、2 套日志/监控、连接池、密钥分发） |
| 迁移/回滚 | 先只读（报表/检索）→ 单写者逐表切换 → outbox/事件同步；回滚=路由切回旧后台；必须预先定义“每张表只有一个写者” |
| 工作量（相对） | **L**：admin 服务骨架、鉴权、40-60 接口、双写/同步、部署与监控、契约测试 |
| 适用前提 | 有明确 DBA/后端平台能力；能接受“每表单写者 + 事件同步”的约束；后台需要独立团队/独立发布 |
| 不适用 | 团队小、没有 DevOps、无法保证单写者；只想“换个语言写 CRUD” |

### 3.3 方案 C：新 admin UI + 单体内部重构 admin 模块（防腐层/逐步替换）

```
旧 admin 控制器（保留）──> 新 admin domain service（防腐层）──> Db / 现有 api service
新后台 SPA ──> 新 admin API（薄控制器）──> 同一 domain service
C 端 /api（不动）
```

| 维度 | 判断 |
|---|---|
| 形态 | 仍是单体；先把后台业务规则从 61 个控制器抽到 domain service，再加新 API/新 UI；旧控制器变适配器 |
| 优点 | 运行时风险最低；不需要新部署；可逐模块替换；能把“订单/提现/权限”规则收敛到服务层；与存量改造方向最接近 |
| 代价 | 重构周期长；需要 characterization tests 锁住旧行为；旧视图/旧控制器数量大（144 个方法）；容易出现“重构一半、双路径并存” |
| 风险 | 中低。最大风险是重构过程中改变旧后台行为，或新 API 与旧控制器各写一套规则 |
| 团队技能匹配 | 高（强 PHP 重构 + 测试能力）；比 A 更依赖工程纪律 |
| 运维复杂度 | 低（仍是 1 个应用） |
| 迁移/回滚 | 按域（内容/订单/用户/权限/CMS）抽服务；每个域新 API + 新页面 + 开关；回滚=切回旧控制器 |
| 工作量（相对） | **M-L**：10-15 个领域服务、40-60 个接口、15-25 个页面、特征测试集 |
| 适用前提 | 团队愿意做重构、能写测试；不追求“一次性换框架” |
| 不适用 | 只想快速换 UI；没有测试预算；业务规则仍在快速变化 |

### 3.4 方案 D：后端整体重写，用 C 端契约适配层保证兼容

```
C 端 ──> 适配层（保持 103 条路径/字段/错误码）──> 新后端（新语言/新模型）
新后台 ──> 新后端管理域
```

| 维度 | 判断 |
|---|---|
| 形态 | 新后端 + HTTP 适配层；适配层负责路径、字段、错误码、支付回调、上传等兼容 |
| 优点 | 架构最干净；技术栈自由；可统一领域模型；长期维护潜力最大 |
| 代价 | 要复刻 103 条接口的全部“怪癖”（字段形态、金额字符串、订单前缀、支付参数、上传、错误文案）；要迁移 59 张表；要双跑/影子/回滚；适配层本身是第二套契约面 |
| 风险 | **极高**。隐藏语义多（权益判定 9 分支、分润、提现打款、多应用、CMS 静态化）；任何一条不兼容，C 端即故障；团队需要同时懂旧 PHP 与新栈 |
| 团队技能匹配 | 低-中（需要架构师 + 多语言后端 + 测试 + DBA + 运维）；小团队不建议 |
| 运维复杂度 | 高（新旧并行、代理/适配层、双库或迁移窗口、回滚 DNS/网关） |
| 迁移/回滚 | HTTP 代理 strangler：按 endpoint 切流；影子读比对；数据双写/迁移；回滚=代理切回旧后端；必须保留旧库只读一段时间 |
| 工作量（相对） | **XL**：103 条接口 + 适配层 + 59 张表迁移 + 支付/提现/权益 + 双跑 |
| 适用前提 | 有长期重写预算；C 端可接受长周期冻结；有完整契约测试与数据迁移能力 |
| 不适用 | “C 端完全不变 + 小团队 + 尽快上线”这三个条件同时成立时，基本不可行 |

### 3.5 方案 A0（补充）：只换 admin UI，直接调用现有 admin 控制器动作

- 现状 `AdminCrud` 的 `index`（POST 时返回 JSON、GET 渲染视图）、`getUpdateInfo/add/update/delete/updateExt/batupdate/dumpdata` 已经返回 JSON（`AdminCrud.php:84-330`），理论上新 SPA 可直接 axios 调用这些动作。
- 优点：最快出 demo；不用新写后台 API。
- 代价：把 144 个“控制器动作 + 视图字段映射”固化成契约；字段名是视图名（`fieldMap`），不是领域名；权限仍依赖 Session + 节点；批量/导出/上传规则分散。
- 结论：**演示可行，长期是陷阱**。如果要“重建”，不建议把它当目标架构；可作为过渡期的只读/低风险页面复用。

### 3.6 横向对比

| 维度 | A 同应用新 admin API | B 独立服务共享库 | C 单体内部重构 | D 整体重写 + 适配层 |
|---|---|---|---|---|
| C 契约风险 | 中 | 高 | 低 | 极高 |
| 交付可控性 | 高 | 中 | 中 | 低 |
| 运维复杂度 | 低 | 高 | 低 | 高 |
| 团队技能匹配 | 高 | 中低 | 高 | 低-中 |
| 长期可维护性 | 中 | 高 | 中高 | 高 |
| 内容运营支撑 | 高 | 高 | 中高 | 高 |
| 迁移可回滚 | 高 | 中 | 高 | 低 |
| 工作量（相对） | M | L | M-L | XL |
| 主要风险 | 绕过服务层/字段漂移 | 双写/事务/双栈 | 重构半途/双路径 | 隐藏语义/适配层遗漏 |

### 3.7 不选方案的判断条件（把选择权留给用户）

- 如果**最在意上线安全与回滚**：A 或 C 更合适；B/D 需要额外条件。
- 如果**必须去 PHP 或后台独立扩容**：B 才值得，但必须先接受“单写者 + 事件同步 + DBA 协作”。
- 如果**目标是彻底重构、且能接受长周期**：D 才有意义；否则 D 会把“重写”变成“长期兼容层维护”。
- 如果**只想快速换个好看的 UI**：A0 可以过渡，但不要把它称为“重建”。

---

## 4. 数据模型与业务能力

### 4.1 表清单与规模

- `schema.sql`：34 张核心表（`schema.sql:18-649`）。
- `schema_p2.sql`：6 张（`hot_keyword/doc_icon/my_style/miniprogram/user_upgrade/social_group`，`schema_p2.sql:9-85`）。
- `patch_missing_tables.php`：7 张（`file_cat/upload_config/template/custom_style/mini_upload/sys_update/tenant`，`patch_missing_tables.php:29-99`）。
- `patch_cms_tables.sql`：5 张（`content/frament/position/catagory/field`，`patch_cms_tables.sql:8-88`）。
- 多应用：7 张（`app/admin_app/app_feature/app_wechat/app_wechat_log/app_type/app_domain`，`patch_app_id.sql:14-36`、`20261121-patch-app-base.sql:16-99`、`20261121-patch-app-domain.sql:15`、`20261121-patch-app-wechat.sql:13-65`）。
- 合计约 **59 张**（不含遗留 `cd_member` 与运行期表）；`CODE_WIKI.md:790` 记“约 47 张”是未计 CMS 与多应用表的旧口径。

34 张核心表按域（按唯一表名计 34；`vip_order`、`score_order` 跨域重复列出）：

| 域 | 表（`schema.sql` 行号） |
|---|---|
| 用户/会员 | `user:18`、`vip:58`、`vip_order:84`、`vip_card:109`、`vip_unlock:129`、`user_fav:425`、`subscribe:438`、`score_record:305`、`score_order:323`、`author_apply:406`、`spread_apply:390` |
| 内容/素材 | `sucai:175`、`sucai_cat:145`、`sucai_type:164`、`sucai_topic:255`、`topic_sucai:270`、`sucai_report:507`、`sucai_report_type:498`、`task_record:468`、`invite_record:482`、`swiper:525`、`view_log:451` |
| 订单/交易 | `sucai_order:229`、`topic_order:280`、`vip_order:84`、`score_order:323`、`rebate_record:340`、`withdraw_apply:361` |
| 运营配置 | `config:539`、`file:549` |
| 权限/系统 | `admin_user:562`、`role:577`、`access:590`、`node:602`、`extend:619`、`log:636` |

### 4.2 内容运营工作台能力矩阵

| 能力 | 现有支撑 | 证据 | 缺口 | 需要改/加表 | 对 C 的风险 |
|---|---|---|---|---|---|
| 批量操作 | `batupdate` + 素材批量上下架/批量视频/邀请/浏览量/批量加文档 | `AdminCrud.php:259-280`、`Sucai.php:104-260` | 同步逐条、无任务表、无逐条结果、无撤销、无导入校验 | `cd_admin_job`、`cd_admin_job_item`（或队列） | 低；只要不改素材字段语义 |
| 审核流 | 申请/举报/提现已有 `status/pay_status`；CMS 有 `status` | `schema.sql:396-412,513,369`、`patch_cms_tables.sql:14` | 素材没有审核态；CMS 没有审核人/驳回原因；C 端发布即 `sucai_status=1` | `cd_sucai` 加审核字段或 `cd_content_review` | **高**：不能把 C 发布改为待审，否则改变 C 行为 |
| 跨端同步 | 单库实时；多应用 `app_id`；CMS 静态化 | `AppService.php:40-75`、`Workbench.php:13-16` | CMS 无 `app_id`；无草稿预览/定时发布/缓存刷新；C 端 appCode 是编译期固定 | CMS 加 `app_id` 或 `cd_cms_app`；发布任务表 | 中；CMS 改动不影响 C API，但站点根/静态路径会 |
| 权限 | RBAC（`node/access/role`）+ 应用授权（`admin_app`）+ 功能开关（`app_feature`） | `Login.php:66-79`、`AppContext.php:103-150,188-225` | 无数据范围（除 app）、无字段级、无审批角色、无 API token、无 MFA | `cd_admin_app` 已有；新增策略表/操作范围表 | 低（C 不共享后台鉴权） |
| 审计 | `cd_log` 记录 URL/参数/IP/UA；`cd_app_wechat_log` 记录支付配置变更 | `DoLog.php:18-43`、`schema.sql:636-649`、`20261121-patch-app-wechat.sql:52-65` | 无 before/after、无实体 ID、无不可篡改、无保留策略 | `cd_audit_log`（entity/action/before/after/request_id） | 低；但加 NOT NULL 列会影响 C 写 `cd_log` |
| 报表 | Dashboard 计数；Index 趋势；Biz 通用列表 | `Dashboard.php:20-44`、`Index.php:64-190`、`Biz.php:16-29` | 无汇总表、无日期维度、订单表无 `pay_time` 索引、无导出任务 | `cd_stat_daily`、订单 `pay_time/create_time` 索引 | 低；读模型不影响 C |
| 素材编辑 | 40+ 字段、富文本、图片 JSON、音视频/文档/网盘、试看/付费分层 | `schema.sql:175-223`、`Sucai.php:24-28` | 无版本/草稿/预览；字段格式强耦合 C | 可加 `sucai_version` 独立表，避免改主表语义 | 高；改主表字段格式直接破坏 C |
| CMS | 栏目/内容/碎片/位置/静态化 | `patch_cms_tables.sql:8-64`、`Cms/Content.php:97-159`、`DoHtml.php:27-80` | 无 `app_id`、无审核、`class_id/pid` 类型上限 | CMS 表加 `app_id`、改 `class_id/pid` 类型 | 低（C 不读 CMS），但站点根/静态路径是 P0 |
| 文件 | `cd_file` 路径+hash；OSS/本地 | `schema.sql:549-556`、`Base.php:27-62` | 无 owner/app_id 强制、无元数据、无引用计数 | `cd_file` 加 `app_id/uploader_id/size/mime` | 中；C 上传写入不带 app_id |

### 4.3 需要改表/加表的候选项（按“对 C 风险”排序）

| 变更 | 目的 | 最小做法 | C 兼容性 | 回滚 |
|---|---|---|---|---|
| `cd_audit_log` 新表 | 审计 before/after、实体、请求 ID | 独立新表，后台双写；不改 `cd_log` | 无影响 | 删表/停双写 |
| `cd_admin_job` + `cd_admin_job_item` | 批量任务、逐条结果、重试 | 新表；批量操作先落任务再执行 | 无影响 | 删表 |
| `cd_stat_daily` | 日报/趋势/收入对账 | 新表 + 定时聚合（可用 cron/PHP 命令） | 无影响 | 删表 |
| `cd_sucai` 审核列 | 素材审核/驳回原因/审核人 | 加 `review_status/review_note/review_admin_id/review_time`，**默认值必须让 C 发布仍可见** | 需回归 C 发布/列表/详情 | 保留列即可回滚 |
| `cd_content`/`cd_catagory` 加 `app_id` | CMS 多应用 | 可空/默认 0 或 1，先回填；后台按 app 过滤 | C 不读，低风险 | 保留列/停用过滤 |
| `cd_content.class_id`/`cd_catagory.pid` 扩类型 | 突破 127 上限 | `smallint/int`；先备份 | C 不读，低风险 | DDL 回滚需备份 |
| 订单表加 `pay_time/create_time` 索引 | 报表/对账 | 在线加索引，低峰执行 | 无影响 | 删索引 |
| `cd_file` 加 `app_id/uploader_id/size/mime` | 文件归属/去重/报表 | 先加可空列；修 C 上传写入 | C 上传 INSERT 不写新列必须可空 | 保留列 |
| `cd_user` 的 `openid` 唯一键改 `(app_id,openid)` | 真正多应用 | **高风险**：需与 C 登录同批改；当前未做 | 会改变 C 登录唯一性 | 必须备份+回滚脚本 |

> 关键原则：**对 C 会写入的表，新增列一律可空或有默认值；对 C 会读取的字段，不改类型/含义；能放独立表就不要改主表。**

### 4.4 多应用 `app_id` 与 CMS 的影响

**已有地基**

- 30 张业务表加 `app_id` + `idx_app`，历史数据回填 1（`patch_app_id.sql:71-100`）。
- 6 张补列：`file/mini_upload/doc_icon/sucai_type/sucai_report_type/topic_sucai`（`20261121-patch-app-scope.sql:43-48`）。
- 配置唯一键从 `(name,tenant_id)` 改为 `(name,app_id)`（`20261121-patch-app-base.sql:227-264`）。
- 后台应用上下文：`AppContext::id/allowed/load`，超管全量、普通账号按 `cd_admin_app` 授权（`AppContext.php:32-150`）。
- 功能开关：`cd_app_feature`，控制器→feature 映射（`AppContext.php:188-225`、`app/admin/config/feature.php`）。
- C 端解析：JWT → `X-App-Code` → token → 默认应用；JWT 与 header 不一致 403（`AppService.php:40-75`）。

**影响**

1. **C 端 `appCode` 是编译期固定值**：`env.ts:30` 的 `appCode='kb'`。后台新增 psy 应用不会让现有 C 安装包自动切到 psy；psy 需要单独编译/分发。因此“后台多应用”与“C 端多应用”不是同一件事。
2. **CMS 是全局的**：`cd_content/cd_catagory` 没有 `app_id`；`Workbench` 明确把 CMS 标“全局”（`Workbench.php:13-16,295`）。如果后台要按应用运营 CMS，必须先决定：加 `app_id`、建 `cd_cms_app` 映射，还是接受 CMS 全局。
3. **用户身份没有完全按应用隔离**：`cd_user.openid` 全局唯一（`schema.sql:47`），`oa_openid` 全局唯一（`20261216-patch-user-oa-openid.sql:23-27`）。同一微信用户在两个应用下可能撞唯一键；`patch-app-base.sql:6-8` 明确把 `uk_openid → uk_app_openid` 留待后续。
4. **配置读取没有完全按应用隔离**：`MiniConfig::raw()` 默认 `appId=0`，多个调用点不传应用（`MiniConfig.php:26-45`、`SucaiOrder.php:441,515`）。后台如果按应用写配置，C 端可能仍读全局/第一条。
5. **审计归属不完整**：`cd_log` 有 `app_id` 列但 `DoLog` 不写（`DoLog.php:33-42`、`patch_app_id.sql:98`）。
6. **CMS 站点根**：D-012 规定站点根归 H5（`决策台账.md:19`）。CMS 多应用不能通过“每个应用生成一个根首页”实现，否则覆盖 H5。

**结论**：如果 admin 的核心卖点是“多应用内容运营”，当前数据地基只完成了一半；需要先做一次“多应用隔离审计/修复”，否则新后台只是把旧的串数据问题放大。

### 4.5 “34 张表能否支撑内容运营工作台”结论

| 能力 | 结论 |
|---|---|
| 素材/分类/专题/会员/订单 CRUD | **能**，现有表足够 |
| 批量上下架/批量改属性/导出 | **部分能**，缺任务表/逐条结果/异步 |
| 审核（申请/举报/提现） | **部分能**，缺素材与 CMS 审核、审核人、驳回原因、版本 |
| 跨端同步（API 实时） | **能**（单库）；CMS/多应用/预览/定时发布**不能** |
| 权限（粗粒度） | **部分能**，缺数据范围、字段级、审批角色、API 鉴权 |
| 审计 | **不能**，只有请求日志，无前后值/实体 |
| 报表 | **部分能**，只有计数，缺汇总/趋势/对账/导出任务 |
| 多应用 | **部分能且不一致**，需先修 10 个隔离缺陷（见 2.4） |

---

## 5. 可行性判断

### 5.1 哪些现实、哪些是陷阱

**现实**

- **A（同应用新 admin API）**：在“C 不变 + 小团队 + 现有 PHP 运维”的条件下风险相对最低。前提是把新 API 建在服务层之上，而不是复制控制器 SQL。
- **C（单体内部重构 + 防腐层）**：与“存量改造”方向最接近；前提是能写特征测试、能按域逐步切换，不追求一次性大爆炸。
- **A+C 组合**：先用 C 的方式抽服务/建防腐层，再用 A 的方式加新 API/新 UI。这不是第五种方案，而是执行顺序。

**有条件现实**

- **B（独立服务共享库）**：只有在“每张表单写者 + outbox/事件 + DBA 参与 + 双栈运维”都具备时才现实；否则就是“分布式单体”。
- **CMS 多应用**：只有在明确“CMS 是否按应用隔离”后才现实；当前表没有 `app_id`。

**陷阱**

1. **只换 UI（A0）**：把 144 个控制器动作当 API，短期 demo 很快，长期无法演进；字段名是视图名，权限是 Session 快照。
2. **共享库双写**：两个服务都能写 `sucai_order/withdraw_apply/user`，没有单写者/事务/幂等，资金必出问题。
3. **“顺手规范化” C 字段**：把金额改 number、`sucai_images` 改数组、`vip_id` 改 int，C 端立刻坏。
4. **把 C 创作者发布改成待审**：C 的 `publishSucai` 直接写 `sucai_status=1`（`Sucai.php:307`）；要审核只能“发布后审核/下架”，或只审后台创建内容，不能改 C 行为。
5. **新后台直接改订单/提现状态**：绕过 `WithdrawService`、`settleRebate`、`addScore`，会错账。
6. **给 CMS 所有表盲加 `app_id` 并全局过滤**：历史数据默认 0/1，可能让现有 CMS 内容“消失”；必须先回填+双读验证。
7. **改 `cd_user.openid` 唯一键**：与 C 登录同批改，风险极高；当前补丁明确未做（`patch-app-base.sql:6-8`）。
8. **用新后台替换 `cd_node/access` 权限模型**：旧菜单/节点/角色未迁移，会出现“登录后无菜单”或越权。
9. **忽略部署稀疏检出**：新增目录未登记 `SPARSE_PATHS`，线上不会部署（`deploy/pull.sh:63-100`）。
10. **D（整体重写）在“C 完全不变”下做**：适配层要复刻 103 条接口的全部怪癖；这不是“重写后端”，是“重写后端 + 维护双契约”。

### 5.2 上线/迁移顺序（建议顺序，不是方案选择）

| 阶段 | 动作 | 退出条件 | 回滚 |
|---|---|---|---|
| 0 | 冻结基线：`openapi.yaml` 1.1.0、路由清单、C 端字段快照、DB schema dump | 103 条路由/字段/错误码有快照 | 无需回滚 |
| 1 | 契约测试：对只读接口做 golden 响应（类型/键/形态） | 10-20 条核心只读接口 100% 一致 | 删除测试 |
| 2 | 只读影子后台：新 UI + 新 admin API 只读同库 | 列表/详情/统计与旧后台一致 | 隐藏入口 |
| 3 | 低风险写：分类/轮播/热搜/文档图标/社群/CMS 碎片 | 线上抽样无差异；审计有记录 | 切回旧菜单 |
| 4 | 内容写：素材新增/编辑/批量上下架 | C 列表/详情/解锁/支付不变；批量有逐条结果 | 切回旧素材页 |
| 5 | 高风险管理：订单/提现/积分/分润/权限 | 资金对账一致；提现走服务；权限矩阵通过 | 保留旧后台只读 |
| 6 | 下线旧后台 | 连续两个发布窗口无回滚 | 保留旧代码/旧入口一周期 |

> 不建议“先写后台 API 再补契约测试”，也不建议“先改表再验证 C”。顺序应是：**契约快照 → 只读影子 → 低风险写 → 内容写 → 资金/权限**。

### 5.3 先做的验证性小实验（只读/沙箱）

| # | 实验 | 方法 | 预期 | 失败含义 |
|---|---|---|---|---|
| V1 | 契约快照 | 对 20 条只读接口录响应：键集合、类型、金额格式、列表形态 | 与 `openapi.yaml`/前端类型一致 | 契约文档已漂移，先修文档 |
| V2 | 路由覆盖 | 脚本比对 `route.php` 与 `openapi.yaml` | 103/103 | 漏接口，重写必漏 |
| V3 | 字段回归 | 用同一份数据跑旧后台列表 vs 新 admin API 列表，做 JSON diff | 字段名/类型/排序一致 | 新 API 字段漂移 |
| V4 | app_id 隔离 | 用 kb/psy 两套 token+header 访问列表/详情/配置 | 403 正确；数据不串；配置按应用 | 现状隔离有漏洞（已知 I1-I10） |
| V5 | 发布兼容 | 沙箱库用 C 的 `publishSucai` 发布，再读 C 列表/详情/解锁 | 与现状一致 | 新表/默认值破坏了 C 发布 |
| V6 | 支付沙箱 | `pay_mock=true` 跑素材/专题/会员下单+模拟支付+回调 | 订单前缀/状态/分润/积分正确 | 支付链路不可动 |
| V7 | 提现沙箱 | 复制库，审核一笔提现 | 走 `WithdrawService`，状态 1/3 正确，不重复打款 | 资金链路不可动 |
| V8 | 审计 | 改一条素材价格，查审计 | 有 before/after/操作人/请求 ID | 审计方案不成立 |
| V9 | CMS 静态化 | 在临时目录生成栏目/详情，检查根 `index.html` | 根首页不被覆盖；栏目/详情生成 | 会覆盖 H5 入口 |
| V10 | 性能 | 10 万行素材/订单列表、导出、Dashboard | P95 可接受；索引命中 | 报表/列表模型需重做 |
| V11 | 权限 | 普通角色无节点访问、改节点后重新登录 | 403/菜单正确 | 新后台鉴权设计不成立 |
| V12 | 上传 | C 上传 vs 后台上传同一文件（kb/psy） | 去重/归属符合预期 | 文件归属规则需先修 |

### 5.4 失败/回滚策略

- 每个阶段都保留旧入口；新入口用独立前缀/域名，按菜单/功能开关切换。
- 数据库只做“加表/加可空列/加索引”，不做破坏性改列；必须改列时先备份+双读验证。
- 高风险写操作（订单/提现/积分/权限）必须保留旧后台只读入口至少一个发布窗口。
- 任何方案若连续两次验证失败或 30 分钟无进展，停止推进，按团队规则汇报现状、两个备选方案及代价（`AGENTS.md:154` 的“失败两次即停”）。

---

## 6. 需求假设汇总

### 6.1 从现状与方向推断的 admin 需求（标注「推断」）

| # | 需求假设 | 依据 | 性质 |
|---|---|---|---|
| H1 | 后台的核心是“内容运营工作台”，不是单纯 CRUD | 已有只读 `Workbench`（`Workbench.php:8-17`）、素材批量方法（`Sucai.php:104-260`） | 推断 |
| H2 | 需要多应用（kb/psy）切换、授权、功能开关 | `AppContext`、`cd_admin_app`、`cd_app_feature`（`AppContext.php:103-225`） | 事实+推断 |
| H3 | 需要批量上下架、批量改属性、导入导出 | `AdminCrud::batupdate`（`AdminCrud.php:259-280`）、`Sucai::batch*`（`Sucai.php:104-260`）、`dumpdata`（`AdminCrud.php:292-330`） | 事实 |
| H4 | 需要审核队列（创作者/推广/举报/提现） | `AuthorApply/SpreadApply` 的 `status`（`schema.sql:390-419`）、`SucaiReport.status`（`schema.sql:513`）、`WithdrawApply.pay_status`（`schema.sql:361-384`） | 事实 |
| H5 | 需要素材/CMS 审核流（草稿→审核→发布） | 现状没有；运营工作台通常需要 | 推断 |
| H6 | 需要审计与追责（谁改了什么） | `cd_log` 只记请求参数；`cd_app_wechat_log` 已有变更日志 | 推断 |
| H7 | 需要收入/内容/用户报表与对账 | `Dashboard.php:20-44` 计数、`Index.php:64-190` 趋势 | 推断 |
| H8 | 需要 CMS 与素材双通道，且 CMS 可按应用运营 | `AGENTS.md:139`、D-013；但 CMS 无 `app_id` | 推断（冲突点） |
| H9 | 后台需要独立于 C 端发布/部署 | 用户要求“重建管理后台”；现状同应用 | 推断 |
| H10 | 不要求 C 端改代码/重新发版 | 用户硬约束 | 事实 |
| H11 | 旧后台需要并行一段时间，可回滚 | 存量改造、资金/权限风险 | 推断 |
| H12 | 后台用户规模小、并发低，但数据量会增长 | 单机部署、file cache、无队列 | 推断 |

### 6.2 必须由用户拍板的问题

| # | 问题 | 为什么必须先答 | 不答的默认假设（仅供讨论） |
|---|---|---|---|
| Q1 | 新后台是否必须继续用 PHP/ThinkPHP？还是允许 Node/Java/Go？ | 决定 A/B/C/D 的可行域与团队技能匹配 | 继续 PHP 更稳 |
| Q2 | 是否要求严格多应用隔离（数据、配置、用户、CMS）？ | 决定是否先修 10 个隔离缺陷；决定 CMS 是否加 `app_id` | 先按“kb 单应用”做，psy 后置 |
| Q3 | 素材审核是否允许改变 C 端“发布即上架”的行为？ | C 的 `publishSucai` 直接 `sucai_status=1`；改审核会改变 C 行为 | 不改 C，只做发布后审核/下架 |
| Q4 | 旧后台是否必须与新后台并行？并行多久？ | 决定迁移/回滚/双写成本 | 至少并行两个发布窗口 |
| Q5 | 后台是否需要独立域名/独立部署/独立扩容？ | 决定 A 还是 B | 同应用同部署 |
| Q6 | 批量操作规模多大？是否允许异步/排队？ | 决定是否需要任务表/队列 | 单批 ≤ 500，允许异步 |
| Q7 | 审计需要保留多久？是否要求不可篡改/可导出？ | 决定审计表/存储/合规 | 1 年，可导出 |
| Q8 | 报表口径：按支付时间还是创建时间？是否需要对账到微信流水？ | 决定汇总表/索引/对账任务 | 按支付时间，日汇总 |
| Q9 | 权限模型：是否沿用 `node/access`，还是重建 RBAC/ABAC？ | 决定权限迁移成本与旧菜单兼容 | 沿用节点模型，补数据范围 |
| Q10 | 订单/提现/退款是否允许后台手工改状态？谁有权？ | 决定资金安全边界 | 只允许走服务层，禁止直接改状态 |
| Q11 | CMS 是否继续保留？是否按应用隔离？站点根是否仍归 H5？ | D-012/D-013 已定，但重建可能改变 | 保留 CMS，根归 H5，CMS 全局 |
| Q12 | 可接受的停机/灰度/回滚窗口？ | 决定 D/B 的迁移方式 | 不允许停机，必须灰度和回滚 |

---

## 7. 决策框架（不替用户选方案）

本文不给出“选 A/B/C/D”的结论。建议按以下顺序做决策：

1. **先定边界**：C 端是否绝对不改（是）；后台是否必须独立部署（Q5）；是否必须去 PHP（Q1）。
2. **再定数据**：是否严格多应用（Q2）；CMS 是否按应用（Q11）；审核是否改变 C 发布（Q3）。
3. **再定风险承受**：资金/权限能否接受双写/迁移窗口（Q10/Q12）；旧后台并行多久（Q4）。
4. **最后选形态**：
   - 若“C 不改 + 团队 PHP + 要稳”：A 或 C（或 A+C 组合）。
   - 若“必须独立技术栈/独立扩容 + 有 DBA/DevOps”：B，但先接受单写者+事件同步。
   - 若“长期彻底重构 + 有专职团队 + 可长周期”：D，但先做适配层与影子流量。
   - 若“只想换 UI”：A0 只能作为过渡，不要当目标架构。

**一句话顺序建议（不是方案选择）**：先把 103 条契约做成可回归的快照，再做只读影子后台，最后才决定写路径放在哪里。不要先选框架，再补契约。

---

## 附录 A：证据与命令输出

基线：

```
$ git rev-parse origin/master
eeaa811c16b8680cfbbee7fd0620bd42d63c6ce8
$ git ls-tree -r --name-only origin/master | wc -l
3037
```

规模：

```
$ find . -type f | wc -l                  # 3037
$ find . -type f -name '*.php' | wc -l    # 224
$ find . -type f -name '*.uvue' | wc -l   # 67
$ find . -type f -name '*.html' | wc -l   # 306（含后台视图/静态模板）
$ du -sh .                                # 80M
```

契约：

```
$ grep -c "^  /" openapi.yaml        # 103
$ grep -c "^    post:" openapi.yaml  # 103
$ grep -n "version:" openapi.yaml    # 4:  version: 1.1.0
$ python3 解析 route.php               # 103 条路由
$ 前端 api/*.ts 路径集合               # 101 条 + Upload/upload 独立通道
```

后台：

```
$ find app/admin/controller -maxdepth 1 -name '*.php' | wc -l   # 61
$ find app/admin/controller -name '*.php' | wc -l               # 69（含 CMS 8 个文件）
$ grep -rn "public function " app/admin/controller ... | wc -l  # 144
$ grep -rl "extends AdminCrud" app/admin/controller | wc -l     # 45
$ find app/admin/view -type f | wc -l                           # 104
$ grep -rn "app\\api\\service" app/admin | wc -l                # 7 处（5 个文件）
```

数据表：

```
schema.sql             34
schema_p2.sql           6
patch_missing_tables    7
patch_cms_tables        5
多应用表                7
合计                   59（不含遗留 cd_member）
```

限制：

- 本地仓库是 shallow clone，只有 `master` 快照与 `main` 骨架；未取全量历史，未核对 67 次提交的演进。
- 未连接数据库，表结构以 `schema*.sql` + 迁移脚本为准；线上实际列可能有补丁差异（例如 `cd_user.app_id`、`oa_openid`）。
- 未启动 PHP/前端，未做运行时验证；本文的“契约”结论来自代码与 `openapi.yaml`，不是线上抓包。
- 未修改任何代码、未部署、未 commit；工作区仍为 `trae/agent-bb2beb791dfb0bbf` 分支。

## 附录 B：关键文件索引

| 主题 | 文件 |
|---|---|
| API 路由 | `xcwk-server/app/api/route/route.php:8-90` |
| 统一响应/字段映射 | `xcwk-server/app/api/controller/Common.php:71-296` |
| JWT 鉴权 | `xcwk-server/app/api/middleware/JwtAuth.php:14-52` |
| 应用解析 | `xcwk-server/app/api/service/AppService.php:33-165` |
| 权益判定 | `xcwk-server/app/api/service/AccessService.php:21-159` |
| 支付 | `xcwk-server/app/api/controller/SucaiOrder.php:24-336` |
| 提现 | `xcwk-server/app/api/service/WithdrawService.php:22-137` |
| 上传 | `xcwk-server/app/api/controller/Base.php:27-62` |
| 后台鉴权 | `xcwk-server/app/admin/controller/Admin.php:26-88`、`Login.php:50-83` |
| 后台 CRUD | `xcwk-server/app/admin/controller/AdminCrud.php:84-330,368-403` |
| 应用上下文 | `xcwk-server/app/admin/service/AppContext.php:32-225` |
| 工作台 | `xcwk-server/app/admin/controller/Workbench.php:8-17` |
| 审计 | `xcwk-server/extend/listen/DoLog.php:18-43`、`schema.sql:636-649` |
| CMS | `xcwk-server/database/patch_cms_tables.sql:8-88`、`app/admin/controller/Cms/Content.php:97-159`、`Cms/DoHtml.php:27-80` |
| 表结构 | `xcwk-server/database/schema.sql:18-649` |
| 多应用 | `xcwk-server/database/patch_app_id.sql:14-100`、`20261121-patch-app-base.sql:16-264` |
| 前端请求 | `ZWXC-Star/common/request.ts:44-105` |
| 前端模型 | `ZWXC-Star/types/models.ts:38-285` |
| 前端支付 | `ZWXC-Star/platform/pay.ts:10-154` |
| 契约真源 | `openapi.yaml:1-16`、`:105-6655` |
