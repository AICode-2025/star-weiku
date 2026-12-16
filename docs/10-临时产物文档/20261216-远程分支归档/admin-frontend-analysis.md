# 星辰微库管理后台前端深度分析（只读）

- 仓库：`star-weiku`，分支 `master`，HEAD `eeaa811`（2026-12-16）
- 分析对象：`xcwk-server/app/admin`（后台控制器 / 视图）、`xcwk-server/public/assets`、`xcwk-server/public/components`、`xcwk-server/database/menu_p4.sql`
- 分析方式：git worktree 只读检出 + 静态阅读 + 脚本统计；未改代码、未部署、未 commit
- 验证限制：本次分析沙箱无 `php`、`composer`、`vendor/`，无法启动后台做运行时复验；以下“失效/不一致”结论均基于静态调用链与路由约定，建议重建前按附录 A 的命令复核一次
- 硬约束：C 端 `ZWXC-Star` 不在本次改动范围，本文只讨论管理后台

---

## 0. 结论摘要

1. **管理后台不是现代前端工程，也不是编译产物**：它是 ThinkPHP 6 服务端渲染的 104 个 `.html` 模板 + 浏览器直接执行的 153 个组件 JS（约 2.5 万行），依赖本仓库内的 Vue 2 / Element UI / jQuery UMD 文件，没有 `package.json`、没有构建、没有 TypeScript、没有 ESLint、没有测试。`xcwk-server` 下唯一的 `package.json` 在 `tools/miniprogram-ci`，与后台无关。
2. **实际存在两套后台 UI 技术栈**：57 个视图继承 Element UI 外壳 `common/container`，34 个视图仍继承 Bootstrap 3 + layui + UEditor 的 `common/_container`；后者还靠一段 100 多行的内联脚本补侧边栏。这不是“统一后台”，而是“迁移到一半的双栈后台”。
3. **Vue 2.6.14 dev 版 + Element UI 2.15.6 + axios 0.21.1 + jQuery 3.6.0**，全部以未压缩/半压缩静态文件形式入库；`public/assets` 28 MB、`public/static` 39 MB。每个页面平均加载 3 个脚本，素材页 12 个，首页/工作台另加载 972 KB 的 ECharts。
4. **菜单是数据库驱动的，权限却在前端硬编码且格式写错**：菜单来自 `cd_node`（53 个种子叶子页 + `AppWechat` 补丁页，约 54 个可见页面；203 个操作节点）。Vue 页面用 `/admin/Sucai/add.html` 去比对登录快照里的 `admin/Sucai/add`，`checkPermission()` 永远不相等；结果是**非超管看不到任何新增/修改/删除按钮**（服务端仍然会拦，安全没破，但可用性破了）。
5. **模板复刻痕迹明显，且前后端契约已经漂移**：47 个文件保留 xhadmin 2016-2019 版权头；153 个 CRUD 组件 JS 中 10 行块重复率 29.3%。21 个列表模板还在读 `scope.row.user.nickname`，而后端 `AdminCrud` 已改成 flat join 返回 `nickname`，这些页面会显示“已删除”/空白；素材页展开行直接解引用 `props.row.sucaitype`，该键后端根本不返回，展开即可能渲染报错。
6. **至少 6 组前后端接口名对不上**：静态页生成 `createIndex/createList/createDetail` vs 控制器 `doIndex/doList/doView`；CMS 动态字段 `getExtend` vs `getExtends`；素材导入 `Sucai/importData`、卡密导入 `VipCard/importData`、素材作者选择 `Sucai/getVirtualAuthorId` 在控制器中不存在。静态页生成是 CMS 的核心动作，当前页面按钮实际不可用。
7. **“内容运营工作台”只完成了只读展示**：首页嵌入了 `Workbench` 的新建/最近编辑/待发布三块和跨源标题检索，但没有队列认领、批量审核、定时发布、跨端预览、版本对比、质量检查、操作撤销；`Index/getNotice` 永远返回 0 条公告。
8. **多应用上下文已经进代码，但没有应用管理界面**：`AppContext` 支持应用授权、应用切换、按应用功能开关、业务表 `app_id` 隔离；`App.php` 只有 `index`/`switch`，没有应用新建/编辑/域名/授权页面；CMS 内容没有 `app_id`，被当作“全局内容”，素材却按应用隔离。重建时必须先决定这个产品模型。
9. **重建不建议直接“Vue 2 原地重构”**：原地改能修 bug，但保留双栈、无构建、无类型、无测试、URL 即权限的结构性问题。建议保留 ThinkPHP 业务层，新建同源 `/admin-next/` 的 Vue 3 + Vite + TS + Pinia SPA，先做“内容运营”与“审核”两条主线，按模块灰度，旧后台原样保留可回滚。
10. **最大工作量不在页面，而在契约与权限**：页面只有约 54 个，但返回结构有 `data.data.data`、`data.list`、`status:'00'` 等多种形态；权限是“登录快照 + URL 字符串”，没有数据范围、没有审批额度、没有应用级角色。重建必须同步做契约层和权限模型，否则只是把旧问题换一套皮肤。

---

## 1. 工程结构

### 1.1 管理后台源码到底在哪

管理后台前端没有独立目录，也没有独立工程，源码分散在三处：

| 位置 | 内容 | 性质 |
|---|---|---|
| `xcwk-server/app/admin/controller/` | 61 个顶层控制器、69 个 PHP 文件（含 `Cms/` 子命名空间） | 服务端业务 + 页面渲染 + JSON 接口 |
| `xcwk-server/app/admin/view/` | 104 个 `.html`，25,669 行 | ThinkPHP 模板，页面主体 |
| `xcwk-server/public/components/admin/` | 153 个组件 JS，25,129 行，43 个页面目录 | 浏览器直接执行的 Vue 2 组件 |
| `xcwk-server/public/components/base.component.js` | 2,321 行，19 个全局组件 | 后台公共组件库 |
| `xcwk-server/public/assets/` | Vue / Element / jQuery / ECharts / xlsx / treeselect / 编辑器 | 第三方 UMD 静态库，直接入库 |
| `xcwk-server/public/static/` | 39 MB，Bootstrap 3 / layui / UEditor / webuploader / 老主题 | 遗留后台资产 |

**判断：这是“服务端模板 + 浏览器直跑 ES5”的源码，不是编译产物。** 但它也不是可构建的前端工程：没有模块打包、没有依赖声明、没有构建配置。改页面就是直接改 `.html` / `.js`，改完刷新浏览器。**“没有前端工程”本身就是重建的关键事实**，不是细枝末节。

### 1.2 入口与请求路径

- 后台入口：`/admin/Login/index.html`（`xcwk-server/config/app.php:19` 默认应用 `admin`；`config/route.php` 的 `url_html_suffix='html'`）。
- 登录后：`/admin/Index/index` 按角色跳 `Index/main`（超管）或 `Index/normal`（非超管），见 `app/admin/controller/Index.php:26-31`。
- 页面 URL 形如 `/admin/Sucai/index.html`；控制器/方法由 ThinkPHP 约定路由解析，仅 `Extend`/`Field` 有 6 条显式路由（`app/admin/route/route.php:14-21`）。
- 同一 URL 双语义：GET 渲染页面，POST 返回 JSON 列表。例：`AdminCrud::index()` 在 `app/admin/controller/AdminCrud.php:84-92` 判断 `isPost()`。
- 登录页把 `base_url = '/admin'` 写死（`app/admin/view/login/index.html:71`），部署到子目录/独立域名时需要改这里。

### 1.3 版本与依赖清单

| 依赖 | 版本/形态 | 证据 |
|---|---|---|
| Vue | 2.6.14，未压缩开发版（344 KB） | `public/assets/element/vue.js:2` |
| Element UI | 2.15.6 | `public/assets/element/index.js` 内 `version:"2.15.6"`；同目录另有未使用的 `index.full.js` 651 KB |
| axios | 0.21.1 | `public/assets/js/axios.min.js:1` |
| jQuery（新壳） | 3.6.0 | `public/assets/libs/jquery/jquery.min.js:1` |
| jQuery（遗留/附带） | 1.11.1、2.1.4 | `public/assets/element/jquery.min.js:1`；`app/admin/view/common/_container.html:17` 引 `static/js/jquery.min.js?v=2.1.4` |
| metisMenu | 3.0.6 | `public/assets/libs/metismenu/metisMenu.min.js:1` |
| vue-treeselect | 0.4.0 | `public/assets/libs/treeselect/vue-treeselect.umd.min.js:1` |
| SheetJS xlsx | 未标版本，前端导出用 | `public/assets/libs/xlsx/xlsx.core.min.js:1` |
| ECharts | `echarts-all.js` 972 KB | `public/assets/js/echarts-all.js:1` |
| 富文本 | WangEditor、tinymce、EditorMd、UEditor（遗留） | `public/components/base.component.js:1306/1389/1465`；`app/admin/view/common/_container.html:27-30` |
| 后端 | ThinkPHP 6.0.16，PHP `>=7.1`（项目目标 PHP 8.2） | `xcwk-server/composer.json:20-33` |

补充事实：

- `public/assets` 28 MB、`public/components` 1.3 MB、`public/static` 39 MB（`du -sh`）。
- 后台所有页面共引用 151 个不同的 `<script src>`。
- 没有 `package.json` / `package-lock.json` / `yarn.lock`；`xcwk-server` 只有 `composer.lock`，且 `vendor/` 不在仓库。
- 本次分析环境 `php`、`composer` 均不存在（`php -v`、`composer --version` 报 command not found），Node 22.23.4 可用，但 Node 对当前后台没有用。

### 1.4 能否本地构建/运行

**当前后台没有“构建”这一步。** 正确说法是：

1. 后端运行：`composer install` → 建库/导入 SQL → 自建 `.env` → `php think run -H 127.0.0.1 -p 8899`（仓库不含 `vendor` 与 `.env`）。
2. 后台前端：PHP 渲染模板，浏览器直接加载 `public/assets`、`public/components`，**不需要 npm build**。
3. 因此“本地构建失败”不会以编译错误形式出现，只会以运行时 404/500/JS 报错出现；当前代码里已经存在这类错误（见 3.10）。
4. 对重建而言，这一点很关键：**没有构建就没有静态检查、没有依赖锁定、没有产物校验、没有 CI 门禁**。新建 SPA 后才会第一次拥有这些能力。

### 1.5 双 UI 栈

| 外壳 | 使用页面数 | 技术 | 证据 |
|---|---:|---|---|
| `common/container.html` | 57 | Element UI + metisMenu + 新 Skote 风格 CSS | `app/admin/view/common/container.html:6-17`、`:199-379` |
| `common/_container.html` | 34 | Bootstrap 3 + layui + UEditor + Feng/BSTable | `app/admin/view/common/_container.html:7-31` |

`_container` 里还有一段“历史页面整页打开时补左侧菜单 + 顶部条”的内联脚本（`app/admin/view/common/_container.html:80` 起），说明旧页面是在新壳里被迫嵌入的。新壳左侧菜单 200px、内容区 `margin-left:200px` 也是内联写死（`container.html:18-29`）。

可达的遗留页面主要是：节点管理、扩展模型、字段管理、表单数据（`Node/index`、`Extend/index`、`Field/index`、`FormData/index`）。`role/add.html`、`cms/catagory/add.html`、`cms/content/info.html`、`base/auth.html` 等虽然还在仓库，但新页面已改用 Element 弹窗组件，属于**死模板**。

---

## 2. 页面与功能清单

### 2.1 菜单、路由、权限实现

- 菜单数据表：`cd_node(id,title,val,pid,sortid,status,is_menu,icon)`（`database/schema.sql:602-613`），后续补丁增加 `feature_key`。
- 菜单接口：`Base::getMenu()` 读 `cd_node`，按 `status=1`、应用功能开关、角色 `access` 过滤，递归生成树（`app/admin/controller/Base.php:155-176`、`:228-261`、`:287-313`）。
- 前端菜单：`left.html` 用 `axios.post('/Base/getMenu')` 拿 JSON，**字符串拼接 HTML** 后交给 jQuery metisMenu（`app/admin/view/common/left.html:27-60`）。只硬编码了 3 层，第四层会被丢掉（`left.html:31-52`）。
- 面包屑：菜单 JSON 存 `sessionStorage`，顶部再解析一次（`container.html:243-273`）。
- 服务端鉴权：`Admin::initialize()` 校验 `session('admin_sign')`，非超管按 `admin/Controller/action` 比对 `session('admin.nodes')`（`app/admin/controller/Admin.php:26-49`）。
- 权限快照：登录时把 `cd_access.purviewval` 读进 session（`app/admin/controller/Login.php:66-72`）；改角色/节点后必须重新登录才生效。
- 超管：`role_id=1` 全量放行（`Admin.php:45`、`common.js:144`）。
- 应用上下文：登录时写 `session('admin_app')`，含可访问应用、当前应用、是否超管（`app/admin/service/AppContext.php:103-140`）；`Admin::initAppContext()` 依次校验应用权、伪造 `app_id`、功能开关（`Admin.php:61-88`）。

**结论：菜单不是硬编码，是 DB 驱动；但“权限键 = URL”是硬约束，按钮权限又在前端按另一套 URL 格式硬编码，导致两套规则打架。**

### 2.2 页面总表（按菜单）

> 说明：以下 54 个页面来自种子菜单 53 个叶子（`menu_p4.sql` + CMS 补丁）加 `AppWechat` 补丁菜单。`ScoreRecord`、`Dashboard`、`Biz`、`TopicSucai` 等不在种子菜单内，单列在 2.5。

#### A. 首页与系统

| 菜单 / 路由 | 用途 | 后端 / 表 | 关键操作与现状 |
|---|---|---|---|
| 数据总览 `Index/main` | 超管首页 | `Index.php` + `Workbench.php`；多表聚合 | 4 张统计卡、2 张 ECharts 趋势、工作台三块、跨源标题检索、检查更新；公告接口恒空 |
| 管理员 `Adminuser/index` | 后台账号 | `Adminuser.php` / `cd_admin_user` | 列表、增改、重置密码、状态开关；无应用授权编辑 UI |
| 角色管理 `Role/index` | 角色与授权树 | `Role.php` / `cd_role`、`cd_access` | 角色增改删、授权树勾选；父角色概念只残留在遗留授权页，基础 `cd_role` 无 `pid` 列，登录只取单角色 |
| 节点管理 `Node/index` | 菜单/权限节点 | `Node.php` / `cd_node` | 遗留 Bootstrap 表格、弹窗表单、`val` 唯一校验；可改菜单 |
| 操作日志 `Log/index` | 请求日志 | `Log.php` / `cd_log` | 列表、详情、删除、导出；只记录非 `index` 的 AJAX |
| 基础配置 `Baseconfig/index` | 站点/上传/存储配置 | `Baseconfig.php` / `cd_config` | 多 Tab 表单、站点信息、上传、OSS/COS/七牛、文档预览 |
| 小程序配置 `MiniProgram/index` | 小程序基础/推广/模板 | `MiniProgram.php` / `cd_miniprogram` | 多 Tab 配置、页面模板入口 |
| 应用支付配置 `AppWechat/index` | 按应用配微信支付 | `AppWechat.php` / `cd_app_wechat` | 凭据表单（掩码）、证书/私钥/p12 上传、自检、密钥回滚、审计日志 |
| 页面模板 `Template/index` | 小程序页面模板 | `Template.php` / `cd_template` | 增改删、示例图/组图预览 |
| 上传配置 `Uploadconfig/index` | 上传策略 | `Uploadconfig.php` / `cd_upload_config` | 增改删、缩略图/覆盖/缩放 |
| 文件库 `File/index` | 图片素材库 | `File.php` / `cd_file` | 按分组 Tab、上传图片、批量删除、移动分组、新建分组；**只面向图片** |
| 文件分组 `FileCat/index` | 文件分组 | `FileCat.php` / `cd_file_cat` | 增改删 |
| 小程序版本 `MiniUpload/index` | 小程序 CI 上传 | `MiniUpload.php` / `cd_mini_upload` | 上传代码、保存密钥、版本列表/删除 |
| 系统更新 `SysUpdate/index` | 升级包 | `SysUpdate.php` / `cd_sys_update` | 列表、删除；首页检查更新恒返回 204 |
| 租户管理 `Tenant/index` | 租户账号 | `Tenant.php` / `cd_tenant` | 增改、重置密码、软删/恢复、访问量统计 |
| 租户数据 `TenantDataPanel/index` | 租户访问看板 | `TenantDataPanel.php` / `cd_view_log` | 租户数、访问量、近 15 天趋势 |

#### B. 内容（素材 + CMS）

| 菜单 / 路由 | 用途 | 后端 / 表 | 关键操作与现状 |
|---|---|---|---|
| 素材列表 `Sucai/index` | 核心内容库 | `Sucai.php` / `cd_sucai` | 列表、筛选、展开详情、上下架、置顶、价格、VIP 专属、视频/音频/文档/网盘、批量改视频/助力/浏览量、复制、复制路径、导出；**导入、作者选择、展开行契约有缺陷** |
| 素材分类 `SucaiCat/index` | 素材分类树 | `SucaiCat.php` / `cd_sucai_cat` | 增改删、图标/封面、排序、推荐、状态 |
| 素材类型 `SucaiType/index` | 类型字典 | `SucaiType.php` / `cd_sucai_type` | 增改删；页面极薄（2 列） |
| 素材专题 `SucaiTopic/index` | 专题合集 | `SucaiTopic.php` / `cd_sucai_topic` | 增改删、详情、一键上下架、关联素材弹窗 |
| 栏目管理 `Cms.Catagory/index` | CMS 栏目树 | `Cms/Catagory.php` / `cd_catagory` | 树表、增改删、排序、状态；静态页路径 |
| 文章管理 `Cms.Content/index` | CMS 文章 | `Cms/Content.php` / `cd_content` | 列表、筛选、增改删、上下架、排序、设置推荐位、移动栏目、自动静态化、发布失败原因；**动态字段接口名写错** |
| 碎片管理 `Cms.Frament/index` | 页面碎片 | `Cms/Frament.php` / `cd_frament` | 增改删、状态/排序 |
| 推荐位管理 `Cms.Position/index` | 推荐位 | `Cms/Position.php` / `cd_position` | 增改删、排序/状态 |
| 静态页生成 `Cms.DoHtml/index` | 首页/列表/详情静态化 | `Cms/DoHtml.php` / 文件系统 | 三个生成按钮；**前端调 `create*`，后端是 `do*`，按钮不可用** |

#### C. 交易

| 菜单 / 路由 | 用途 | 后端 / 表 | 关键操作 |
|---|---|---|---|
| 素材订单 `SucaiOrder/index` | 素材支付订单 | `SucaiOrder.php` / `cd_sucai_order` | 列表、筛选、详情、删除、导出；**用户列读 `row.user`，后端返回 flat `nickname`** |
| 专题订单 `TopicOrder/index` | 专题解锁订单 | `TopicOrder.php` / `cd_topic_order` | 列表、详情、删除、导出；同类关联对象问题 |
| 会员订单 `VipOrder/index` | 会员支付订单 | `VipOrder.php` / `cd_vip_order` | 列表、删除、导出；无详情组件 |
| 积分兑换 `ScoreOrder/index` | 积分兑换记录 | `ScoreOrder.php` / `cd_score_order` | 列表、详情、删除、导出 |

#### D. 用户与会员

| 菜单 / 路由 | 用途 | 后端 / 表 | 关键操作 |
|---|---|---|---|
| 用户列表 `User/index` | 用户主数据 | `User.php` / `cd_user` | 列表、增改、详情、重置密码、创作者/推广员标记、积分/余额、上级 |
| 会员套餐 `Vip/index` | 会员等级 | `Vip.php` / `cd_vip` | 增改删、详情、价格/权益/分润比例 |
| 会员卡密 `VipCard/index` | 卡密生成/激活 | `VipCard.php` / `cd_vip_card` | 增改删、批量生成、导出；**导入接口缺失** |
| 额度解锁 `VipUnlock/index` | 会员额度解锁记录 | `VipUnlock.php` / `cd_vip_unlock` | 列表、增改删、详情 |
| 升级记录 `UserUpgrade/index` | 会员升级流水 | `UserUpgrade.php` / `cd_user_upgrade` | 列表、增改删、导出 |
| 用户收藏 `UserFav/index` | 收藏关系 | `UserFav.php` / `cd_user_fav` | 列表、删除、导出 |
| 用户关注 `Subscribe/index` | 关注关系 | `Subscribe.php` / `cd_subscribe` | 列表、增改删、导出 |
| 浏览记录 `ViewLog/index` | 内容浏览日志 | `ViewLog.php` / `cd_view_log` | 列表、删除、导出、IP/页面/客户端 |
| 社群管理 `SocialGroup/index` | 社群信息 | `SocialGroup.php` / `cd_social_group` | 增改删、批量状态、二维码/图片/关键词/链接 |

#### E. 分销、提现、审核

| 菜单 / 路由 | 用途 | 后端 / 表 | 关键操作与现状 |
|---|---|---|---|
| 分润记录 `RebateRecord/index` | 分润流水 | `RebateRecord.php` / `cd_rebate_record` | 列表、增改删、导出；多为只读 |
| 提现申请 `WithdrawApply/index` | 提现审核/打款 | `WithdrawApply.php` / `cd_withdraw_apply` | 列表、详情、批量审核、同步转账状态、删除、导出；审核通过走真实 `WithdrawService` |
| 推广申请 `SpreadApply/index` | 推广员审核 | `SpreadApply.php` / `cd_spread_apply` | 列表、单审/批量审核、删除；**无拒绝原因、无审核人记录** |
| 创作者申请 `AuthorApply/index` | 创作者审核 | `AuthorApply.php` / `cd_author_apply` | 列表、单审/批量审核、删除；通过后写 `is_author` 并发订阅消息 |

#### F. 运营与样式

| 菜单 / 路由 | 用途 | 后端 / 表 | 关键操作 |
|---|---|---|---|
| 轮播图 `Swiper/index` | 首页轮播 | `Swiper.php` / `cd_swiper` | 增改删、详情、跳转类型/链接/小程序 appid |
| 热搜关键词 `HotKeyword/index` | 搜索热词 | `HotKeyword.php` / `cd_hot_keyword` | 增改删、次数、最近搜索时间；**表单 rules 为空** |
| 文档图标 `DocIcon/index` | 文档后缀图标 | `DocIcon.php` / `cd_doc_icon` | 增改删、背景色/文字/文字色 |
| 素材举报 `SucaiReport/index` | 举报记录 | `SucaiReport.php` / `cd_sucai_report` | 列表、详情、增改删 |
| 举报类型 `SucaiReportType/index` | 举报字典 | `SucaiReportType.php` / `cd_sucai_report_type` | 增改删 |
| 任务记录 `TaskRecord/index` | 激励视频/助力任务 | `TaskRecord.php` / `cd_task_record` | 列表、详情、删除 |
| 邀请助力 `InviteRecord/index` | 助力关系 | `InviteRecord.php` / `cd_invite_record` | 列表、详情、删除 |
| 我的主题 `MyStyle/index` | 主题方案 | `MyStyle.php` / `cd_my_style` | 列表、新建样式、修改/删除、当前样式 |
| 自定义样式 `CustomStyle/index` | 页面样式配置 | `CustomStyle.php` / `cd_custom_style` | 通用/打卡/详情/我的四组样式，80 KB 单页，保存/返回 |

#### G. 低代码（遗留栈）

| 菜单 / 路由 | 用途 | 后端 / 表 | 关键操作与现状 |
|---|---|---|---|
| 模型管理 `Extend/index` | 内容/表单模型 | `Extend.php` / `cd_extend` | 遗留 Bootstrap 表格、增改删、建表中间件 |
| 字段管理 `Field/index` | 模型字段 | `Field.php` / `cd_field` | 遗留表格、字段增改删、ALTER TABLE 中间件 |
| 表单数据 `FormData/index` | 动态表单数据 | `FormData.php` / 动态表 | 遗留表格、增改删、按 `extend_id` 渲染 |

### 2.3 核心页面深挖

#### 素材列表（最复杂、也最能暴露问题）

- 页面：`app/admin/view/sucai/index.html`（26,753 字节），组件 7 个（add/update/detail/batchUpdateInvite/batchUpdateVideo/copySucai/batchViewCount）。
- 11 列主表 + 展开行几十个字段，覆盖 5 种素材类型：图文、视频、音频、文档、网盘（`sucai/index.html:67-126`）。
- 批量能力：一键上架/下架、批量删除、批量导入、批量导出、批量添加文档类型素材、批量修改助力任务、批量修改视频任务、一键设置虚拟浏览量（`sucai/index.html:265-276`）。
- 导出：前端逐页调 `dumpdata`，用 SheetJS 在浏览器拼 xlsx（`sucai/index.html:489-515`）。
- 详情入口：复制路径只生成 `templete/detail/detail-simple?sucai_id=` 或 `detail-doc`，路径里 `templete` 是拼写错误，且没有跨端预览（`sucai/index.html:312-327`）。
- 失败点：
  - `importData` 组件指向 `/Sucai/importData`（`:216`），`Sucai.php` 没有 `importData()`；
  - 作者选择 `select-page url="/Sucai/getVirtualAuthorId"`（`components/admin/sucai/add.js:74`），控制器没有该方法；
  - 展开行 `props.row.sucaitype.sucai_type_id`（`sucai/index.html:72`），后端 `listFields` 只有 `t.*,u.nickname,u.headimg`（`Sucai.php:16`），没有 `sucaitype`；
  - 发布者列 `scope.row.user?…:'已删除'`（`:167`），后端返回 flat `nickname`，所以几乎恒显示“已删除”。

#### CMS 文章与静态化

- 文章列表：`Cms.Content/index`，Element 表格 + 弹窗；动态字段通过 `Extend` 组件渲染（`components/admin/cms/content/add.js:38`）。
- 保存即同步静态化：`Content::genResponse()` 调 `HtmlService::syncContent()`（`Cms/Content.php:116-121`），失败只告警，列表显示“生成失败”原因。
- 推荐位：`setPosition` 批量设置（`cms/content/index.html:188-206`）。
- 静态页生成页：三个按钮分别调 `createIndex`/`createList`/`createDetail`（`cms/do_html/index.html:132/144/162`），控制器方法却是 `doIndex`/`doList`/`doView`（`Cms/DoHtml.php:32/42/103`）。
- 动态字段：前端调 `Cms.Content/getExtend`（`content/add.js:194`），控制器是 `getExtends`（`Cms/Content.php:245`），文章新增/编辑时字段加载会失败。
- 结论：**CMS 数据模型和静态化服务是完整的，但管理入口的关键按钮/字段加载存在断链**。重建时这些接口应优先重命名并纳入契约测试。

#### 提现审核

- 不是简单改状态：`WithdrawApply::approveRequest()` 逐笔调 `WithdrawService::approve()` 真实打款，成功才置已发放，失败保持待打款（`WithdrawApply.php:87-130`）。
- 支持“同步转账状态”，仅打款中记录可同步（`:132-180`）。
- 页面按钮：批量审核、同步状态、删除（`withdraw_apply/index.html`）。
- 缺口：没有拒绝原因填写（表里有 `reject_reason`，见 `schema.sql:373`）、没有审核人/审核时间字段、没有审批额度分级。

#### 创作者/推广审核

- `AuthorApply::setVerify()` 只写 `status`，通过时批量写 `user.is_author/is_author_verify`，并发订阅消息（`AuthorApply.php:61-100`）。
- `SpreadApply` 结构类似。
- 表里有 `remark`（`schema.sql:397/413`），但页面/接口没有使用；没有审核意见、没有审核人、没有驳回原因模板。

#### 多应用支付配置

- `AppWechat` 是少数做得较完整的页面：凭据掩码展示、证书/私钥/p12 上传、自检、密钥回滚、审计日志（`app/admin/view/app_wechat/index.html:15-170`）。
- 但它是“按应用”的，`App.php` 却没有应用管理入口；应用只能靠 SQL/补丁创建。

### 2.4 后端返回契约形态

后台没有 OpenAPI，返回结构至少四种：

1. `AdminCrud` 标准：`{status:200,msg:'ok',data:{data:[],total,page,limit}}`（`AdminCrud.php:108-117`）。
2. 旧列表：`{status:200,msg:'ok',data:{data:[],total}}` 或 `{data:{list:[],total}}`（`Biz.php:66`）。
3. 成功码字符串：`{status:'00',message:'设置成功'}`（`Base::auth()` 老接口，`Base.php:102`）。
4. 业务附加字段挂在根上：`catList`、`vipList`、`sql_field_data`（`Sucai.php:65-83`），与 `data` 平级。

错误码也不统一：`200/400/403/404/405`、`status:'01'`、`config('my.errorCode')` 混用。重建的第一层适配必须把这些收敛成统一 envelope。

### 2.5 不可达、缺失、失效页面

| 类型 | 对象 | 证据 |
|---|---|---|
| 有控制器/视图但无种子菜单 | `Dashboard/index` | `menu_p2.sql:4` 后被 `menu_p4.sql:29-35` 覆盖为 `Index/main` |
| 有控制器/视图但无菜单 | `ScoreRecord/index`（积分流水） | 菜单无 `admin/ScoreRecord/index` |
| 依赖线上手工菜单 | `TopicSucai/index` | `menu_p4.sql:284` 注释说明“10201 已被线上手工菜单占用” |
| 已被删除但仍留代码 | `Biz/index`（旧通用表格） | `menu_p4.sql:17` 删除 id 40-52；`Biz.php` 与视图仍在 |
| 前端调用但后端不存在 | `Sucai/importData` | `sucai/index.html:216`；`Sucai.php` 方法列表无 |
| 前端调用但后端不存在 | `VipCard/importData` | `vip_card/index.html:132` |
| 前端调用但后端不存在 | `Sucai/getVirtualAuthorId` | `components/admin/sucai/*.js`；`Sucai.php` 无 |
| 方法名不一致 | `Cms.DoHtml/create*` vs `do*` | 视图 `:132/144/162`，控制器 `:32/42/103` |
| 方法名不一致 | `Cms.Content/getExtend` vs `getExtends` | `content/add.js:194`、`Cms/Content.php:245` |
| 死组件 | `public/components/sys/*` 调 `Sys.Base/*` | 仓库无 `Sys` 控制器；`action.js/application.js/field.js/menu.js` |
| 死模板 | 34 个 `_container` 页面中的 add/update/info 多数已被 Element 弹窗替代 | 例：`cms/catagory/add.html`、`cms/content/info.html`、`role/add.html` |

---

## 3. 代码质量

### 3.1 模板复刻/代码生成痕迹

- 47 个 PHP/JS 文件保留 `COPYRIGHT 2016-2019 xhadmin.com` 版权头（`grep -rl "xhadmin.com"`）。
- 控制器大量继承 `AdminCrud`，子类只声明 `$table/$pk/$fieldMap/$searchFields`，典型代码生成器产物（`AdminCrud.php:22-80`）。
- 组件目录 `public/components/admin/<module>/{add,update,detail}.js` 是固定三件套；153 个文件、43 个模块。
- 视图里残留原始 Laravel/Eloquent 风格关联对象：`scope.row.user`、`props.row.sucaitype`，与当前 ThinkPHP flat join 不匹配。
- 旧按钮名残留：素材页按钮清单里出现 `name:'已删除'`（`sucai/index.html:265-276` 的 `grep` 结果），是模板替换脚本误伤。
- 旧 CMS 页面仍引 UEditor（`cms/content/info.html:53`），新页面用 Element + 动态 Extend，旧文件没有删除。
- `public/components/sys/*` 是一整套旧代码生成器前端，后端 `Sys.Base` 已不存在，属于死代码。

### 3.2 重复代码量化

| 指标 | 数值 | 说明 |
|---|---:|---|
| 后台视图 | 104 个 / 25,669 行 | `app/admin/view` |
| 后台组件 JS | 153 个 / 25,129 行 | `public/components/admin` |
| 组件 10 行块重复率 | 29.3% | 7,754 个 10 行块中 2,274 个重复 |
| axios 调用 | 499 次 | 视图 + 组件 |
| `.catch()` | 196 次 | 约 39% 调用有显式错误处理 |
| 有 axios 但零 catch 的文件 | 51 个 | 含文件库、CMS 静态化、大量 detail 组件 |
| 内联 `style="` | 851 处 | 视图内 |
| `<style>` 块 | 21 个 | 视图内 |
| `!important` | 20 处 | 视图内 |
| 内联 PHP/模板表达式 | 310 处 | `<?php` 或 `{:}` |

重复的典型结构：每个列表页都重复 `index()/updateExt()/del()/selection()/handleRowClick()/rowClass()/sortChange()`；每个弹窗都重复 `form/rules/loading/submit/closeForm`；每个详情组件都是 `getUpdateInfo` + `el-descriptions`。

### 3.3 菜单/权限硬编码

- 菜单本身在 DB，不在代码；但：
  - 每个页面的 `button_group` 数组硬编码按钮名、颜色、图标、权限 URL（`sucai/index.html:265-276`）。
  - 每个按钮的 `v-if="checkPermission('/admin/Xxx/action.html', ...)"` 硬编码 URL（`sucai/index.html:200-204`）。
  - 首页统计卡的跳转映射硬编码标题（`Index/main.html:124-131`）。
  - `config/feature.php` 硬编码“控制器 => 功能键”（`app/admin/config/feature.php:14-60`）。
  - 菜单 SQL 里硬编码 203 个操作节点（`menu_p4.sql`），新增页面必须同步 SQL。
- 权限格式冲突（重点缺陷）：
  - 节点值：`admin/Sucai/add`（`menu_p4.sql:41`）。
  - 登录快照：原样存 `cd_access.purviewval`（`Login.php:67-69`）。
  - 新页面比较：`/admin/Sucai/add.html`（`sucai/index.html:266`）。
  - 比较函数：`access.split(',').includes(url)`（`common.js:143-147`）。
  - 结果：非超管永远匹配不上；只有 `role_id=1` 因 `role_ids.includes(1)` 放行。
  - 对照：遗留页面的判断是 `in_array('admin/Node/add', session('admin.nodes'))`（`node/index.html:12`），格式正确——说明新 Vue 页面在迁移时改错了格式。

### 3.4 状态管理

- 没有 Vuex/Pinia，也没有全局 store。
- 每个页面至少两个 Vue 根实例：顶部栏 `new Vue({el:'#page-topbar'})`（`container.html:199-379`），内容区 `new Vue({el:'#app'})`（如 `sucai/index.html:246`），主题抽屉还有第三个（`container.html:423-448`）。
- 页面状态各自为政：`list/page_data/searchData/dialog/ids/loading` 在每个页面重复声明。
- 跨页共享靠 `sessionStorage`（面包屑、菜单）和 Cookie（主题、历史菜单），没有类型、没有失效策略（`container.html:244`、`:417-421`、`left.html:58`）。
- 结果：无法做全局请求缓存、全局错误处理、全局权限、跨页草稿、未保存提醒。

### 3.5 请求封装与错误处理

- 直接使用全局 `axios`，没有 `axios.create()`、没有 `baseURL`、没有 `timeout`、没有拦截器、没有取消令牌（全仓 grep 无 `interceptors/create/timeout`）。
- 所有 URL 手写 `base_url + '/Xxx/action'`；`base_url` 由 `container.html:55` 的 PHP 输出。
- 成功判断靠 `res.data.status == 200`，不判断 HTTP 状态；后端 403/404/405 有时返回 HTTP 错误码，有时返回 200 body。
- 51 个文件完全没有 `.catch()`；网络失败时 `loading` 可能永远不恢复，用户只看到转圈。
- 会话过期：`Admin::initialize()` 对未登录直接 `echo <script>location.href=login</script>`（`Admin.php:34-36`），axios 会拿到一段 HTML 而不是 JSON，前端通常显示“操作失败”，不会跳登录。
- 无全局 401/403 提示、无重试、无并发去重；搜索框每次输入都可能触发请求。

### 3.6 组件复用

- 好的部分：`base.component.js` 提供 19 个全局组件，包含 Upload、Tag、三种地图、四种编辑器、Page、Icon、KeyData、tableTool、SearchTool、省市区、LeftTree、import、TabTag、scrollbar、select-page（`base.component.js:2/707/800/922/1074/1306/1389/1465/1545/1623/1663/1720/1762/1802/1859/1925/2033/2190/2260`）。
- 问题：
  - 所有页面通过 `container.html:13` 一次性加载整个 2,321 行公共组件库，即使页面只用表格，也会带上地图、四种编辑器、上传、导入。
  - 每个业务弹窗仍是复制粘贴，不是配置驱动；同类“添加/修改/详情”三件套没有抽象。
  - `Page`、`SearchTool`、`tableTool` 只封装了 UI，没有封装请求/分页/错误，页面仍各写一套。
  - `import` 组件是通用 Excel 解析 + 分片 POST，但依赖后端存在 `importData`，当前素材/卡密两处后端都缺。

### 3.7 样式体系

- 三套样式并存：
  1. 新壳：`assets/css/icons.min.css`、`assets/css/app.min.css`（Skote 风格）、`assets/element/index.css`、`assets/css/base.css`（`container.html:6-9`）。
  2. Element UI 组件默认样式 + 大量内联覆盖。
  3. 遗留：Bootstrap 3、Font Awesome、layui、UEditor、webuploader（`_container.html:7-31`）。
- 没有 design token、没有主题变量、没有样式分层；851 处内联 style、20 处 `!important`。
- 布局用固定 200px 侧栏 + 媒体查询（`container.html:18-29`），内容区宽度靠 `margin-left`，不是栅格/布局组件。
- 移动端只做了 `ismobile()` 判断个别弹窗宽度/固定列（`common.js:149-152`），表格在窄屏不可用。
- `CustomStyle` 页面虽然有大量颜色/字号配置，但那是 **C 端主题配置数据**，不是后台自身的设计系统。

### 3.8 TypeScript / ESLint / 测试 / CI

- 后台无 `tsconfig.json`、无 `.eslintrc*`、无测试目录、无 CI 配置。
- 全部 JS 是 ES5/ES2015 混写，浏览器直接跑；没有模块系统，靠全局 `Vue.component` 注册。
- 没有单元测试、没有契约测试、没有 E2E；`openapi.yaml` 在仓库根，但描述的是 C 端 API，不覆盖 `app/admin`。
- 缓存策略是 `?v=<?php echo rand(1000,9999)?>`（如 `sucai/index.html:238-244`），每次刷新都变，浏览器缓存基本失效。

### 3.9 安全与数据一致性

| 项 | 现状 | 证据 |
|---|---|---|
| 密码 | MD5 + 固定 secret，默认值 `CHANGE_ME_PASSWORD_SECRET` | `Login.php:52`、`config/my.php:22` |
| CSRF | 后台 POST 无 CSRF token，仅靠 session cookie | 全仓无 `csrf` 校验；`Admin.php:26-49` 只验签名 |
| 菜单 XSS | 菜单标题/图标直接拼 HTML | `left.html:33-45` |
| 模板 XSS | 6 处 `v-html`，`formatTabStr` 返回 HTML | `common.js:89-102`、视图 `v-html` |
| 越权 | 服务端节点校验存在；但前端按钮隐藏逻辑失效 | `Admin.php:42-49`、`common.js:143-147` |
| 应用隔离 | 业务表自动 `app_id`；CMS 内容无 `app_id`，全局共享 | `AdminCrud.php:368-403`、`Workbench.php:13-15` |
| 文件删除 | `realpath` + 前缀校验，限制 `public/uploads` | `Base.php:203-225`（正向） |
| 支付凭据 | `cd_app_wechat` 敏感列 AES-256-GCM 密文，页面掩码 | `database/20261121-patch-app-base.sql:45-72`（正向） |
| 审计 | 只记录非 `index` 的 AJAX；无审核人/审核意见字段 | `extend/listen/DoLog.php:23-42` |

### 3.10 具体缺陷清单（按严重度）

| 级别 | 缺陷 | 证据 | 影响 |
|---|---|---|---|
| P0 | 非超管按钮全部隐藏 | `common.js:143-147` vs `menu_p4.sql:41` vs `sucai/index.html:266` | 角色账号只能看不能操作 |
| P0 | 静态页生成按钮调错方法 | `cms/do_html/index.html:132/144/162` vs `Cms/DoHtml.php:32/42/103` | CMS 核心发布动作不可用 |
| P0 | 页面关联对象与后端 flat 字段不一致 | 21 个视图用 `row.user`；`SucaiOrder.php:16`、`Sucai.php:16` 返回 flat | 列表显示“已删除”/空白 |
| P0 | 素材展开行解引用不存在的 `sucaitype` | `sucai/index.html:72-126`，`Sucai.php:16` | 展开行可能渲染报错 |
| P1 | CMS 动态字段接口单复数不一致 | `content/add.js:194` vs `Cms/Content.php:245` | 文章新增/编辑字段加载失败 |
| P1 | 素材导入接口缺失 | `sucai/index.html:216`；`Sucai.php` 无 `importData` | 批量导入按钮 404 |
| P1 | 卡密导入接口缺失 | `vip_card/index.html:132`；`VipCard.php` 无 `importData` | 导入按钮 404 |
| P1 | 素材作者选择接口缺失 | `components/admin/sucai/add.js:74`；`Sucai.php` 无 `getVirtualAuthorId` | 无法选择创作者 |
| P1 | 表单校验严重不均 | `hotkeyword/add.js:52-53` rules 为空；`sucai/add.js:396-424` 只有数字正则 | 脏数据/后端报错 |
| P1 | 无全局错误/会话过期处理 | 51 个文件无 catch；`Admin.php:34-36` 返回 HTML 跳转 | 请求失败无反馈 |
| P2 | 双 UI 栈/死模板 | 34 个 `_container` 页面；`cms/content/info.html:53` | 维护成本、样式不一致 |
| P2 | 无应用管理 UI | `App.php:14-47` 只有 index/switch | 多应用只能靠 SQL |
| P2 | 无审核意见/审核人 | `AuthorApply.php:61-100`、`WithdrawApply.php:87-130` | 无法追责/驳回说明 |
| P2 | 无 CSRF、MD5 密码 | 全仓；`Login.php:52` | 安全基线不足 |
| P3 | 缓存破坏用随机数 | `sucai/index.html:238-244` | 缓存失效、加载变慢 |
| P3 | 旧代码生成器残留 | `public/components/sys/*` 调 `Sys.Base/*` | 死代码、误用风险 |

---

## 4. UX / 功能缺口

### 4.1 与“内容运营工作台”的差距

当前首页的 `Workbench` 是一个好的起点，但只做到“只读聚合 + 标题检索”：

- 三块：新建、最近编辑、待发布（`Workbench.php:26-48`）；每块 8 条，跨素材与 CMS。
- 检索：素材标题 + CMS 标题，LIKE，最多 20 条，返回耗时（`Workbench.php:51-114`）。
- 限制：只读，不能认领、不能批量处理、不能跳转到“下一条”；没有筛选（类型/分类/作者/状态/应用）；没有排序选项；没有保存的视图。
- `Index/getNotice()` 恒返回 0 条（`Index.php:55-63`），通知中心是空壳。

**内容运营真正需要的**：

1. 统一待办队列：待审、待发布、生成失败、举报待处理、提现待打款，按优先级/SLA 排序。
2. 任务分派/认领/锁定，避免多人重复处理。
3. 批量审核（通过/驳回 + 原因模板 + 通知）、批量上下架、批量改分类/推荐位。
4. 定时发布/下架，发布日历。
5. 跨端预览：H5、小程序、APP 的详情页真机/二维码预览，而不是复制一个含拼写错误的路径。
6. 内容质量检查：缺封面、标题过短/重复、正文为空、敏感词、价格异常、附件缺失。
7. 版本历史/对比/回滚；CMS 静态化失败一键重试。
8. 审核审计：谁、何时、什么意见、改了什么。

### 4.2 批量、审核、同步、预览

| 能力 | 现状 | 缺口 |
|---|---|---|
| 批量操作 | 素材、专题、卡密、社群、提现、申请有部分批量 | CMS 文章无批量发布/下架/移动/推荐；用户/订单无批量；无跨页全选 |
| 审核流 | 作者/推广单级通过；提现真实打款 | 无多级审批、无驳回原因、无审核人、无额度分级、无超时提醒 |
| 内容同步 | 素材 API 实时；CMS 保存即静态化 | 无统一状态视图；CMS 生成失败只能去单独页面；无重试队列 |
| 跨端预览 | 只有“复制路径” | 无 H5/小程序/APP 预览、无二维码、无分享链接、无环境切换 |
| 内容导入 | 素材/卡密有导入 UI | 后端接口缺失；无导入模板下载、无校验报告、无失败行回显 |
| 媒体管理 | 文件库只收图片 | 视频/音频/文档没有统一媒体库；素材上传与文件库割裂 |
| 通知 | 公告恒空 | 无站内信、无审核结果通知中心（仅订阅消息） |

### 4.3 权限粒度

- 只有“节点 URL”级权限，没有：
  - 数据范围（本人/本应用/全部/指定分类/指定作者）；
  - 字段级（成本价、手机号、提现账号是否可见）；
  - 操作额度（单笔提现上限、批量上限）；
  - 应用级角色（`cd_admin_user.role_id` 是全局单角色，`cd_admin_app` 只授权应用，不授权角色）；
  - 角色继承（`Base::auth()` 与遗留 `role/add.html` 残留了父角色 `pid` 概念，但基础 `cd_role` 表没有 `pid` 列，新登录只取单角色 `role_id`，也没有合并父角色）。
- 权限是登录快照，改角色/节点必须重新登录（`Login.php:66-72`）；没有“权限变更后强制刷新会话”。
- 前端按钮权限失效（见 3.3），实际只剩“超管/非超管”两档。

### 4.4 表单、空态、错误态

- 表单校验：大量页面 `rules:{}` 为空；数字字段多用文本输入，只靠少量正则；必填、长度、枚举、跨字段校验不统一。
- 空态：只有 3 处显式 `empty-text/暂无`；其余依赖 Element 默认“暂无数据”，没有引导动作。
- 错误态：51 个文件无 catch；无错误边界、无重试按钮、无请求 ID。
- 加载态：50 个页面有 `v-loading`，但列表/弹窗/导出进度各自实现，导出无取消。
- 未保存提醒：弹窗 `before-close` 直接重置，没有“内容未保存”确认。
- 可访问性：无 label 关联、无键盘导航、无 focus 管理；颜色对比度未校验。

### 4.5 性能

- 首屏：每个页面都要加载 Vue 344 KB + Element 586 KB + axios + jQuery + 公共组件 2,321 行；素材页 12 个脚本，首页再加 972 KB ECharts。
- 公共组件库一次性加载全部编辑器/地图/上传，即使页面不用。
- 列表无虚拟滚动、无服务端列筛选缓存；导出在前端循环拉全量，数据大时阻塞主线程。
- 无 gzip/bundle 分析/懒加载；`?v=rand()` 让缓存失效。
- 旧 `public/static` 39 MB 与新 `public/assets` 28 MB 同时存在，部署体积大。
- 没有性能预算、没有 Lighthouse/CI 指标。

### 4.6 多应用 / 多租户

- `AppContext` 已有应用切换、授权、功能开关（`AppContext.php:20-93`）。
- 业务表通过 `app_id` 隔离，白名单表（`admin_user/role/node/...`）全局共享（`AdminCrud.php:69-80`）。
- CMS 内容无 `app_id`，工作台明确标“全局”（`Workbench.php:13-15`）。
- `Tenant` 是另一套租户体系（`cd_tenant`，由 `patch_missing_tables.php:86` 创建），与 `cd_app` 并存；关系、权限、数据归属没有统一。
- 没有应用管理 UI，没有应用域名管理 UI，没有“应用 × 功能开关”可视化配置。
- 对重建的含义：**导航必须支持“当前应用”上下文，列表必须显示数据范围（当前应用/全局），权限必须能按应用授予角色**，否则运营会误操作。

---

## 5. 重建选项

### 5.1 评估维度

- 页面数量：约 54 个菜单页，其中 10 个高复杂度（素材、CMS 文章、提现、用户、配置、自定义样式、文件库、审核）。
- 契约复杂度：4 种返回结构、URL 即权限、GET/POST 同 URL、无 OpenAPI。
- 组织约束：C 端 `ZWXC-Star` 不动；后端 ThinkPHP 不动或只加 BFF；`AGENTS.md` 固定技术栈，但本次是讨论阶段，可提出变更并等拍板。
- 共存要求：新旧后台必须能并行、可回滚。

### 5.2 方案对比

| 维度 | A. Vue 2 + Element UI 原地重构 | B. Vue 3 + Element Plus 独立 SPA | C. 混合渐进（推荐） | D. 低代码/现成 Admin 框架 |
|---|---|---|---|---|
| 路由 | 继续服务端 URL，`.html` 后缀 | Vue Router，history 模式，`/admin-next/*` | 新壳用 Vue Router，旧页保留 | 框架自带，难定制 |
| 权限 | 修 `checkPermission` 格式，继续 URL 节点 | 新 RBAC code + 路由守卫 + 按钮指令；后端兼容旧 `val` | 双读：新码 + 旧 `val` 映射 | 受框架限制 |
| API client | 继续裸 axios，最多加拦截器 | 统一 client + 类型 + 错误码 + CSRF | 先包一层 adapter，再替换 | 框架 DataProvider |
| 组件库 | Element UI 2.15（停止维护） | Element Plus / Ant Design Vue | 新页 Element Plus，旧页不动 | 框架组件 |
| 状态 | 无，继续页面级 | Pinia + 查询缓存 | 新页 Pinia，旧页不动 | 框架状态 |
| 构建 | 无，直接改文件 | Vite + TS + ESLint + Vitest | 新增 Vite 工程，旧资产保留 | 框架构建 |
| 部署 | 同源 PHP 渲染 | 同源 `/admin-next/` 或独立子域 | 同源 `/admin-next/`，Nginx 分流 | 独立服务 |
| 共存/回滚 | 天然（就是旧版） | 需双入口 | 天然双入口 | 需双入口 |
| 风险 | 低，但结构问题保留 | 中高，契约/权限/登录要重做 | 中，分模块可控 | 高，锁定与二次开发 |
| 相对工作量 | S（修 bug）/ M（统一双栈） | L/XL | M/L | L |
| 适合场景 | 只想止血、近期不扩团队 | 一次性重建、有前端团队 | 业务不能停、按模块交付 | 想快速搭 CRUD，但本项目业务复杂 |

### 5.3 推荐：C（混合渐进），目标形态是 B

**推荐路径**：

1. **保留 ThinkPHP 业务层**，不重写支付、提现、静态化、审核逻辑。
2. 新增同源 `/admin-next/`：Vue 3 + Vite + TypeScript + Pinia + Element Plus + Vue Router。
3. 后端加一层**薄 BFF/适配器**（可以放 `app/admin/controller/Api/` 或独立 `app/adminapi`），只做：
   - 统一 envelope：`{code,message,data,request_id}`；
   - 统一分页：`{items,total,page,page_size}`；
   - 统一错误码：401/403/404/409/422/500；
   - 统一权限：`permission` 字段 + `data_scope`；
   - 统一 CSRF/会话；
   - 不重复业务逻辑，调用现有 service/controller。
4. 新 UI 按模块迁移，优先“内容运营 → 审核 → 订单/用户 → 系统配置 → 低代码”。
5. 旧 `/admin` 原样保留，菜单里加“返回旧版”；新 UI 出问题时一键切回。

**为什么不建议 A 作为最终态**：

- Element UI 2.15 已停止维护，Vue 2 已 EOL；
- 无构建/无类型/无测试的问题不会因修 bug 消失；
- 双栈页面仍有 34 个，统一它们的工作量不比新建小；
- 继续 URL 即权限，无法支持数据范围/审批额度/应用级角色。

**为什么不建议直接 B 一次性切换**：

- 契约不统一，先新建 SPA 会被迫在页面里写大量兼容分支；
- 登录是 PHP session + 无 CSRF，独立 SPA 需要先解决同源/跨域/CSRF；
- 业务不能停，必须先有共存与回滚。

### 5.4 关键技术选型利弊

| 决策 | 选项 | 利 | 弊 | 建议 |
|---|---|---|---|---|
| 框架 | Vue 3 + Vite | 生态、Element Plus、TS、Pinia 成熟 | 需要重写全部页面 | 选它 |
| 组件库 | Element Plus | 与旧 Element 视觉/交互接近，迁移成本低 | 设计感一般 | 选它；品牌页可自定义 token |
| 组件库 | Ant Design Vue | 企业中后台组件更全 | 与旧 UI 差异大，学习成本 | 备选 |
| 路由 | Vue Router history | 干净 URL、可做守卫 | 需要 Nginx fallback | 选它，`/admin-next/` |
| 权限 | RBAC code + 数据范围 | 可扩展、可测试 | 需要后端改造 | 必须做 |
| API | 同源 BFF | 复用 session、无 CORS、CSRF 可控 | 多一层 | 选它 |
| API | 独立子域 + Token | 前后端彻底分离 | CORS、Cookie、CSRF、登录改造 | 不优先 |
| 微前端 | Module Federation / qiankun | 新旧共存 | 对本项目过重，调试复杂 | 不推荐 |
| 部署 | 同源 `/admin-next/` | 回滚简单、Cookie 同源 | 与 PHP 发布耦合 | 选它 |
| 部署 | 独立静态站 | 发布独立 | 跨域/鉴权/灰度复杂 | 仅当有独立运维需求 |

---

## 6. 迁移与共存

### 6.1 原则

- **数据库只做加法**：新增 `perm_code`、`data_scope`、`ui_version` 等列/表；不重命名 `cd_node.val`，不删除旧字段。
- **旧接口不改签名**：新 BFF 调用旧控制器/service；旧后台继续可用。
- **双入口、双菜单**：`/admin` 与 `/admin-next/` 同时在线；菜单数据同源。
- **按账号/角色灰度**，不按用户（后台没有 C 端用户）。
- **每次迁移一个模块，验收后切菜单**；未迁移模块在新 UI 里显示“请回旧版”。

### 6.2 阶段建议

| 阶段 | 内容 | 验收 |
|---|---|---|
| 0. 契约盘点 | 盘点 54 个页面的 API、返回结构、错误码、权限键；产出 admin OpenAPI/JSON Schema | 每个页面有“页面-接口-字段-权限”清单 |
| 1. 新壳 | 登录、应用切换、菜单、面包屑、权限守卫、统一 client、错误页 | 超管/普通角色都能登录；菜单与旧版一致 |
| 2. 内容主线 | 素材列表/编辑、CMS 文章/栏目、工作台、文件库 | 内容运营可在新 UI 完成日更；旧版仍可用 |
| 3. 审核/交易 | 提现、推广、作者、订单、用户 | 审核动作有审计；金额/状态与旧版一致 |
| 4. 系统配置 | 基础配置、小程序、支付、模板、上传、租户 | 配置读写一致；密钥掩码/回滚可用 |
| 5. 低代码 | 模型/字段/表单数据（或明确不迁移） | 决策：保留旧版或重做 |
| 6. 下线旧版 | 保留只读入口一个周期，再移除 | 无回滚需求后删除旧模板/资产 |

### 6.3 菜单/权限迁移

- 菜单仍以 `cd_node` 为源，新增：
  - `route_path`：新 UI 路由（如 `/content/sucai`）；
  - `perm_code`：稳定权限码（如 `content.sucai.create`）；
  - `app_scope`：`global/app/tenant`；
  - `ui_version`：`legacy/next/both`。
- 旧 `val` 保留，BFF 同时接受 `perm_code` 与旧 `val`；迁移期双写映射表。
- 角色授权树改为按 `perm_code` 展示，旧 `val` 只读兼容。
- 前端按钮统一用 `v-permission="'content.sucai.create'"`，不再手写 URL。
- 数据范围：新增 `role_data_scope(role_id, resource, scope, values)`；列表查询由 BFF 注入，不信任前端。
- 应用级角色：新增 `cd_admin_app.role_id` 已存在（`database/20261121-patch-app-base.sql:16-26`），但登录未使用；迁移时启用。

### 6.4 灰度

- 入口：`/admin-next/` 独立路径；登录后按 `cd_admin_user.ui_version` 或角色开关跳转。
- 首批：1 个超管 + 1 个运营角色；只开放“工作台 + 素材 + CMS 文章”。
- 观测：新 UI 前端错误率、API 4xx/5xx、页面加载时间、关键动作成功率；与旧版对比。
- 回退：用户可点“返回旧版”；运维可全局关闭 `ADMIN_UI_NEXT`。
- 数据：新旧共用同一套表；禁止双写；所有写操作仍走同一 service。

### 6.5 回滚

- 代码回滚：旧 `/admin` 未删除，Nginx/登录跳转切回即可。
- 数据回滚：只做加法，删除新列/新表不影响旧版；不做破坏性迁移。
- 权限回滚：旧 `cd_access.purviewval` 保留；新 `perm_code` 映射可停用。
- 发布回滚：新 SPA 是独立静态产物，保留上一版 `dist`；PHP 回滚不影响旧后台。

### 6.6 下线旧版

- 先只读：旧版保留 1 个发布周期，写操作逐步关闭。
- 再移除：删除 34 个 `_container` 死模板、`public/static` 旧资产、`public/components/sys` 死代码、UEditor/layui/webuploader。
- 最后清理：删除旧 CDN 缓存、旧菜单节点、旧权限 URL 映射。

---

## 7. 从现状推断的管理员需求假设与缺口（标注“推断”）

| # | 角色/场景 | 推断需求 | 现状证据 | 缺口 | 置信度 |
|---|---|---|---|---|---|
| 1 | 内容运营 | 每天处理新素材、审核创作者/推广、上下架、改推荐位 | 首页工作台三块、素材批量按钮、审核页 | 无队列/认领/SLA/批量 CMS | 高 |
| 2 | 内容运营 | 需要跨端预览（H5/小程序/APP） | 只有“复制路径”；无预览接口 | 无预览/二维码/环境切换 | 高 |
| 3 | 内容运营 | 需要批量导入文档素材 | `Sucai/batchAddDoc`、导入按钮 | `importData` 缺失；无模板/校验报告 | 高 |
| 4 | 多应用运营 | 需要按应用切换、按应用配置、按应用授权 | `AppContext`、`cd_admin_app`、`cd_app_feature` | 无应用管理 UI；CMS 全局；角色不按应用 | 高 |
| 5 | 财务/运营 | 提现审核要可追溯、可驳回、可对账 | 提现真实打款、`reject_reason` 字段 | 无驳回 UI/审核人/审批额度/对账导出 | 高 |
| 6 | 审核员 | 审核要填意见、发通知、可批量 | `remark` 字段、订阅消息 | 页面不采集 remark；无审核人 | 中高 |
| 7 | 非技术运营 | 表单要有强校验、错误提示、防误操作 | 多数 rules 为空；无未保存提醒 | 校验/空态/错误态不足 | 中高 |
| 8 | 内容合规 | 举报、敏感内容、下架要有处理流 | 举报表、举报类型 | 无举报处理状态/动作/通知 | 中 |
| 9 | 平台管理员 | 需要定时发布、发布日历 | 只有即时保存/静态化 | 无定时任务/日历 | 中 |
| 10 | 平台管理员 | 需要内容质量检查（缺封面/重复/空正文） | 有发布失败原因 | 无质量规则/扫描 | 中 |
| 11 | 客服 | 需要用户 360 视图（订单/内容/提现/积分） | 用户列表、订单列表分离 | 无聚合详情页 | 中 |
| 12 | 移动办公 | 需要在手机/平板上处理审核 | 表格 + 固定列，仅少量 `ismobile` | 无响应式/移动端布局 | 低 |

> 以上均为从代码和菜单推断，不是用户访谈结论；重建前应找实际运营确认优先级。

---

## 8. 需要用户拍板的事项

1. **重建范围与 MVP**
   - 全量 54 页，还是先做“内容运营工作台 + 素材 + CMS + 审核”？
   - 低代码三页（模型/字段/表单数据）是否保留？这是最大范围变量。
2. **多应用与租户的产品模型**
   - `cd_app` 与 `cd_tenant` 谁是一等公民？CMS 内容是否要按应用隔离？
   - 是否需要“应用管理”页面（新建应用、域名、功能开关、管理员授权）？
3. **权限模型**
   - 继续 URL 节点，还是升级为 `perm_code + 数据范围 + 审批额度`？
   - 是否接受迁移期“双读旧 `val` + 新 code”？
   - 是否需要应用级角色/多角色/角色继承？
4. **部署形态**
   - 同源 `/admin-next/`（推荐），还是独立子域/独立静态站？
   - 是否接受 PHP session + CSRF，还是改 Token？
5. **技术选型**
   - Vue 3 + Element Plus（推荐）还是 Ant Design Vue？
   - 是否允许新增 Vite/TS/Pinia/ESLint/Vitest 工程（不改 C 端）？
6. **审核流深度**
   - 单级通过/拒绝，还是多级审批、额度分级、驳回原因模板、超时提醒？
   - 是否需要审核人/审核时间/操作留痕的强制字段？
7. **内容中心边界**
   - 素材（API 实时）与 CMS（静态化）是否在新后台统一为一个“内容”视图？
   - 统一只做 UI 聚合，还是也统一数据模型/发布通道？
8. **预览与发布**
   - 是否需要 H5/小程序/APP 真机预览、二维码、定时发布、发布日历？
   - CMS 静态化失败是否需要重试队列/告警？
9. **共存与灰度**
   - 是否接受“旧后台保留、新后台 `/admin-next/`、按角色灰度”？
   - 灰度首批账号/角色是谁？回滚入口由谁控制？
10. **验收标准**
    - 是否以“页面-接口-权限”契约清单 + 关键路径 E2E 作为验收？
    - 性能/可访问性/安全基线是否纳入门禁？

---

## 附录 A：复现命令（只读）

```bash
# 1. 确认分支与提交
git -C /path/to/star-weiku rev-parse --short HEAD
# eeaa811

# 2. 确认后台没有前端工程
find xcwk-server -maxdepth 3 -name package.json
# 仅 tools/miniprogram-ci/package.json

# 3. 版本
head -5 xcwk-server/public/assets/element/vue.js          # Vue 2.6.14
head -1 xcwk-server/public/assets/js/axios.min.js         # axios 0.21.1
grep -o '2\.15\.6' xcwk-server/public/assets/element/index.js | head -1
head -1 xcwk-server/public/assets/libs/jquery/jquery.min.js # jQuery 3.6.0

# 4. 规模
find xcwk-server/app/admin/controller -name '*.php' | wc -l   # 69（含 Cms）
find xcwk-server/app/admin/view -name '*.html' | wc -l        # 104
find xcwk-server/public/components/admin -name '*.js' | wc -l # 153
find xcwk-server/app/admin/view -name '*.html' -print0 | xargs -0 cat | wc -l # 25669

# 5. 双栈
grep -rl "extend name='common/container'" xcwk-server/app/admin/view | wc -l   # 57
grep -rl "extend name='common/_container'" xcwk-server/app/admin/view | wc -l  # 34

# 6. 权限格式冲突
grep -n "checkPermission" xcwk-server/public/assets/js/common.js
grep -n "admin/Sucai/add" xcwk-server/database/menu_p4.sql
grep -n "checkPermission('/admin/Sucai/add" xcwk-server/app/admin/view/sucai/index.html

# 7. 断链
grep -n "createIndex\|createList\|createDetail" xcwk-server/app/admin/view/cms/do_html/index.html
grep -n "function doIndex\|function doList\|function doView" xcwk-server/app/admin/controller/Cms/DoHtml.php
grep -n "getExtend" xcwk-server/public/components/admin/cms/content/add.js
grep -n "function getExtends" xcwk-server/app/admin/controller/Cms/Content.php
grep -n "importData" xcwk-server/app/admin/view/sucai/index.html xcwk-server/app/admin/view/vip_card/index.html
grep -n "getVirtualAuthorId" xcwk-server/public/components/admin/sucai/*.js

# 8. 关联对象不一致
grep -rn "row\.user" xcwk-server/app/admin/view | wc -l  # 21 个文件
grep -n "listFields" xcwk-server/app/admin/controller/SucaiOrder.php
grep -n "row.user" xcwk-server/app/admin/view/sucai_order/index.html

# 9. 重复度（10 行块）
# 见正文 3.2 的脚本口径；结果 29.3%

# 10. 请求错误覆盖
# axios 499 次 / catch 196 次；51 个文件有调用但无 catch
```

## 附录 B：页面-API 映射（节选）

| 页面 | 列表 | 编辑/详情 | 其他动作 |
|---|---|---|---|
| 素材 | `POST /Sucai/index` | `/Sucai/getUpdateInfo`、`/Sucai/detail` | `sucaiUp/sucaiDown/delete/dumpdata/updateExt/batchAddDoc/copySucai` |
| 素材分类 | `/SucaiCat/index` | `/SucaiCat/getUpdateInfo` | `delete/updateExt/tree` |
| CMS 文章 | `/Cms.Content/index` | `/Cms.Content/getInfo` | `add/update/delete/updateExt/setPosition/getExtends` |
| CMS 栏目 | `/Cms.Catagory/index` | `/Cms.Catagory/getInfo` | `add/update/delete/updateExt/setSort` |
| CMS 静态化 | `/Cms.DoHtml/index` | `/Cms.DoHtml/getInfo` | `doIndex/doList/doView`（前端误写 `create*`） |
| 提现 | `/WithdrawApply/index` | `/WithdrawApply/getUpdateInfo` | `updateExt/batupdate/delete`（审核走 `pay_status=1`） |
| 作者审核 | `/AuthorApply/index` | `/AuthorApply/getUpdateInfo` | `verify/batchVerify/delete/updateExt` |
| 推广审核 | `/SpreadApply/index` | `/SpreadApply/getUpdateInfo` | `verify/batchVerify/delete/updateExt` |
| 卡密 | `/VipCard/index` | `/VipCard/getUpdateInfo` | `batchAdd/dumpdata/delete/updateExt`（无 `importData`） |
| 工作台 | `/Workbench/blocks` | — | `/Workbench/search`（仅 POST） |
| 菜单 | `/Base/getMenu` | — | `/Base/getRoleMenus` |
| 登录 | `/Login/index` | `/Login/verify` | `/Login/logout` |

## 附录 C：本次未验证/未知

- 未启动 PHP/MySQL，未做真实点击复验；所有“按钮不可用”结论基于路由/方法名静态比对。
- 未核对线上实际菜单（可能有手工节点，如 `TopicSucai`），以 `menu_p4.sql` 和补丁为准。
- 未做数据库数据量/慢查询压测；性能结论基于资源体积与代码结构。
- 未审计所有 61 个控制器的方法级权限；仅抽查素材、CMS、提现、审核、应用上下文。
- 未评估 C 端 `ZWXC-Star`；本文所有建议均限定在管理后台与后台 BFF。
