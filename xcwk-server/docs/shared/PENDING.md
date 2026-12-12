# 跨会话变更申请（PENDING）

> 规则：任何会话若发现**必须修改他人目录**或**必须变更共享契约**，不得直接改，
> 在此追加一条申请，由主控会话裁决后执行。

## 申请格式

```
## [申请编号] 日期 | 发起会话 | 涉及路径
- 需求：
- 原因：
- 建议归属会话：
- 状态：待裁决 / 已批准（分配给 X）/ 已拒绝
```

---

## 当前申请

### [WEB-01] 2026-11-18 | 会话 C | `app/api/controller/User.php`、`app/api/route/route.php`
- 需求：补 PC 端微信扫码登录链路：`User/getLoginQrcode`（返回二维码 base64 + 轮询 key）、`User/getUserinfoSession`（session 取用户）、`User/updateQrcodeLoginStatus`
- 原因：原版 PC 站登录组件 `public/components/web/login/login.js` 直接调用这三个接口，api 层缺失导致 PC 端只能账号密码登录（web 侧已用 session 兜底：`/web/user/login`）
- 建议归属会话：B
- 状态：**已拒绝（2026-11-21 主控裁决）** —— 依据：多端前端主线为 `ZWXC-Star`（App/H5/小程序），登录走 `qrcodeLogin`(微信小程序) + `smsLogin`(手机号)，不依赖 PC 扫码；`web` 侧已有 session 兜底可正常登录。该需求仅服务旧 PC 站扫码体验，优先级低于上线阻断项，不予排期。若后续恢复 PC 扫码运营诉求，重新提申请。

### [WEB-02] 2026-11-18 | 会话 C | `app/api/controller/User.php`、`app/api/controller/Sucai.php`
- 需求：补个人中心数据面板接口：`User/getUserData`（作品数/推广数/粉丝数/累计收益）、`Sucai/getAuthorSucaiListWeb`（原版字段名）、`User/refreshUserinfoByUserId`
- 原因：`app/web/view/index/usercenter.html` 直接调用；当前仅页面可渲染，各数据块为空
- 建议归属会话：B
- 状态：**已批准（2026-11-21 主控裁决，分配给后续迭代）** —— 说明：`User/getUserData`、`User/refreshUserinfoByUserId`、`Sucai/getAuthorSucaiListWeb` 当前均不存在（已 grep 确认）。该需求仅影响旧 PC 站个人中心数据块，不阻断 App/小程序上线，排入 PC 站专项迭代，不在本次上线范围。

### [WEB-03] 2026-11-18 | 会话 C | `database/schema_web_p1.sql`（新建，需主控分配归属）
- 需求：补文章模块两张表 `cd_catagory`（栏目：class_id/class_name/description/content_count）与 `cd_content`（内容：content_id/class_id/title/description/detail/pic/views/create_time/status）
- 原因：原版 `about` / `view` / `view_list` / `view_search` 四个路由依赖这两张表；本项目库中不存在，当前只能占位渲染（4 条路由均 200，但无正文数据）
- 建议归属会话：主控裁决（建表脚本可交由 C 写 `database/schema_web_p1.sql`）
- 状态：**已关闭（2026-11-21 主控裁决）** —— 依据：建表已由 `database/patch_cms_tables.sql` 完成，文件内第 8 行建 `cd_content`、第 44 行建 `cd_catagory`（`CREATE TABLE IF NOT EXISTS`，幂等可重复执行）。剩余工作仅为 `app/web/controller/View.php` 接真实数据，属 PC 站迭代，不需要新建 `schema_web_p1.sql`。

### [WEB-04] 2026-11-18 | 会话 C | `app/api/controller/Sucai.php` 或 web 侧服务
- 需求：文档在线预览（原版 xdocin 转换）能力，或返回可 iframe 的预览地址
- 原因：`sucai_detail.html` 的「在线预览」对话框依赖转换服务，当前仅支持下载/试看跳转
- 建议归属会话：B / 主控
- 状态：**已拒绝（2026-11-21 主控裁决）** —— 依据：文档在线预览依赖第三方转换服务（腾讯数据万象 CI），需额外开通、计费与资质，且后台 `doc_preview`/`doc_process_id` 三项配置虽在但无实现。首版上线以「下载 + 课程页图文预览」满足交付，不引入外部转换依赖。如后续确有需求，另立专项评估成本后再实施。

### [WEB-05] 2026-11-18 | 会话 C | `database/schema_web_p2.sql`（新建，需主控分配归属）
- 需求：补留言/表单表 `cd_form`（name/contact/content/tenant_id/create_time）
- 原因：原版 `Form` 控制器用于留言与举报补充信息；当前 `/web/Form/submit` 只校验不落库
- 建议归属会话：主控裁决
- 状态：**已批准（2026-11-21 主控裁决，分配给后续迭代）** —— 说明：`cd_form` 表当前不存在（已 grep 确认）；留言/表单属旧 PC 站功能，App/小程序侧走 `SucaiReport/add` 举报链路不受影响，不阻断上线，排入 PC 站专项迭代。

### [OPT-01] 2026-12-11 | 会话 C | `app/api`（退款 / 对账）、租户级配置
- 需求：后台正式上线并开始收费后，按 D-006 评估退款与对账、按 Host 的租户级配置隔离；暂不引入第三方开源代码。
- 原因：详见根目录 `决策台账.md` D-006（参考仓库与排除清单均在该条，此处不复制）。
- 建议归属会话：主控裁决
- 状态：**待裁决（排期：后台正式上线并开始收费后）**

---

## 已实施（主控会话，2026-11-20）— 无需裁决，仅备查

对照商业版使用说明（es.yunw2.cn ID2-13）补齐的 5 项能力。改动均在 `xcwk-server` 内，
未触碰 `ZWXC-Star`（前端由另一会话负责）。

### 1. 小程序 appid/secret「双轨」统一入口
- `app/api/service/MiniConfig.php`：新增 `miniAppId()` / `miniAppSecret()`，优先读后台
  【小程序配置】落库的 `mini_appid` / `mini_appsecret`（cd_miniprogram KV），未配置才回落
  `config/my.php` 的 `mini_program.app_id|secret`。同时修 `raw()`：后台 `save()` 用
  `json_encode` 落库，字符串带引号会导致 `is_numeric` / `(int)` 全部失效，新增 `normalize()` 还原裸值。
- 调用点切换：`app/api/controller/User.php`（getUserMobile / codeToOpenid）、
  `app/api/controller/MiniProgram.php`（generateQrcode）。
- **约定**：以后凡是取小程序 appid/secret，一律走 `MiniConfig::miniAppId()/miniAppSecret()`，
  不要再直接 `config('my.mini_program.*')`。

### 2. 订阅消息发送（原来是 0 行发送代码，4 个模板 ID 只是存着）
- 新建 `app/api/service/SubscribeMessageService.php`。命名刻意避开关注关系控制器 `Subscribe.php`。
- 4 个模板：助力提醒 / 专栏上新 / 积分变动 / 审核通知；发送失败只写日志返回 false，绝不抛异常。
- 发送点：`app/api/controller/InviteRecord.php::createInviteRecord()`（助力提醒，发给被助力者）、
  `app/api/model/User.php::addScore()`（积分变动，在事务外）、
  `app/admin/controller/AuthorApply.php::setVerify()` 与 `SpreadApply.php::setVerify()`（审核通知）。
- **⚠ 字段键**：微信 data 的键是 `thing1` / `time2` 这类英文键，中文标签不是键名，且模板键名无法
  由接口反查。默认按 `thing1..thingN` 顺序传；如需改成别的键，在 cd_miniprogram 里加 KV
  `msg_fields_help` / `msg_fields_subscribe` / `msg_fields_score` / `msg_fields_verify`
  （逗号分隔，顺序与模板字段一致）。配错时微信返回 errcode=47003 且 errmsg 带字段名。
- `topicPublish()` 已实现但**暂无调用点**（专题上新时按需接）。

### 3. 后台「小程序上传」三步向导（原来是 0 个方法的空壳，点上传必 404）
- `app/admin/controller/MiniUpload.php`：补 `upload()`（渲染向导 + assign `{$admin_entry}` /
  `{$miniuploadkey}` / `{$version}`）、`saveKey()`、`uploadCode()`。
  - `saveKey()` 返回 **JSON 对象** `{code,msg}`（视图判断 `res.code==200`）
  - `uploadCode()` 返回 **JSON 字符串**（视图回调第一行就 `JSON.parse(res)`，返回对象会二次解析报错）
- 真正的上传走微信官方 `miniprogram-ci`：新建 `xcwk-server/tools/miniprogram-ci/{upload.js,package.json,README.md}`。
  **部署时需在服务器执行 `cd xcwk-server/tools/miniprogram-ci && npm i --omit=dev`**，
  并把服务器出口 IP 加入微信后台的 IP 白名单。
- `config/my.php` 新增 `mini_program.project_path`（留空自动取
  `<项目根>/ZWXC-Star/unpackage/dist/build/mp-weixin`）。
- `database/menu_p4.sql` 补 3 个权限节点（10201/10202/10203），否则非超管子账号点上传报「你没操作权限」。

### 4. 文档类素材标题后缀校验
- `app/api/controller/Sucai.php::publishSucai()`：`sucai_type_id=4`（文档）时校验标题必须带后缀名，
  新增私有 `resolveDocTitleExt()`；白名单 `config/my.php` 的 `doc_ext`（留空不限制）。
- **注意**：后台发布走 `AdminCrud::add/update`，**未加此校验**（后台是运营自己发，不做强制）。

### 5. 腾讯云 COS + OSS 配置「双轨」
- 新建 `extend/utils/oss/TencentCosService.php`：原生 cURL 实现 COS V5 签名（`q-sign-algorithm=sha1`），
  不引 cos SDK（composer.json 里没有，也不新增依赖）。
- `extend/utils/oss/OssService.php`：新增 `cfg()`（后台 cd_config 优先，回落 my.php）与 `enabled()`；
  `OssUpload()` 补 `case 'tencent'` 与未知类型的兜底异常；修正写反的注释；
  `setKey()` 修 `$ext` 未定义（默认 `other`）并修 `'MP3'` 大写永不命中的 bug。
- `AliOssService` / `QnyOssService` 全部改走 `OssService::cfg()`（后台填的密钥原本不生效）；
  七牛返回地址补缺失的 `/`。
- `app/api/controller/Base.php::up()` 与 `app/admin/controller/Upload.php::up()` 的开关
  从 `config('my.oss_status')` 改为 `\utils\oss\OssService::enabled()`。
- `app/common.php` 补 `doOrderSn()`：`OssService::setKey()` 一直在调它，但本项目里**从来没有定义**
  （原 xhadmin 框架 helper），`oss_status=true` 时上传必报 `Call to undefined function doOrderSn()`。
- `config/my.php` 新增 `tencent_oss_domain`（可选自定义 CDN 域名）。

### 仍未做（留待后续）
- `app/web/controller/View.php` 接真实 `cd_content` / `cd_catagory` 数据（两表已由
  `database/patch_cms_tables.sql` 建好，见 WEB-03）。
- 主站出厂 7 类默认分类种子数据。
- 文档在线预览（腾讯数据万象 CI，后台已有 `doc_preview` / `doc_process_id` / `doc_default_page`
  三个配置项但无实现，见 WEB-04）。

