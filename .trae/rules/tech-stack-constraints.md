---
description: 星辰微库技术栈硬约束（ThinkPHP 6 / uni-app x / MySQL bxb / Playwright 边界 / openapi.yaml 契约）
alwaysApply: true
---

# 技术栈硬约束（始终生效）

> 与 `AGENTS.md:58`「三、项目技术栈」同源；与 `决策台账.md` 冲突时以决策台账为准，并同步修订本文件。未经用户明确同意，不得更换下列任何一项。

## 1. 后端：PHP + ThinkPHP 6，只用 `php think`

- 启动、构建、迁移、控制台任务一律用 `php think ...`；本地启动 `php think run -H 127.0.0.1 -p 8899`（`决策台账.md` D-007）。
- **禁止套用 Laravel `artisan`**：不得执行 `php artisan ...`，不得引入 `laravel/framework`、`laravel/sanctum` 等 Laravel 专属包。
- **禁止套用 Laravel 目录约定**：不新建 `routes/api.php`、`app/Http/Controllers`、`app/Models`、Laravel 风格 `database/migrations`。后端工程根为 `xcwk-server`，应用目录固定 `app/api`、`app/admin`、`app/index`，路由在 `xcwk-server/app/api/route/route.php`。
- 迁移脚本放 `xcwk-server/database/`，命名 `schema_*` / `patch_*` / `menu_*`，必须幂等，并按顺序登记到 `deploy/pull.sh` 的 `MIGRATE_FILES`（`AGENTS.md:129` 第五节）。

## 2. 前端：uni-app x（UTS / UVUE），不是普通 Vue

- 前端工程固定 `ZWXC-Star`：`.uvue` 视图 + `<script setup lang="ts">` + TypeScript + Pinia。
- **禁止套用普通 Vue/React 技能**：不得新建 `.vue` 单文件组件，禁止选项式 API、mixin、`scoped`、关系/标签/id 选择器，禁止 React、JSX、Next、Nuxt 等方案。
- **UTS 是强类型语言**：变量、函数参数、返回值、接口字段必须显式声明类型；禁止用 `any` 逃逸类型检查，禁止依赖 JS 动态类型技巧（隐式类型转换、动态属性挂载、`eval`）。
- 平台差异（登录、支付、分享、客服、更新、权限）只能写在 `ZWXC-Star/platform/` 与 `ZWXC-Star/common/`；`pages/` 内禁止 `#ifdef` 与端判断。
- 前端收尾默认跑 web / mp-weixin / app 三端编译，命令与产物路径见 `AGENTS.md:116`（4.7）。

## 3. 数据库：本地 MySQL，库名 `bxb`，严禁指向生产库

- 数据库为本地 MySQL 8，库名 `bxb`，表前缀 `cd_`；连接信息只来自本机 `.env` 与环境变量，不入库、不写进文档。
- **账号分权**：架构师与测试只使用只读账号（`MYSQL_USER_RO`，仅 `SELECT`/`SHOW`/`EXPLAIN`）；后端使用读写账号。只读/读写凭证只放 Agent Vault 或本机环境变量。
- **严禁把任何配置、脚本、MCP 模板指向生产库**（生产库路径见 `deploy/`，属高危区）；需要连生产时必须先说明理由并取得用户同意。
- 表结构与字段语义以 `xcwk-server/database/` 与代码实际为准，不猜列名、不猜枚举值。

## 4. 验证边界：Playwright 只测 H5 / Web

- Playwright 仅用于 H5 / Web 端验证：本地后端 `http://127.0.0.1:8899`，或 H5 静态预览 `php -S 127.0.0.1:5173 -t ZWXC-Star/unpackage/dist/build/web`（D-007）。
- **App / 小程序端必须用真机或 HBuilderX 验收**，不得用 Playwright、浏览器移动端模拟或响应式缩放冒充原生端测试。
- 测试结论必须注明：端（h5 / mp-weixin / android / ios / harmony）、构建方式（release / debug）、设备或模拟器型号；原生端无真机证据时只能标「未验证」，不得判通过。

## 5. 接口契约：`openapi.yaml` 是唯一事实来源

- 前后端一律以仓库根 `openapi.yaml` 为准，**不得自行猜测字段名、类型、必填性与返回结构**；实现与契约不一致时先报冲突，不静默按实现改契约。
- 新增或修改接口的顺序固定：先改 `openapi.yaml`（含 `info.version`）→ 后端实现 → 前端 `types/*.ts` 与 `api/*.ts` 对齐 → PR 附契约变更说明。
- **现状缺口（2026-12-15 核对）**：仓库尚无 `openapi.yaml`；当前过渡文档为 `xcwk-server/docs/shared/接口契约.md:1`（其自述「唯一真源」）。该缺口需登记 ADR（D-014 起），在 `openapi.yaml` 落地前，接口变更必须同步写入过渡文档并在 PR 注明；`openapi.yaml` 落地后立即以其为准。

## 6. 协作交接物固定

| 交接物 | 唯一落点 | 规则 |
|---|---|---|
| 架构决策记录（ADR） | `决策台账.md` | 续编号 D-014，一行一条，写现行结论与落地位置 |
| 接口契约 | `openapi.yaml`（仓库根） | 变更必须附在 PR 说明中 |
| 代码 | `master` 分支 + PR | `master` 为基线，PR 引用 ADR 编号 |
| 测试报告 | PR 评论或 `xcwk-server/docs/`（草稿放 `临时文件/分析草稿/`） | 必须关联 PR 编号与 `openapi.yaml` 的 `info.version` |

## 7. 一句话自检

> 写后端前先问「这是 ThinkPHP 还是 Laravel」；写前端前先问「这是 uni-app x/UTS 还是普通 Vue」；连库前先问「这是本地 bxb 还是生产」；跑 Playwright 前先问「这是 H5 还是原生端」；改接口前先问「openapi.yaml 改了吗」。
