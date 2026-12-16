# 星辰微库 · 管理后台重建：后端与数据深度分析

> 分析对象：`star-weiku` 仓库 `origin/master`（HEAD `eeaa811 feat: update workspace`）
> 分析方式：只读。将 `origin/master` 检出到临时 worktree（`/tmp/sw-master`）逐文件阅读，未修改任何仓库文件、未连接数据库、未部署、未 commit。
> 硬约束：C 端前端 `ZWXC-Star` 不变；`app/api` 的 103 条路由契约必须保持兼容。本文所有"推翻 admin 架构"的讨论都只在 `app/admin` 范围内成立，不触碰 `app/api` 的对外字段与状态码。
> 证据约定：`路径:行号` 均指仓库内真实行号；命令输出见附录 A。

---

## 0. 结论速览

1. **这不是一套被设计出来的后台，而是 xhadmin 代码生成器血统 + 十余轮补丁演化出来的后台。** 61 个控制器文件里有 45 个是 `AdminCrud` 的空壳子类（只声明 `$table/$pk/$searchFields/$fieldMap`），11 个视图字段↔数据库字段的映射靠 `$fieldMap` 双向翻译维持（`xcwk-server/app/admin/controller/AdminCrud.php:42-46`、`:496-528`）。骨架来自 2016–2019 年的商业源码（版权头在 `AdminCrud.php:1-21`、`Admin.php:2-12`），业务是后加的。
2. **权限系统只覆盖"能进哪个页面"，不覆盖"能做什么动作"。** `Admin::initialize()` 用 URL 字符串白名单判定（`xcwk-server/app/admin/controller/Admin.php:42-49`），而 `cd_node` 里绝大多数控制器只登记了 6 个动作（index/add/update/delete/detail/dumpdata）。结果是 `updateExt`（开关/排序）、`batupdate`（批量编辑）、`getFieldList`（表单下拉）、`copySucai`、`sucaiUp/sucaiDown` 等动作**对非超管管理员全部 403**（附录 A-6）。超管 `role_id=1` 直接跳过所有校验。
3. **后台是"会话 + 单角色 + 单层菜单"模型，缺少企业后台的基本能力**：无 CSRF 防护、Cookie 未设 HttpOnly/Secure（`xcwk-server/config/cookie.php:13-15`）、密码 `md5(pwd + 固定盐)`（`Login.php:52`、`Base.php:59`）、无登录失败限流（`Login.php:24-47`）、权限无字段级/数据级、无审批流、无操作回滚。
4. **数据层是最大的短板，而不是代码层。** 34 张核心表零外键、余额只有终态列没有台账（`cd_user.money`）、订单没有业务唯一键（`cd_user_id+sucai_id` 可重复购买）、CMS 内容表没有 `app_id`（`Workbench.php:13` 自己写明了）、`cd_content.class_id` 是 `tinyint`（上限 127 个栏目）。这些问题换框架也不会自动消失。
5. **多应用（app_id）是"半成品隔离"**：`cd_app / cd_admin_app / cd_app_feature / cd_app_wechat / cd_app_domain / cd_app_type` 六张表 + `AppContext` 服务 + AdminCrud 自动注入，设计方向是对的；但 `schema.sql` 里只有 4 张表带 `app_id`，其余靠 `database/patch_app_id.sql` 事后补列，CMS 4 张表（content/catagory/position/frament）与 `cd_tenant` 至今未纳入（附录 A-4）。
6. **"内容运营工作台"目前只有只读聚合**：`Workbench.php` 自己注明"只读、不写、不改表结构"，跨源结果在 PHP 内存里 `usort` 合并（`Workbench.php:96-105`、`:229-233`），无法分页、无法扩展；且每打开一次要跑 6 次全表 `count(*)`（`:147-148`、`:183-184`、`:221-222`）。
7. **可复用资产集中在"难的、外部的"部分**：微信支付/提现（`AppWechatConfig` 用 AES-256-GCM 加密凭据，`AppWechatConfig.php:203-257`）、OSS 三云适配（`extend/utils/oss/`）、短信三供应商（`extend/utils/sms/`）、JWT（`extend/utils/Jwt.php`）、CMS 静态页生成（`HtmlService`，文件锁 + 临时文件 rename + 状态回写）。这些应当保留；`AdminCrud` 与 104 个 Vue-in-HTML 视图应当重写。
8. **重做有三条可选路线**，代价差异很大（见 §8）：A) 保留 TP6、admin 改 API-first + 独立 SPA；B) 原地绞杀式演进（先换横切能力，逐域迁移）；C) 换框架重写后台、`app/api` 原样挂兼容层。本文不替用户拍板，只给出判据和影响面。

---

## 1. 后端架构地图

### 1.1 进程与入口

```
浏览器/小程序
   │
   ▼
public/index.php            ← 唯一入口（xcwk-server/public/index.php:17-24）
   │  require vendor/autoload.php → think\App
   ▼
ThinkPHP 6.0.16 + think-multi-app 1.1.1
   │  URL 首段即应用名：/admin/...  /api/...  /index/...
   │  default_app = admin（config/app.php:19）
   ▼
app/{admin|api|index}/controller/*
```

- 多应用不是域名绑定，而是**路径前缀**：`config/app.php:29-37` 的 `domain_bind` 全被注释，`app_map` 也全被注释。生产 `https://wk.zwxc.cc/admin/...`、`https://wk.zwxc.cc/api/...`。
- `url_html_suffix = html`（`config/route.php:10`），所以后台链接是 `/admin/Sucai/index.html`；`url_route_must=false`（`:16`）意味着**没有显式路由的控制器方法也能通过默认解析被访问**，权限只靠 `Admin::initialize()` 那一层 URL 比对兜底。
- 伪静态与 Authorization 透传写在 `public/.htaccess`（Apache）；生产 Nginx 需要等价配置，仓库内没有 Nginx 配置（只有 `public/router.php`）。
- 数据库：`config/database.php:22-36`，库名/账号来自 `.env`，前缀 `cd_`，`auto_timestamp=false`（`:13`）——**所有时间字段都由业务代码手写 `time()` 整数**，这是后面一堆"时间语义不一致"问题的根。

### 1.2 三个应用的真实职责

| 应用 | 规模（命令输出） | 职责 | 现状 |
|---|---|---|---|
| `app/api` | 36 个控制器 / 5321 行；service 9 个 / 2281 行 | C 端唯一数据出口（小程序 + H5 + APP），JWT 鉴权，多应用解析，微信支付/退款/提现回调 | 契约稳定，`openapi.yaml` 103 条 path 与路由数组一一对应（40 条公开 + 63 条需登录，附录 A-3） |
| `app/admin` | 61 个控制器文件 / 6590 行；`Cms/` 5 个控制器 1078 行；service 3089 行；104 个视图 25669 行 | 运营后台：内容、订单、会员、提现、配置、RBAC | 会话鉴权；视图层是"ThinkPHP 模板里塞 Vue2 + Element UI" |
| `app/index` | **0 个控制器，只有 3 个模板**（`app/index/view/index/{index,list,detail}.html`）+ 1 个 `config/view.php` | CMS 前台模板容器 | 已退化为模板仓库：`HtmlService` 用 `$view->fetch('index@'.$theme.'/'.$tpl)` 渲染（`app/admin/service/Cms/HtmlService.php:373`），产出静态 HTML 到 `public/<栏目 filepath>/`；H5 由 `ZWXC-Star` 独立产物承载（`public/.htaccess:1-7`） |

**要点**：`app/index` 没有可执行的控制器，所以"CMS 前台"= 静态文件 + 模板渲染。任何"重做后台"的方案都不需要动它，但**CMS 发布流程**必须一起考虑。

### 1.3 路由

- `app/api/route/route.php` 是**白名单式**路由：`$public` 40 条直接 `Route::rule`，`$auth` 63 条挂 `JwtAuth`（`:39-41`、`:88-90`）。未列入的方法**依然可被默认解析访问**（`url_route_must=false`），只是没有 JWT 中间件 → 这类方法只能靠控制器内部自己判登录（例如 `Sucai::find()` 走 `optionalUid()` 容忍匿名）。
- `app/admin/route/route.php` 只有 6 条，全部是"动态建表/建字段"的写操作，挂自定义中间件（`:13-18`）：

```php
Route::post('Extend/add', 'Extend/add')->middleware(['SetTable']);   // 创建数据表
Route::post('Field/add',  'Field/add')->middleware('SetField');      // 创建字段
```

- 除这 6 条外，后台**没有任何显式路由**，全靠 `admin/{Controller}/{action}` 默认解析。这意味着"接口清单"只能靠读控制器方法反向生成，没有集中声明点——这也是重建时最值得先补的一层（显式路由 + 自动生成的权限点）。

### 1.4 中间件

| 位置 | 中间件 | 作用 | 风险 |
|---|---|---|---|
| `app/api/middleware.php` | `AllowCrossDomain` | CORS，白名单含 `Authorization`、`X-App-Code`、`X-Client-Platform` | 未限制 Origin 的具体实现需复核（框架默认 `*`） |
| `app/api/middleware/JwtAuth.php` | JWT 校验 | 取 `Authorization`，三段式校验，注入 `uid/app_id/app_code/tenant_id` | 见 §6.1 |
| `app/api/middleware/CaptchaAuth.php` `SmsAuth.php` | 验证码/短信频控 | 仅注册在部分路由 | — |
| `app/api/middleware/AppHost.php` | Host→应用 | 注释说明**只在 web 应用注册**，API 侧不按 Host 判应用（`:6-12`） | 该中间件在当前仓库已无 `app/web` 挂载点 |
| `app/admin/config/middleware.php` | 6 个别名 | `SetTable/UpTable/SetField/UpField/DeleteField/DeleteMenu` | **直接把请求参数拼进 DDL**，见 §4/§6 |
| `app/admin/controller/Admin.php` | 无中间件 | 鉴权写在 `initialize()` 里 | 继承链上每个请求都执行，见下 |

后台**没有注册全局中间件**（`app/admin/` 下没有 `middleware.php`，只有 `config/middleware.php` 的别名表）。鉴权、审计、应用上下文全部塞在 `Admin::initialize()`（`Admin.php:26-55`）。

### 1.5 鉴权：两套完全不同的体系

**C 端（app/api）：JWT，无状态**

- 签发：`Common::setToken()`（`app/api/controller/Common.php:83-92`），claim 含 `uid/app_id/app_code/tenant_id`，有效期 30 天（`config/my.php` → `jwt_expire_time`）。
- 校验：`JwtAuth::handle()`，返回码 101=过期、102=失效（`app/api/middleware/JwtAuth.php:28-42`），前端拦截器按数字严格比较。
- 密钥：只从 `.env` 的 `JWT_SECRET` 读取，代码里留空（`config/my.php:44-47`）——这一项做得对。

**后台（app/admin）：PHP Session + 自签字符串**

- 登录：`Login::checkLogin()` 用 `md5(password + config('my.password_secrect'))` 比对（`Login.php:52`），成功后 `session('admin', $info)` 并写 `session('admin_sign', data_auth_sign($info))`（`:71-72`）。
- **`data_auth_sign()` 是无密钥的 `sha1(http_build_query($data))`**（`app/common.php:47-56`）。Session 存在服务端文件里，所以这层签名对"伪造 Cookie"没有实际防护价值；它的真实作用是"检测 session 内容被并发改写"，属于历史包袱。
- 每次请求校验：`session('admin_sign') == data_auth_sign($admin)`（`Admin.php:31-36`），不匹配就当作未登录，输出一段 `<script>window.location.href=...</script>` 后 `exit()`（`:35`）——**JSON 接口返回 HTML+JS**，前端只能靠全局拦截器兜。
- Session 配置：`type=file`、`expire=3600`（`config/session.php:12-16`），1 小时无操作即掉线，与 C 端 30 天 token 体验割裂。
- 验证码：`Login::verify()` 自绘 GD 图（`:157-223`），值写 `Cache`，key 回传前端；无 GD 时静默降级（`:93-106`）。登录校验在 `:30-38`，优先用前端回传 key，回退 session。

### 1.6 RBAC

```
cd_admin_user.role_id ──1:1──> cd_role.role_id
                                   │
                     cd_access(role_id, purviewval)   ← 授权明细（多行）
                     cd_role.access   "a,b,c"          ← 授权串（冗余，供模板 implode）
                                   │
                     purviewval = cd_node.val = "admin/Sucai/index"
                                   │
                     Admin::initialize()  in_array("admin/{C}/{a}", session('admin.nodes'))
```

- 超管：`role_id === 1` 直接跳过节点校验（`Admin.php:45`）。
- 非超管：`session('admin.nodes')` 在登录时由 `cd_access` 聚合（`Login.php:67-69`），菜单侧再按 `AppContext::disabledFeatures()` 过滤（`Base.php:161-167`）。
- **授权树与菜单是同一个 `cd_node` 表**：`is_menu=1` 才进左侧菜单（`Base.php:232`），`val` 同时是权限键（`Base.php:272-275`）。
- 角色保存：`Role::saveAccess()` 先 `delete` 再 `insertAll`，并回写 `cd_role.access`（`Role.php:114-129`），**没有事务**；`cd_access` 也没有 `UNIQUE(role_id,purviewval)`（`database/schema.sql`），并发保存会产生重复行。
- `Base::auth()` 是另一套（旧 xhadmin）授权入口，直接 `db('access')->where('role_id')->delete()` 后逐条 insert（`Base.php:97-101`），同样无事务。两套入口并存。

**实测结论（重要）**：`cd_node` 种子共 280 个唯一 `val`（附录 A-6），其中 45 个 CRUD 控制器每个只有 6 个动作节点。因此：

```text
admin/Sucai/index      ✅ 有节点
admin/Sucai/updateExt  ❌ 无节点 → 非超管 403
admin/Sucai/batupdate  ❌ 无节点 → 非超管 403
admin/Sucai/getFieldList ❌ 无节点 → 非超管 403
```

也就是说：**非超管管理员能打开列表页，但点任何开关、排序、批量、下拉都会 403**。这不是推测，是 `Admin.php:45-48` 与种子数据共同决定的；除非生产库里另有人工补节点（仓库脚本里没有）。

### 1.7 多应用（app_id）上下文

- 服务：`app/admin/service/AppContext.php`
  - 会话键独立在 `admin_app.*`，**不放进 `session('admin')`**，因为后者参与 `data_auth_sign`（`AppContext.php:12-17` 注释）。
  - `id()` / `setCurrent()` / `allowed()` / `isSuper()` / `byHost()` / `load()` / `featureEnabled()`。
  - 登录时装配：超管=全部启用应用；普通账号=`cd_admin_app` 中 `status=1` 且应用启用的行；一个都没有则拒绝登录（`Login.php:75-79`）。
- 校验顺序写死在 `Admin::initAppContext()`（`Admin.php:61-88`）：
  1. 应用访问权 → 403；
  2. 请求参数里的 `app_id` 与当前应用不一致 → 403（除 `App` 控制器的 `switch`）；
  3. 功能开关（`app/admin/config/feature.php` 的控制器→模块键映射）→ 403。
- 数据隔离：`AdminCrud::isAppScoped()` 判断"表不在 10 张全局白名单且表里有 `app_id` 列"（`AdminCrud.php:391-403`），`appScope()` 追加 `where app_id = ?`（`:368-377`）。白名单：`admin_user/role/node/sys_update/tenant/template/custom_style/file_cat/upload_config/log`（`:69-80`）——**注意 `config` 不在白名单**，但旧配置页 `Base::config()` 完全不按应用过滤（见 §4 P14）。
- 写入侧：`postData()` 丢弃前端传来的 `app_id`（`AdminCrud.php:412`），`add()` 由服务端写入（`:174-176`），这是正确的方向。

### 1.8 配置分层（三套并存，是重建时必须先统一的）

| 层 | 位置 | 内容 | 是否按应用隔离 |
|---|---|---|---|
| 代码配置 | `xcwk-server/config/my.php` | JWT、支付密钥占位、上传限制、分销/积分默认值、CMS 自动生成阈值 | 否（全局） |
| 运行时配置（从 DB 灌入） | `Admin::initialize()`：`db("config")->cache(true,60)->column('data','name')` → `config($list,'xhadmin')`（`Admin.php:53-54`） | `site_title`、`file_type`、`file_size` 等旧 xhadmin 键 | **否**：不分应用取全部行，同名键"后写的赢" |
| 业务 KV | `cd_config(name,data,app_id,tenant_id)` 唯一键 `uk_name_app(name,app_id)` | 站点文案、`pay_mock`、`author_distri_per`、`sucai_score`… | 是（`Baseconfig.php:62-72` 按 app 查；`Base::config()` 不按） |

同一个 `cd_config` 表有三个读写口径（`Admin.php:53`、`Base.php:37-44`、`Baseconfig.php:21-80`），这是**跨应用串配置**的真实风险点，见 §4 P14。

### 1.9 extend（18 个文件）与分层现状

| 目录 | 文件 | 复用价值 |
|---|---|---|
| `extend/utils/Jwt.php` + `JwtPayload.php` | firebase/php-jwt 6.x 封装 | 保留（C 端契约绑定） |
| `extend/utils/oss/{Oss,AliOss,QnyOss,TencentCos}Service.php` | 四文件三云适配 + 本地兜底 | 保留 |
| `extend/utils/sms/{Ali,Jisu,Juhe}SmsService.php` | 三家短信 | 保留 |
| `extend/listen/{DoLog,LoginLog,ExceptionLog}.php` | 审计/异常写 `cd_log` | 重写（见 §6.2） |
| `extend/taglib/FragmentTag.php` | CMS 模板标签 | 保留 |
| `extend/org/{Category,Page,PageHtml,Pinyin}.php` | 老的分类树/分页/拼音 | 可弃（与 `sucai_cat` 的 `path` 设计重复） |
| `extend/xhadmin/CommonService.php` | 老基类 | 可弃 |

**分层实况**：`app/admin/service` 有 9 个顶层服务 + 7 个 `Cms/` 服务，但只有 9 个控制器引用了 `Service::`（附录 A-3）；控制器里直接 `Db::name()/db()` 的调用共 **236 处**（admin 控制器 + Cms），`app/api` 控制器里 212 处。`app/admin/model` 只有 9 个文件 / 232 行（5 个顶层 + 4 个 `Cms/`），基本没有承担数据访问；45 个 `AdminCrud` 子类中**没有一个**使用 `Validate::rule()` 声明校验（`grep -l` 结果为 0）。**结论：MVC 的 M 是缺失的，控制器 = 路由 + SQL + 视图装配。**

---

## 2. 管理后台功能清单（按域）

统计口径：`app/admin/controller/*.php` 共 61 个文件，其中 `Admin.php`（基类）、`AdminCrud.php`（基类）、`Error.php`（空占位）不算业务控制器；`Cms/` 下 `access.php`、`config.php` 是返回数组的菜单片段，不是控制器。**业务控制器 = 58 + 5（Cms）= 63 个**（团队口径 62，差异来自是否把 `Workbench` 计入，附录 A-3）。

"动作"列只列自有方法；每个 `AdminCrud` 子类额外继承 11 个标准动作：`index / getUpdateInfo / detail / find / getFieldList / add / update / delete / updateExt / batupdate / dumpdata`（`AdminCrud.php:84-330`）。

### 2.1 内容 / 素材域（本后台的核心）

| 控制器 | 自有动作 | 表 | 权限节点 | feature_key |
|---|---|---|---|---|
| `Sucai` | `index, getFieldList, sucaiUp, sucaiDown, batchUpdateVideo, batchUpdateInvite, batchViewCount, batchAddDoc, copySucai, countData`（`Sucai.php:39-232`） | `cd_sucai` ⟕ `cd_user` | 6 | `sucai` |
| `SucaiCat` | `getFieldList` | `cd_sucai_cat` | 6 | `sucai` |
| `SucaiType` | 无（纯 CRUD） | `cd_sucai_type` | 6 | `sucai` |
| `SucaiTopic` | `batchUpAndDown` | `cd_sucai_topic` | 6 | `sucai` |
| `TopicSucai` | `indexData, batchAdd, delete, update, detail, getSucaiId`（`TopicSucai.php:22-130`） | `cd_topic_sucai` ⟕ `sucai/type/user` | 1 | `sucai` |
| `DocIcon` | 无 | `cd_doc_icon` | 6 | `system` |

**动作语义**：`sucaiUp/sucaiDown` 批量上下架（`Sucai.php:247-258`）；`batchUpdateVideo/batchUpdateInvite` 走字段白名单（`:260-279`）；`batchViewCount` **直接覆盖浏览量**（`:130-141`）；`batchAddDoc` 从文档批量造"待发布素材"（`:144-200`）；`copySucai` 复制行（`:202-217`）。

**权限点实际缺口**：`sucaiUp/sucaiDown/copySucai/batch*/countData/getFieldList` 全部无节点 → 仅超管可用（同 §1.6）。

### 2.2 CMS 域（独立的一套内容模型）

| 控制器 | 自有动作 | 表 | 节点 | feature_key |
|---|---|---|---|---|
| `Cms.Catagory` | 列表/增改删/栏目树（193 行） | `cd_catagory` | 4 | `cms` |
| `Cms.Content` | 列表/增改删/`setPosition`（286 行） | `cd_content` ⟕ `cd_catagory` | 6 | `cms` |
| `Cms.Position` | 推荐位 CRUD（107 行） | `cd_position` | 4 | `cms` |
| `Cms.Frament` | 碎片 CRUD（98 行） | `cd_frament` | 4 | `cms` |
| `Cms.DoHtml` | `doIndex / doList / doDetail / …`（148 行） | 写 `public/<filepath>/*.html` | 4 | 不纳入开关 |

- 内容列表的筛选：`title LIKE`、`class_id`、`status`、`create_time` 区间（`Cms/Content.php:37-52`），字段 `a.*,b.class_name,b.gen_error`（`:54`）。
- 发布状态是"派生"的：`status=1 && gen_status=1 && gen_time >= update_time` 才算已发布（`Workbench.php:305-316`）。
- 静态化：保存内容后同步生成详情+列表，失败不回滚内容（`HtmlService.php:28-55`）；同栏目文件锁串行、临时文件 rename（`:21-27`）。
- **CMS 内容表没有 `app_id`**，所有应用共享同一套栏目/内容（`Workbench.php:12-14` 明确写着）。这是重建时第一个要决策的数据问题（补列/拆库/明确"CMS 全局"）。

### 2.3 运营位 / 站点样式域

| 控制器 | 表 | 节点 | feature_key |
|---|---|---|---|
| `Swiper`（首页轮播） | `cd_swiper` | 6 | `cms` |
| `HotKeyword`（热搜词） | `cd_hot_keyword` | 6 | `cms` |
| `MyStyle` / `CustomStyle`（我的页样式） | `cd_my_style` / `cd_custom_style` | 6 / 6 | `cms` |
| `Template`（模板集市） | `cd_template` | 6 | `cms` |
| `SocialGroup`（社群） | `cd_social_group` | 6 | `cms` |
| `MiniProgram`（小程序展示配置） | `cd_miniprogram` | 6 | `system` |

### 2.4 用户域

| 控制器 | 自有动作 | 表 | 节点 | feature_key |
|---|---|---|---|---|
| `User` | `getFieldList, resetPwd`（`User.php:45-66`） | `cd_user` ⟕ `user`(上级) ⟕ `vip` | 6 | **未登记（通用）** |
| `UserUpgrade` | `getFieldList` | `cd_user_upgrade` | 6 | 未登记 |
| `UserFav` | 无 | `cd_user_fav` | 6 | 未登记 |
| `Subscribe` | 无 | `cd_subscribe` | 6 | `task` |
| `ViewLog` | 无 | `cd_view_log` | 6 | 未登记 |
| `Tenant` | `find, resetPwd, softDel, restore, getTenantViewCount, getViewLogCount`（`Tenant.php:28-118`） | `cd_tenant` | 6 | `system` |
| `TenantDataPanel` | `index, getTenantViewCount, getViewLogCount` | `cd_tenant` + `cd_view_log` | 6 | `system` |

注意 `User` 控制器**没有**封禁/改余额/改积分/改上级/发消息等运营动作——只有 `resetPwd`。用户运营能力基本缺失（见 §7）。

### 2.5 会员域

| 控制器 | 自有动作 | 表 | 节点 | feature_key |
|---|---|---|---|---|
| `Vip` | 无 | `cd_vip` | 6 | `vip` |
| `VipCard` | `getFieldList, batchAdd`（`VipCard.php:47-86`） | `cd_vip_card` ⟕ `user/vip` | 6 | `vip` |
| `VipUnlock` | 无 | `cd_vip_unlock` | 6 | `vip` |
| `UserUpgrade` | `getFieldList` | `cd_user_upgrade` | 6 | 未登记 |

### 2.6 订单域（四类订单，四套表，零统一）

| 控制器 | 自有动作 | 表 | 节点 | feature_key |
|---|---|---|---|---|
| `SucaiOrder` | `find, findList, getFieldList`（`SucaiOrder.php:59-84`） | `cd_sucai_order` ⟕ `user` ⟕ `sucai` | 6 | `order` |
| `TopicOrder` | 无 | `cd_topic_order` | 6 | `order` |
| `VipOrder` | `getFieldList` | `cd_vip_order` | 6 | `order` |
| `ScoreOrder` | 无 | `cd_score_order` | 6 | `order` |

**共性缺陷**：没有退款/售后/对账单/发票；状态字段是 `tinyint` 无枚举常量（业务值散落在 API 控制器里，如 `pay_status=1` 表示已支付）；没有"订单快照"（价格/标题直接 join 当前表，`SucaiOrder.php:40-48`），素材改名后历史订单展示会变。

### 2.7 支付 / 提现域

| 控制器 | 自有动作 | 表 | 节点 | feature_key |
|---|---|---|---|---|
| `WithdrawApply` | `update, updateExt, batupdate`（三入口复用为"审核打款/同步状态"，`WithdrawApply.php:43-181`） | `cd_withdraw_apply` ⟕ `user` | 6 | `withdraw` |
| `AppWechat` | `index, getInfo, save, certUpload, selfCheck, rollback, logs`（550 行） | `cd_app_wechat`、`cd_app_wechat_log` | 6（仅超管，`AppWechat.php:38-43`） | `system` |
| `App` | `index, switch`（`App.php:16-50`） | `cd_app`、`cd_admin_app` | 0（免节点，`Admin.php:44`） | 免开关 |

`WithdrawApply` 是**唯一做对了审批语义的模块**：审核通过不再直接改 `pay_status`，而是逐笔调用 `WithdrawService::approve()` 真实打款，成功才置已发放，失败保持"待打款"并记录原因（`WithdrawApply.php:13-16`、`:83-118`；`app/api/service/WithdrawService.php:43-57`）。提现状态机：`pay_status` 0待审/1已发放/2已拒绝/3待打款 + `transfer_status` 0未发起/1打款中/2成功/3失败（`database/patch_withdraw_transfer.sql:17-19`）。

### 2.8 分销 / 推广 / 申请域

| 控制器 | 自有动作 | 表 | 节点 | feature_key |
|---|---|---|---|---|
| `RebateRecord` | 无 | `cd_rebate_record` | 6 | `rebate` |
| `SpreadApply` | `verify, batchVerify` | `cd_spread_apply` | 6 | `spread` |
| `AuthorApply` | `verify, batchVerify` | `cd_author_apply` | 6 | `author` |
| `InviteRecord` | 无 | `cd_invite_record` | 6 | `spread` |

`verify/batchVerify` 是"审核"动作，但只改 `status`，没有审核意见落库（表里只有 `remark`，且无审核人/审核时间字段）——事后无法追责（§6.2）。

### 2.9 积分 / 任务域

| 控制器 | 表 | 节点 | feature_key |
|---|---|---|---|
| `ScoreRecord`（积分流水） | `cd_score_record` | 6 | `score` |
| `ScoreOrder`（积分兑换） | `cd_score_order` | 6 | `order` |
| `TaskRecord`（任务记录，`find/findList`） | `cd_task_record` | 6 | `task` |
| `Subscribe` | `cd_subscribe` | 6 | `task` |

### 2.10 举报域

| 控制器 | 自有动作 | 表 | 节点 | feature_key |
|---|---|---|---|---|
| `SucaiReport` | `getFieldList` | `cd_sucai_report` | 6 | `report` |
| `SucaiReportType` | 无 | `cd_sucai_report_type` | 6 | `report` |

举报只有 `status`，无处理人/处理结论/处罚动作（下架联动靠人工）。

### 2.11 文件 / 上传 / 发布域

| 控制器 | 自有动作 | 表 / 落盘 | 节点 | feature_key |
|---|---|---|---|---|
| `Upload` | `upload, uploadImages, editorUpload, uploadUeditor, createFile, delFile, checkFileExists`（`Upload.php`，279 行） | `cd_file` + `public/uploads` / OSS | 6（且部分在 `nocheck` 白名单） | `system` |
| `File` | `fileList, add, moveFile` | `cd_file` ⟕ `cd_file_cat` | 6 | `system` |
| `FileCat` | 无 | `cd_file_cat` | 6 | `system` |
| `Uploadconfig` | 无 | `cd_upload_config` | 6 | `system` |
| `MiniUpload` | `upload, saveKey, uploadCode`（281 行） | `cd_mini_upload` + 微信 CI | 9 | `system` |

### 2.12 系统 / 报表域

| 控制器 | 自有动作 | 作用 | 节点 | feature_key |
|---|---|---|---|---|
| `Index` | `index, main, normal, checkUpdate, getNotice`（`Index.php:22-61`） | 首页卡片 + 7 日趋势；`checkUpdate` 固定返回"已是最新"（`:47-50`），`getNotice` 固定空（`:53-61`） | 1 | 免开关 |
| `Dashboard` | `index, data`（`Dashboard.php:14-46`） | 14 个聚合指标，全部 `count(*)`/`sum()` | 2 | `system` |
| `Workbench` | `blocks, search`（323 行） | 内容运营工作台（只读） | **0（未登记）** | 未登记 |
| `Adminuser` | `add, update, delete, resetPwd, getFieldList` | 管理员 | 1 | `system` |
| `Role` | `add, update, delete, find`（`Role.php:27-112`） | 角色 + 授权 | 1 | `system` |
| `Node` | `add, update`（+ CRUD） | 菜单/权限点 | 1 | `system` |
| `Log` | 无（继承 CRUD） | 操作日志 | 1 | `system` |
| `Baseconfig` | `index, getInfo`（`Baseconfig.php:21-72`） | 站点 KV 配置 | 6 | `system` |
| `Base` | `config, password, resetPwd, auth, getNodes, getFormList, getMenu, getRoleMenus, clearCache, deleteFile, clearData, icon`（`Base.php:28-331`） | 旧 xhadmin 系统页 | 免节点（`Admin.php:82`） | 免开关 |
| `Extend` / `Field` / `FormData` | 动态模型 / 动态表结构 / 动态数据（`Extend.php`、`Field.php`、`FormData.php`） | 建表建字段、通用数据录入 | 1 / 1 / 1 | `system` |
| `SysUpdate` | 无 | 升级记录 | 6 | `system` |
| `Login` | `index, verify, out, logout` | 登录/验证码/登出 | 0（`nocheck`） | 免 |
| `Biz` | `index, lists, detail, setStatus`（`Biz.php:32-112`） | 12 张表的通用只读列表 + 单一状态字段修改 | 0（未登记） | `system` |
| `Error` | 空 | 404 兜底 | — | — |

**权限点总览**：`cd_node` 种子中唯一 `val` 共 280 个（附录 A-6），覆盖 56 个控制器名；`Workbench`、`Biz`、`App` 无节点，`Base`/`FormData` 被代码豁免。

---

## 3. 数据模型

### 3.1 结构来源（先说清楚"34 张表"是怎么来的）

`database/schema.sql` 含 **34 个 `CREATE TABLE`**。但仓库里还有 4 组补丁会新增表，全量合并后共 **59 张业务表 + 2 张备份表注释**（附录 A-4）：

| 来源 | 新增表 | 说明 |
|---|---|---|
| `schema.sql` | 34 | 基线 |
| `schema_p2.sql` | 6 | `hot_keyword / doc_icon / my_style / miniprogram / user_upgrade / social_group` |
| `patch_cms_tables.sql` | 5 | `content / frament / position / catagory / field` |
| `20261121-patch-app-base.sql` | 5 | `app / admin_app / app_feature / app_wechat / app_type` |
| `20261121-patch-app-wechat.sql` + `-app-domain.sql` | 2 | `app_wechat_log / app_domain` |
| `patch_missing_tables.php` | 7 | `file_cat / upload_config / template / custom_style / mini_upload / sys_update / tenant` |

**关键事实**：`schema.sql` **不是当前生产结构**。它里面只有 4 张表带 `app_id`（`grep -c` 显示 11 处 `app_id`，分布在订单/分润/提现/浏览日志），其余 26 张业务表的 `app_id` 全部靠 `database/patch_app_id.sql` 事后 `ALTER`（30 次 `CALL bxb_patch_app_id(...)`，附录 A-4）。重建前必须先把"结构真相"合并成一份可版本化的迁移基线，否则任何 ORM/迁移工具接入都会踩空。

### 3.2 34 张核心表

> 列说明：`隔离` 指当前实际生效的隔离键；`P` 表示来自补丁而非 `schema.sql`。

| # | 表 | 用途 | 关键字段 | 索引 | 隔离 |
|---|---|---|---|---|---|
| 1 | `cd_user` | C 端用户主表 | `openid, unionid, nickname, vip_id, expiretime, user_score, money, pid, is_spread, is_author, status` | `uk_openid`, `idx_unionid`, `idx_pid`, `idx_tenant`, `idx_mobile` | tenant + app_id(P) |
| 2 | `cd_vip` | 会员套餐 | `name, level, days, price, free_times, first/second_distr_rate, pay_rate, upgrade_condi, bonus_score, vip_icon` | `idx_tenant` | tenant + app_id(P) |
| 3 | `cd_vip_order` | 会员订单 | `vip_order_no, user_id, vip_id, price, pay_status, transaction_id, pay_time` | `uk_order_no`, `idx_user`, `idx_status`, `idx_app`, `idx_tenant` | app_id |
| 4 | `cd_vip_card` | 卡密 | `card_no, vip_id, days, status, user_id, active_time` | `uk_card_no`, `idx_user` | tenant |
| 5 | `cd_vip_unlock` | 会员额度解锁记录 | `user_id, sucai_id` | `idx_user_sucai`（**非唯一**）, `idx_sucai` | tenant |
| 6 | `cd_sucai_cat` | 素材分类 | `pid, name, path, sort, is_suggest, status` | `idx_pid` | tenant |
| 7 | `cd_sucai_type` | 素材类型 | `sucai_type_name, sort` | PK | 无（P 补列） |
| 8 | `cd_sucai` | 素材/课程主表 | 30+ 字段：`title, sucai_content, sucai_images, sucai_video/audio/doc, pay_content, free_content, sucai_price, sucai_virtual_price, sucai_score, vip_id, view/download/share_count, is_top, is_suggest, sucai_status, sucai_keyword, social_group_id` | `idx_user`, `idx_cat`, `idx_type`, `idx_status_top`, `idx_tenant`, **FULLTEXT `ft_keyword(title,sucai_keyword)`** | tenant + app_id(P) |
| 9 | `cd_sucai_order` | 素材订单 | `sucai_order_no, user_id, sucai_id, price, pay_type, pay_status, transaction_id, pay_time` | `uk_order_no`, `idx_app/user/sucai/status/tenant` | app_id |
| 10 | `cd_sucai_topic` | 专题 | `title, cover, price, sucai_score, sort, status` | `idx_tenant` | tenant |
| 11 | `cd_topic_sucai` | 专题-素材关联 | `sucai_topic_id, sucai_id` | `uk_topic_sucai`（唯一）, `idx_sucai` | app_id(P) |
| 12 | `cd_topic_order` | 专题订单 | 同素材订单结构 | `uk_order_no`, `idx_app/user/topic/tenant` | app_id |
| 13 | `cd_score_record` | 积分流水 | `user_id, score, type, remark, sucai_id, order_no, invite_user_id` | `idx_user`, `idx_type` | tenant |
| 14 | `cd_score_order` | 积分兑换订单 | `user_id, sucai_id, score, status` | `idx_user_sucai`（非唯一） | tenant |
| 15 | `cd_rebate_record` | 分润记录 | `order_no, user_id, rebate_user_id, rebate_money, rebate_type, sucai_id` | `idx_order`, `idx_user`, `idx_type`, `idx_app` | app_id |
| 16 | `cd_withdraw_apply` | 提现申请 | `apply_no, apply_money, fee, real_money, pay_type, pay_status, wx_realname, alipay_account, reject_reason` + `transfer_*`(P) | `uk_apply_no`, `idx_user/status/app` | app_id |
| 17 | `cd_spread_apply` | 推广员申请 | `user_id, realname, mobilephone, wechat, status, remark` | `idx_user` | tenant |
| 18 | `cd_author_apply` | 创作者申请 | 同上 | `idx_user` | tenant |
| 19 | `cd_user_fav` | 收藏 | `user_id, sucai_id` | `uk_user_sucai` | tenant |
| 20 | `cd_subscribe` | 关注关系 | `user_id, subscribe_user_id` | `uk_sub` | tenant |
| 21 | `cd_view_log` | 浏览日志 | `user_id, sucai_id, view_page, user_agent, ip` | `idx_user`, `idx_sucai` | tenant + app_id |
| 22 | `cd_task_record` | 任务记录 | `user_id, sucai_id, task_type, status` | `idx_user_sucai` | tenant |
| 23 | `cd_invite_record` | 邀请助力 | `user_id, help_user_id, sucai_id` | `uk_help` | tenant |
| 24 | `cd_sucai_report_type` | 举报类型 | `name, desc, sort` | PK | 无（P 补列） |
| 25 | `cd_sucai_report` | 素材举报 | `sucai_id, user_id, type_id, reason, status` | `idx_sucai` | tenant |
| 26 | `cd_swiper` | 首页轮播 | `title, image, url, sort, status` | `idx_tenant` | tenant |
| 27 | `cd_config` | 业务 KV | `name, data, tenant_id` | `uk_name_tenant` → P 改 `uk_name_app(name,app_id)` | app_id(P) |
| 28 | `cd_file` | 上传文件 | `filepath, hash` + `filename/file_cat_id`(P) | `idx_hash`（**非唯一**） | app_id(P) |
| 29 | `cd_admin_user` | 后台管理员 | `username, password, nickname, role_id, status, last_login_time, last_login_ip` | `uk_username` | 全局（白名单） |
| 30 | `cd_role` | 后台角色 | `name, access(text), status` | PK | 全局 |
| 31 | `cd_access` | 角色权限明细 | `role_id, purviewval` | `idx_role`（**无唯一**） | 全局 |
| 32 | `cd_node` | 菜单 + 权限点 | `title, val, pid, sortid, status, is_menu, icon` + `feature_key`(P) | `idx_pid`（**`val` 无唯一**） | 全局 |
| 33 | `cd_extend` | 动态模型定义 | `title, table_name, type, action, order_by, status, is_post, sortid` | PK | 全局 |
| 34 | `cd_log` | 后台审计日志 | `application_name, username, url, ip, useragent, content(text), type, create_time` | `idx_type`, `idx_time` | 全局（`app_id` 列由补丁加但代码不写） |

### 3.3 多应用（app_id）设计评估

**设计意图（正确）**：一个部署服务多个"应用"（知识付费/心理测试等），后台账号通过 `cd_admin_app` 授权到多个应用，顶部切换；功能模块按 `cd_app_feature` 开关；每个应用有自己的微信支付凭据与站点域名。

**落地程度（不足）**：

1. `schema.sql` 里 34 张表只有 4 张有 `app_id`；`patch_app_id.sql` 补了 30 张（含 `cd_config`、`cd_log`、`cd_miniprogram`），`patch-app-scope.sql` 又判定 15 张"原本无 app_id"的表，只补了 6 张（`file / mini_upload / doc_icon / sucai_type / sucai_report_type / topic_sucai`），另外 9 张列入白名单（附录 A-4）。
2. **完全未纳入 app 隔离的表**：`cd_content`、`cd_catagory`、`cd_position`、`cd_frament`、`cd_tenant`、`cd_app*`、`cd_field`、`cd_template`、`cd_custom_style`、`cd_upload_config`、`cd_sys_update`。其中 CMS 四张表的"全局"是**业务决策的默认值**，不是显式设计——`Workbench.php:12-14` 只是在注释里承认了它。
3. **跨应用唯一键冲突**：`cd_user` 仍是 `UNIQUE KEY uk_openid(openid)`（`schema.sql:47`）。`patch-app-base.sql:5-7` 明确写着"不含 cd_user 唯一键（uk_openid → uk_app_openid），该项由 B3/#22 与 app/api/controller/User.php 同批执行"——**该迁移至今没有落地**。后果：同一个微信用户无法在两个应用各建一个账号；多应用"同一用户不同身份"的产品假设无法实现。
4. **隔离靠"写 where"，没有数据库或框架层兜底**：`AdminCrud` 自动注入了（`:368-377`），但所有手写 `Db::name()` 的控制器都要自己加 `where('app_id', AppContext::id())`（如 `Sucai.php:65-93`、`Dashboard.php:24-42`）。漏写一处就是跨应用数据泄漏或串改。§4 P13 给出实例。
5. **配置双写**：`Admin.php:53` 读全表、`Base.php:37-44` 按 name 全表更新、`Baseconfig.php` 按 app 读写——同一张 `cd_config` 三种口径。

### 3.4 CMS 表

| 表 | 字段要点 | 问题 |
|---|---|---|
| `cd_catagory` | `class_id, class_name, type, list_tpl, detail_tpl, filepath, filename, pid, sortid, status, module_id` + `gen_time/gen_status/gen_error`(P) | `pid` 是 `tinyint`（上限 127）；`filepath` 无唯一约束，两个栏目可指向同一目录互删静态页；无 `app_id` |
| `cd_content` | `content_id, title, class_id, pic, detail(longtext), status, position, jumpurl, keyword, description, views(varchar!), sortid, author` + `update_time`(P) | **`class_id` 是 `tinyint`**（`patch_cms_tables.sql:11`）→ 最多 127 个栏目；`views` 存 `varchar(250)` 无法直接排序/求和；`author` 是自由文本不是用户 ID；无 `app_id`；无审核人/发布时间/版本/草稿标记；`title` 索引是普通 `KEY`，搜索走 `LIKE '%x%'` 用不上 |
| `cd_position` | 推荐位 | 无 `app_id`；与 `cd_content.position` 的逗号串多对多，无关联表 |
| `cd_frament` | 碎片（可嵌入内容） | 无版本、无引用关系，改一个碎片会影响所有引用页且无法追溯 |
| `cd_field` | 动态字段定义（xhadmin 代码生成器用） | 与 `cd_extend` 一起构成"后台建表"能力，见 §6.1 |

**结构性问题**：CMS 与"素材"是两套完全独立的内容模型（`cd_content` vs `cd_sucai`），字段命名、状态语义、发布时间、作者模型都不同；而运营实际需要的是"一个工作台看全部内容"——目前只能在 `Workbench` 里用 PHP 数组合并（§3.6 W-09）。

### 3.5 审计 / 日志表

| 表 | 写入点 | 覆盖范围 | 缺陷 |
|---|---|---|---|
| `cd_log` | `extend/listen/DoLog.php:23-38`、`LoginLog.php:21-33`、`ExceptionLog.php` | 后台 AJAX 写操作 + 登录 + 异常 | 只在 `isAjax() && action != index` 时写（`DoLog.php:23`）→ **GET 渲染页、非 AJAX 提交、部分接口不记录**；`content` 只保留 ≤200 字符且键名含 `password` 才剔除（`:26-31`）→ 手机号/身份证/收款账号会入库；**不写 `app_id`**（表有列，代码没写）；无操作前后值（diff）；无 trace_id |
| `cd_app_wechat_log` | `AppWechat::audit()` | 支付凭据变更、证书上传、自检、回滚 | 仅支付域；**这是全后台唯一"有审计意图"的设计**，可作为重建时的模板 |
| `cd_view_log` | `app/api/controller/ViewLog::add` | C 端浏览 | 每次浏览一行，无分区/无 TTL，后台报表直接扫 |
| `cd_exception`? | 无此表 | — | 异常日志靠 `ExceptionHandle` + `cd_log` type 兜底（`app/ExceptionHandle.php` 里有 `error_log_db` 开关） |

### 3.6 数据完整性问题清单

| 编号 | 问题 | 证据 | 影响 |
|---|---|---|---|
| D-01 | 全库零外键 | `grep -c "FOREIGN KEY" database/*.sql` = 0 | 删除用户/素材/分类后孤儿数据永久残留；`AdminCrud::delete` 是硬删除（`:224`） |
| D-02 | 余额/积分只有终态列，余额无台账 | `cd_user.money`、`cd_user.user_score`（`schema.sql` 用户表）；`cd_score_record` 只有积分流水 | 余额变动无法对账、无法回滚、无法解释"这 12 元怎么来的"；并发扣款无条件更新（`app/api/model/User.php:29` 有事务但无 `lock(true)`） |
| D-03 | 订单无业务唯一键 | `cd_sucai_order` 索引只有 `uk_order_no` + 普通 `idx_user/idx_sucai` | 同一用户可对同一素材重复下单并重复支付；没有"已购"去重的数据库兜底（只在 API 层判断） |
| D-04 | 四类订单四套表、状态无枚举 | `cd_sucai_order / cd_topic_order / cd_vip_order / cd_score_order` | 报表要 union 四张表；退款/售后无处安放；`pay_status` 取值散落在代码里 |
| D-05 | CMS `class_id`/`pid` 为 tinyint | `patch_cms_tables.sql:11`（content.class_id）、`:56`（catagory.pid） | 栏目数 >127 直接截断/报错 |
| D-06 | 类型字段宽度不一致 | `cd_sucai.sucai_type_id tinyint` vs `cd_sucai_type.sucai_type_id int`（`schema.sql`） | 类型数 >127 溢出 |
| D-07 | `cd_access` 无唯一键 | `schema.sql` 仅 `KEY idx_role` | 并发保存角色权限产生重复行；授权树渲染重复 |
| D-08 | `cd_node.val` 无唯一键 | `schema.sql` 仅 `idx_pid`；代码层 `Node::uniqueVal()` 兜底（`Node.php:89-112`） | 绕过控制器直接写库（或旧脚本）就会串权限 |
| D-09 | 时间语义不统一 | `cd_sucai.update_time` 默认 0；`cd_content.update_time` 默认 NULL（`20261214-patch-cms-publish-status.sql:11-16`）；`auto_timestamp=false` | 所有"最近更新"排序都要写 `CASE WHEN`（`Workbench.php:158`、`:164`） |
| D-10 | 素材标题可空 + 占位行 | `Sucai::baseQuery()` 用 `whereRaw` 过滤 `title='' AND content LIKE '文档素材 #%'`（`Sucai.php:50-70`） | 说明历史脏数据已经产生；数据质量靠查询兜底而不是约束 |
| D-11 | `cd_file.hash` 非唯一 | `schema.sql` 仅 `KEY idx_hash` | 并发上传同一文件产生多行；`Upload::storeFile` 命中逻辑（`Upload.php:43-52`）只是"尽量"去重 |
| D-12 | `cd_log` 无 app_id 写入、无 user_id | `DoLog.php:33-38` 只写 8 个字段 | 多应用下无法按应用审计；管理员改名后日志不可追溯（只存 username 字符串） |
| D-13 | `cd_config.data` 是 text，无类型 | `schema.sql`；`AdminCrud::postData()` 把数组一律 `implode(',')`（`:414-418`） | 布尔/数组/JSON 全靠约定；`Baseconfig` 存字符串（`Baseconfig.php:42-54`），读出来全是 string |
| D-14 | 申请类表无审核人/审核时间 | `cd_spread_apply`、`cd_author_apply`、`cd_sucai_report` 只有 `status`/`remark` | 无法回答"谁批的、什么时候批的" |
| D-15 | 提现状态机分两列 | `pay_status` + `transfer_status`（`patch_withdraw_transfer.sql:17-19`） | 组合状态需要业务代码解释，报表难写；无状态变更历史表 |

### 3.7 哪些表支撑不了"内容运营工作台"

> 这里的"内容运营工作台"指：一屏内完成 选题 → 采集/上传 → 编辑 → 审核 → 排期 → 发布 → 多端分发 → 数据回收 的闭环。`Workbench.php` 目前只做了"新建/最近编辑/待发布"三块只读聚合和跨源搜索。

| 编号 | 缺口 | 现状证据 | 要补什么 |
|---|---|---|---|
| W-01 | 内容无应用归属 | `cd_content` 无 `app_id`；`Workbench.php:13` 注释"CMS 内容 cd_content —— 无 app_id 列，本期统一标「全局」" | 补列 + 回填 + 所有 CMS 查询加隔离；或明确"CMS 全局"并写进决策台账 |
| W-02 | 无标签体系 | `cd_sucai.sucai_keyword varchar(500)` 存逗号串；`cd_content.keyword` 同 | 标签表 + 关联表；否则"按标签聚合/推荐位"只能 `LIKE` |
| W-03 | 无多分类 | `cd_sucai.sucai_cat_id` 单值；后台多选被砍成第一个（`Sucai.php:235-246`） | 关联表或 `category_ids` + 冗余主分类 |
| W-04 | 无审核流 | `cd_content.status tinyint`、`cd_sucai.sucai_status tinyint`，只有开关 | 审核状态机（草稿/待审/驳回/已发布/下线）+ 审核记录表 |
| W-05 | 无版本/草稿历史 | 无 `content_version` / `sucai_revision` 表 | 版本表 + 差异对比 + 回滚 |
| W-06 | 无定时发布 | 无 `publish_at` / `offline_at` 字段；`status` 只有 0/1 | 排期字段 + 定时任务（当前仓库无队列/调度器） |
| W-07 | 无媒体元数据 | `cd_file` 只有 `filepath/hash/create_time`（+P `filename/file_cat_id`） | 宽高/时长/大小/mime/封面/转码状态；否则素材库无法按"竖版视频/高清图"筛选 |
| W-08 | 专题内容无排序 | `cd_topic_sucai` 只有 `id`（`AdminCrud` 默认按 `id asc`，`TopicSucai.php:15`） | `sort` 字段；运营无法调整专题内顺序 |
| W-09 | 跨源聚合不可扩展 | `Workbench::search()` 两表各取 20 条再 `usort` + `array_slice`（`Workbench.php:71-99`）；三块各跑 2 次 `count(*)`（`:147-148`、`:183-184`、`:221-222`） | 统一视图/物化表/搜索引擎；至少改成一次 union + 分页 |
| W-10 | 无工作流待办 | 无 `task/approval` 业务表（`cd_task_record` 是 C 端看视频/邀请的任务） | 待办表 + 指派 + SLA |
| W-11 | 无内容质量/SEO 字段 | `cd_content` 有 `description/keyword` 但无 canonical、无结构化数据、无 OG 图 | 需要时可扩展，但当前静态页模板（`app/index/view/index/*.html`）也没有占位 |
| W-12 | 素材与 CMS 内容无法互转 | 两套模型、两套状态、两套静态化 | 统一内容内核 + 两种渲染适配器（小程序 JSON / 静态 HTML） |

---

## 4. 现有 admin API 模式与痛点

### 4.1 `AdminCrud` 是什么

一个 558 行的"表驱动 CRUD 模板方法"（`xcwk-server/app/admin/controller/AdminCrud.php`）。子类只声明元数据，父类提供 11 个动作。

```php
class Sucai extends AdminCrud {
    protected $table        = 'sucai';                 // 表名（不带前缀）
    protected $pk           = 'sucai_id';
    protected $alias        = 't';                     // 联表别名
    protected $listFields   = 't.*,u.nickname,u.headimg';
    protected $searchFields = ['sucai_type_id', 'sucai_status', ...];
    protected $likeFields   = ['sucai_content'];
    protected $relationLike = ['nickname' => 'u.nickname'];
    protected $fieldMap     = ['createtime' => 'create_time', ...];  // 视图字段 ↔ 真字段
}
```

（`Sucai.php:12-35`）

**列表**：`index()` 判断 `isPost()`——GET 渲染视图，POST 返回 JSON（`AdminCrud.php:84-92`）。`indexData()` 先 `count()` 再 `select()`，两次都重新 `baseQuery()`（`:102-106`）。

**筛选**：`buildWhere()` 按 4 组声明拼 where：精确字段、关联精确、本表模糊、关联模糊（`:422-457`），最后再补一次 `app_id`（`:459-461`）。

**分页**：`page/limit` 参数，`limit` 上限 200（`:97-98`）；导出用 `config('my.export_per_num')=50` 一页一页拉（`:292-295`）。

**验证**：**几乎没有**。`add()/update()` 只做 `filterColumns()`（按 `information_schema` 列名过滤，`:531-542`）和主键非空（`:189-192`）；没有 `Validate` 规则、没有必填、没有类型转换、没有唯一性检查。`app/admin/validate/` 目录存在，但 45 个 CRUD 子类没有一个用。

**错误处理**：四种风格混用——`{status:200}`、`json(...,405)`、`notFound()` 返回 404（`:283-286`）、直接抛 `ValidateException`（由 `ExceptionHandle` 转成 HTML 错误页或 JSON）。没有统一错误码表。

**权限**：不在 `AdminCrud` 里，在 `Admin::initialize()` 的 URL 比对（`Admin.php:42-49`）；`AdminCrud` 只负责数据范围（`appScope`）。

**字段映射**：`toViewKeys()/toRealKeys()` 双向翻译（`:496-528`），因为 2019 年的视图字段名（`sucai_cat_name`、`createtime`、`vip_price`）与 2026 年的表结构（`name`、`create_time`、`price`）不一致。这是"不敢动前端"的产物，也是重建的最大隐性成本——**所有视图都依赖这层映射**。

### 4.2 痛点（带证据）

#### P-01 权限点与动作错位：非超管不可操作
- 证据：`Admin.php:45-48` 只认 `session('admin.nodes')` 里的 `"admin/{Controller}/{action}"`；`cd_node` 中 45 个 CRUD 控制器各只有 6 个节点（附录 A-6）。
- 后果：`updateExt`（所有开关/排序）、`batupdate`、`getFieldList`（所有表单下拉）、`Sucai/sucaiUp`、`copySucai`、`WithdrawApply` 的审核（复用 `updateExt`）全部 403。**唯一的"审核"能力只对超管开放。**
- 重建时必须改成"能力点自动注册 + 动作级权限"，否则换多少框架都一样。

#### P-02 特例豁免，权限被绕过
- `Admin.php:45` 的条件里包含 `$controller <> 'FormData'`——**`FormData` 控制器整体跳过节点校验**，而它正是动态模型的增删改入口（`FormData.php`，5 个动作）。
- `Admin.php:44` 对 `App/index|options|switch` 豁免；`Admin.php:82` 对 `Login/Index/App/Base` 跳过功能开关。
- 后果：任何登录后台的账号（哪怕只被授权看"日志"）都能通过 `/admin/FormData/add?extend_id=xx` 写动态表数据。

#### P-03 列表查询双份构建 + 全表 `count(*)`
```php
$total = $this->baseQuery()->where($where)->count();
$rows  = $this->baseQuery()->where($where)->order(...)->page(...)->select()->toArray();
```
（`AdminCrud.php:102-106`）

- 每次列表要重新构建 join（含 `leftJoin`）；`count()` 带 join 时 MySQL 需要扫连接结果，`cd_sucai`（longtext 正文）+ `cd_user` 的组合在数据量上来后是慢查询主因。
- `Workbench` 更严重：三块各跑 2 次 `count(*)`（`Workbench.php:147-148`、`:183-184`、`:221-222`）。

#### P-04 `ORDER BY` 字段直接来自请求
```php
$order = (string) $this->request->param('order', '');
$field = strpos($order, '.') !== false ? $order : $this->mapField($order);
return $this->qualify($field) . ' ' . $dir;   // $dir 只允许 asc/desc
```
（`AdminCrud.php:481-493`）

- 方向被收敛为 `asc|desc`（安全），**字段名没有白名单**。是否可注入取决于 `topthink/think-orm 2.0.62` 的 `order()` 解析（仓库无 `vendor`，本次无法静态验证其 `parseKey` 白名单强度）。
- 结论：这是"把安全性寄托在框架内部实现"的典型写法，重建时应在应用层做字段白名单（`$this->sortable`）。

#### P-05 `whereIn` 参数未整型化
```php
->whereIn($this->pk, explode(',', $id))->delete();   // :224
->whereIn($this->pk, explode(',', $id))->update($data); // :251、:274
```
- 参数绑定挡住了注入，但 `"1,abc"`、`"1,,2"`、超长串会直接变成 SQL 类型比较，行为不可预期；对比 `WithdrawApply` 的正确写法（`array_filter(array_map('intval', explode(',', $raw)))`，`WithdrawApply.php:86`）可见代码质量不统一。

#### P-06 数组字段一律 `implode(',')`，与 int 列冲突
```php
foreach ($data as $k => $v) { if (is_array($v)) $data[$k] = implode(',', $v); }
```
（`AdminCrud.php:414-418`）
- `cd_sucai.sucai_cat_id` 是 `int`，视图却允许多选分类 → 只能在子类里特判"取第一个"（`Sucai.php:235-246`）。**产品上想要多分类，数据模型不支持**（W-03）。

#### P-07 写路径无事务、无并发保护
- `add()`：`insertGetId` 后直接返回（`AdminCrud.php:178-180`）；`update()`：`update` + `count` 判断存在性（`:205-208`）。
- 全仓库 `Db::transaction` 只有 8 处（附录 A-5），`Db::startTrans` 只有 3 处（全部在 `AppWechat.php:192/263/324`）——全部在 API 侧与支付配置，**admin 的 CRUD 一次都没有**。
- 典型后果：`Role::saveAccess()` 先删后插（`Role.php:114-129`），中途失败 = 角色失去全部权限；`Base::auth()` 同样（`Base.php:97-101`）。

#### P-08 硬删除、无级联、无回收站
- `delete()` 直接 `delete()`（`AdminCrud.php:224`），`delete` 也不检查引用（删分类后素材的 `sucai_cat_id` 悬空）。
- 只有 `cd_tenant` 有软删（`Tenant::softDel/restore`，`Tenant.php:49-73`）。素材、内容、订单、用户都是物理删除。

#### P-09 字段白名单每个请求查一次 `information_schema`
- `filterColumns()` 与 `hasColumn()` 都调 `Db::name($table)->getTableFields()`（`AdminCrud.php:533`、`:553`），`hasColumn` 有 static 缓存但只在单请求内有效。
- 一个 `add` 请求最多触发 3 次表结构查询（`hasColumn('create_time')` + `filterColumns` + `isAppScoped` 里的 `hasColumn('app_id')`）。这是"没有迁移体系、靠运行时探测列是否存在"的直接代价。

#### P-10 错误码不统一
- `200` 成功 / `405` 用错方法（`AdminCrud.php:163`）/ `404` 数据不存在（`:285`）/ `400` 参数不全（`Sucai.php:133`、`Biz.php:78`）/ `500` 异常（`config/my.php` 的 `error_log_code`）/ `403` 应用或功能（`Admin.php:96`）。前端要写 5 个分支。
- 业务错误还可能抛 `ValidateException`，被 `ExceptionHandle` 渲染成 HTML（非 JSON），前端 axios 解析失败。

#### P-11 导出靠前端循环，无服务端流式导出
- `dumpdata()` 每页 50 行返回 JSON（`AdminCrud.php:292-330`），前端翻页直到空。数据量大时是 N 次全量 `count(*)` + N 次分页查询，且导出的是"当前筛选"，无法保证快照一致性。
- 仓库里另有 `LogService::dumpData()` 用 PhpSpreadsheet 直接输出（`app/admin/service/LogService.php:37-100`），但依赖 `cd_field` 里 `menu_id=670` 的老元数据（`:44-46`），**已与当前表结构脱节**。

#### P-12 跨源聚合在内存里做
- `Workbench::search()`：两表各查 20 条 → `usort` → `array_slice` → 返回（`Workbench.php:71-113`）。总数是"合并后剩下的条数"，不是真实命中数；无法翻页。
- `blockCreated/blockRecent/blockPending` 同理（`:119-224`），且每块都跑 2 次 `count(*)`。

#### P-13 CMS 内容没有应用隔离，工作台口径混乱
- `Workbench.php:12-14` 注释直接写明：素材按 `app_id` 过滤，CMS 内容"CMS 内容 cd_content —— 无 app_id 列，本期统一标「全局」"。
- 代码上：素材查询带 `where('app_id', $appId)`（`:72`、`:122`），内容查询 `contentQuery()` 完全不带（`:253-257`）。
- 后果：A 应用的管理员在工作台能看到并编辑 B 应用的 CMS 内容；`Cms.Content` 控制器也没有任何 app 过滤。多应用产品的"内容隔离"是假的。

#### P-14 配置三套口径，跨应用串改
```php
// 1) 读：全表灌进 config('xhadmin')，同名键后者覆盖前者
$list = db("config")->cache(true,60)->column('data','name');  config($list,'xhadmin');   // Admin.php:53-54
// 2) 旧配置页写：只按 name 定位，不按 app_id
db("config")->where(['name'=>$key])->update(['data'=>$value]);  // Base.php:40
db("config")->insert(['name'=>$key,'data'=>$value]);            // Base.php:42
// 3) 新配置页写：按 app_id 定位
$query = Db::name('config')->where('name', $name); if ($scoped) $query->where('app_id', $appId); // Baseconfig.php:42-45
```
- 后果：在 `Base/config` 改 `site_title` 会**同时改掉所有应用**的 `site_title`；`Admin::initialize()` 读配置不分应用，导致"当前应用的 `file_type/file_size`"实际可能是别的应用的值。这是本次分析里**最容易造成线上事故**的一处（上传白名单被别的应用覆盖）。

#### P-15 动态 DDL：把表结构交给 HTTP 请求
- 6 个中间件直接把请求参数拼进 SQL：

```php
// SetTable.php:24-32
$sql = " CREATE TABLE IF NOT EXISTS `".config('database.connections.mysql.prefix')
     . config('my.create_table_pre') . $data['table_name'] . "` ( ... )";
// SetField.php:38
$sql = "ALTER TABLE ... {$info['table_name']} ADD ".$data['field']." {$property['name']}(...)";
// UpTable.php:27
$sql = "ALTER TABLE ... RENAME TO ...".$data['table_name'];
// DeleteMenu.php:27
db()->execute('DROP TABLE if exists ...'.$extendInfo['table_name']);
```
- `table_name`、`field` 只有 `strtolower(trim())`（`FieldService.php:39`），**没有 `^[a-z][a-z0-9_]{0,30}$` 之类的白名单**。虽然路由挂了中间件且需要登录，但结合 P-01/P-02（权限点缺口），这是"能执行任意 DDL"的攻击面。
- 这些能力属于 xhadmin 代码生成器时代（2019），与当前"表结构由 `database/*.sql` 管理"的模式已经冲突，重建时应当整块砍掉。

#### P-16 会话安全基线缺失
- `config/cookie.php:13-15`：`secure=false`、`httponly=false`。
- 无 CSRF token（全仓库 grep `_token|csrf` 只命中一个视图文本，附录 A-7）；后台所有写操作靠 `isPost()` 判方法（`AdminCrud.php:162`），**跨站表单可以直接打**（Session Cookie 会随请求带上）。
- 密码：`md5($pwd . 'CHANGE_ME_PASSWORD_SECRET')`（`Login.php:52`、`Base.php:59`、`Base.php:80`、`Tenant.php:44`）；`config/my.php:22` 里的盐默认值是 `CHANGE_ME_PASSWORD_SECRET`，说明**生产是否改过取决于部署操作，仓库无法保证**。
- 无登录失败计数/锁定/2FA（`Login.php:24-47`）。

#### P-17 审计覆盖不足
- `DoLog.php:23`：`if (request()->isAjax() && !in_array(request()->action(), ['index','getExtends']))`——GET 页面、非 AJAX 表单、`index` 动作的 POST（部分控制器把列表也走 index）都不记录。
- `DoLog.php:26-31`：只剔除 `strlen>200` 或键名含 `password` 的字段，**手机号、身份证、支付宝账号、OpenID 会明文进 `cd_log.content`**。
- 不记录 `app_id`、不记录管理员 ID（只存 username）、不记录变更前后值。
- `cd_log` 无归档/清理策略，`idx_type`、`idx_time` 有，但按 `username`/`url` 的模糊查询走全表（`Log.php` 的 `likeFields` 含 `username,url,ip,application_name`）。

#### P-18 视图与后端强耦合，接口没有契约
- 后台"前端"是 104 个 ThinkPHP 模板里内联 Vue2 实例（`app/admin/view/sucai/index.html:1-60`），每个页面自己 `axios.post` 到 `admin/Xxx/index`，字段名直接写死视图名（依赖 `$fieldMap`）。
- 没有 admin 的 OpenAPI/Schema；`openapi.yaml` 只覆盖 C 端 103 条。
- 后果：任何后端字段调整都要同时改 PHP 映射、模板、`public/components/admin/*.js`（43 个目录 / 681 个 JS 文件）。**这是"重做后台"工作量的主要构成，不是后端代码。**

### 4.3 量化

| 指标 | 数值 | 命令 |
|---|---|---|
| admin 控制器文件 | 61（含 2 基类 + 1 空控制器）+ Cms 5 个控制器 | 附录 A-3 |
| 继承 `AdminCrud` | 45 个 | A-3 |
| 直接继承 `Admin` | 14 个（+ Cms 5 个） | A-3 |
| 自有动作总数 | 146（含 `initialize` 等，实际业务动作 ~135） | A-3 |
| 控制器内直接 DB 调用 | 236 处（admin）/ 212 处（api） | A-3 |
| 引用 service 的控制器 | 9 个 | A-3 |
| 后台视图 | 104 个 HTML / 25669 行 | A-3 |
| 后台前端组件目录 / JS | 43 / 681 个 | A-3 |
| 静态资源体积 | `public/static` 39 MB | A-3 |
| 权限节点（唯一 `val`） | 280 个，覆盖 56 个控制器名 | A-6 |
| 显式 admin 路由 | 6 条（全是 DDL） | `app/admin/route/route.php:13-18` |
| 事务 | `Db::transaction` 8 处、`startTrans` 3 处（均在支付配置） | A-5 |

---

## 5. 可复用资产：保留 / 改造 / 重写

### 5.1 建议保留（与 C 端契约或外部系统强绑定，重写收益低、风险高）

| 资产 | 位置 | 为什么保留 |
|---|---|---|
| JWT 封装与校验 | `extend/utils/Jwt.php`、`JwtPayload.php`、`app/api/middleware/JwtAuth.php` | claim 结构（`uid/app_id/app_code/tenant_id`）和 101/102 返回码是前端硬契约 |
| 微信支付 / 证书 / 转账 | `app/api/service/{WechatPayService,AppWechatConfig,WechatCertService}.php`、`app/admin/controller/AppWechat.php`（550 行） | 已实现 AES-256-GCM 报错保护（`AppWechatConfig.php:203-257`）、密钥轮换 24h 兜底、证书自检、密文掩码；后台这部分是**全仓库质量最高的代码**，只需换 UI 外壳 |
| 提现打款状态机 | `app/api/service/WithdrawService.php`、`WithdrawApply.php` | 原子占位 + 逐笔结果 + "失败保持待打款可重试"（`WithdrawService.php:43-57`、`:113`）是正确设计 |
| OSS 三云 + 本地兜底 | `extend/utils/oss/` | 与 C 端上传路径绑定 |
| 短信三供应商 | `extend/utils/sms/` | 同上 |
| CMS 静态页生成 | `app/admin/service/Cms/HtmlService.php`（含文件锁、原子 rename、状态回写、失败降级） | 与 `public/<栏目>/list.html` 的 URL 结构绑定（D-012），重写要连 Nginx 一起动 |
| `AppContext` + `cd_admin_app/app_feature` | `app/admin/service/AppContext.php`、`database/20261121-patch-app-base.sql` | 多应用上下文的设计是对的，只是要用中间件 + 查询层强制执行，而不是靠人肉 `where` |
| C 端全部 `app/api` | 36 控制器 / 5321 行 | **本次分析的硬约束：一行不改** |

### 5.2 建议改造后保留

| 资产 | 改造点 |
|---|---|
| `cd_app_wechat_log` 的审计写法（`AppWechat::audit`） | 抽成全局审计中间件：`before/after` 快照、`app_id`、管理员 ID、IP、trace_id |
| `AppContext::featureEnabled()` | 保留语义，改为在路由/权限层统一拦截，并在菜单与按钮上同时生效（现在只影响菜单和控制器入口，见 `Base.php:161-167` vs `Admin.php:82-87`） |
| `AdminCrud` 的元数据思想 | 保留"声明式表/字段/搜索/导出"，但换成"资源定义 + QueryObject + 策略"，并生成 OpenAPI |
| `File`/`Upload` 的哈希去重 | 保留逻辑，补 `UNIQUE(app_id, hash)` 与元数据列 |
| `cd_node` 菜单树 | 保留表，补 `val` 唯一 + 自动从路由生成节点（当前 280 个节点靠 5 个 SQL 手工维护） |
| `Biz` 控制器 | 它其实是"通用只读列表"的雏形（`Biz.php:16-29` 白名单 + `idField` 映射），可升级为统一的只读查询资源 |

### 5.3 建议重写 / 删除

| 资产 | 原因 |
|---|---|
| `AdminCrud` 的 11 个动作实现 | 无验证、无事务、无权限、无审计、字段映射耦合视图（§4.2） |
| 104 个内联 Vue 模板 + 43 个组件目录 | 与 `$fieldMap` 强耦合；无法复用为 API 客户端；无 TypeScript、无构建、无测试 |
| `Base.php` 的 `config/auth/getNodes` | 旧 xhadmin 授权入口，与 `Role/Node` 并存且无事务（`Base.php:28-149`） |
| `Extend / Field / FormData` + 6 个 DDL 中间件 | 动态建表能力与迁移体系冲突，且是注入面（P-15） |
| `org/Category|Page|PageHtml|Pinyin`、`xhadmin/CommonService` | 与 `sucai_cat.path`、`AdminCrud` 分页重复 |
| `Dashboard` / `Workbench` 的聚合实现 | 14 次 `count(*)`（`Dashboard.php:24-44`）、内存合并（P-12）；重写为预聚合表/物化视图 |

---

## 6. 非功能维度

### 6.1 安全

| 项 | 现状 | 证据 | 风险等级 |
|---|---|---|---|
| 后台认证 | Session + 无密钥 `sha1` 签名 + 无 CSRF + Cookie 无 HttpOnly/Secure | `Admin.php:31-36`、`app/common.php:47-56`、`config/cookie.php:13-15` | 高 |
| 密码存储 | `md5(pwd + 固定盐)`，盐默认值写在仓库 | `Login.php:52`、`config/my.php:22` | 高 |
| 登录防护 | 无失败计数/锁定/2FA；验证码可被 `.env` 关闭 | `Login.php:24-47`、`my.php:24` | 中 |
| DDL 注入 | `table_name`/`field` 未白名单直接进 SQL | `SetTable.php:24-32`、`SetField.php:38`、`UpTable.php:27`、`DeleteMenu.php:27` | 高（需登录 + 有节点，但 P-02 削弱） |
| 后台权限绕过 | `FormData` 整控制器豁免；非超管"只读" | `Admin.php:45` | 高 |
| 上传 | 扩展名/大小来自 `cd_config`（`file_type/file_size`），而读配置不分应用（P-14）；本地落 `public/uploads` | `Upload.php:33-40`、`Admin.php:53` | 中高 |
| 密钥 | JWT 只从 `.env`（正确）；数据库密码有硬编码兜底 `6yhn7ujm` | `config/database.php:31` | 中（若 `.env` 缺失即用默认值连接） |
| 支付模拟 | `mockPay` 仅 `app()->isDebug()` 时可用 | `AppWechatConfig.php:278-282` | 低（设计正确，依赖 APP_DEBUG 不误开） |
| 错误回显 | 生产默认关闭 `show_error_msg` | `config/app.php:45` | 低 |
| 敏感信息 | `cd_log` 会存手机号/收款账号；`DoLog` 只过滤 `password` 键 | `DoLog.php:26-31` | 中高 |

### 6.2 审计

- 已在 §3.5 / P-17 展开。结论：**当前审计不足以支撑"谁在什么时候改了什么"**，只能回答"谁访问过某个 URL"。
- 唯一的正确样板是 `AppWechat::audit()`（写 `cd_app_wechat_log`，带动作、结果、失败原因）。
- 重建时的最小要求：`operator_id / operator_name / app_id / action / target_type / target_id / before / after / ip / ua / trace_id / created_at`，且**只追加不更新**，按应用可查。

### 6.3 并发

| 场景 | 现状 | 风险 |
|---|---|---|
| 余额/积分扣减 | `app/api/model/User.php:29` 有事务，但无条件更新（无 `lock(true)` / 无乐观锁版本号） | 并发签到/购买叠加时可能丢更新 |
| 会员额度解锁 | `cd_vip_unlock` 只有普通索引 `idx_user_sucai`（`schema.sql`） | 并发可重复解锁，消耗多次额度 |
| 提现打款 | 原子占位 + "打款中"超时才可重试（`WithdrawService.php:113` 附近） | **正确**，可作为标准 |
| 角色授权 | 先删后插无事务（`Role.php:114-129`） | 中途失败 = 权限清空 |
| CMS 静态化 | 文件锁 + 等待上限 `config('my.cms.lock_wait')=2`（`config/my.php:32`、`HtmlService.php:21-27`） | 正确；但多机部署时文件锁失效（需分布式锁） |
| 后台 CRUD | 无任何锁 | 两人同时编辑同一行，后写覆盖 |

### 6.4 文件存储

- 三套后端：本地 `public/uploads`（`Filesystem::disk('public')`，`Upload.php:70-73`）、阿里 OSS、七牛、腾讯 COS（`extend/utils/oss/`）。
- 去重：MD5 `hash` + `cd_file` 查重（`Upload.php:43-52`、`app/api/controller/Base.php:39-45`），但 `hash` 无唯一键（D-11），且去重前会 `checkFileExists()` 做一次 IO（远程 OSS 时是网络请求）。
- 删除：只允许 `public/uploads` 之下的路径（`Base.php:208-222` 用 `realpath` + 前缀比对，写得比较严谨）；但**OSS 上的文件不会删**，`cd_file` 行也不会删 → 存储只增不减。
- 缺失：宽高/时长/大小/mime/转码状态（W-07）；生命周期与引用计数（内容删除后附件成为孤儿）。

### 6.5 支付 / 提现

- 支付：APIv2 + APIv3 双份密钥、开放平台 APP 支付、H5 MWEB、小程序支付，四类 appid 分开配置（`config/my.php:123-136`、`cd_app_wechat`）。
- 回调：`SucaiOrder/notify` 是公开路由（`app/api/route/route.php:36`），验签在控制器内；`markPaid()` 用事务（`app/api/controller/SucaiOrder.php:417-440`）。
- 幂等：订单有 `uk_order_no`，回调按订单号更新；`pay_status=1` 直接返回（`SucaiOrder.php:404-406`）。
- 提现：微信商家转账；`transfer_no/transfer_status/transfer_error` 三元组 + "打款中"占位（`patch_withdraw_transfer.sql`）。
- 缺口：无退款/对账/结算单；`rebate_record` 分润只写不冲正（退款后不回收分润）；支付宝提现只能人工（`WithdrawService.php:88-92` 明确拒绝）。

### 6.6 配置加密

- **仅支付凭据加密**：`cd_app_wechat` 的 `appsecret_enc / api_key_enc / api_v3_key_enc / h5_appsecret_enc`，AES-256-GCM，密钥来自 `.env` 的 `CONFIG_ENC_KEY`（64 hex / base64 / 任意串 sha256），密文前缀 `gcm1:`，兼容明文迁移（`AppWechatConfig.php:203-257`）。
- 其他配置（JWT、短信、OSS、公众号）仍在 `config/my.php` 里以空字符串占位，真实值来自 `.env`——**这点是对的**，但 `my.php:22` 的密码盐、`config/database.php:31` 的数据库密码兜底值是硬编码的。
- 无密钥轮换流程（支付密钥有 24h prev 兜底，其他没有）；无"配置变更需二次确认"。

### 6.7 迁移与回滚

| 事实 | 证据 | 影响 |
|---|---|---|
| 无迁移版本表 | `database/` 下没有 `migrations` 表或版本清单 | 无法知道某个环境执行到哪一步 |
| 补丁靠文件名日期手工排序 | `20261121-*`、`20261211-*`…`20261216-*` 共 8 个日期批 | 新人极易漏执行；`schema.sql` 与补丁不同步（§3.1） |
| 幂等写法是好的 | `information_schema` 判定 + `PREPARE`（如 `20261214-patch-cms-publish-status.sql`）、存储过程判定（`patch_app_id.sql:43-66`） | 可重复执行，这点值得保留 |
| 回滚只有一个 | `database/20261121-rollback-app-base.sql`（只回滚两个唯一键） | 其余补丁无回滚脚本 |
| 备份靠运维脚本 | `deploy/backup-db.sh`（`--single-transaction` + gzip + 自检 + 保留 7 天） | 可用，但与代码发布无联动（无"发布前自动备份"钩子） |
| 结构探测式兼容 | `Baseconfig::appColumnReady()`、`AdminCrud::hasColumn()`、`Upload::fileColumnReady()` | 说明存在"代码已上、补丁未执行"的窗口期；虽能降级，但让结构真相更模糊 |

---

## 7. 从现状推断的"管理员需求假设"（🔶 全部为推断，未经用户确认）

> 说明：以下需求是从代码行为、表结构、注释、决策台账反推的，**不是用户已确认的需求**。重建前必须逐条与业务方确认。

| 编号 | 推断的需求 | 推断依据 | 现有能力缺口 |
|---|---|---|---|
| 🔶R-01 | 需要"多品牌/多应用"运营：一套后台管多个站点/小程序，账号按应用授权 | `cd_app` 家族 6 张表、`AppContext`、`cd_admin_app`、`cd_app_feature`、`App/switch`、顶部应用切换 | 隔离不彻底（CMS 4 表 + `uk_openid`）；配置口径混乱（P-14） |
| 🔶R-02 | 需要"内容运营工作台"：一屏看新建/待发布/最近编辑，能跨素材与文章搜索 | `Workbench.php` 整个文件；`blocks/search` 命名；`BLOCK_LIMIT=8` | 只读、不可分页、无待办、无审核、无排期（§3.7） |
| 🔶R-03 | 需要"审核"：创作者申请、推广员申请、提现、举报都要人工过 | `AuthorApply::verify`、`SpreadApply::verify`、`WithdrawApply::approveRequest`、`SucaiReport.status` | 只有状态位，无审核意见/审核人/审核时间；无审核队列页；非超管无权限（P-01） |
| 🔶R-04 | 需要"内容分发到多端"：小程序（JSON）+ H5/CMS（静态 HTML） | `app/index` 模板 + `HtmlService` 静态化 + `cd_miniprogram` 配置 | 两套内容模型；发布状态靠派生；无"一键多端" |
| 🔶R-05 | 需要"经营看板"：用户/素材/订单/GMV/提现/分润 | `Dashboard.php:24-44` 的 14 个指标、`Index::mainData()`、`TenantDataPanel` | 全表 `count(*)`，无时间维度、无同比环比、无导出 |
| 🔶R-06 | 需要"素材库"：按分组管理上传文件、复用、移动 | `File/FileCat/Uploadconfig`、`cd_file.file_cat_id`（P）、`File::moveFile` | 无媒体元数据、无引用关系、无去重唯一键 |
| 🔶R-07 | 需要"会员与卡密"运营：发卡、批量生成、手动改会员 | `VipCard::batchAdd`、`User::resetPwd`、`UserUpgrade` | 不能给用户改余额/积分/会员到期；无操作留痕 |
| 🔶R-08 | 需要"分销/提现"闭环：分润规则可配、提现可打款可重试 | `config('my.distri')`、`cd_rebate_record`、`WithdrawService` | 退款不冲正分润；无结算单；支付宝人工 |
| 🔶R-09 | 需要"按应用切换功能模块"（不同应用卖不同东西） | `cd_app_feature` + `feature.php` 的 52 条映射 + 菜单 `feature_key` 过滤 | 开关只挡控制器入口和菜单，**不挡 API**；`Workbench/Biz/User` 未登记 = 永远开启 |
| 🔶R-10 | 需要"低代码/自定义表单"（运营自助加字段） | `cd_extend`、`cd_field`、`FormData`、6 个 DDL 中间件 | 与迁移体系冲突、注入面、无权限校验（P-02/P-15） |
| 🔶R-11 | 需要"多租户"（SaaS 转售） | `cd_tenant` 表、`Tenant` 控制器、`tenant_id` 遍布全表 | `tenant_id` 写死 1（`AppService` 默认、`Baseconfig.php:50`），无租户隔离代码 |
| 🔶R-12 | 需要"操作可追溯"（谁改了什么） | `cd_log`、`LoginLog`、`cd_app_wechat_log` | 审计字段不足（§6.2） |

**结论性判断（推断）**：现有后台实际服务的是"1 个超管 + 少量运营"的团队规模；一旦要交给非超管运营使用（P-01）、要做多应用内容隔离（P-13）、要做审核流（🔶R-03），当前架构就会持续产生"权限补丁"和"手工 SQL"。这正是"重建"的真实动因，而不是技术栈老旧。

---

## 8. 如果重做 admin 后端：三种选项与工作量

> 约束前提（三种方案都成立）：`app/api` 不动、`ZWXC-Star` 不动、`cd_*` 数据不丢、CMS 静态页 URL 不变。
> 工作量用"等级 + 影响面"表达（S/M/L/XL），不换算日历工期；具体排期取决于团队人数与前端是否同步重做。

### 选项 A：保留 ThinkPHP 6，admin 改成 API-first + 独立 SPA（推荐候选）

**做法**
1. 新增 `app/adminapi`（或 `app/admin/api` 命名空间），只输出 JSON；用显式路由集中声明全部资源（消灭"默认解析 + URL 字符串鉴权"）。
2. 用"资源定义"替代 `AdminCrud`：`Resource`（表/字段/类型/可搜索/可排序/可导出）+ `QueryObject`（过滤 DSL）+ `Policy`（动作权限）+ `Audit`（前后快照）。
3. 权限点从路由自动生成并同步 `cd_node`，动作级（`sucai.publish`、`withdraw.approve`）而不是 URL 字符串。
4. 前端换 Vue3 + Element Plus（或 React + AntD）独立工程，走 `/adminapi`，与 `app/api` 的 JWT 体系解耦（后台仍用 Session 或换短 JWT + Refresh）。
5. 横切能力一次做对：CSRF、Cookie 安全项、密码 `password_hash`、登录限流、统一错误码、审计中间件、事务模板。
6. 把 `Cms.DoHtml`、`WithdrawService`、`AppWechat` 作为"领域服务"保留，只换外壳。

**影响面**：admin 控制器 7668 行重写；104 个视图 / 681 个 JS 全部替换；`AdminCrud` 废弃；`cd_node/access/role` 需要迁移到新权限模型。

**工作量：L**（后端 L、前端 XL、数据迁移 M）

**优点**：C 端零风险；可以逐域迁移（新旧 admin 并存），风险可控；保留 TP6 的运维习惯与 `deploy/` 脚本。
**缺点**：ThinkPHP 生态的 API 工具链弱（无成熟 Admin Generator），资源层要自己写；两套前端（后台 SPA + 小程序）并存，团队要维护两套构建。

### 选项 B：原地绞杀（Strangler），不换技术栈、不换前端框架

**做法**（按批次，每批可独立上线）
1. **B1 横切**：加 CSRF、Cookie 安全项、`password_hash`、登录限流、统一错误码中间件、审计中间件（覆盖所有 POST）、权限点自动注册（从控制器反射生成 `cd_node`）。
2. **B2 查询层**：`AdminCrud` 内部替换为 `QueryObject`（排序/筛选字段白名单、`count` 优化、游标分页），视图不变。
3. **B3 事务与校验**：给 `add/update/batupdate/delete` 加事务模板 + `Validate` 规则表（按资源声明）；`Role::saveAccess`、`Base::auth` 补事务。
4. **B4 域迁移**：按 §2 的域逐个重写控制器（先"提现/订单/审核"这类高风险域，再"内容/CMS"这类高频域），视图逐步换成轻量组件（可保留 Element UI）。
5. **B5 数据补齐**：`cd_content.app_id`、`uk_app_openid`、`cd_access` 唯一键、`cd_file(app_id,hash)` 唯一键、`cd_topic_sucai.sort`、媒体元数据列、余额台账表。

**影响面**：约 45 个 CRUD 子类逐步瘦身；`Admin.php` 鉴权重写；数据库 6~8 个补丁。

**工作量：M**（后端 M、前端 S/M、数据 M）

**优点**：每一步都能上线验证；不动 C 端、不动 URL、不打断运营；风险最低。
**缺点**：`$fieldMap`、内联 Vue、104 个模板这些"历史耦合"会长期存在；最终形态仍是"修补过的 xhadmin"，天花板明显；跨应用隔离仍需逐处 `where`（除非引入全局 scope 中间件）。

### 选项 C：换框架重写后台，`app/api` 挂兼容层

**做法**
1. 新后台（Laravel 11 + Filament / Symfony + EasyAdmin / NestJS + React-Admin，任选）独立部署，Nginx 按路径分流：`/admin` → 新服务，`/api` → 旧 TP6。
2. 新后台直连同一个 MySQL（`cd_` 前缀），用迁移工具接管表结构（先"基线化"当前结构，见 §3.1）。
3. 领域服务（支付/提现/静态化）以 HTTP 或命令行方式复用旧实现，避免重写高风险逻辑。
4. 数据双写期：新后台写、旧后台只读；灰度切换。

**影响面**：全新代码库 + CI/CD + 监控；两套运行时；`cd_*` 结构成为唯一契约。

**工作量：XL**（后端 XL、前端 L、运维 L、数据 L）

**优点**：一步到位拿到现代 Admin 生态（资源管理、策略、队列、审计、测试）；摆脱 xhadmin 血统。
**缺点**：双运行时运维成本；C 端兼容层长期存在（两套 ORM 对同一张表的理解可能分叉）；团队要同时会两套技术栈；迁移期任何表结构变更都要保证两边兼容。

### 8.4 选择判据（不替用户拍板）

| 如果… | 更合适的选项 |
|---|---|
| 目标是"让非超管运营能真正干活"、"补审核流"、"内容隔离" | **B**（先把横切做对，成本最低，2~3 批可见效） |
| 目标是"后台长期产品化、要交给多人长期迭代、要摆脱代码生成器痕迹" | **A** |
| 团队已有 Laravel/NestJS 经验，且愿意并行维护 6 个月以上 | **C** |
| 只想"修 bug、不加功能" | 连 B 都不必，按 §4.2 的 P-01/P-14/P-15/D-02/D-03 做定点修复即可 |

### 8.5 三个方案都必须先做的"前置动作"（与方案无关）

1. **结构基线化**：把 `schema.sql + schema_p2 + patch_cms_tables + patch_app_* + patch_missing_tables + patch_app_id + patch_app_scope` 合并成一份可重复执行的 `schema_baseline.sql`，并引入 `schema_migrations` 表记录已执行批次。
2. **补三个数据缺口**（否则任何新后台都会继承同样的坑）：`cd_user.uk_app_openid`、余额台账表、订单业务唯一键 `(app_id, user_id, sucai_id, pay_status)`。
3. **给 `cd_content` 补 `app_id` 或正式声明"CMS 全局"**，并写进决策台账。
4. **冻结 `Field/Extend/FormData` 的 DDL 能力**（至少加白名单），再谈重建。
5. **把 280 个 `cd_node` 节点与真实控制器动作对齐**（当前缺口是 P-01 的根因），或直接改为自动生成。

---

## 附录 A：验证命令与输出（可复现）

> 均在临时 worktree `/tmp/sw-master`（`origin/master` @ `eeaa811`）执行，只读。

### A-1 代码规模

```bash
$ cd xcwk-server && find app extend config -name "*.php" | xargs wc -l | tail -1
 23285 total
$ wc -l app/admin/controller/*.php | tail -1        # 不含 Cms/
  6590 total
$ wc -l app/admin/controller/Cms/*.php | tail -1
 1078 total
$ wc -l app/admin/service/*.php app/admin/service/Cms/*.php | tail -1
  3089 total
$ wc -l app/api/controller/*.php | tail -1
  5321 total
$ wc -l app/api/service/*.php | tail -1
  2281 total
$ find app/admin/view -name "*.html" | xargs wc -l | tail -1
 25669 total
```

### A-2 控制器与视图

```bash
$ ls app/admin/controller/*.php | wc -l          # 含 Admin/AdminCrud/Error
61
$ ls app/admin/controller/Cms/*.php              # 其中 access.php/config.php 是菜单数组，不是控制器
access.php  Catagory.php  config.php  Content.php  DoHtml.php  Frament.php  Position.php
$ find app/admin/view -name "*.html" | wc -l
104
$ ls public/components/admin | wc -l
43
$ find public -name "*.js" | wc -l
681
$ du -sh public/static
39M public/static
```

### A-3 继承关系 / 动作数 / 直接 DB 调用 / 路由数

```bash
$ grep -l "extends AdminCrud" app/admin/controller/*.php | wc -l
45
$ grep -l "extends Admin\b" app/admin/controller/*.php | wc -l
14
$ grep -o "Db::name(\|db(" app/admin/controller/*.php app/admin/controller/Cms/*.php | wc -l
236
$ grep -o "Db::name(\|db(" app/api/controller/*.php | wc -l
212
$ grep -l "Service::" app/admin/controller/*.php | wc -l
9
# app/api/route/route.php 的 $public / $auth 数组元素数
40 63
# openapi.yaml 的 path 数
103
```

### A-4 表数量与 app_id 覆盖

```bash
$ grep -c "CREATE TABLE" database/schema.sql
34
# 全量合并后（含注释掉的备份表）
$ grep -ho "CREATE TABLE\( IF NOT EXISTS\)\? \`\?[a-z_]*\`\?" database/*.sql database/*.php \
  | sed -E 's/.*`([a-z_]+)`.*/\1/' | sort -u | wc -l
61
$ grep -n "CALL \`bxb_patch_app_id\`" database/patch_app_id.sql | wc -l
30
$ grep -n "CALL \`bxb_app_scope_add_col\`" database/20261121-patch-app-scope.sql
CALL `bxb_app_scope_add_col`('cd_file');
CALL `bxb_app_scope_add_col`('cd_mini_upload');
CALL `bxb_app_scope_add_col`('cd_doc_icon');
CALL `bxb_app_scope_add_col`('cd_sucai_type');
CALL `bxb_app_scope_add_col`('cd_sucai_report_type');
CALL `bxb_app_scope_add_col`('cd_topic_sucai');
$ grep -n "uk_openid\|uk_app_openid" database/*.sql
schema.sql:47:  UNIQUE KEY `uk_openid` (`openid`),
20261121-patch-app-base.sql:6:-- 不含 cd_user 唯一键（uk_openid → uk_app_openid）：该项由 B3/#22 与
```

### A-5 事务使用

```bash
$ grep -rn "Db::transaction" app | wc -l
8
$ grep -rn "Db::transaction" app | cut -d: -f1 | sort | uniq -c
# app/api/controller/WithdrawApply.php:78   ScoreOrder.php:44   SucaiOrder.php:423
# app/api/controller/TopicOrder.php:94      VipOrder.php:117    Vip.php:97
# app/api/controller/User.php:736           app/api/model/User.php:29
$ grep -rn "Db::startTrans" app
app/admin/controller/AppWechat.php:192
app/admin/controller/AppWechat.php:263
app/admin/controller/AppWechat.php:324
# → 全部 8 处事务都在 C 端/支付配置；admin 的 AdminCrud 写路径 0 处
```

### A-6 权限节点

```bash
$ grep -ho "'admin/[A-Za-z.]*/[A-Za-z_]*'" database/*.sql | tr -d "'" | sort -u | wc -l
280
$ grep -ho "'admin/[A-Za-z.]*/[A-Za-z_]*'" database/*.sql | tr -d "'" | sort -u \
  | awk -F/ '{print $2}' | sort | uniq -c | sort -rn | head -8
      9 MiniUpload
      6 WithdrawApply
      6 VipUnlock
      6 VipOrder
      6 VipCard
      6 Vip
      6 ViewLog
      6 UserUpgrade
$ grep "^admin/Sucai/" /tmp/nodes.txt
admin/Sucai/add
admin/Sucai/delete
admin/Sucai/detail
admin/Sucai/dumpdata
admin/Sucai/index
admin/Sucai/update
# → 无 updateExt / batupdate / getFieldList / sucaiUp / copySucai
```

### A-7 CSRF / 密码 / 硬编码凭据

```bash
$ grep -rn "_token\|csrf\|CSRF" app/admin config | wc -l
1     # 唯一命中是视图里的文本，不是防护
$ grep -n "md5(" app/admin/controller/*.php | wc -l
4     # Login.php:52、Base.php:59、Base.php:80、Tenant.php:44
$ sed -n 29,32p config/database.php
'username' => Env::get('database.username', 'root'),
'password' => Env::get('database.password', '6yhn7ujm'),
'hostport' => Env::get('database.hostport', '3306'),
$ sed -n 12,16p config/cookie.php
'secure'    => false,
'httponly'  => false,
```

### A-8 DDL 中间件

```bash
$ grep -n "execute\|ALTER TABLE\|CREATE TABLE\|DROP TABLE" app/admin/middleware/*.php
SetTable.php:25:  $sql=" CREATE TABLE IF NOT EXISTS `".config('database.connections.mysql.prefix').config('my.create_table_pre').$data['table_name']...
SetTable.php:36:  $sql = "ALTER TABLE ... { $data['table_name'] } ADD content_id ..."
UpTable.php:27:   $sql="ALTER TABLE ... RENAME TO ...".$data['table_name'];
SetField.php:38:  $sql="ALTER TABLE ... {$info['table_name']} ADD ".$data['field']." ..."
UpField.php:40:   $sql="ALTER TABLE ... CHANGE {$fieldInfo['field']} {$data['field']} ..."
DeleteField.php:28:$sql = 'ALTER TABLE ... DROP '.$v;
DeleteMenu.php:27: db()->execute('DROP TABLE if exists ...'.$extendInfo['table_name']);
```

---

## 附录 B：本文未覆盖 / 需要用户确认的点

1. **生产库真实结构**：本文以仓库脚本为准。生产可能已有人工 `ALTER`（例如 P-01 提到"生产库里另有人工补节点"的可能性）。**重建前必须导一份 `SHOW CREATE TABLE` 与仓库脚本比对**。
2. **`app/api` 的 103 条契约是否全部在用**：`openapi.yaml` 是契约文件，但无法从代码判断哪些接口已被 `ZWXC-Star` 下线。废弃接口的清理空间需要前端配合确认。
3. **`cd_tenant` 是否真的启用**：`tenant_id` 写死 1、无租户隔离代码，无法从仓库判断是"历史遗留"还是"待启用"。
4. **CMS 是否要按应用隔离**：这是产品决策，不是技术决策（影响 `cd_content/catagory/position/frament` 四张表的改造方式与所有 CMS URL）。
5. **后台用户规模与角色划分**：P-01 的修复方式（补节点 vs 自动生成 vs 动作级权限）取决于实际有几个运营角色、是否需要"只读运营/审核员/财务"分离。
6. **是否允许引入新运行时**（方案 C 的前提）：涉及 `deploy/` 与生产 Nginx，按团队规则必须先经用户同意。

---

*本报告基于只读分析，未修改仓库任何文件，未连接数据库，未部署，未 commit。*
