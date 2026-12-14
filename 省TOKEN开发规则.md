# 星辰微库 · 省 TOKEN 开发规则（定稿）

> 适用：所有 AI 会话（Trae / Cursor / Claude Code / Codex 等）在本项目内工作。
> 配套：`AGENTS.md`（最高优先级）、`PROJECT_MAP.md`（指针地图）、`CODE_WIKI.md`（按节查阅）。
> 原则：先定位、再按行段读；命中即停；只报结论与「文件:行号」。

---

## 一、禁止

| # | 适用场景 | 错误做法 | 正确做法 |
|---|---|---|---|
| 1 | 查框架源码 | 打开 `xcwk-server/vendor/` 目录逐个文件看 | 只按类名 grep，如 `Grep("class Jwt", "xcwk-server/vendor")`，命中即停 |
| 2 | 看运行日志 | 通读 `xcwk-server/runtime/` 下的日志/缓存 | 只 grep 报错关键字，或直接读取用户给定的单条日志 |
| 3 | 看旧小程序 | 遍历 `xcwk-server/wxapp/` 的 400+ 编译产物 | 只读 `wxapp/siteinfo.js` 单行；业务逻辑改看 `app/api` 与接口契约文档 |
| 4 | 看静态资源 | 打开 `xcwk-server/public/static/`、`public/assets/` | 不读（`xcwk-server/public/static/cms/` 除外，属手写源资产，可读写）；确需确认文件名时用 `Glob` 只看路径 |
| 5 | 看参考实现 | 遍历 `临时文件/参考源码/` 找答案 | 已知路径下 grep 单个符号；该目录只读，禁止写入 |
| 6 | 了解某个功能 | 从文件第 1 行读到结尾「先熟悉一下」 | 先 `Grep` 函数名拿行号，再 `Read` 该行段（≤200 行） |
| 7 | 查项目架构 | 整篇加载 1100+ 行的 `CODE_WIKI.md` | 先 grep 小节标题（如 `^## 5\. API`），只读命中段 |
| 8 | 查已确认结论 | 换会话后重新搜索同一事实 | 先读 `临时文件/tmp/HANDOFF-<任务名>.md`，直接复用「文件:行号」 |
| 9 | 读大文件 | 一次性 `Read` 整个控制器（800+ 行） | 先 grep 目标方法，再按 `offset/limit` 读 50–200 行 |
| 10 | 验证改动 | 未要求就默认跑全量测试/lint/typecheck | 只跑用户指定或用例级验证，未跑项一句话说明 |
| 11 | 找接口字段 | 猜字段或翻旧前端 | 查 `业务开发蓝图-接口契约清单.md` 与 `app/api/route/route.php` 对应行 |
| 12 | 找数据表字段 | 全量读 `database/schema.sql` | `Grep("CREATE TABLE `cd_xxx`")` 命中后只读该表段 |

---

## 二、必须

| # | 适用场景 | 错误做法 | 正确做法 |
|---|---|---|---|
| 1 | 任何代码定位 | 直接按目录一层层翻 | 先 `Grep`/`Glob` 得到「文件:行号」，再按行段读 |
| 2 | 新会话开场 | 从零探索项目 | 先读 `AGENTS.md` → `PROJECT_MAP.md`，按指针下钻 |
| 3 | 查业务实现 | 从 `CODE_WIKI.md` 目录页开始顺读 | 按节标题 grep，如 `## 5. API`、`## 9. 数据库设计` |
| 4 | 读源码 | 单次读 500 行以上 | 单次 ≤200 行；超出则先缩小 grep 条件 |
| 5 | 读配置 | 通读 `config/my.php` | 只 grep 键名，如 `jwt_secrect`、`pay_mock` |
| 6 | 查支付链路 | 分别翻多个控制器 | 查 `PROJECT_MAP.md` 的「订单/支付」段，按行号直达 |
| 7 | 查权益/分润 | 读整个 `AccessService` | 只读 `AccessService.php:21` 起的 `check()` 方法段 |
| 8 | 任务切换 | 同一会话混做多个不相关任务 | 一个任务一个会话；切换前先写交接 |
| 9 | 上下文将满 | 直接开新会话丢上下文 | 先写 `临时文件/tmp/HANDOFF-<任务名>.md`：「进展 / 待办 / 相关文件:行号」；待办清空后归档为 `HANDOFF-YYYYMMDD.md`，不直接删除 |
| 10 | 汇报进展 | 大段复述搜索过程 | 只给结论 + 关键「文件:行号」，过程省略 |
| 11 | 交付说明 | 只说“已完成” | 固定三段：改了什么（文件:行号）、怎么验证、遗留什么 |
| 12 | 行号失效 | 按旧行号乱读 | 用同一符号重新 grep，更新 `PROJECT_MAP.md` 后继续 |

---

## 三、输出

| # | 适用场景 | 错误做法 | 正确做法 |
|---|---|---|---|
| 1 | 回答定位类问题 | 贴 100 行源码 | 写「`User.php:32` 是扫码登录入口」 |
| 2 | 说明改动 | 逐条复述思考 | 列「文件:行号 + 一句话改动」 |
| 3 | 说明验证 | 写“应该没问题” | 写实际执行的命令/用例与结果；未跑项明确列出 |
| 4 | 交接 | 用自然语言散写 | 固定三段：进展 / 待办 / 相关文件:行号 |
| 5 | 不确定信息 | 当成事实陈述 | 标注「推测」并给出核实方式 |
| 6 | 任务收尾清理 | 说一句“清空临时区”就整目录删 | 只删本次任务的一次性中间件（解压包、转换稿、试跑脚本、调试输出、本次运行日志）；`tmp/HANDOFF-*.md`、`截图与导出件/`、`分析草稿/`、`参考源码/`、`试编译与临时数据库/` 默认保留 |

**保留与清理判据（按事件触发，不设天数）**
- `参考源码/`：永久只读，永不参与清理。
- `截图与导出件/`：结论写入交付说明后清。
- `分析草稿/`：结论归档进 `CODE_WIKI.md` 或交付文档后清。
- `试编译与临时数据库/`：对应验证结论被引用过后清。
- `tmp/HANDOFF-*.md`：待办清空后归档为 `HANDOFF-YYYYMMDD.md`，不直接删除。

每次交付说明必须分列「本次清理」与「本次保留」两份路径清单。

---

## 四、可直接粘贴的一句话指令

> 在本项目（工作目录即项目根）工作：先读 `AGENTS.md` 与 `PROJECT_MAP.md`；用 Grep/Glob 定位到「文件:行号」再按行段读（单次 ≤200 行）；禁读 `xcwk-server/vendor/`、`runtime/`、`wxapp/`（仅 siteinfo.js 可按需）、`public/static`（`static/cms/` 除外）、`public/assets`、`临时文件/参考源码/`、`.trae/attachments`；`CODE_WIKI.md` 按小节 grep 后只读该段；一个任务一个会话，交接写 `临时文件/tmp/HANDOFF-<任务名>.md`（进展/待办/相关文件:行号），待办清空后归档不删；收尾只清理本次产生的一次性中间件，HANDOFF、截图、草稿、参考源码、数据库导出默认保留；输出只报结论与「文件:行号」，不复贴代码；验证范围以我指定为准。

---

## 五、本项目读取优先级表

| 需要的信息 | 第一站 | 第二站 | 第三站 | 禁止 |
|---|---|---|---|---|
| 功能入口（登录/支付/订单等） | `PROJECT_MAP.md` 对应分组 | `CODE_WIKI.md` 第 5 章 | 具体控制器行段 | 翻 `wxapp/` |
| 接口是否存在、是否要登录 | `app/api/route/route.php:8` / `:78` | `CODE_WIKI.md:405` | 控制器方法 grep | 猜接口名 |
| 接口字段与返回结构 | `业务开发蓝图-接口契约清单.md` | 控制器方法行段 | `CODE_WIKI.md:478` | 读旧前端拼字段 |
| 权益判断规则 | `AccessService.php:21` | `CODE_WIKI.md:442` | `VipUnlock` 控制器 | 读整个 service 文件 |
| 支付流程 | `SucaiOrder.php:22` / `:137` | `WechatPayService.php:16` | `CODE_WIKI.md:464` | 读 `vendor/` 支付 SDK |
| 分润/提现规则 | `config/my.php:101` | `SucaiOrder.php:249` | `WithdrawApply.php:30` | 全表扫描 |
| 表结构与字段 | `PROJECT_MAP.md` 的「数据表」行号 | `schema.sql` 该表段 | `CODE_WIKI.md:806` | 整篇读 schema |
| 配置项 | `config/my.php` 键名 grep | `CODE_WIKI.md:954` | `.env` 对应键 | 通读配置文件 |
| 后台入口 | `app/admin/controller/Login.php:18` | `CODE_WIKI.md:605` | 后台路由 | 读 `public/assets` |
| Web 端入口 | `app/web/controller/Index.php:11` | `CODE_WIKI.md:691` | 模板按需 | 遍历 `view/` |
| 历史决策与结论 | `CODE_WIKI.md` 对应小节 | `.trae/documents/` 计划 | `临时文件/tmp/HANDOFF-<任务名>.md` | 重新全仓扫描 |
| 目录与临时文件规则 | `AGENTS.md` 第一、二节 | `CLAUDE.md` | — | 凭记忆执行 |
