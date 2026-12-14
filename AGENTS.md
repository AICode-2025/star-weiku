# 星辰微库 · AI 开发规则（项目最高优先级入口）

> 所有 AI 助手（Trae / Cursor / Claude Code / Codex / 豆包 / 其他）在本项目内工作前必须先读本文件，全部规则对每次会话强制生效。
> 真源分工：TOKEN 规则 → `省TOKEN开发规则.md`；业务入口定位 → `PROJECT_MAP.md`；跨会话决策 → `决策台账.md`。本文件只写**现行事实与约束**，不写变更过程；与真源冲突时以真源为准。

---

## 一、项目基线与目录职责

- **品牌唯一**：星辰微库。以下三处必须一致，出现其它品牌名即视为缺陷：`ZWXC-Star/manifest.json` 的 `name`/`description`、`ZWXC-Star/pages.json` 的 `globalStyle.navigationBarTitleText`、数据库 `cd_config` 的 `site_title`/`copyright`。改名/换品牌时必须同时核对这三处，尤其 `pages.json` 的 `globalStyle.navigationBarTitleText`（只改数据库会留下前端旧标题）。数据库名 `bxb` 只是库名，不代表品牌。
- **项目根** = 当前工作目录（git 仓库根）。文档、交接、命令中一律用相对路径，不写盘符。
- **前后端分工**：前端 `ZWXC-Star`（uni-app x，多端同码）；后端 `xcwk-server`（ThinkPHP6）。
- **端承载**：`app/web` 已永久删除（D-004 已裁决，不再恢复服务端模板站点）；后端只有 `app/api`（接口）、`app/admin`（后台）、`app/index`（CMS 前台主题模板）三个应用，**没有 PHP 模板前台站**。PC、H5、微信小程序、Android、iOS、鸿蒙等全部由 `ZWXC-Star` 一套代码自适应承载。
- **两条发布通道**：素材内容走 API 实时下发（App/小程序/H5）；CMS 内容走后台静态化生成（`public/index.html`、`public/news/*.html`），二者互不混用。
- **CMS 站群本期不上线**：本期发布物不含 `app/index` 模板、`public/index.html`、`public/news/`、CMS 菜单/发布状态补丁（如 `database/20261211-patch-cms-menu.sql`、`database/20261214-patch-cms-publish-status.sql`）；后台 CMS 功能保留可维护。`public/static/cms` 源码入库；`app/index` 4 个源文件已随 `2f878bb` 入库，但本期不上线、不进发布物；生成产物（`public/index.html`、`public/news/`）由 `.gitignore` 排除。

| 目录 / 文件 | 职责 | 写入权限 |
|---|---|---|
| `xcwk-server/app/api` | 对外接口（JWT 鉴权） | 可写（稳定资产） |
| `xcwk-server/app/admin` | 后台控制器、视图、CMS 静态化 | 可写（稳定资产） |
| `xcwk-server/app/index` | CMS 前台主题模板 / 站群（源文件已入库，本期未上线、不进发布物） | 可写 |
| `xcwk-server/database` | `schema_*.sql` / `patch_*.sql` / `menu_*.sql` 迁移脚本 | 可写，必须幂等 |
| `xcwk-server/docs` | 接口契约、方案与比对报告、CMS 预览件 | 可写 |
| `xcwk-server/tools` | 小程序 CI 等工具脚本 | 可写 |
| `deploy` | 发布脚本 `pull.sh`、备份、健康检查、日志轮转 | 可写 |
| `xcwk-server/public/static/cms` | CMS 主题样式与封面图（手写源资产） | 可写 |
| `ZWXC-Star` | 前端多端工程（uni-app x） | 可写（稳定资产） |
| `.trae/documents` | 已批准的计划文档 | 只读执行；变更先确认 |
| `.trae/attachments` | 用户上传的只读附件 | 只读 |
| `CODE_WIKI.md` | 架构与运行说明 | 可更新，需与代码同步 |
| `PROJECT_MAP.md` | 业务入口「路径:行号」指针地图（≤60 行） | 可更新，行号失效时同步 |
| `省TOKEN开发规则.md` | TOKEN 规则定稿 | 定稿，变更需确认 |
| `决策台账.md` | 跨会话决策唯一事实源 | 新增决策须登记 |
| `临时文件/` | 唯一临时产物收容所 | 可写 |
| `临时文件/参考源码/` | 第三方与框架参考源码 | 只读，禁止写入 |

---

## 二、目录纪律（违反即视为交付不合格）

1. **临时产物一律进项目根下的 `临时文件/`**，不得落在项目根，也不得落在任何源码树内。
2. 临时区按用途分子目录，禁止平铺：
   - `tmp/`：一次性中间件（解压包、转换稿、试跑脚本、日志）
   - `参考源码/`：第三方仓库、竞品源码、框架副本
   - `分析草稿/`：未定稿的分析、对比、审计、核查报告
   - `截图与导出件/`：截图、图片/PDF、抓包、数据库导出
   - `试编译与临时数据库/`：试编译产物、临时数据库、demo 工程
3. 文件直接放入 5 个用途目录，文件名用 `YYYYMMDD-用途-简述`；确需多文件目录时才建一级子目录（`用途-简述`），禁止按日期层层嵌套。
4. **报告落点**：核查、审计、对比、就绪度类报告一律进 `临时文件/分析草稿/`；只有用户确认的最终交付版可放项目根，文件名带「最终」或业务名。
5. 禁止在源码树内出现 `xxx_backup`、`副本(1)`、`test`、`demo`、`new`、`未使用`、随手脚本等残留物；**预览截图、方案稿、页面预览件不得落在 `xcwk-server` 源码树**（确需随代码评审的放 `xcwk-server/docs/` 并以目录归档）。
6. 依赖缓存不进项目目录：Node 用全局 store，Composer 用全局 cache，Python 虚拟环境放 `临时文件/试编译与临时数据库`。
7. 密钥、证书、`.env` 明文不得写进临时文件长期留存；用完即删或移入安全位置。
8. 不覆盖、不删除用户已有文件；改写前先读，删除前先确认不是用户成果。
9. 任务结束时自检 `git status` / 目录列表，出现不该有的新文件即归位到临时区。
10. `临时文件/参考源码/` 下所有内容只读，任何情况下不得写入或修改。

---

## 三、项目技术栈（未经用户明确同意，不得更换）

- **后端**：PHP + ThinkPHP6，接口在 `xcwk-server/app/api`，统一 JWT 鉴权；后台在 `xcwk-server/app/admin`。
- **前端**：uni-app x + 蒸汽模式（vapor）+ uni-ui-x，工程目录 `ZWXC-Star`。
- **编译器**：HBuilderX 5.39（本机 CLI 实测可用），团队统一版本。
- **前端语言**：`.uvue` 视图 + `<script setup lang="ts">` + TypeScript 逻辑。
- **状态管理**：Pinia（TS），目录 `ZWXC-Star/stores`；持久化在 store 内手写，不引第三方持久化插件。
- **支付**：仅微信支付（小程序 JSAPI、Android/iOS App 支付、H5 JSAPI/MWEB）。
- **iOS**：与其它端一致，不设虚拟内容禁售拦截；上架合规风险由运营评估。
- **交付范围**：Android、iOS、微信小程序、H5、鸿蒙及其它支持的小程序，同一代码库同批交付。
- 需要更换框架、组件库、状态管理或支付渠道时，先出方案并等用户确认，不得直接改。

---

## 四、前端硬规则

### 4.1 语法与渲染
1. 只用组合式 API（`script setup`），**禁止选项式 API、禁止 mixin**。
2. vapor-first、VDOM 兼容：代码必须同时能在 App（蒸汽）与 Web/小程序（VDOM）运行。
3. 平台差异（登录、支付、分享、客服、更新、权限）**只能写在 `ZWXC-Star/platform/` 与 `ZWXC-Star/common/`**；`pages/` 内禁止出现 `#ifdef`。

### 4.2 CSS
4. 只用 **class 选择器**；禁止 tag / id / 属性选择器，禁止关系选择器。
5. 禁止 `scoped`；统一使用样式隔离策略 2.0。
6. 样式不继承：文字必须写在 `<text>` 内，`view` 只做容器；不要在 `view` 上写字体颜色/字号。
7. 显式声明 `flex-direction`（默认是 column）；只使用 flex 布局与绝对定位。
8. 单位优先 `px`；`rpx` 只用于需要随屏宽变化的宽度，禁止字号/边距/圆角滥用 rpx。
9. 颜色、字号、间距、圆角、层级必须走 `common/styles/tokens.css` 或 CSS 变量，禁止散落硬编码。
10. `z-index` 只在同层兄弟节点间生效；`!important` 只能写在 class 中。

### 4.3 组件与 UI
11. uni-ui-x 只通过 `uni_modules` 引入；**禁止直接修改官方组件源码**，自定义样式走组件 class/style、`externalClass` 与 CSS 变量。
12. `externalClasses` 必须在 `defineOptions` 中以静态字面量声明；外部传入值是空格分隔字符串。
13. 缺口组件自研为 `components/ui-*`（现有 `ui-empty`、`ui-price`、`ui-search`、`ui-skeleton`、`ui-loading`、`ui-icon`、`ui-swiper` 等）；不引入第三方 vue 组件库。
14. 长列表统一用 `components/list-wrap`：App 用 `list-view`（`v-for` 必须带 `:key`，`list-item` 与 `list-view` 必须同文件）；Web/小程序用 `scroll-view + v-for`。业务页不直接写 `list-view`。
15. 新增组件必须同时验证 App、微信小程序、H5 三端。

### 4.4 请求与数据
16. **唯一请求入口** `ZWXC-Star/common/request.ts`（请求头组装见 `request.ts:44-48`，上传通道见 `request.ts:92`）；页面禁止直接调用 `uni.request`。
17. 业务接口按域放 `ZWXC-Star/api/*.ts`，类型放 `ZWXC-Star/types/*.ts`；页面只调用 `api` 层。
18. 禁止猜接口字段；字段以 `xcwk-server/docs/shared/接口契约.md` 与后端 `route.php` / controller 为准，缺失先补契约。
19. Pinia 只放全局态（用户、配置、应用状态）；页面局部状态留在页面内，不上提 store。

### 4.5 页面与路由
20. 所有页面必须注册到 `ZWXC-Star/pages.json`；新增页面必须同时补：路由、入口、空壳页面、API 方法占位。
21. 主包放详情、搜索、登录、支付结果等直达页；`pagesSub/{user,author,trade}` 放用户、作者、交易类分包页。
22. **tabBar**：`pages.json:55-65` 原生 list 顺序为「首页 / 打卡 / 专题 / 我的」；页面用 `uni.hideTabBar` 隐藏原生层，实际显示由自绘 `components/app-tabbar` 的 `navList` 决定（`app-tabbar.uvue:51-80`），顺序为「首页 / 专题 / 打卡 / 我的」——**两者顺序尚未对齐**；页面 `:active` 以 navList 索引为准（0=首页、1=专题、2=打卡、3=我的），不得按原生 list 顺序换算。改动 tabBar 需用户确认。
23. 全量骨架优先：先把所有页面做成可点击空壳，再逐页填业务；禁止只做单端或只做主链路就宣称完成。

### 4.6 平台能力
24. iOS 不做禁售拦截：价格、购买、会员开通、积分兑换、卡密兑换入口不按端隐藏；下单请求照常带端标识用于分端下单与统计，后端只记录不拦截。
25. 微信支付按场景封装在 `platform/pay.ts`：小程序 JSAPI、Android/iOS App、H5 微信内 JSAPI / 浏览器 MWEB；鸿蒙与其它小程序无微信支付，统一引导微信小程序或 H5。
26. 登录：App/H5/鸿蒙用手机号验证码；微信小程序用 `qrcodeLogin`；禁止在页面里直接写平台登录代码。
27. 不使用 `nativeplugins`；原生能力只能通过 uts 插件。
28. H5 使用 hash 路由；不引入 SSR。
29. 端标识统一由 `ZWXC-Star/platform/env.ts` 产出（`ios / android / harmony / mp-weixin / h5`），页面不得自行判断端。

### 4.7 构建与验证
30. **三端编译是默认动作**：每次前端改动收尾默认跑三端编译，任一失败即视为未完成。
    ```powershell
    & 'D:\HBuilderX\cli.exe' publish web --project 'ZWXC-Star'
    & 'D:\HBuilderX\cli.exe' publish mp-weixin --project 'ZWXC-Star'
    & 'D:\HBuilderX\cli.exe' publish app --type appResource --project 'ZWXC-Star'
    ```
    `--project` 传项目内 `ZWXC-Star` 的实际路径；产物在 `ZWXC-Star/unpackage/dist/build/{web,mp-weixin}` 与 `unpackage/resources/{app-android,app-ios}`。
31. 编译产物 `unpackage/` 不进 git。
32. 性能测试必须用 **release 正式包**；禁止用 debug 运行数据下结论。
33. 列表、富文本、弹窗必须跨端验证；性能结论需注明设备、端、构建方式。

---

## 五、接口、数据与发布通道（固定，不得擅改）

- 接口全部 **POST**；URL = `{apiUrl}/{Controller}/{Method}`。
- 请求头注入 `X-App-Code`（`kb` / `psy`）与 `X-Client-Platform`，**不传 `tenant_id`**；鉴权头 `Authorization: token`（组装位置 `ZWXC-Star/common/request.ts:44-48`，上传通道见 `:92`）。
- 返回 `{status, msg, data, token?}`；`200` 成功，`201` 业务错误，`101` 登录过期，`102` 无权限，`403` 应用不一致，`411` 校验失败。
- 登录过期统一清 token 并跳登录页；其他错误统一 toast `msg`；`data` 原样交给业务层。
- JWT 有效期 30 天（`xcwk-server/config/my.php:34`）；token 存本地 `token`，用户信息存 `userinfo`。
- 环境与基址唯一入口 `ZWXC-Star/common/env.ts`：`ENV` 为 `dev` 时走 `http://127.0.0.1:8899/api`（`dev`，本地联调），`prod` 由 `DIST` 派生；换域名/应用编码只改 `DIST`。
- 新增后端接口必须同步更新 `xcwk-server/app/api/route/route.php` 与 `xcwk-server/docs/shared/接口契约.md`；需登录接口必须显式进 `$auth`。
- 后端配套未完成前可 Mock，但 Mock 字段必须与契约一致，并在交付说明中标注。
- **发布通道分离**：素材内容（`Sucai*`、`TopicSucai`、`File` 等）只走 API；CMS 内容（`cd_catagory` / `cd_content` / `cd_frament` / `cd_position`）只走后台静态化，前端 `api/` 不得出现 CMS 调用。
- **后台授权**：授权树键取节点 `val`，`val` 必须全局唯一（新增/修改时硬校验）；权限为**登录时快照**（`session('admin.access')`），改动节点或角色后必须重新登录才生效。
- **迁移脚本**：放 `xcwk-server/database/`，命名 `schema_*` / `patch_*` / `menu_*`，必须幂等（`CREATE TABLE IF NOT EXISTS`、`INSERT IGNORE`、条件更新等），并在 `deploy/pull.sh` 的 `MIGRATE_FILES` 登记顺序；**菜单类补丁必须排在 `menu_p4.sql` 之后**，避免被其清理或回退。
- 后端细则（路由、鉴权、资金支付、越权、上传、验证）见 `xcwk-server/DEV_RULES.md`；本节为顶层约定，细则与代码冲突时以代码为准。

---

## 六、AI 协作流程（每次任务强制执行）

1. **开工前**：读本文件与相关已批准计划；项目结构按 `PROJECT_MAP.md` 定位、`CODE_WIKI.md` 按节 grep，不通读；复述「目标 / 边界 / 验收」，确认后再动手。
2. **复杂任务先计划**：多文件、跨层、架构类改动，先出方案并等确认；不得跳过方案直接大改。
3. **先给影响面**：列出要改的文件/目录、要保留的接口；大改前确认 git 回退点。
4. **最小改动**：只做需求内的事，不顺手重构、不预建抽象层、不加未要求的配置/开关。
5. **批量前先验证一个**：跨文件重复改动，先改 1 个文件验证，再批量。
6. **按需验证**：用户没明确要求时，不跑全量测试/lint/typecheck/基线；只做单条复现或用例对比，并说明本次没跑哪些检查。
7. **失败两次即停**：同一方案连续失败两次，停手讲思路，换方案后再试。
8. **不编造**：不确定的信息标注“推测”；版本号、接口字段、性能数据必须给出处或实测依据。
9. **长任务**：先输出「进展 + 待办」；交接统一写入 `临时文件/tmp/HANDOFF-<任务名>.md`，格式为「进展 / 待办 / 相关文件:行号」；待办清空后归档为 `HANDOFF-YYYYMMDD.md`，不直接删除。
10. **收尾自检**：只清理本次任务产生的一次性中间件；`HANDOFF-*.md`、`截图与导出件/`、`分析草稿/`、`参考源码/`、`试编译与临时数据库/` 默认保留，并分别列出「本次清理路径」与「本次保留路径」。
11. **以项目实际为准，验证阶段不替用户决策**：任何时候以本项目实际情况（资源/知识付费平台、uni-app x 多端同码、现有后端与数据表现状）为准；在想法、方案、原型等验证阶段，只给选项、利弊与代价，不替用户拍板，不自行延伸或改写项目方向，不引入与项目实际不符的内容模型、命名与业务假设。
12. **规则与实现冲突时**：以源码/数据库实际状态为准，先报告冲突点与「文件:行号」，按流程申请修订规则，不静默沿用旧说法。

---

## 七、禁止清单（出现即判不合格）

- 擅自更换前端框架、组件库、状态管理、支付渠道或工程目录。
- 使用选项式 API、mixin、`scoped`、关系选择器，或在 `view` 上写文字样式。
- 在 `pages/` 里写平台条件编译或端判断。
- 页面直接 `uni.request` 或绕过 `api/` 层；前端 `api/` 调用 CMS 接口。
- 修改 `uni_modules` 官方组件源码、修改只读参考源码。
- 使用星辰微库以外的品牌名。
- 在项目根或源码树留下临时文件、调试脚本、备份文件、预览截图。
- 删除/覆盖用户已有文件，或未经确认删除数据。
- 未经要求跑全量测试/基线，或用 debug 包性能数据下结论。
- 编造接口字段、返回结构、版本要求或性能数字。
- 以「了解项目」为由通读 `vendor/`、`runtime/`、`wxapp/`、`public/static`（`cms/` 除外）、`public/assets`、`临时文件/参考源码/`，或整篇加载 `CODE_WIKI.md`。
- 在想法/方案验证阶段替用户做决策，或引入与项目实际不符的内容模型、命名与业务假设。
- 未经确认把 CMS 站群（`app/index`、`public/news`、CMS 菜单补丁）放进发布物。

---

## 八、开工 / 收尾自检清单

**开工**
- [ ] 已读本文件与相关计划，按 `PROJECT_MAP.md` 定位
- [ ] 已复述目标 / 边界 / 验收
- [ ] 已列出影响文件清单与回退点
- [ ] 已确认本次临时文件路径在 `临时文件/<用途>/`

**收尾**
- [ ] 未修改只读参考源码与 `.trae/attachments`
- [ ] 未在项目根/源码树留下临时文件、预览截图
- [ ] 仅清理本次任务的一次性中间件，未删除 HANDOFF、截图、草稿、参考源码
- [ ] 已分别列出「本次清理路径」与「本次保留路径」
- [ ] 前端改动已跑 web / mp-weixin / app 三端编译，并说明未跑项
- [ ] 已汇总改动、验证结果、未完成项

---

## 九、TOKEN 纪律（读取与输出，与上文规则同级强制执行）

**禁读区**
1. `xcwk-server/vendor/`、`xcwk-server/runtime/` 一律禁止读取，需要时只 grep 具体类名/函数名。
2. `xcwk-server/wxapp/` 为编译产物，禁止通读；仅 `siteinfo.js` 可按需读取单行。
3. `xcwk-server/public/static/`、`xcwk-server/public/assets/` 禁止读取，**唯一例外是 `xcwk-server/public/static/cms/`**（手写主题样式与封面图，属可维护源资产）。
4. `临时文件/参考源码/`、`.trae/attachments` 全部只读，禁止目录遍历，只允许按已知路径 grep 单个符号。

**定位优先**
5. 先 `Grep`/`Glob` 拿「文件:行号」，再 `Read` 命中行段；单次读取不超过 200 行。
6. 禁止以「先了解项目」为由整文件通读；不确定入口时查 `PROJECT_MAP.md`。
7. `CODE_WIKI.md` 只按小节标题 grep，命中后只读该段，禁止整篇加载。
8. 读取优先级固定为：`PROJECT_MAP.md` → `CODE_WIKI.md` 对应小节 → 具体源码行段，逐级下钻，命中即停。

**会话与交接**
9. 一个任务一个会话；任务切换或上下文将满时，先把「进展 / 待办 / 相关文件:行号」写入 `临时文件/tmp/HANDOFF-<任务名>.md`，下一会话先读该文件；该文件不参与收尾清理，待办清空后归档为 `HANDOFF-YYYYMMDD.md`。
10. 同一事实只查一次；已确认的结论直接引用「文件:行号」，不重复打开、不重复搜索。

**输出收敛**
11. 只报结论与关键「文件:行号」，不复贴代码、不复述思考过程。
12. 验证范围以用户指定为准，不默认跑全量测试/lint/typecheck/基线；未跑项一句话说明。
13. 交付说明固定三段：改了什么（文件:行号）、怎么验证、遗留什么，并分列「本次清理」与「本次保留」两份路径清单。

---

## 十、给 AI 的一句话指令（可直接粘贴）

> 在本项目（星辰微库，工作目录即项目根）开发时：品牌只用「星辰微库」；临时文件、试跑脚本、解压包、参考源码、分析草稿一律放入 `临时文件\<tmp|参考源码|分析草稿|截图与导出件|试编译与临时数据库>\`，项目根与源码树只保留稳定资产与确认过的定稿；只读目录不得改动；前端固定 uni-app x 蒸汽模式 + uni-ui-x + TypeScript + Pinia，vapor-first 且兼容 VDOM，页面层禁止条件编译，收尾默认跑 web / mp-weixin / app 三端编译（`publish app --type appResource`）；支付仅微信、iOS 不做虚拟内容禁售拦截；接口全部走 `common/request.ts` 并遵守 `{status,msg,data}` 契约；素材走 API、CMS 走静态化，CMS 站群本期不发布；后台授权键为 `val`、权限是登录快照、菜单改动走幂等 SQL 且排在 `menu_p4` 之后；省 TOKEN 按 `PROJECT_MAP.md` 定位、`CODE_WIKI.md` 按节 grep、只读命中行段（≤200 行），禁读 `vendor/`、`runtime/`、`wxapp/`、`public/static`（`static/cms/` 除外）、`public/assets`、`临时文件/参考源码/`；任务交接写 `临时文件/tmp/HANDOFF-<任务名>.md`（进展/待办/文件:行号），待办清空后归档不删除；复杂改动先计划、先列影响面、先验证一个再批量；任务结束只清理本次产生的一次性中间件，并分列「本次清理」与「本次保留」路径。
