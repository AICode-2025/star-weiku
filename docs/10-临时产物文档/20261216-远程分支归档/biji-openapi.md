# 得到大脑开放平台（biji.com/openapi）开发文档全量整理

> 本文档由公开文档站 https://www.biji.com/openapi 的「开发文档」页逐页抓取整理，内容全部来自站点渲染结果，未做补充或推测。
> 所有接口、字段、错误码均可在文末「抓取清单」列出的来源 URL 复核。

| 项目 | 值 |
| --- | --- |
| 站点 | https://www.biji.com/openapi（SPA，文档位于「开发文档」Tab） |
| 文档正文页数 | 51（6 篇指南/说明页 + 44 个 REST 接口页 + 1 个 Webhook 回调页） |
| 接口数 | 44 个 REST 操作 + 1 个 Webhook 回调 |
| Base URL | `https://openapi.biji.com/open/api/v1`（资源完整地址 = Base URL + `/resource/...`） |
| 鉴权 | 请求头 `Authorization: gk_live_xxx` + `X-Client-ID: cli_xxx`；企业代授权另需 `X-Grant-ID: grt_xxx` |
| 官方 OpenAPI 规范文件 | 站点未提供可下载的 OpenAPI JSON/YAML（详见「未抓取到 / 站点未提供」） |
| 抓取时间 | 2026-12-16（UTC+8） |
| 抓取方式 | 无头 Chromium（Chrome 157）渲染 + 逐页 deep link 复核 |

## 目录

- [1. 抓取说明与站点结构](#1-抓取说明与站点结构)
- [2. 接入总览（鉴权 / 额度 / 错误 / 限流）](#2-接入总览)
- [3. 接口索引](#3-接口索引)
- [4. 文档正文](#4-文档正文)
  - [4.1 开始](#41-开始)
  - [4.2 API 文档](#42-api-文档)
  - [4.3 配额与错误](#43-配额与错误)
- [5. 未抓取到 / 站点未提供](#5-未抓取到--站点未提供)
- [6. 抓取清单](#6-抓取清单)
- [附录 A：侧边栏导航树](#附录-a侧边栏导航树)

## 1. 抓取说明与站点结构

### 1.1 站点形态

- 站点为 Vue SPA，文档不是独立 HTML 页面，全部渲染在 `https://www.biji.com/openapi` 的「开发文档」Tab 内。
- Tab 与具体文档通过 query 参数定位，可深链直达：`https://www.biji.com/openapi?tab=docs&doc=<slug>`（点击侧边栏后地址栏会更新，例如 `?tab=docs&doc=note-list`）。
- 左侧导航为「分组 + 页」两级：`开始`、`API 文档`（含账户与配额、笔记接口、录音设备笔记接口、Webhook 事件通知、媒体接口、知识库、标签、博主订阅、直播订阅、语义召回）、`配额与错误`。分组标题本身不含独立内容页，点击只做折叠/展开。
- 文档正文由前端 chunk 渲染，服务端只在首页输出一段 SEO 静态摘要（`#site-static-content`）；因此必须用无头浏览器渲染后再取 DOM，直接 `curl` 只能拿到骨架。

### 1.2 抓取与复核方法

1. 用无头 Chromium 打开 `https://www.biji.com/openapi`，点击「开发文档」Tab，读取侧边栏全部导航项。
2. 逐个点击导航项，记录地址栏 `doc` 参数（slug）、标题、正文 DOM 与纯文本。
3. 再按 `?tab=docs&doc=<slug>` 逐个直接加载，确认每页可独立复现、标题一致（51/51 通过）。
4. HTML 表格、代码块、列表、提示行按结构转换为 Markdown，不做人工改写。

### 1.3 页面 URL 规律

- 文档页统一前缀：`https://www.biji.com/openapi?tab=docs&doc=<slug>`
- 不存在 `/openapi/docs/...` 这类路径路由；`/openapi/docs` 会返回空壳页面（无标题、无内容），不要当作有效地址。
- 站点未提供 sitemap 中的文档子路径；`robots.txt` 仅屏蔽 `/note/share/*` 与 `/note/share_note/*`。

### 1.4 补充原始资料

- 站点另提供一份 LLM 摘要：<https://www.biji.com/llms.txt>（含产品、价格、接入方式等说明）。本文仅用它交叉校验「Base URL / 鉴权头 / 额度」等描述，正文内容一律以「开发文档」页面为准。
- 该摘要已随交付物一并留档（`llms.txt`），但它**不是** OpenAPI 规范文件。

## 2. 接入总览

### 2.1 认证与请求头

| 请求头 | 必填 | 说明 | 来源 |
| --- | --- | --- | --- |
| `Authorization` | 是 | API Key，形如 `gk_live_xxx`，**不带 Bearer 前缀** | [快速开始](https://www.biji.com/openapi?tab=docs&doc=quickstart)、[个人开发者接入指南](https://www.biji.com/openapi?tab=docs&doc=personal-integration) |
| `X-Client-ID` | 是 | 应用的 Client ID，形如 `cli_xxx` | [快速开始](https://www.biji.com/openapi?tab=docs&doc=quickstart)、[个人开发者接入指南](https://www.biji.com/openapi?tab=docs&doc=personal-integration) |
| `X-Grant-ID` | 企业代授权必填 | 员工授权后换取的 Grant ID，形如 `grt_xxx`；录音设备系列接口示例均携带 | [企业开发者接入指南](https://www.biji.com/openapi?tab=docs&doc=enterprise-integration)、[获取录音设备笔记列表](https://www.biji.com/openapi?tab=docs&doc=recorder-note-list) |
| `Content-Type` | POST 必填 | `application/json` | 各 POST 接口请求示例 |
| `Idempotency-Key` | 建议 | 创建笔记等写接口示例中出现，重试时复用同一值 | [创建笔记](https://www.biji.com/openapi?tab=docs&doc=note-save) |

个人开发者三步（据 [个人开发者接入指南](https://www.biji.com/openapi?tab=docs&doc=personal-integration) 原文）：

1. **创建应用**：在「应用管理」创建应用，类型选「个人开发」，拿到 Client ID。
2. **创建 API Key**：在「API Key」页创建，形如 `gk_live_xxx`，仅完整展示一次。
3. **调用接口**：每个请求同时带 `Authorization` 与 `X-Client-ID`。

> 原文提示：API Key 拥有账号数据的读写权限，切勿硬编码进客户端代码或提交到 Git；笔记 `id` 是大整数，前端应改用字符串 `note_id` / `cursor` 以避免精度丢失。

企业代授权（据 [企业开发者接入指南](https://www.biji.com/openapi?tab=docs&doc=enterprise-integration)）：创建企业应用 → 完成企业认证 → 申请授权码 → 引导员工授权 → 换取 Grant ID → 代员工调用接口。调用业务接口时 API Key 与 Grant ID 必须同时携带。该页 106 个内容块已在 [4.1](#41-开始) 完整保留。

MCP / AI 工具接入（据 [MCP 与 AI 工具接入](https://www.biji.com/openapi?tab=docs&doc=mcp-integration)）：

| 端点 | 用途 / 格式 |
| --- | --- |
| `/mcp` | 统一 HTTP MCP（连接器）入口，`Authorization: Bearer <凭据>`；返回 MCP JSON-RPC，不套资源 API 的 success/data 外壳 |
| `/.well-known/oauth-protected-resource/mcp` | 受保护资源 metadata，含 `resource` 与 `authorization_servers` |
| `/.well-known/oauth-authorization-server` | OAuth metadata（实际位置通过发现获得） |
| `POST /oauth/register` | JSON 动态注册 |
| `GET /oauth/authorize` | 浏览器授权入口 |

> 原文强调：上述为独立 MCP / OAuth 根路径，不是资源 API Base URL 下的 `/open/api/v1/resource` 路径；旧企业设备授权仍用 `/open/api/v1/oauth/device/code` 与 `/open/api/v1/oauth/token`，返回 Grant ID，不能与 MCP access token 混用。

### 2.2 响应外层结构

统一外层（据快速开始响应示例）：

```json
{
  "success": true,
  "data": { },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

> 站点明确要求：不要只按 HTTP 状态码判断成功，资源接口的业务失败可能仍返回 HTTP 200，必须检查 `success`；失败时读取 `error.reason` / `retryable` 并保留 `request_id`。

### 2.3 配额与限流

完整原文见 [4.3 配额与错误](#43-配额与错误)。要点（均出自 [配额](https://www.biji.com/openapi?tab=docs&doc=quota) 页）：

- `read` = 读取数据、`write` = 写入总额度、`write_note` = 图片/网页转笔记子额度；普通文本保存仅占 `write`，图片与网页转笔记同时占 `write` 与 `write_note`。
- 额度查询接口：`GET /resource/rate-limit/quota`，返回 `daily` / `monthly` 的 `limit`、`used`、`remaining`、`reset_at`（Unix 秒，按北京时间切日/月）。
- `data.rate_limit_policy` 给出 `version`、`algorithm`、`rates`（global / read / write / write_note / upload_credential，各有 `sustained_rate_per_second` 与 `burst`）与 `quotas`；`burst` 不等于每秒请求数。
- 个人按 UID 共享额度；已认证企业代授权按 Client 计量；实际额度以接口返回为准，不要从示例数字推断。
- 限流恢复优先读 `error.rate_limit_detail`（`dimension`、`bucket`、`retry_after_ms`、`reset_at`、`retry_action`），并兼容 `Retry-After`。

### 2.4 错误码

见 [4.3 配额与错误 → 错误与响应](#43-配额与错误) 中的完整表格（`10000`/`10004`/`10201`/`10202`/`10203`/`10500`/`10502`/`10503` 等）与 `reason` 取值清单。

## 3. 接口索引

### 3.1 按模块统计

| 模块 | 操作数 |
| --- | --- |
| 账户与配额 | 1 |
| 笔记接口 | 12 |
| 录音设备笔记接口 | 2 |
| Webhook 事件通知 | 1 |
| 媒体接口 | 3 |
| 知识库 | 15 |
| 标签 | 2 |
| 博主订阅 | 4 |
| 直播订阅 | 3 |
| 语义召回 | 2 |
| **合计** | **45**（含 1 个 Webhook 回调） |

### 3.2 全部操作

| # | 模块 | 名称 | 方法 | 路径 | 权限 | 文档 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 账户与配额 | 查询当前调用额度 | `GET` | `/resource/rate-limit/quota` | `无需额外业务 Scope` | [quota-query](https://www.biji.com/openapi?tab=docs&doc=quota-query) |
| 2 | 笔记接口 | 获取笔记列表 | `GET` | `/resource/note/list` | `note.content.read` | [note-list](https://www.biji.com/openapi?tab=docs&doc=note-list) |
| 3 | 笔记接口 | 获取笔记详情 | `GET` | `/resource/note/detail` | `note.content.read` | [note-detail](https://www.biji.com/openapi?tab=docs&doc=note-detail) |
| 4 | 笔记接口 | 按名称或作者查课程 | `GET` | `/resource/reference/list` | `note.content.read` | [reference-list](https://www.biji.com/openapi?tab=docs&doc=reference-list) |
| 5 | 笔记接口 | 批量读取笔记详情 | `POST` | `/resource/note/batch-detail` | `note.content.read` | [note-batch-detail](https://www.biji.com/openapi?tab=docs&doc=note-batch-detail) |
| 6 | 笔记接口 | 读取录音标记 | `GET` | `/resource/note/marks` | `note.content.read` | [note-marks](https://www.biji.com/openapi?tab=docs&doc=note-marks) |
| 7 | 笔记接口 | 读取发芽报告 | `GET` | `/resource/note/sprout` | `note.content.read` | [note-sprout](https://www.biji.com/openapi?tab=docs&doc=note-sprout) |
| 8 | 笔记接口 | 按月查发芽报告 | `GET` | `/resource/note/sprouts` | `note.content.read` | [note-sprouts](https://www.biji.com/openapi?tab=docs&doc=note-sprouts) |
| 9 | 笔记接口 | 创建笔记 | `POST` | `/resource/note/save` | `note.content.write` | [note-save](https://www.biji.com/openapi?tab=docs&doc=note-save) |
| 10 | 笔记接口 | 更新笔记 | `POST` | `/resource/note/update` | `note.content.write` | [note-update](https://www.biji.com/openapi?tab=docs&doc=note-update) |
| 11 | 笔记接口 | 删除笔记 | `POST` | `/resource/note/delete` | `note.content.trash` | [note-delete](https://www.biji.com/openapi?tab=docs&doc=note-delete) |
| 12 | 笔记接口 | 查询任务进度 | `POST` | `/resource/note/task/progress` | `note.content.read` | [note-task-progress](https://www.biji.com/openapi?tab=docs&doc=note-task-progress) |
| 13 | 笔记接口 | 创建笔记分享链接 | `POST` | `/resource/note/sharing` | `note.sharing.write` | [note-sharing-create](https://www.biji.com/openapi?tab=docs&doc=note-sharing-create) |
| 14 | 录音设备笔记接口 | 获取录音设备笔记列表 | `GET` | `/resource/note/recorder/list` | `note.recorder.read` | [recorder-note-list](https://www.biji.com/openapi?tab=docs&doc=recorder-note-list) |
| 15 | 录音设备笔记接口 | 获取录音设备笔记详情 | `GET` | `/resource/note/recorder/detail` | `note.recorder.read` | [recorder-note-detail](https://www.biji.com/openapi?tab=docs&doc=recorder-note-detail) |
| 16 | Webhook 事件通知 | 录音设备笔记事件推送 | `POST` | `（控制台配置的 Webhook 地址）` |  | [webhook-note-event](https://www.biji.com/openapi?tab=docs&doc=webhook-note-event) |
| 17 | 媒体接口 | 查询图片上传能力 | `GET` | `/resource/image/config` | `note.image.upload` | [image-config](https://www.biji.com/openapi?tab=docs&doc=image-config) |
| 18 | 媒体接口 | 获取图片上传凭证 | `GET` | `/resource/image/upload_token` | `note.image.upload` | [image-upload-token](https://www.biji.com/openapi?tab=docs&doc=image-upload-token) |
| 19 | 媒体接口 | 查询图片凭据申请结果 | `GET` | `/resource/image/upload_operation` | `note.image.upload` | [image-upload-operation](https://www.biji.com/openapi?tab=docs&doc=image-upload-operation) |
| 20 | 知识库 | 获取知识库列表 | `GET` | `/resource/knowledge/list` | `topic.read` | [knowledge-list](https://www.biji.com/openapi?tab=docs&doc=knowledge-list) |
| 21 | 知识库 | 创建知识库 | `POST` | `/resource/knowledge/create` | `topic.write` | [knowledge-create](https://www.biji.com/openapi?tab=docs&doc=knowledge-create) |
| 22 | 知识库 | 查询文件上传能力 | `GET` | `/resource/knowledge/file/capabilities` | `topic.read` | [knowledge-file-capabilities](https://www.biji.com/openapi?tab=docs&doc=knowledge-file-capabilities) |
| 23 | 知识库 | 申请文件上传凭据 | `GET` | `/resource/knowledge/file/upload_token` | `topic.write` | [knowledge-file-upload-token](https://www.biji.com/openapi?tab=docs&doc=knowledge-file-upload-token) |
| 24 | 知识库 | 将已上传文件加入知识库 | `POST` | `/resource/knowledge/file/upload` | `topic.write` | [knowledge-file-upload](https://www.biji.com/openapi?tab=docs&doc=knowledge-file-upload) |
| 25 | 知识库 | 查询文件凭据申请结果 | `GET` | `/resource/knowledge/file/upload_operation` | `topic.write` | [knowledge-file-upload-operation](https://www.biji.com/openapi?tab=docs&doc=knowledge-file-upload-operation) |
| 26 | 知识库 | 浏览知识库目录和资源 | `GET` | `/resource/knowledge/directories` | `topic.read` | [knowledge-directories](https://www.biji.com/openapi?tab=docs&doc=knowledge-directories) |
| 27 | 知识库 | 查找知识库目录 | `GET` | `/resource/knowledge/directory/find` | `topic.read` | [knowledge-directory-find](https://www.biji.com/openapi?tab=docs&doc=knowledge-directory-find) |
| 28 | 知识库 | 创建知识库目录 | `POST` | `/resource/knowledge/directory/create` | `topic.write` | [knowledge-directory-create](https://www.biji.com/openapi?tab=docs&doc=knowledge-directory-create) |
| 29 | 知识库 | 更新知识库目录 | `POST` | `/resource/knowledge/directory/update` | `topic.write` | [knowledge-directory-update](https://www.biji.com/openapi?tab=docs&doc=knowledge-directory-update) |
| 30 | 知识库 | 删除知识库目录 | `POST` | `/resource/knowledge/directory/delete` | `topic.write` | [knowledge-directory-delete](https://www.biji.com/openapi?tab=docs&doc=knowledge-directory-delete) |
| 31 | 知识库 | 知识库笔记列表 | `GET` | `/resource/knowledge/notes` | `note.topic.read` | [knowledge-notes](https://www.biji.com/openapi?tab=docs&doc=knowledge-notes) |
| 32 | 知识库 | 添加笔记到知识库 | `POST` | `/resource/knowledge/note/batch-add` | `note.topic.write` | [knowledge-batch-add](https://www.biji.com/openapi?tab=docs&doc=knowledge-batch-add) |
| 33 | 知识库 | 从知识库移除笔记 | `POST` | `/resource/knowledge/note/remove` | `note.topic.write` | [knowledge-note-remove](https://www.biji.com/openapi?tab=docs&doc=knowledge-note-remove) |
| 34 | 知识库 | 订阅知识库列表 | `GET` | `/resource/knowledge/subscribe/list` | `topic.read` | [knowledge-subscribe-list](https://www.biji.com/openapi?tab=docs&doc=knowledge-subscribe-list) |
| 35 | 标签 | 添加标签 | `POST` | `/resource/note/tags/add` | `note.tag.write` | [tags-add](https://www.biji.com/openapi?tab=docs&doc=tags-add) |
| 36 | 标签 | 删除标签 | `POST` | `/resource/note/tags/delete` | `note.tag.write` | [tags-delete](https://www.biji.com/openapi?tab=docs&doc=tags-delete) |
| 37 | 博主订阅 | 订阅抖音博主 | `POST` | `/resource/knowledge/blogger/follow` | `topic.write` | [blogger-follow](https://www.biji.com/openapi?tab=docs&doc=blogger-follow) |
| 38 | 博主订阅 | 博主列表 | `GET` | `/resource/knowledge/bloggers` | `topic.blogger.read` | [bloggers-list](https://www.biji.com/openapi?tab=docs&doc=bloggers-list) |
| 39 | 博主订阅 | 博主内容列表 | `GET` | `/resource/knowledge/blogger/contents` | `topic.blogger.read` | [blogger-contents](https://www.biji.com/openapi?tab=docs&doc=blogger-contents) |
| 40 | 博主订阅 | 博主内容详情 | `GET` | `/resource/knowledge/blogger/content/detail` | `topic.blogger.read` | [blogger-content-detail](https://www.biji.com/openapi?tab=docs&doc=blogger-content-detail) |
| 41 | 直播订阅 | 已完成直播列表 | `GET` | `/resource/knowledge/lives` | `topic.live.read` | [lives-list](https://www.biji.com/openapi?tab=docs&doc=lives-list) |
| 42 | 直播订阅 | 直播详情 | `GET` | `/resource/knowledge/live/detail` | `topic.live.read` | [live-detail](https://www.biji.com/openapi?tab=docs&doc=live-detail) |
| 43 | 直播订阅 | 关注直播 | `POST` | `/resource/knowledge/live/follow` | `topic.live.write` | [live-follow](https://www.biji.com/openapi?tab=docs&doc=live-follow) |
| 44 | 语义召回 | 全局笔记召回 | `POST` | `/resource/recall` | `note.recall.read` | [recall-global](https://www.biji.com/openapi?tab=docs&doc=recall-global) |
| 45 | 语义召回 | 知识库内容召回 | `POST` | `/resource/recall/knowledge` | `note.topic.recall.read` | [recall-knowledge](https://www.biji.com/openapi?tab=docs&doc=recall-knowledge) |

### 3.3 按路径前缀检索

- `/resource/` → 1 个：`/resource/recall`
- `/resource/image/` → 3 个：`/resource/image/config`、`/resource/image/upload_operation`、`/resource/image/upload_token`
- `/resource/knowledge/` → 6 个：`/resource/knowledge/bloggers`、`/resource/knowledge/create`、`/resource/knowledge/directories`、`/resource/knowledge/list`、`/resource/knowledge/lives`、`/resource/knowledge/notes`
- `/resource/knowledge/blogger/` → 2 个：`/resource/knowledge/blogger/contents`、`/resource/knowledge/blogger/follow`
- `/resource/knowledge/blogger/content/` → 1 个：`/resource/knowledge/blogger/content/detail`
- `/resource/knowledge/directory/` → 4 个：`/resource/knowledge/directory/create`、`/resource/knowledge/directory/delete`、`/resource/knowledge/directory/find`、`/resource/knowledge/directory/update`
- `/resource/knowledge/file/` → 4 个：`/resource/knowledge/file/capabilities`、`/resource/knowledge/file/upload`、`/resource/knowledge/file/upload_operation`、`/resource/knowledge/file/upload_token`
- `/resource/knowledge/live/` → 2 个：`/resource/knowledge/live/detail`、`/resource/knowledge/live/follow`
- `/resource/knowledge/note/` → 2 个：`/resource/knowledge/note/batch-add`、`/resource/knowledge/note/remove`
- `/resource/knowledge/subscribe/` → 1 个：`/resource/knowledge/subscribe/list`
- `/resource/note/` → 10 个：`/resource/note/batch-detail`、`/resource/note/delete`、`/resource/note/detail`、`/resource/note/list`、`/resource/note/marks`、`/resource/note/save`、`/resource/note/sharing`、`/resource/note/sprout`、`/resource/note/sprouts`、`/resource/note/update`
- `/resource/note/recorder/` → 2 个：`/resource/note/recorder/detail`、`/resource/note/recorder/list`
- `/resource/note/tags/` → 2 个：`/resource/note/tags/add`、`/resource/note/tags/delete`
- `/resource/note/task/` → 1 个：`/resource/note/task/progress`
- `/resource/rate-limit/` → 1 个：`/resource/rate-limit/quota`
- `/resource/recall/` → 1 个：`/resource/recall/knowledge`
- `/resource/reference/` → 1 个：`/resource/reference/list`

## 4. 文档正文

> 每节结构：来源 URL → 方法与路径 → 权限 → 请求头（据示例归纳）→ 正文（请求参数 / 请求示例 / 响应字段 / 响应示例 / 说明）。表格与代码块均为站点原文转换。

### 4.1 开始

#### 快速开始

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=quickstart>
- **slug**：`quickstart`


得到大脑 API 提供了丰富的接口，让你可以通过编程方式管理笔记，以下文档将帮助你快速上手。

##### 关键信息

**Base URL**：https://openapi.biji.com/open/api/v1

**调用额度**：登录后可在概览查看你的调用额度。个人调用共用账号额度；已认证企业代授权单独计量。 [查看会员权益](https://www.biji.com/checkout?product_alias=9Ab36BB3ZD&spm=openapi_docs)

**`Authorization`**：你的 API Key，形如 gk_live_xxx（无 Bearer 前缀）

**`X-Client-ID`**：应用的 Client ID，形如 cli_xxx

1. **创建应用**：在「应用管理」创建应用，拿到 Client ID。
2. **获取调用凭证**：个人开发使用 API Key。企业代授权由员工确认授权后，按指南获取 Grant ID。
3. **调用接口**：按所选接入方式填写请求头，再调用你需要的接口。

##### 发起第一个请求（个人 API Key）

使用个人开发应用的 Client ID 和 API Key，按下方示例请求笔记列表，验证接入。

请求示例：获取笔记列表

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/note/list' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'Authorization: gk_live_xxx'
```

响应示例

```json
{
  "success": true,
  "data": {
    "notes": [
      {
        "id": 1901297236063695760,
        "note_id": "1901297236063695760",
        "title": "笔记标题",
        "content": "笔记内容...",
        "note_type": "plain_text",
        "created_at": "2026-02-25 10:00:00"
      }
    ],
    "has_more": true,
    "next_cursor": 1901297236063695759,
    "cursor": "1901297236063695759",
    "total": 371
  },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

##### 下一步

- 👤 个人开发者接入指南
- 🏢 企业开发者接入指南
- 获取笔记列表

#### 👤 个人开发者接入指南

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=personal-integration>
- **slug**：`personal-integration`


###### 接入概览

个人开发者 = 用自己的 API Key 直接调用接口，读写自己账号下的笔记，即插即用，不需要走额外的授权流程。适合给自己的账号做自动化、写脚本、接个人助手工具。

**适用对象**：只操作自己账号下数据的个人开发者

**Base URL**：https://openapi.biji.com/open/api/v1（资源完整地址 = Base URL + /resource/...）

**需要的凭证**：一个 API Key + 一个 Client ID，作为两个请求头带上

**数据范围**：仅本人账号数据

登录后可在概览查看你的调用额度。个人调用共用账号额度；已认证企业代授权单独计量。 [查看会员权益](https://www.biji.com/checkout?product_alias=9Ab36BB3ZD&spm=openapi_docs)

###### 第一步：创建应用，获取 Client ID

进入「应用管理」页创建一个应用，类型选择「个人开发」。创建成功后，在应用详情即可看到 Client ID（形如 cli_xxx）。

- 在「应用管理」页点击「创建应用」
- 应用类型选择「个人开发」
- 复制并保存 Client ID（cli_xxx），后续每个请求都要携带

###### 第二步：创建 API Key

进入「API Key」页为应用创建一个 Key（形如 gk_live_xxx）。Key 只在创建时完整展示一次，请立即复制保存。

- 在「API Key」页点击「创建 API Key」
- 复制并妥善保存 gk_live_xxx（仅完整展示一次）
- API Key 等同账号凭证，请勿暴露在前端或提交到代码仓库

API Key 拥有你账号数据的读写权限，请保存在安全的地方，切勿硬编码进客户端代码或提交到 Git。

###### 第三步：发起第一个请求

拿到 Client ID 和 API Key 后即可直接调用资源接口。下面以获取笔记列表为例。

请求示例：获取笔记列表

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/note/list' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'Authorization: gk_live_xxx'
```

响应示例

```json
{
  "success": true,
  "data": {
    "notes": [
      {
        "id": 1901297236063695760,
        "note_id": "1901297236063695760",
        "title": "笔记标题",
        "content": "笔记内容...",
        "note_type": "plain_text",
        "created_at": "2026-02-25 10:00:00"
      }
    ],
    "has_more": true,
    "next_cursor": 1901297236063695759,
    "cursor": "1901297236063695759",
    "total": 371
  },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

Authorization 直接传 API Key，不需要 Bearer 前缀。外层统一格式为 { success, data, error, meta, request_id }（完整外层见下方示例）；笔记 id 是大整数，前端建议改用字符串形式的 note_id / cursor 避免精度丢失。完整字段见「笔记接口 → 获取笔记列表」。

###### 鉴权头说明

个人开发模式下，每个资源接口请求都需要同时携带以下两个请求头。

| 请求头 | 必填 | 说明 |
| --- | --- | --- |
| `Authorization` | 是 | 你的 API Key，形如 gk_live_xxx（无 Bearer 前缀） |
| `X-Client-ID` | 是 | 应用的 Client ID，形如 cli_xxx |

完成以上三步后，即可用同样的方式调用「笔记接口」「知识库」「语义召回」等全部资源接口，鉴权头保持一致。

###### 旧兼容路径

新接入使用文档目录中的标准端点。旧别名包括 note/create、note/add、topic/list、knowledge/note/list、knowledge/note/add、knowledge/topic/bloggers（均位于 /resource 下）。别名不是新增能力，尤其 knowledge/note/add 不应直接假定与 batch-add 请求体完全一致。

#### 🔌 MCP（连接器）与 AI 工具接入

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=mcp-integration>
- **slug**：`mcp-integration`


###### 选择适合应用的接入方式

- Today 等有“自定义 MCP”入口的应用：在“我的授权 → 在 AI 应用中添加 MCP（连接器）”复制地址，再到应用设置粘贴。
- 支持 MCP OAuth 的应用会发现授权服务并引导你登录，无需手工创建应用、配置回调或获取 Token；只支持 Bearer Token 的应用才需要生成并填写 Token。实际支持以应用及版本为准，Today 的 OAuth 连接兼容问题仍在排查。
- Codex、Claude Code、WorkBuddy 等能执行安装命令的工具，也可在 AI Agent 页安装 Skill/CLI；它与远程 MCP 是不同接入方式，都使用你的得到大脑账号。
- 登录授权完成后，在“应用授权记录”查看或撤销；Token 连接在“连接指引与管理 → 应用要求 Token”管理，不进入下方授权列表。

请从“我的授权 → 连接指引与管理”复制当前服务地址。支持 OAuth 的应用会引导登录；仅在应用要求时生成 Token，并妥善保管。

###### 支持 OAuth 的客户端如何自动连接

**新建连接统一使用 https**：//openapi.biji.com/mcp，WorkBuddy 与公共客户端按 Client 区分授权流程；旧 /mcp/public 保持兼容，已连接用户不需要改地址。未携带有效凭据时返回 HTTP 401，WWW-Authenticate 提供 resource_metadata 地址。

- 客户端读取 Protected Resource Metadata，再通过 authorization_servers 发现授权服务及其 metadata；应跟随服务返回的地址，不自行拼接 issuer。
- 当前公共授权服务支持动态注册、authorization_code / refresh_token、PKCE S256。注册由支持此流程的客户端完成，普通用户不需要手填 Client ID 或回调。
- 客户端发起授权并提交准确的 redirect_uri、state、code_challenge / code_challenge_method=S256、resource 与 scope；用户在浏览器登录并确认。
- 客户端通过授权码与 code_verifier 换取 Token，自动保管并在需要时刷新。resource 必须绑定当前 MCP 服务，刷新后保存新返回的 access / refresh token。
- 如果客户端不能完成自动注册或 OAuth 发现，应按其实际能力处理；服务返回 metadata 不会让原本不支持 OAuth 的客户端自动获得此能力。

###### 协议端点与响应格式

以上为独立 MCP / OAuth 根路径，不是资源 API Base URL 下的 /open/api/v1/resource 路径。旧企业设备授权仍使用 /open/api/v1/oauth/device/code 与 /open/api/v1/oauth/token，返回 Grant ID，不能与 MCP access token 混用。

| 端点 | 用途 / 格式 |
| --- | --- |
| `/mcp` | 统一 HTTP MCP（连接器）入口，Authorization: Bearer <凭据>；MCP JSON-RPC 响应，不套资源 API 的 success/data 外壳。 |
| `/.well-known/oauth-protected-resource/mcp` | 统一入口的受保护资源 metadata，包含 resource 与 authorization_servers。 |
| `/.well-known/oauth-authorization-server` | 统一入口的 OAuth metadata；实际位置应通过发现获得。 |
| `POST /oauth/register` | JSON 动态注册请求；按回调策略分配客户端，WorkBuddy 保持原注册规则。 |
| `GET /oauth/authorize` | 浏览器授权入口，按 Client 区分授权流程。 |
| `POST /oauth/token` | application/x-www-form-urlencoded；标准 OAuth Token JSON，错误为 error / error_description，不套 success/data 外壳。 |
| `POST /oauth/revoke` | 表单 client_id、token；成功为 HTTP 200 空响应。 |
| `/mcp/public 和 /oauth/mcp/*` | 旧公共连接入口与授权端点保持兼容；已签发凭据继续使用原 resource / issuer，不跨资源复用 OAuth Token。 |

###### 数据权限与调用额度

连接器使用你账号已有的数据权限和调用额度，连接成功不会额外赠送额度。只能访问授权范围内且账号有权使用的数据。Token 可以读取、修改、删除和分享笔记，只交给信任的应用。不要把 MCP 凭据或内置 Client 当成直接调用资源 API 的通用 API Key。

#### 🏢 企业开发者接入指南

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=enterprise-integration>
- **slug**：`enterprise-integration`


###### 接入概览

企业开发者 = 通过一次授权流程，代企业员工调用接口。员工在得到大脑点一下「同意授权」，你就能代他读写数据；一次对接即可服务多名员工，不用为每个员工单独去配一套凭证。适合做企业内部工具、SaaS 集成。

**适用对象**：需要代多名企业员工操作数据的企业开发者

**BASE URL**：https://openapi.biji.com/open/api/v1（仅用于资源页的 /resource/...；企业授权请使用各请求示例的完整 URL）

**应用级凭证**：企业 API Key（gk_live_xxx，一个应用一套，代表「是哪个应用在调」）

**员工级凭证**：Grant ID（grt_xxx，每位授权员工一份，代表「代哪位员工在调」）

- 调用业务接口时 API Key 与 Grant ID 要同时带上，缺一不可

**数据范围**：已授权员工的数据

完整流程：创建企业应用 → 完成企业认证 → 申请授权码 → 引导员工授权 → 换取 Grant ID → 代员工调用接口。下文逐步展开。

###### 核心概念

企业代授权涉及三类标识，先理清它们的关系再上手。

| 概念 | 示例 | 维度 | 说明 |
| --- | --- | --- | --- |
| Client | `cli_xxx` | 应用 | 应用唯一标识（client_id），由请求头 X-Client-ID 携带 |
| API Key | `gk_live_xxx` | 应用（企业级） | 一个应用一套，机密凭证，所有请求用它做 Bearer 鉴权 |
| Grant ID | `grt_xxx` | 员工 | 每位被授权员工一个，代表对该员工数据的授权凭证 |

调用业务接口时 API Key 与 Grant ID 必须组合使用、缺一不可：API Key 标识「哪个应用」，Grant ID 标识「代哪位员工」。建议在服务端维护「员工ID → grant_id」映射表。

###### 统一响应格式

本指南的企业设备授权 /api/v1/oauth/* 与资源 /api/v1/resource/* 返回兼容外壳；统一 MCP 的 /oauth/* 及旧公共 /oauth/mcp/* 使用标准 OAuth 响应。这里的兼容外壳为 { success, data, error, meta, request_id }：success 是本次是否成功；data 装业务数据（成功时有值，失败时为 null）；error 装错误详情（成功时为 null，失败时有 code / message / reason）；meta 装时间戳等元信息；request_id 是本次请求的追踪 ID，反馈问题时带上它能更快定位。

成功响应

```json
{
  "success": true,
  "data": { /* 业务数据，各接口不同 */ },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "req_xxx"
}
```

失败响应

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": 10000,
    "message": "参数错误",
    "reason": "invalid_request",
    "retryable": false,
    "field": "parent_id",
    "constraint": "non_negative_decimal_integer",
    "expected_type": "decimal string or JSON integer"
  },
  "meta": { "timestamp": 1782962708 },
  "request_id": "req_xxx"
}
```

资源接口的业务失败可能仍是 HTTP 200，必须先检查 success，再读取 error.reason / retryable；传输层或鉴权中间件仍可能返回 4xx/5xx。换取 Grant ID 的部分「未完成」状态 success=true，需读取 data.msg 判断。历史 code/message 与请求字段保持兼容，新增字段均为可选增强。

前置：企业认证开放范围

目前企业认证仅支持 GetSeed 录音卡采购客户，如需请联系在线客服。

###### 前置：创建企业应用并完成认证

在「应用管理」创建企业代授权应用，完成企业认证后获取 Client ID（cli_xxx）与企业 API Key（gk_live_xxx）。如需先联调，可勾选「测试应用」，未认证企业也能创建（详见文末「测试应用机制」）。

- 创建应用，选择企业代授权类型；回调地址可留空，使用 polling 无需公网域名或转发服务；如需先联调可勾选「测试应用」
- 正式上线需完成企业认证（认证后 grant 上限 1000、有效期 1 年）
- 复制并保存 Client ID（cli_xxx）
- 在「API Key」页创建企业 API Key（gk_live_xxx）并妥善保存（仅完整展示一次）

企业 API Key 是应用级机密凭证，所有 OAuth 与资源接口请求都用它做 Bearer 鉴权，务必保存在服务端，切勿下发到客户端或提交到代码仓库。

###### 第一步：申请授权码

调用授权接口，为一次员工授权申请授权码。请求头需同时携带 Authorization（Bearer 企业 API Key）与 X-Client-ID，二者缺一会返回 401。

| 参数 | 必填 | 说明 |
| --- | --- | --- |
| `client_id` | 是 | 应用 Client ID，cli_xxx |
| `authorization_mode` | 否，建议显式填写 | polling：免回调轮询；redirect：浏览器回调。省略保留历史行为，仍须传入已登记的 redirect_uri。仅企业代授权应用支持。 |
| `redirect_uri` | 按模式 | polling 忽略本次和应用配置的回调；redirect 使用传入值，省略则使用应用配置。回调须匹配登记的 host:port；正式应用要求 HTTPS 且拒绝本地/内网地址。 |

免回调轮询：POST /api/v1/oauth/device/code

```bash
curl -X POST 'https://openapi.biji.com/open/api/v1/oauth/device/code' \
  -H 'Authorization: Bearer gk_live_xxx' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'Content-Type: application/json' \
  -d '{
    "client_id": "cli_xxx",
    "authorization_mode": "polling"
  }'
```

回调模式请求体（相同接口和鉴权请求头）

```json
{
  "client_id": "cli_xxx",
  "authorization_mode": "redirect",
  "redirect_uri": "https://your-app.com/callback"
}
```

成功响应

```json
{
  "success": true,
  "data": {
    "code": "xxxxxxxxxxxx",
    "user_code": "WDJB-MJHT",
    "verification_uri": "https://www.biji.com/openapi/authorize?user_code=WDJB-MJHT",
    "verification_uri_qrcode": "data:image/png;base64,iVBORw0KGgo...",
    "expires_in": 600,
    "interval": 5
  },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

device/code 必须同时携带 Authorization: Bearer gk_live_xxx 与 X-Client-ID，缺失返回 401。企业场景请忽略 user_code（仅个人应用展示），后续换取 Grant ID 用的是返回的 code。expires_in 默认 600 秒、interval 默认 5 秒。

###### 第二步：引导员工授权

把上一步的 verification_uri 提供给员工在浏览器打开，或展示 verification_uri_qrcode 二维码让员工扫码。员工在得到大脑确认授权后，可通过两种方式拿到授权结果。

- 方式一 · 申请时声明 authorization_mode=redirect：员工授权后浏览器跳转 redirect_uri?code=xxx，回调端拿到 code 即可换取 Grant ID（换取时 grant_type 填 authorization_code）
- 方式二 · 申请时声明 authorization_mode=polling（本地 Agent / 定时脚本）：员工授权成功后不跳转，可关闭页面；按返回的 interval（默认 5 秒）轮询令牌接口，未授权时 data.msg = authorization_pending，授权成功后返回 Grant ID（换取时 grant_type 填 device_code）

应用配置了回调仍可选择 polling，无需删除原配置；本次传入的 redirect_uri 也会被忽略。模式只决定浏览器是否跳转，redirect 仍兼容轮询领取。领取成功后应停止轮询。已有授权、权限、额度和有效期不变，Webhook 事件通知独立配置。授权码有有效期（expires_in，默认 600 秒），过期后需重新调用 device/code 申请。

###### 第三步：换取 Grant ID

用 device/code 返回的 code 调用令牌接口换取 Grant ID。grant_type 取值取决于授权方式：回调方式填 authorization_code，轮询方式填 device_code。

| 参数 | 必填 | 说明 |
| --- | --- | --- |
| `grant_type` | 是 | 回调方式填 authorization_code；轮询方式填 device_code |
| `client_id` | 是 | 应用 Client ID，cli_xxx |
| `code` | 是 | device/code 接口返回的 code |

请求示例：POST /api/v1/oauth/token

```bash
curl -X POST 'https://openapi.biji.com/open/api/v1/oauth/token' \
  -H 'Authorization: Bearer gk_live_xxx' \
  -H 'Content-Type: application/json' \
  -d '{
    "grant_type": "device_code",
    "client_id": "cli_xxx",
    "code": "<device/code 返回的 code>"
  }'
```

授权成功响应

```json
{
  "success": true,
  "data": {
    "grant_id": "grt_xxx",
    "grant_type": "enterprise_delegate",
    "expires_at": 1772323200
  },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

未完成 / 错误响应（HTTP 仍为 200，读 data.msg 判断）

```json
{
  "success": true,
  "data": { "msg": "authorization_pending" },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

expires_at 为 Unix 秒（生产环境 +1 年、测试应用 +7 天），grant_type 固定为 enterprise_delegate。收到 grant_id 后建议落库维护「员工ID → grant_id」映射表。

###### 换取 Grant ID 的返回状态

授权完成前，令牌接口 HTTP 仍返回 200，需读取 data.msg 判断状态并据此处理。

| data.msg | 说明 | 处理建议 |
| --- | --- | --- |
| `authorization_pending` | 员工尚未完成授权 | 按 interval 继续轮询（仅轮询方式） |
| `expired_token` | code 已过期 | 重新调用 device/code 申请新码 |
| `already_consumed` | code 已被使用 | 停止，勿重复使用同一 code |
| `rejected` | 员工拒绝了授权 | 停止，提示授权被拒绝 |
| `server_error` | 服务端异常 | 稍后重试 |

###### 第四步：代员工调用资源接口

拿到 grant_id 后即可代该员工调用全部资源接口。请求头需同时携带三个：Authorization（Bearer 企业 API Key）、X-Client-ID、X-Grant-ID。

请求示例：保存笔记 POST /api/v1/resource/note/save

```bash
curl -X POST 'https://openapi.biji.com/open/api/v1/resource/note/save' \
  -H 'Authorization: Bearer gk_live_xxx' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'X-Grant-ID: grt_xxx' \
  -H 'Content-Type: application/json' \
  -d '{
    "content": "来自企业应用的一条笔记",
    "note_type": "plain_text"
  }'
```

三个请求头缺一不可：Authorization 标识应用、X-Client-ID 标识 Client、X-Grant-ID 标识被代理的员工。其余资源接口（笔记 / 知识库 / 语义召回）路径与参数和个人开发完全一致，仅鉴权头不同。

###### 常见鉴权错误

代员工调用接口时，鉴权相关错误及处理方式如下。

| 错误信息 | 原因 | 处理建议 |
| --- | --- | --- |
| `enterprise app requires X-Grant-Id header` | 漏传 Grant ID 请求头 | 补上 X-Grant-ID: grt_xxx |
| `grant is not valid` | grant 已被撤销 | 引导员工重新授权 |
| `grant expired` | grant 已过期 | 引导员工重新授权 |
| `权限不足，需要以下 scope 之一: xxx` | 所需 scope 未授权 | 为应用补充 scope 后，引导员工重新授权 |

###### 可用权限 Scope

应用按需申请 scope，员工授权时确认。校验时会同时核对两处——① 应用当前配置的 scope、② 员工授权时的 scope 快照，两者都包含该 scope 才放行。

| Scope | 读/写 | 说明 |
| --- | --- | --- |
| `note.content.read` | 读 | 读取笔记列表和详情 |
| `note.content.write` | 写 | 创建文字 / 链接 / 图片笔记 |
| `note.tag.read` | 读 | 标签读取权限标识；当前公开资源 API 没有独立标签列表端点 |
| `note.tag.write` | 写 | 添加、删除笔记标签 |
| `note.topic.read` | 读 | 获取知识库内的笔记信息 |
| `note.topic.write` | 写 | 将笔记加入或移除知识库 |
| `topic.read` | 读 | 读取知识库列表、详情与统计 |
| `topic.write` | 写 | 创建和编辑知识库 |
| `note.recall.read` | 读 | 全部笔记内容的语义召回 |
| `note.topic.recall.read` | 读 | 指定知识库内容的语义召回 |
| `note.image.upload` | 写 | 获取图片上传凭证并上传图片 |
| `note.content.trash` | 写 | 将笔记移入回收站 |
| `topic.blogger.read` | 读 | 获取知识库订阅博主及博主内容 |
| `topic.live.read` | 读 | 获取知识库订阅直播与直播内容 |
| `topic.live.write` | 写 | 订阅直播到知识库 |
| `note.sharing.write` | 写 | 设置笔记公开分享并获取分享链接 |
| `note.recorder.read` | 读 | 读取企业登记的录音卡、录音台和耳机笔记（企业代授权专用） |

新增 scope 后，已授权员工的授权快照不含该 scope，需引导其重新授权才会生效。完整 scope 清单以控制台创建应用时的下拉为准。录音设备专用 scope 仅企业代授权应用可申请。

###### 录音设备笔记接口

企业代授权读取录音卡、录音台和耳机笔记，需员工授权并登记设备来源与 SN。个人授权通过普通笔记接口按 source 筛选本人的笔记，不需要登记 SN。仅返回「员工当前绑定或持有的设备 ∩ 企业来源与 SN 白名单」交集内的笔记，需 note.recorder.read scope。SN 白名单在控制台「概览 → 录音设备 SN 白名单」页自助维护。

录音设备笔记列表 GET /api/v1/resource/note/recorder/list

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/note/recorder/list?limit=20' \
  -H 'Authorization: Bearer gk_live_xxx' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'X-Grant-ID: grt_xxx'
```

录音设备笔记详情 GET /api/v1/resource/note/recorder/detail

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/note/recorder/detail?id=1915488369577753136' \
  -H 'Authorization: Bearer gk_live_xxx' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'X-Grant-ID: grt_xxx'
```

分页以 has_more=false 为终止条件，空页也需继续翻（软删页可能为空但仍有后续）。详情为 fail-closed：未匹配企业来源与 SN 白名单的设备笔记、普通笔记一律拒绝。历史笔记须有完整设备关联记录；无关联记录不推断来源或放行。

###### Webhook 事件通知

在控制台创建/编辑企业应用时配置「Webhook 事件通知地址」后，员工录音设备笔记发生 created/updated/deleted 时，平台会 POST 事件到该地址。持 note.recorder.read 的企业只会收到当前绑定设备且匹配企业来源与 SN 白名单的事件；同时持 note.content.read 也不会绕过设备校验。Payload 只含元数据，需凭 note_id + grant_id 回查详情接口取正文。

Webhook 推送体（POST 到你配置的地址）

```json
{
  "event_id": "5404178e...b3380",
  "event_type": "note.created",
  "note_id": "1915491745420992440",
  "grant_id": "grt_xxx",
  "client_id": "cli_xxx",
  "occurred_at": 1783940704
}
```

接收端应尽快返回 2xx；平台带超时+指数退避、最多重试 3 次，耗尽进死信。同一 event_id 可能重复推送，请据此幂等去重。生产环境 webhook 地址必须公网 https。

###### 测试应用机制

创建应用时勾选「测试应用」可在未完成企业认证的情况下先行联调。测试应用与生产应用在额度与有效期上有明显差异。

| 维度 | 测试应用 | 生产应用 |
| --- | --- | --- |
| 企业认证 | 无需认证即可创建 | 需完成企业认证 |
| 有效 grant 上限 | 最多 5 个 | 最多 1000 个 |
| grant 有效期 | 7 天过期 | 1 年 |

测试应用不能转为生产应用，正式上线需重新创建生产应用并完成企业认证。

###### 撤销员工授权

需解除对某员工的代理权限时，调用授权撤销接口。请求头携带 Authorization（Bearer 企业 API Key）与 X-Client-ID，body 传 grant_id。

请求示例：POST /api/v1/oauth/enterprise/grant/revoke

```bash
curl -X POST 'https://openapi.biji.com/open/api/v1/oauth/enterprise/grant/revoke' \
  -H 'Authorization: Bearer gk_live_xxx' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'Content-Type: application/json' \
  -d '{"grant_id": "grt_xxx"}'
```

成功响应

```json
{
  "success": true,
  "data": { "success": true },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

撤销后该 grant_id 立即失效，需重新走授权流程才能再次代该员工调用接口。

###### 个人 vs 企业：资源接口鉴权对比

个人开发与企业代授权共用普通资源接口（笔记 / 知识库 / 语义召回）。企业代授权需额外携带员工 Grant ID；读取录音设备笔记还须匹配企业登记的来源与 SN。

| 维度 | 个人开发 | 企业代授权 |
| --- | --- | --- |
| Authorization | API Key（gk_live_xxx） | API Key（gk_live_xxx） |
| X-Client-ID | 必填 cli_xxx | 必填 cli_xxx |
| X-Grant-ID | 不传 | 必填 grt_xxx（标识被代理的员工） |
| 访问数据 | 自己账号笔记 | 被代理员工笔记 |
| 录音设备笔记 | 普通笔记接口按 source 筛选，无需登记 SN | 录音卡、录音台和耳机均须匹配企业登记的来源与 SN |

企业代授权必须携带 X-Grant-ID，指明被代理的员工。设备 SN 白名单管理仅供企业使用；个人授权按 source 筛选本人的笔记，不涉及录入 SN。

### 4.2 API 文档

#### 模块：账户与配额

##### 查询当前调用额度

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=quota-query>
- **slug**：`quota-query`
- **方法 / 路径**：`GET` `/resource/rate-limit/quota`
- **权限**：`无需额外业务 Scope`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`


###### 请求示例

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/rate-limit/quota' -H 'X-Client-ID: cli_xxx' -H 'Authorization: gk_live_xxx'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.read / write / write_note` | object | daily / monthly，含 limit、used、remaining、reset_at |
| `data.ai_chat` | object | 飞书/微信/企业微信/钉钉小步聊天按 UID 共用，不代表 App 全部 AI 额度，仍受下游限制 |
| `data.rate_limit_policy` | object? | 当前主体策略：version、algorithm、rates、quotas |

无需额外业务 Scope；需要资源 API 鉴权并经过读取限流。reset_at 为 Unix 秒，北京时间日/月重置；额度及策略以实际响应为准。

#### 模块：笔记接口

##### 获取笔记列表

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=note-list>
- **slug**：`note-list`
- **方法 / 路径**：`GET` `/resource/note/list`
- **权限**：`note.content.read`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`
- **query 参数（据示例 URL）**：`source`、`note_type`、`page_size`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `cursor` | string | 否 | 翻页游标。首次不传或传空，之后传上一页响应返回的 cursor，直到 has_more 为 false 推荐 |
| `since_id` | int64 | 否 | 老接入兼容参数，请改用 cursor。首次传 0，后续传上一页返回的 next_cursor 不推荐 |
| `page_size` | int | 否 | 1–100，默认 20；新分页契约。不能中途更改筛选或 page_size。 |
| `source` | string | 否 | 来源精确筛选：getseed=录音卡、recording_station=录音台、earphones=耳机，dedao=得到；兼容 vendor_moan、earclip。个人无需登记 SN；企业设备笔记须匹配企业白名单。查询全部设备笔记时不默认叠加 note_type。 |
| `note_type` | string | 否 | 真实笔记类型精确筛选，例如 ref；不把引用笔记当普通文字笔记。 |
| `reference_resource_type` | string | 否 | 引用资源类型：ebook / course_article / audio_book；必须使用真实 reference 值。 |
| `reference_resource_id` | string | 否 | 正整数十进制字符串；同时传 source 和 reference_resource_type。 |
| `reference_article_url` | string | 否 | 文稿 URL 精确匹配，保留 query 和 fragment；不能传课程主页 URL。 |
| `topic_id` | string | 否 | 知识库 alias ID；在当前用户可访问原文的范围内过滤。 |
| `page` | int | 否 | 从 1 开始；仅知识库范围可用，与 cursor 互斥。 |
| `created_from` | string | 否 | RFC3339 带时区，包含下界；created=创建，edited=正文编辑，record_updated=记录更新。 |
| `created_to` | string | 否 | RFC3339 带时区，不包含上界；必须大于对应 from。 |
| `edited_from` | string | 否 | RFC3339 带时区，包含下界；created=创建，edited=正文编辑，record_updated=记录更新。 |
| `edited_to` | string | 否 | RFC3339 带时区，不包含上界；必须大于对应 from。 |
| `record_updated_from` | string | 否 | RFC3339 带时区，包含下界；created=创建，edited=正文编辑，record_updated=记录更新。 |
| `record_updated_to` | string | 否 | RFC3339 带时区，不包含上界；必须大于对应 from。 |
| `reference_course_type` | string | 否 | 当前为 66，必须与 reference_course_id 同传，并设置 source=dedao；不与 topic_id 混用 |
| `reference_course_id` | string | 否 | reference/list 返回的真实课程 ID，不是文章 ID；如传 note_type 只能为 ref，reference_resource_type 只能为 course_article |

###### 请求示例

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/note/list?source=dedao&note_type=ref&page_size=20' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'Authorization: gk_live_xxx'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.notes` | array | 本页笔记数组 |
| `data.notes[].id` | int64 | 笔记 ID（大整数），JS 直接解析会丢精度，优先用 note_id |
| `data.notes[].note_id` | string | 笔记 ID 字符串形式，传参优先用它 推荐 |
| `data.notes[].title` | string | 笔记标题 |
| `data.notes[].content` | string? | ref 类型为个人评论；使用新筛选或 page_size 的列表省略，旧列表保持兼容。 |
| `data.notes[].ref_content` | string? | 引用的完整原文；使用新筛选或 page_size 的列表省略，按需调用 detail 读取。 |
| `data.notes[].note_type` | string | plain_text（纯文本）/ link（链接）/ img_text（图文）/ meeting（会议）/ recorder_audio（录音）/ local_audio（本地音频）/ book（书摘）等 |
| `data.notes[].source` | string | 来源渠道，如 app / web / openapi |
| `data.notes[].tags` | array | 标签数组 |
| `data.notes[].parent_id` | int64 | 历史兼容父笔记 ID；JS 不应使用 不推荐 |
| `data.notes[].parent_note_id` | string | 无损父笔记 ID，子笔记存在时优先使用 推荐 |
| `data.notes[].children_count` | int? | 使用新筛选或 page_size 的列表不额外读取子笔记数量；详情接口返回真实数量。父子身份仍由 is_child_note/parent_note_id 保留。 |
| `data.notes[].topics` | array | 普通知识库只含 id/name；BOOKSPACE 才附 scope/book_info（book_id/title/author 和存在时的 platform/source/isbn）。 |
| `data.notes[].is_child_note` | bool | 是否为子笔记 |
| `data.notes[].created_at` | string | 创建时间 |
| `data.notes[].updated_at` | string | 更新时间 |
| `data.cursor` | string | 旧字符串游标或兼容别名；新模式优先使用 pagination.next_cursor，不透明值须原样传回 推荐 |
| `data.next_cursor` | int64 | 仅旧模式的数字游标；新 discovery 不使用此字段，也不可转成 since_id 不推荐 |
| `data.has_more` | bool | 是否还有下一页 |
| `data.total` | int | 历史兼容计数，可能是未筛选主页总数；新查询总数看 pagination.total_count，未知为 null |
| `meta.capabilities` | string[] | 仅声明当前端点实际支持的能力；请求新功能时须验证，不能把忽略参数当成功。 |
| `data.applied_filters` | object | 本次服务端实际应用的规范化条件，无筛选时为 {}；必须与请求一致。 |
| `data.pagination` | object | 统一分页对象；筛选在分页前执行。笔记按创建时间及服务端唯一键稳定倒序；知识库按候选匹配度及稳定顺序返回。 |
| `data.pagination.mode` | string | cursor 或 page。 |
| `data.pagination.page` | int\|null | 页码模式为当前页；游标模式为 null。 |
| `data.pagination.page_size` | int | 本次实际页容量，1–100。 |
| `data.pagination.returned_count` | int | 本页实际条数，不等于总数。 |
| `data.pagination.total_count` | int\|null | 相同筛选/授权范围的精确总数；未知必须为 null，不能用本页长度补值。 |
| `data.pagination.has_more` | bool | 是否确实存在下一页。 |
| `data.pagination.next_page` | int\|null | 页码模式续页；结束为 null。 |
| `data.pagination.next_cursor` | string\|null | 不透明续页游标，原样回传；结束为 null。 |
| `data.notes[].display_title` | string | 仅用于展示；原始 title 保持原值，包括空字符串。 |
| `data.notes[].reference` | object? | 引用来源白名单，来自真实元数据，不从标签/名称推断；普通笔记可省略。 |
| `data.notes[].reference.source` | string | 原始来源平台，例如 dedao。 |
| `data.notes[].reference.resource_type` | string | ebook / course_article / audio_book / unknown。 |
| `data.notes[].reference.ptype` | int | 保留原始来源枚举，0 也有意义；不是公开 resource_type 的替代。 |
| `data.notes[].reference.resource_id` | string? | 引用所属资源 ID，无损字符串；缺失则省略。 |
| `data.notes[].reference.original_note_id` | string? | 来源侧划线 ID；同一文章的多条划线保留独立身份。 |
| `data.notes[].reference.title` | string? | 来源资源真实标题。 |
| `data.notes[].reference.author` | string? | 来源真实作者；缺失不推断。 |
| `data.notes[].reference.url` | string? | 来源 URL；不改写参数。 |
| `data.notes[].reference.article` | object? | 文章/课节原始 title/url，按真实字段返回。 |
| `data.notes[].reference.book_id` | string? | 来源书籍 ID，存在才返回。 |
| `data.notes[].reference.is_source_private` | bool | 保留来源隐私标记，不替代当前 API 权限校验。 |
| `data.notes[].reference.location` | object? | chapter_id/chapter_name/page/start_offset/end_offset；0 是有效位置。 |
| `data.notes[].timestamps` | object | created_at/edited_at/record_updated_at 三个独立时钟，RFC3339 带时区；缺失时省略，不能彼此替代。 |
| `data.notes[].preview` | object | text/source/truncated；最多 160 个字素的定位片段，截断包含省略号。 |
| `data.notes[].content_state` | object | 表示 content/ref_content 的实际返回状态。详情返回完整内容；使用新筛选或 page_size 的列表省略正文，旧列表调用保留原有正文行为。 |
| `data.notes[].metadata_state` | object | reference/topics 各自的 complete / partial / unavailable 状态。 |
| `data.total_scope` | string? | legacy_home 表示旧 total 是历史主页计数，不是当前筛选总量 |
| `data.coverage` | object? | 课程筛选时 kind=course_references、note_types=[ref]；仅已同步且获授权的课程引用 |
| `data.partial / data.warnings` | bool / array? | 部分返回及原因，不能忽略后宣称全量完成 |

成功响应

```json
{
  "success": true,
  "data": {
    "notes": [
      {
        "id": 100101,
        "note_id": "100101",
        "note_url": "https://example.invalid/note/100101",
        "tags": [],
        "is_child_note": false,
        "created_at": "2026-10-09 11:00:00",
        "updated_at": "2026-10-09 11:00:00",
        "title": "",
        "display_title": "《合成书》｜合成划线片段",
        "note_type": "ref",
        "source": "dedao",
        "reference": {
          "source": "dedao",
          "resource_type": "ebook",
          "ptype": 2,
          "resource_id": "10001",
          "book_id": "10001",
          "title": "合成书",
          "author": "合成作者",
          "original_note_id": "10002",
          "is_source_private": false,
          "location": {
            "chapter_id": "10003",
            "chapter_name": "第一章",
            "page": 0,
            "start_offset": 0,
            "end_offset": 8
          }
        },
        "topics": [
          {
            "id": "synthetic-book-kb",
            "name": "合成书",
            "scope": "BOOKSPACE",
            "book_info": {
              "book_id": "10001",
              "title": "合成书",
              "author": "合成作者",
              "source": "dedao"
            }
          }
        ],
        "timestamps": {
          "created_at": "2026-10-09T11:00:00+08:00",
          "edited_at": "2026-10-09T11:00:00+08:00",
          "record_updated_at": "2026-10-09T11:00:00+08:00"
        },
        "preview": {
          "text": "合成划线片段",
          "source": "ref_content",
          "truncated": false
        },
        "content_state": {
          "content": "omitted",
          "ref_content": "omitted"
        },
        "metadata_state": {
          "reference": "complete",
          "topics": "complete"
        }
      }
    ],
    "has_more": false,
    "total": 371,
    "applied_filters": {
      "source": "dedao",
      "note_type": "ref"
    },
    "pagination": {
      "mode": "cursor",
      "page": null,
      "page_size": 20,
      "returned_count": 1,
      "total_count": null,
      "has_more": false,
      "next_page": null,
      "next_cursor": null
    }
  },
  "error": null,
  "meta": {
    "timestamp": 1782962708,
    "capabilities": [
      "note.reference.v1",
      "note.filters.v1",
      "pagination.v1",
      "note.timestamps.v1"
    ]
  },
  "request_id": "f9ce3b15483f001"
}
```

游标分页机制：首次不传 cursor，之后把上一页响应返回的 cursor 作为下一页请求的 cursor，直到 has_more 为 false。笔记 id 与 next_cursor 都是 64 位整数，JavaScript 直接 JSON.parse 会丢失精度——翻页请用字符串游标 cursor，传参请用字符串形式的 note_id。 兼容说明：未使用新筛选或 page_size 的旧列表调用（含原有 cursor/since_id/limit，库内原有 topic_id/page）保持原有正文和分页行为；下方示例显式使用 page_size，正文省略并通过 detail 按需读取。没有 view 参数。 新请求必须验证 meta.capabilities 与 applied_filters；不支持时明确失败，不移除条件返回未筛选结果。每页保持相同筛选与容量，按 pagination.next_page/next_cursor 继续到 has_more=false。重复游标/页码、空中间页、无新增 ID 或中途失败都不能声称全量完成；去重依据字符串 note_id。旧 total 保留兼容语义，新的筛选总数只读 pagination.total_count（未知为 null）。 新分页取 pagination.has_more / next_cursor，游标不透明，不能转整数或与 since_id 混用。旧 total 不是筛选总数；课程还须检查 coverage、partial、warnings。

##### 获取笔记详情

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=note-detail>
- **slug**：`note-detail`
- **方法 / 路径**：`GET` `/resource/note/detail`
- **权限**：`note.content.read`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`
- **query 参数（据示例 URL）**：`id`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | string | 是 | 笔记 ID（传字符串形式的 note_id 更稳妥） |
| `image_quality` | string | 否 | original 返回去掉压缩参数的图片 URL；省略保持原行为 |

###### 请求示例

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/note/detail?id=1901297236063695760' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'Authorization: gk_live_xxx'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.note.id` | int64 | 笔记 ID（大整数），JS 会丢精度，优先用 note_id |
| `data.note.note_id` | string | 笔记 ID 字符串形式，传参优先用它 推荐 |
| `data.note.title` | string | 笔记标题 |
| `data.note.content` | string? | ref 类型为个人评论；其他类型保留原语义。 |
| `data.note.ref_content` | string? | ref 类型的完整划线原文，不能用 content 代替。 |
| `data.note.note_type` | string | 笔记类型（同列表接口） |
| `data.note.source` | string | 来源渠道，如 app / web / openapi |
| `data.note.entry_type` | string | 条目类型（详情特有），值为 manual（手动创建）/ ai（AI 生成） |
| `data.note.tags` | array | 标签数组，元素含 id、name、type：manual（手动）/ ai（AI 生成）/ system（系统标签，不可删除） |
| `data.note.parent_id` | int64 | 历史兼容父笔记 ID；JS 不应使用 不推荐 |
| `data.note.parent_note_id` | string | 无损父笔记 ID，子笔记存在时优先使用 推荐 |
| `data.note.children_count` | int? | 使用新筛选或 page_size 的列表不额外读取子笔记数量；详情接口返回真实数量。父子身份仍由 is_child_note/parent_note_id 保留。 |
| `data.note.children_ids` | string[] | 无损子笔记 ID 列表（详情特有） |
| `data.note.topics` | array | 普通知识库只含 id/name；BOOKSPACE 才附 scope/book_info（book_id/title/author 和存在时的 platform/source/isbn）。 |
| `data.note.is_child_note` | bool | 是否为子笔记 |
| `data.note.attachments` | array | 附件（详情特有），元素含 type（audio 音频 / link 链接 等）、url、title；音频附件另带 duration、链接附件另带 size |
| `data.note.audio` | object | 录音/会议笔记特有：original（转写原文，「读原文」取此字段）、play_url（音频地址）、duration（时长） |
| `data.note.web_page` | object | 链接笔记特有：content（网页正文，「读原文」取此字段）、url（原链接）、excerpt（网页摘要） |
| `data.note.quick_note` | string | 录音/会议现场记录的快捷笔记；无内容时省略 |
| `data.note.timeline` | object | 录音/会议结构化时间线；含 version、moments[]（start_ms/end_ms/text）和 resources[]（type/url/action_time） |
| `data.note.meeting_todos` | object | 从总结 Markdown 的明确待办章节按规则解析；含 source=summary_markdown_rules 和 items[]（text/completed） |
| `data.note.version` | int | 版本号（详情特有） |
| `data.note.created_at` | string | 创建时间 |
| `data.note.updated_at` | string | 更新时间 |
| `meta.capabilities` | string[] | 详情固定返回完整内容，需要 note.reference.v1。 |
| `data.note.display_title` | string | 仅用于展示；原始 title 保持原值，包括空字符串。 |
| `data.note.reference` | object? | 引用来源白名单，来自真实元数据，不从标签/名称推断；普通笔记可省略。 |
| `data.note.reference.source` | string | 原始来源平台，例如 dedao。 |
| `data.note.reference.resource_type` | string | ebook / course_article / audio_book / unknown。 |
| `data.note.reference.ptype` | int | 保留原始来源枚举，0 也有意义；不是公开 resource_type 的替代。 |
| `data.note.reference.resource_id` | string? | 引用所属资源 ID，无损字符串；缺失则省略。 |
| `data.note.reference.original_note_id` | string? | 来源侧划线 ID；同一文章的多条划线保留独立身份。 |
| `data.note.reference.title` | string? | 来源资源真实标题。 |
| `data.note.reference.author` | string? | 来源真实作者；缺失不推断。 |
| `data.note.reference.url` | string? | 来源 URL；不改写参数。 |
| `data.note.reference.article` | object? | 文章/课节原始 title/url，按真实字段返回。 |
| `data.note.reference.book_id` | string? | 来源书籍 ID，存在才返回。 |
| `data.note.reference.is_source_private` | bool | 保留来源隐私标记，不替代当前 API 权限校验。 |
| `data.note.reference.location` | object? | chapter_id/chapter_name/page/start_offset/end_offset；0 是有效位置。 |
| `data.note.timestamps` | object | created_at/edited_at/record_updated_at 三个独立时钟，RFC3339 带时区；缺失时省略，不能彼此替代。 |
| `data.note.preview` | object | text/source/truncated；最多 160 个字素的定位片段，截断包含省略号。 |
| `data.note.content_state` | object | 表示 content/ref_content 的实际返回状态。详情返回完整内容；使用新筛选或 page_size 的列表省略正文，旧列表调用保留原有正文行为。 |
| `data.note.metadata_state` | object | reference/topics 各自的 complete / partial / unavailable 状态。 |

成功响应

```json
{
  "success": true,
  "data": {
    "note": {
      "id": 1901297236063695760,
      "note_id": "1901297236063695760",
      "title": "笔记标题",
      "content": "笔记内容...",
      "ref_content": "",
      "note_type": "plain_text",
      "source": "app",
      "entry_type": "manual",
      "tags": [{ "id": "1", "name": "工作", "type": "manual" }],
      "children_count": 0,
      "children_ids": [],
      "topics": [{ "id": "QYADXzWn", "name": "我的知识库" }],
      "is_child_note": false,
      "attachments": [],
      "quick_note": "客户要求下周回访",
      "timeline": {
        "version": 2,
        "moments": [{ "start_ms": 1000, "end_ms": 5200, "text": "讨论项目排期" }],
        "resources": [{ "type": "audio", "url": "https://...", "action_time": 1000 }]
      },
      "meeting_todos": {
        "source": "summary_markdown_rules",
        "items": [{ "text": "张三周五前提交方案", "completed": false }]
      },
      "version": 1,
      "created_at": "2026-02-25 10:00:00",
      "updated_at": "2026-02-25 10:00:00"
    }
  },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

详情比列表多返回 entry_type、children_ids、attachments、quick_note、timeline、meeting_todos、version 等字段。读「原文」按笔记类型取不同字段：纯文本取 content、链接笔记取 web_page.content（网页正文）、录音/会议笔记取 audio.original（转写原文）。meeting_todos 由总结 Markdown 的明确待办章节按规则解析，并非上游原生待办；未识别到明确章节时 items 为空数组，不能据普通陈述猜测待办。请求参数用字符串形式的 note_id 更稳妥，避免大整数精度丢失。 引用笔记 ref 的原文是 ref_content，content 是用户评论；缺失不能回退到评论。local_audio 与 audio 均取 audio.original。列表只用于定位，确定目标后调用 detail 读取完整内容。

##### 按名称或作者查课程

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=reference-list>
- **slug**：`reference-list`
- **方法 / 路径**：`GET` `/resource/reference/list`
- **权限**：`note.content.read`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`
- **query 参数（据示例 URL）**：`source`、`resource_type`、`query`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `source` | string | 是 | 当前为 dedao |
| `resource_type` | string | 是 | 当前为 course |
| `query` | string | 否 | 课程名称；与 author 至少一项，最多 200 字符 |
| `author` | string | 否 | 作者；与 query 至少一项，最多 200 字符 |
| `match_mode` | string | 否 | exact（默认）或 prefix |
| `page_size` | int | 否 | 1–100，默认 20 |
| `cursor` | string | 否 | 续页使用原筛选与服务返回的游标 |

###### 请求示例

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/reference/list?source=dedao&resource_type=course&query=COURSE_NAME' -H 'X-Client-ID: cli_xxx' -H 'Authorization: gk_live_xxx'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.resources` | array | 每项含 source、resource_type、course_type=66、字符串 course_id、title、author、url、has_notes、metadata_state |
| `data.pagination` | object | cursor 分页，has_more / next_cursor / returned_count / page_size；total_count 为 null |
| `data.applied_filters` | object | 实际生效筛选 |
| `data.partial / data.warnings` | bool / array | 部分返回及原因 |

需要 note.content.read；只返回当前凭据有权访问的数据。 需 reference.resources.v1 与 pagination.v1 能力。只枚举当前账号有笔记的课程资源，不是全站课程目录。课程定位流程：先读取本接口的 resources 并消歧；再用 /resource/note/list?source=dedao&reference_course_type=66&reference_course_id=真实course_id&page_size=20 遍历课程引用，不与 topic_id 混用。若加 note_type 只能为 ref，reference_resource_type 只能为 course_article。保持原条件传 pagination.next_cursor，检查 coverage.kind=course_references、partial/warnings；范围仅已同步且有权访问的课程引用，不包含未关联课程的个人心得或课堂录音。勿把课程主页 URL 当文稿链接。

##### 批量读取笔记详情

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=note-batch-detail>
- **slug**：`note-batch-detail`
- **方法 / 路径**：`POST` `/resource/note/batch-detail`
- **权限**：`note.content.read`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`、`Content-Type`
- **body 字段（据示例 JSON，完整字段见「请求参数」表）**：`ids`、`fields`、`max_total_chars`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `ids` | string[] | 是 | 正整数十进制字符串，去重后 1–20 项，原数组最多 200 项 |
| `fields` | string[] | 否 | content / ref_content / reference / original；默认前三项 |
| `max_total_chars` | int | 否 | 1–64000，默认 32000 |

###### 请求示例

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/note/batch-detail' -H 'X-Client-ID: cli_xxx' -H 'Authorization: gk_live_xxx' -X POST -H 'Content-Type: application/json' -d '{"ids":["1901297236063695760"],"fields":["content","ref_content","reference"],"max_total_chars":32000}'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.items` | array | 每项 note_id、status，成功时含 note；status 为 ok / unavailable / failed / deferred_budget |
| `data.pending_ids` | string[] | 因预算延后、仍需读取的 ID |
| `data.total_chars / data.max_total_chars` | int | 实际字符数及预算 |
| `data.max_total_bytes` | int | 序列化预算 1048576 字节 |
| `data.partial` | bool | 是否部分返回 |

需要 note.content.read；只返回当前凭据有权访问的数据。 需 note.batch_detail.v1；无分页，不可把部分返回当全部成功。未知请求字段会被拒绝。

##### 读取录音标记

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=note-marks>
- **slug**：`note-marks`
- **方法 / 路径**：`GET` `/resource/note/marks`
- **权限**：`note.content.read`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`
- **query 参数（据示例 URL）**：`note_id`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `note_id` | string | 是 | 正整数十进制笔记 ID |

###### 请求示例

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/note/marks?note_id=1901297236063695760' -H 'X-Client-ID: cli_xxx' -H 'Authorization: gk_live_xxx'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.note_id` | string | 笔记 ID |
| `data.marks` | array | 标记：id、type、action_time、content、summary、files |
| `data.marks[].files` | array | 附件：id、ext、name、url、size |

需要 note.content.read；只返回当前凭据有权访问的数据。 标记与详情中的 timeline 独立；不能把时间线或会议待办当标记。

##### 读取发芽报告

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=note-sprout>
- **slug**：`note-sprout`
- **方法 / 路径**：`GET` `/resource/note/sprout`
- **权限**：`note.content.read`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`
- **query 参数（据示例 URL）**：`id`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | string | 是 | 发芽报告 ID，不是笔记 ID |

###### 请求示例

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/note/sprout?id=SPROUT_ID' -H 'X-Client-ID: cli_xxx' -H 'Authorization: gk_live_xxx'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.has_sprout` | bool | 是否存在可读报告 |
| `data.sprout` | object\|null | 报告：id、id_alias、task_id、user_id、day、month、is_read、sharable、title、content、content_id、create_time、update_time；可选 aha、category、category_icon_url、references |

需要 note.content.read；只返回当前凭据有权访问的数据。 不存在报告时按 has_sprout / sprout 判断，不应虚构报告内容。

##### 按月查发芽报告

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=note-sprouts>
- **slug**：`note-sprouts`
- **方法 / 路径**：`GET` `/resource/note/sprouts`
- **权限**：`note.content.read`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`
- **query 参数（据示例 URL）**：`month`、`limit`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `month` | string | 是 | 严格 YYYY-MM |
| `since_id` | string | 否 | 上次读取位置，按实际响应中的标识续查 |
| `limit` | int | 否 | 默认 20；小于等于 0 或大于 20 时回落 20 |

###### 请求示例

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/note/sprouts?month=2026-11&limit=20' -H 'X-Client-ID: cli_xxx' -H 'Authorization: gk_live_xxx'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data` | object | 上游返回的报告集合对象；当前是透传 map，不能假设固定 list / next_cursor 字段 |

需要 note.content.read；只返回当前凭据有权访问的数据。 报告查询与笔记列表、标记独立。

##### 创建笔记

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=note-save>
- **slug**：`note-save`
- **方法 / 路径**：`POST` `/resource/note/save`
- **权限**：`note.content.write`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`、`Idempotency-Key`、`Content-Type`
- **body 字段（据示例 JSON，完整字段见「请求参数」表）**：`title`、`content`、`tags`、`topic_id`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `note_type` | string | 否 | 笔记类型：plain_text（默认）/ link / img_text |
| `title` | string | 否 | 笔记标题 |
| `content` | string | 否 | 笔记内容（plain_text 时使用，支持 Markdown） |
| `link_url` | string | 否 | 链接地址（link 类型必填） |
| `image_urls` | array | 否 | 图片 URL 列表（img_text 类型必填） |
| `tags` | array | 否 | 标签列表 |
| `topic_id` | string | 否 | 目标知识库 ID；知识库类型包括 DEFAULT / BOOKSPACE / CUSTOMER / TEAMSPACE。团队知识库建议先创建笔记，再用 knowledge/note/batch-add 按权限加入目标目录 |
| `parent_id` | decimal string / int64 | 否 | 父笔记 ID，推荐字符串；同一父笔记可创建多篇子笔记 |
| `client_request_id` | string | 否 | 幂等键（1-128 ASCII 字符）；也可传 Idempotency-Key Header |

###### 请求示例

```bash
curl -X POST 'https://openapi.biji.com/open/api/v1/resource/note/save' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'Authorization: gk_live_xxx' \
  -H 'Idempotency-Key: agent-session-42-save-1' \
  -H 'Content-Type: application/json' \
  -d '{
    "title": "笔记标题",
    "content": "笔记内容，支持 **Markdown** 格式",
    "tags": ["工作", "重要"],
    "topic_id": "QYADXzWn"
  }'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.id` | int64 | 历史兼容笔记 ID；JavaScript 不应使用 不推荐 |
| `data.note_id` | string | 纯文本同步落库的无损笔记 ID 推荐 |
| `data.result` | string | created（资源已创建）或 accepted（异步任务已受理） |
| `data.tasks[].task_id` | string | 链接/图片异步任务 ID；逐个轮询任务进度 推荐 |

成功响应

```json
{
  "success": true,
  "data": {
    "id": 1901297236063695760,
    "note_id": "1901297236063695760",
    "result": "created",
    "created_at": "2026-07-24 10:00:00",
    "updated_at": "2026-07-24 10:00:00"
  },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

纯文本同步返回 data.note_id；普通链接和图片返回 data.tasks[]，task_id 位于 data.tasks[0].task_id，不存在顶层 data.task_id。重试同一创建请求时复用 Idempotency-Key 或 client_request_id；Header 与 Body 同时传时必须一致。

##### 更新笔记

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=note-update>
- **slug**：`note-update`
- **方法 / 路径**：`POST` `/resource/note/update`
- **权限**：`note.content.write`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`、`Content-Type`
- **body 字段（据示例 JSON，完整字段见「请求参数」表）**：`note_id`、`title`、`content`、`tags`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `note_id / id` | decimal string / int64 | 是 | 笔记 ID；推荐字符串，id 为历史兼容别名 |
| `title` | string | 否 | 新标题 |
| `content` | string | 否 | 新内容 |
| `tags` | array | 否 | 新标签列表（会完整替换原有标签） |
| `parent_id` | decimal string / int64 | 否 | 历史兼容字段；当前不支持重新挂接，传入会明确失败 |

###### 请求示例

```bash
curl -X POST 'https://openapi.biji.com/open/api/v1/resource/note/update' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'Authorization: gk_live_xxx' \
  -H 'Content-Type: application/json' \
  -d '{
    "note_id": "1901297236063695760",
    "title": "新标题",
    "content": "新内容",
    "tags": ["工作", "重要"]
  }'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.note_id` | string | 笔记 ID |
| `data.title` | string | 更新后的标题 |

成功响应

```json
{
  "success": true,
  "data": {
    "note_id": "1901297236063695760",
    "title": "新标题"
  },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

title、content、tags 至少传入一个字段，否则请求会返回错误；tags 会完整替换原有标签。parent_id 仅支持创建时指定，更新时传入返回 immutable_parent_relation，不会静默忽略。

##### 删除笔记

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=note-delete>
- **slug**：`note-delete`
- **方法 / 路径**：`POST` `/resource/note/delete`
- **权限**：`note.content.trash`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`、`Content-Type`
- **body 字段（据示例 JSON，完整字段见「请求参数」表）**：`note_id`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `note_id` | decimal string / int64 | 是 | 笔记 ID，推荐字符串 |

###### 请求示例

```bash
curl -X POST 'https://openapi.biji.com/open/api/v1/resource/note/delete' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'Authorization: gk_live_xxx' \
  -H 'Content-Type: application/json' \
  -d '{"note_id": "1901297236063695760"}'
```

成功响应

```json
{
  "success": true,
  "data": null,
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

删除接口会将笔记移入回收站。成功时 data 固定为 null（无返回体），以 success 判断结果，失败时看 error。

##### 查询任务进度

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=note-task-progress>
- **slug**：`note-task-progress`
- **方法 / 路径**：`POST` `/resource/note/task/progress`
- **权限**：`note.content.read`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`、`Content-Type`
- **body 字段（据示例 JSON，完整字段见「请求参数」表）**：`task_id`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `task_id` | string | 是 | 任务 ID（创建笔记响应 data.tasks[].task_id） |

###### 请求示例

```bash
curl -X POST 'https://openapi.biji.com/open/api/v1/resource/note/task/progress' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'Authorization: gk_live_xxx' \
  -H 'Content-Type: application/json' \
  -d '{"task_id": "task_abc123xyz"}'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.status` | string | pending（等待）/ processing（处理中）/ success（成功）/ failed（失败） |
| `data.note_id` | string | 仅 status 为 success 时才是最终笔记 ID 推荐 |
| `data.error_msg` | string | 仅 status=failed 时返回；处理中或成功时忽略 |

成功响应

```json
{
  "success": true,
  "data": {
    "task_id": "task_abc123xyz",
    "task_type": "link",
    "status": "success",
    "note_id": "1901297236063695760",
    "create_time": "2026-07-24 10:00:00",
    "update_time": "2026-07-24 10:00:05"
  },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

建议每 10-30 秒轮询一次，直到 status 变为 success 或 failed。只有 failed 才读取 error_msg。

##### 创建笔记分享链接

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=note-sharing-create>
- **slug**：`note-sharing-create`
- **方法 / 路径**：`POST` `/resource/note/sharing`
- **权限**：`note.sharing.write`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`、`Content-Type`
- **body 字段（据示例 JSON，完整字段见「请求参数」表）**：`note_id`、`share_exclude_audio`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `note_id` | string | 是 | 笔记 ID |
| `share_exclude_audio` | bool | 否 | 分享时是否排除音频 |

###### 请求示例

```bash
curl -X POST 'https://openapi.biji.com/open/api/v1/resource/note/sharing' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'Authorization: gk_live_xxx' \
  -H 'Content-Type: application/json' \
  -d '{
    "note_id": "1901297236063695760",
    "share_exclude_audio": true
  }'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.note_id` | string | 笔记 ID 推荐 |
| `data.share_id` | string | 分享 ID |
| `data.share_url` | string | 笔记分享链接 |

成功响应

```json
{
  "success": true,
  "data": {
    "note_id": "1901297236063695760",
    "share_id": "AbCdEfGh",
    "share_url": "https://www.biji.com/note/share_note/AbCdEfGh"
  },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

需要 note.sharing.write scope；接口幂等，多次调用同一笔记返回同一分享链接。

#### 模块：录音设备笔记接口

##### 获取录音设备笔记列表

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=recorder-note-list>
- **slug**：`recorder-note-list`
- **方法 / 路径**：`GET` `/resource/note/recorder/list`
- **权限**：`note.recorder.read`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`Authorization`、`X-Client-ID`、`X-Grant-ID`
- **query 参数（据示例 URL）**：`source`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `source` | string | 否 | getseed=录音卡、recording_station=录音台、earphones=耳机；兼容 vendor_moan、earclip；省略返回授权范围内全部设备 |
| `sn` | string | 否 | 按设备 SN 缩小范围，耳机区分大小写，不能扩大权限 |
| `note_type` | string | 否 | 可选录音模式筛选，如 meeting、recorder_audio、recorder_flash_audio；不是设备类型 |
| `cursor` | string | 否 | 上一页 next_cursor_str，保持筛选不变；每页固定 20 条 |
| `since_id` | int64 | 否 | 翻页游标，首次传 0，之后传上一页返回的 next_cursor，直到 has_more 为 false |

###### 请求示例

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/note/recorder/list?source=recording_station' \
  -H 'Authorization: Bearer gk_live_xxx' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'X-Grant-ID: grt_xxx'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.notes` | array | 本页录音设备笔记数组，字段同「获取笔记列表」 |
| `data.notes[].note_id` | string | 笔记 ID 字符串形式，回查详情传它 推荐 |
| `data.notes[].note_type` | string | 真实笔记类型，如 recorder_audio、recorder_flash_audio 或 meeting；设备类别由 source 区分 |
| `data.has_more` | bool | 是否还有下一页 |
| `data.next_cursor` | int64 | 下一页游标（大整数），下次请求作为 since_id 传入 |
| `data.total` | int | 本页返回条数，不是全部匹配笔记数 |
| `data.next_cursor_str` | string | 优先使用的无精度损失分页游标 |
| `data.notes[].source` | string | 保留既有返回值 getseed、vendor_moan、earclip；新名称用于筛选 |

成功响应

```json
{
  "success": true,
  "data": {
    "notes": [
      {
        "id": 1915491745420992440,
        "note_id": "1915491745420992440",
        "title": "会议纪要",
        "content": "录音转写内容...",
        "ref_content": "",
        "note_type": "meeting",
        "source": "vendor_moan",
        "tags": [],
        "children_count": 0,
        "topics": [],
        "is_child_note": false,
        "created_at": "2026-07-14 10:00:00",
        "updated_at": "2026-07-14 10:00:00"
      }
    ],
    "has_more": true,
    "next_cursor": 1915491745420992439,
    "next_cursor_str": "1915491745420992439",
    "applied_filters": {"source": "recording_station"},
    "total": 42
  },
  "error": null,
  "meta": { "timestamp": 1783940704 },
  "request_id": "f9ce3b15483f001"
}
```

企业代授权需 note.recorder.read scope，并携带 X-Grant-ID。个人按来源读取使用普通笔记接口，无需录入 SN。仅返回「员工当前绑定或持有的设备 ∩ 企业来源与 SN 白名单」交集内的笔记，SN 白名单在控制台「录音设备 SN 白名单」页维护。分页以 has_more=false 为终止条件，空页也需继续翻（软删页可能为空但仍有后续）。历史笔记须有完整设备关联记录；无关联记录不推断来源或放行。

##### 获取录音设备笔记详情

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=recorder-note-detail>
- **slug**：`recorder-note-detail`
- **方法 / 路径**：`GET` `/resource/note/recorder/detail`
- **权限**：`note.recorder.read`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`Authorization`、`X-Client-ID`、`X-Grant-ID`
- **query 参数（据示例 URL）**：`id`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `id` | string | 是 | 笔记 ID（传字符串形式的 note_id 更稳妥） |

###### 请求示例

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/note/recorder/detail?id=1915491745420992440' \
  -H 'Authorization: Bearer gk_live_xxx' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'X-Grant-ID: grt_xxx'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.note.note_id` | string | 笔记 ID 字符串形式 推荐 |
| `data.note.note_type` | string | 真实笔记类型，如 recorder_audio、recorder_flash_audio 或 meeting；设备类别由 source 区分 |
| `data.note.audio` | object | 录音信息：original（转写原文，「读原文」取此字段）、play_url（音频地址）、duration（时长秒） |
| `data.note.recorder_sn` | string | 录音设备 SN；耳机 SN 区分大小写 |
| `data.note.attachments` | array | 附件数组，字段同「获取笔记详情」 |
| `data.note.quick_note` | string | 现场快捷笔记；无内容时省略 |
| `data.note.timeline` | object | 结构化时间线；含 version、moments[]（start_ms/end_ms/text）和 resources[]（type/url/action_time） |
| `data.note.meeting_todos` | object | 按总结 Markdown 明确待办章节解析；含 source=summary_markdown_rules 和 items[]（text/completed） |

成功响应

```json
{
  "success": true,
  "data": {
    "note": {
      "id": 1915491745420992440,
      "note_id": "1915491745420992440",
      "title": "会议纪要",
      "content": "录音转写内容...",
      "note_type": "recorder_audio",
      "source": "getseed",
      "entry_type": "ai",
      "tags": [],
      "children_count": 0,
      "children_ids": [],
      "topics": [],
      "is_child_note": false,
      "attachments": [],
      "audio": {
        "play_url": "https://.../audio.mp3",
        "duration": 1830,
        "original": "录音转写原文..."
      },
      "quick_note": "客户要求下周回访",
      "timeline": {
        "version": 2,
        "moments": [{ "start_ms": 1000, "end_ms": 5200, "text": "讨论项目排期" }],
        "resources": [{ "type": "audio", "url": "https://.../audio.mp3", "action_time": 1000 }]
      },
      "meeting_todos": {
        "source": "summary_markdown_rules",
        "items": [{ "text": "张三周五前提交方案", "completed": false }]
      },
      "recorder_sn": "GET0A1B2C3D4",
      "created_at": "2026-07-14 10:00:00",
      "updated_at": "2026-07-14 10:00:00"
    }
  },
  "error": null,
  "meta": { "timestamp": 1783940704 },
  "request_id": "f9ce3b15483f001"
}
```

fail-closed：未匹配企业来源与 SN 白名单的设备笔记、普通（非设备录音）笔记一律返回 403 拒绝。读「原文」取 audio.original（转写原文）。meeting_todos 是按总结 Markdown 明确待办章节解析的结果，并非上游原生待办；未识别到明确章节时 items 为空数组。请求参数用字符串形式的 note_id，避免大整数精度丢失。

#### 模块：Webhook 事件通知

##### 录音设备笔记事件推送

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=webhook-note-event>
- **slug**：`webhook-note-event`
- **方法**：`POST`（该页无固定资源路径，见正文）


`（POST 到你在控制台配置的 Webhook 地址）`

###### 请求示例

```bash
# 平台在员工录音设备笔记 created/updated/deleted 时，
# 主动 POST 下面的 JSON 到你配置的 Webhook 地址：

POST https://your-domain.com/webhook
Content-Type: application/json

{
  "event_id": "5404178e...b3380",
  "event_type": "note.created",
  "note_id": "1915491745420992440",
  "grant_id": "grt_xxx",
  "client_id": "cli_xxx",
  "occurred_at": 1783940704
}
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `event_id` | string | 事件唯一 ID，用于幂等去重（同一事件可能重复推送） 推荐 |
| `event_type` | string | note.created / note.updated / note.deleted |
| `note_id` | string | 发生变更的笔记 ID，凭它 + grant_id 回查「录音设备笔记详情」取正文 |
| `grant_id` | string | 归属的企业代授权 Grant ID，回查详情时作为 X-Grant-ID |
| `client_id` | string | 归属应用 Client ID |
| `occurred_at` | int64 | 事件发生时间戳（秒） |

成功响应

```http
# 你的接收端应尽快返回 2xx 表示已接收：
HTTP/1.1 200 OK
```

在控制台创建/编辑企业应用时配置「Webhook 事件通知地址」。持 note.recorder.read 的企业只会收到当前绑定设备且匹配企业来源与 SN 白名单的事件；同时持 note.content.read 也不会绕过设备校验。Payload 只含元数据，正文需凭 note_id + grant_id 回查详情接口。接收端应尽快返回 2xx；平台带超时 + 指数退避、最多重试 3 次，耗尽进死信。同一 event_id 可能重复推送，请据此幂等去重。生产环境 Webhook 地址必须公网 https。

#### 模块：媒体接口

##### 查询图片上传能力

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=image-config>
- **slug**：`image-config`
- **方法 / 路径**：`GET` `/resource/image/config`
- **权限**：`note.image.upload`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`


###### 请求示例

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/image/config' -H 'X-Client-ID: cli_xxx' -H 'Authorization: gk_live_xxx'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.runtime` | object | 当前用户上传治理与恢复能力 |
| `data.daily_upload_limit / data.quota_scope` | int / string | 实际上传日上限及计量范围（image_file 为图片文件共用；image/file 为分项，缺失不可假定合池） |
| `data.support_extensions` | string[] | 允许扩展名 |
| `data.max_size_bytes` | int | 单图最大字节数 |

需要 note.image.upload；走读取限流。先查询能力，不应写死格式、上限或恢复能力。

##### 获取图片上传凭证

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=image-upload-token>
- **slug**：`image-upload-token`
- **方法 / 路径**：`GET` `/resource/image/upload_token`
- **权限**：`note.image.upload`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`
- **query 参数（据示例 URL）**：`mime_type`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `mime_type` | string | 否 | 可选，省略默认 png；支持格式以 image/config 为准 |

###### 请求示例

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/image/upload_token?mime_type=png' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'Authorization: gk_live_xxx'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.host` | string | 图片上传目标 host（OSS） |
| `data.access_url` | string | 上传成功后图片的访问地址（可用于创建图片笔记的 image_urls） |
| `data.object_key` | string | OSS 对象 key |
| `data.oss_content_type` | string | OSS 内容类型，如 image/png |
| `data.accessid` | string | OSS 直传表单字段 |
| `data.policy` | string | OSS 直传表单字段（base64） |
| `data.signature` | string | OSS 直传表单字段（签名） |
| `data.callback` | string | OSS 直传表单字段（回调，base64） |
| `data.expire` | int | 签名过期时间，Unix 秒 |
| `data.upload_id` | string? | 治理启用时的上传标识 |
| `data.operation_id / resume_until` | string? | 仅协商操作重放后返回的原操作及恢复截止时间 |

成功响应

```json
{
  "success": true,
  "data": {
    "accessid": "LTAI5t...",
    "host": "https://ali-bj2-oss-get-notes-prod.oss-accelerate.aliyuncs.com",
    "policy": "eyJleHBpcmF...",
    "signature": "nhyBord...",
    "callback": "eyJjYWxs...",
    "object_key": "get_notes_prod/...",
    "access_url": "https://ali-bj2-oss-get-notes-prod.oss-accelerate.aliyuncs.com/...",
    "oss_content_type": "image/png"
  },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

向 data.host 发 multipart/form-data 时字段名按以下示例填写，文件放最后：key → OSSAccessKeyId → policy → signature（小写）→ callback → Content-Type → file。不要使用 Signature 或 success_action_status；上传完成后把 access_url 传给创建图片笔记的 image_urls。 先查 image/config.runtime；仅 operation_replay=true 时按 idempotency_header 发送原幂等键。未知结果不要换 key 重领，应查原 operation_id。

##### 查询图片凭据申请结果

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=image-upload-operation>
- **slug**：`image-upload-operation`
- **方法 / 路径**：`GET` `/resource/image/upload_operation`
- **权限**：`note.image.upload`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`
- **query 参数（据示例 URL）**：`operation_id`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `operation_id` | string | 是 | 原凭据申请的操作标识，必须保留同一原操作，不可在未知结果时另建 |

###### 请求示例

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/image/upload_operation?operation_id=ORIGINAL_OPERATION_ID' -H 'X-Client-ID: cli_xxx' -H 'Authorization: gk_live_xxx'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.operation_id / upload_id / state / resume_until` | string | 原操作、上传标识、状态及恢复截止时间 |
| `data.credential` | object? | 可恢复时返回原凭据，过期时不返回 |

需要 note.image.upload；按 UID + Client + Grant + 类型隔离。先查 runtime.operation_replay、idempotency_header、operation_status_endpoint。状态为 processing / issued / needs_reconciliation / expired；resume_until 由服务端决定，不可用记录保留时长重新计算。状态查询走读取限流。40901 未确认、40902 参数冲突、41001 过期、40401 找不到、50300 暂不可用。

#### 模块：知识库

##### 获取知识库列表

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=knowledge-list>
- **slug**：`knowledge-list`
- **方法 / 路径**：`GET` `/resource/knowledge/list`
- **权限**：`topic.read`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`
- **query 参数（据示例 URL）**：`page`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `page` | int | 否 | 页码，默认 1 |
| `scope` | string | 否 | DEFAULT（默认）/ BOOKSPACE / CUSTOMER / TEAMSPACE；查询书籍必须显式传 BOOKSPACE。 |
| `query` | string | 否 | 只匹配知识库名/书名，不匹配作者；与 author 同传时为 AND。NFKC、外围书名号/引号、大小写归一化；精确匹配优先，其次前缀和包含。 |
| `author` | string | 否 | 作者定位，仅 BOOKSPACE；只知道作者时仅传 author，省略 query。候选多于一项时仍需消歧。 |
| `book_id` | string | 否 | 书籍 ID 精确定位，仅 BOOKSPACE；与 topic_id 不同。 |
| `page_size` | int | 否 | 1–100，默认 20；新分页契约。不能中途更改筛选或 page_size。 |

###### 请求示例

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/knowledge/list?page=1' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'Authorization: gk_live_xxx'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.topics` | array | 知识库数组 |
| `data.topics[].id` | string | 知识库 ID（与 topic_id 相同） |
| `data.topics[].topic_id` | string | 知识库 ID，其它接口的 topic_id 参数用它 推荐 |
| `data.topics[].name` | string | 知识库名称 |
| `data.topics[].description` | string | 知识库描述 |
| `data.topics[].cover` | string | 封面图 URL，无则空串 |
| `data.topics[].scope` | string | 知识库类型：DEFAULT（普通）/ BOOKSPACE（书籍）/ CUSTOMER（客户档案）/ TEAMSPACE（团队） |
| `data.topics[].stats` | object | 统计：note_count（笔记）/ file_count（文件）/ live_count（直播）/ blogger_count（订阅博主） |
| `data.topics[].created_at` | string | 创建时间 |
| `data.topics[].updated_at` | string | 更新时间 |
| `data.has_more` | bool | 是否还有下一页 |
| `data.total` | int | 知识库总数 |
| `meta.capabilities` | string[] | 仅声明当前端点实际支持的能力；请求新功能时须验证，不能把忽略参数当成功。 |
| `data.applied_filters` | object | 本次服务端实际应用的规范化条件，无筛选时为 {}；必须与请求一致。 |
| `data.pagination` | object | 统一分页对象；筛选在分页前执行。笔记按创建时间及服务端唯一键稳定倒序；知识库按候选匹配度及稳定顺序返回。 |
| `data.pagination.mode` | string | cursor 或 page。 |
| `data.pagination.page` | int\|null | 页码模式为当前页；游标模式为 null。 |
| `data.pagination.page_size` | int | 本次实际页容量，1–100。 |
| `data.pagination.returned_count` | int | 本页实际条数，不等于总数。 |
| `data.pagination.total_count` | int\|null | 相同筛选/授权范围的精确总数；未知必须为 null，不能用本页长度补值。 |
| `data.pagination.has_more` | bool | 是否确实存在下一页。 |
| `data.pagination.next_page` | int\|null | 页码模式续页；结束为 null。 |
| `data.pagination.next_cursor` | string\|null | 不透明续页游标，原样回传；结束为 null。 |
| `data.topics[].book_info` | object? | BOOKSPACE 的 book_id/title/author，以及真实存在的平台、来源、ISBN；普通库不添加空书籍对象。 |

成功响应

```json
{
  "success": true,
  "data": {
    "topics": [
      {
        "id": "QYADXzWn",
        "topic_id": "QYADXzWn",
        "name": "我的知识库",
        "description": "收录项目相关笔记",
        "cover": "",
        "scope": "DEFAULT",
        "stats": { "note_count": 10, "file_count": 2, "live_count": 0, "blogger_count": 0 },
        "created_at": "2026-01-01 00:00:00",
        "updated_at": "2026-01-02 12:00:00"
      }
    ],
    "has_more": false,
    "total": 1
  },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

页码分页，默认每页 20 条，新请求 page_size 支持 1–100。接口返回用户可访问的 DEFAULT、BOOKSPACE、CUSTOMER、TEAMSPACE 知识库，不要只过滤 DEFAULT。团队知识库能否查看、添加笔记或维护目录，还会同时校验成员的 view/edit 权限；拥有 OpenAPI Scope 不等于拥有目标知识库的编辑权限。 显式 scope=BOOKSPACE 按 query/author/book_id 查书，多候选须按 book_info 消歧，不能取第一项代替。 新请求必须验证 meta.capabilities 与 applied_filters；不支持时明确失败，不移除条件返回未筛选结果。每页保持相同筛选与容量，按 pagination.next_page/next_cursor 继续到 has_more=false。重复游标/页码、空中间页、无新增 ID 或中途失败都不能声称全量完成；去重依据字符串 note_id。旧 total 保留兼容语义，新的筛选总数只读 pagination.total_count（未知为 null）。

##### 创建知识库

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=knowledge-create>
- **slug**：`knowledge-create`
- **方法 / 路径**：`POST` `/resource/knowledge/create`
- **权限**：`topic.write`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`、`Content-Type`
- **body 字段（据示例 JSON，完整字段见「请求参数」表）**：`name`、`description`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `name` | string | 是 | 知识库名称 |
| `description` | string | 否 | 知识库描述 |

###### 请求示例

```bash
curl -X POST 'https://openapi.biji.com/open/api/v1/resource/knowledge/create' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'Authorization: gk_live_xxx' \
  -H 'Content-Type: application/json' \
  -d '{
    "name": "我的项目知识库",
    "description": "收录项目相关笔记"
  }'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.topic_id` | string | 新建知识库 ID 推荐 |
| `data.name` | string | 知识库名称 |

成功响应

```json
{
  "success": true,
  "data": {
    "topic_id": "abc123",
    "name": "我的项目知识库"
  },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

每天最多创建 50 个知识库，北京时间 00:00 重置。

##### 查询文件上传能力

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=knowledge-file-capabilities>
- **slug**：`knowledge-file-capabilities`
- **方法 / 路径**：`GET` `/resource/knowledge/file/capabilities`
- **权限**：`topic.read`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`


###### 请求示例

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/knowledge/file/capabilities' -H 'X-Client-ID: cli_xxx' -H 'Authorization: gk_live_xxx'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.runtime` | object | 当前用户治理与恢复能力 |
| `data.formats` | array | extension、可选 aliases、mime_types、max_size_bytes、max_pages（可为 null） |
| `data.daily_upload_limit / data.quota_scope` | int / string | 实际日上限及计量范围（image_file 合池，image/file 分项） |

需要 topic.read。能力与配置可变，上传前先读；不能把图片配置当文件配置。

##### 申请文件上传凭据

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=knowledge-file-upload-token>
- **slug**：`knowledge-file-upload-token`
- **方法 / 路径**：`GET` `/resource/knowledge/file/upload_token`
- **权限**：`topic.write`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`
- **query 参数（据示例 URL）**：`mime_type`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `mime_type` | string | 是 | 历史字段名，实际填扩展名，例如 PDF；去前导点并转大写，须在文件能力允许列表中 |

###### 请求示例

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/knowledge/file/upload_token?mime_type=PDF' -H 'X-Client-ID: cli_xxx' -H 'Authorization: gk_live_xxx'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data` | object | OSS 上传凭据 map；文件用 put_sign_url 上传，get_url 为后续入库 URL，不复用图片 multipart 表单 |
| `data.put_sign_url` | string | 原样使用的签名 PUT URL，不修改查询参数，不记录到日志 |
| `data.get_url` | string | OSS 成功后作为 file/upload.url 入库 |
| `data.put_content_type` | string | 原样发送为 Content-Type，包括空值 |
| `data.put_md5` | string | 原样发送为 Content-MD5，包括空值 |
| `data.put_callback` | string | 原样发送为 x-oss-callback，包括空值 |

需要 topic.write；走 upload_credential 频率桶并计普通写日/月额度。先查 capabilities；文件通过本次 put_sign_url 上传（按签名要求发送文件），完成后将 get_url 交给 file/upload。支持 operation_replay 时使用 Idempotency-Key，未知结果必须查询原操作。 用 HTTP PUT 向原始 put_sign_url 发送文件原始字节；Content-Type=put_content_type、Content-MD5=put_md5、x-oss-callback=put_callback，三个头包括空值均原样发送，不改 MIME、回调或签名 URL，也不向 OSS 转发 OpenAPI Authorization。仅 OSS 成功后才调用 file/upload 入库；拿到凭据、PUT 成功或返回文件 ID 均不代表解析完成，继续查知识库目录资源状态至 SUCCESS / FAIL。

##### 将已上传文件加入知识库

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=knowledge-file-upload>
- **slug**：`knowledge-file-upload`
- **方法 / 路径**：`POST` `/resource/knowledge/file/upload`
- **权限**：`topic.write`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`、`Content-Type`
- **body 字段（据示例 JSON，完整字段见「请求参数」表）**：`topic_id`、`directory_id`、`file_name`、`file_type`、`url`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `topic_id` | string | 是 | 知识库标识，当前账号必须具有编辑权限 |
| `directory_id` | string | 是 | 大于 0 的真实目录 ID |
| `file_name` | string | 是 | 文件名 |
| `file_type` | string | 是 | 文件类型，须匹配上传能力 |
| `url` | string | 是 | 本次凭据签发给当前用户且类型匹配的上传 URL |
| `md5` | string | 否 | 文件 MD5 |

###### 请求示例

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/knowledge/file/upload' -H 'X-Client-ID: cli_xxx' -H 'Authorization: gk_live_xxx' -X POST -H 'Content-Type: application/json' -d '{"topic_id":"TOPIC_ALIAS","directory_id":"10000","file_name":"example.pdf","file_type":"PDF","url":"https://YOUR_UPLOAD_HOST/ISSUED_OBJECT_KEY"}'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.id_str / topic_id_str / directory_id_str` | string | 优先使用无损字符串 ID |
| `data.id / topic_id / directory_id` | int64 | 兼容字段，注意 JavaScript 精度 |
| `data.name / url / type / status / original_url / preview_url` | string | 文件信息与处理状态；original_url / preview_url 可选 |

需要 topic.write 及知识库编辑权限；先申请凭据并完成 OSS 上传，再入库。不可提交任意公网 URL。走普通写额度。

##### 查询文件凭据申请结果

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=knowledge-file-upload-operation>
- **slug**：`knowledge-file-upload-operation`
- **方法 / 路径**：`GET` `/resource/knowledge/file/upload_operation`
- **权限**：`topic.write`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`
- **query 参数（据示例 URL）**：`operation_id`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `operation_id` | string | 是 | 原凭据申请的操作标识，必须保留同一原操作，不可在未知结果时另建 |

###### 请求示例

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/knowledge/file/upload_operation?operation_id=ORIGINAL_OPERATION_ID' -H 'X-Client-ID: cli_xxx' -H 'Authorization: gk_live_xxx'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.operation_id / upload_id / state / resume_until` | string | 原操作、上传标识、状态及恢复截止时间 |
| `data.credential` | object? | 可恢复时返回原凭据，过期时不返回 |

需要 topic.write；按 UID + Client + Grant + 类型隔离。先查 runtime.operation_replay、idempotency_header、operation_status_endpoint。状态为 processing / issued / needs_reconciliation / expired；resume_until 由服务端决定，不可用记录保留时长重新计算。状态查询走读取限流。40901 未确认、40902 参数冲突、41001 过期、40401 找不到、50300 暂不可用。

##### 浏览知识库目录和资源

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=knowledge-directories>
- **slug**：`knowledge-directories`
- **方法 / 路径**：`GET` `/resource/knowledge/directories`
- **权限**：`topic.read`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`
- **query 参数（据示例 URL）**：`topic_id`、`directory_id`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `topic_id` | string | 是 | 知识库 ID（alias id） |
| `directory_id` | decimal string | 否 | 目录 ID；省略或传 "0" 表示根目录 |

###### 请求示例

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/knowledge/directories?topic_id=abc123&directory_id=0'   -H 'X-Client-ID: cli_xxx'   -H 'Authorization: gk_live_xxx'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.current_directory` | object | 当前目录；浏览根目录时可省略 |
| `data.directories` | array | 当前目录的直接子目录 |
| `data.directories[].id` | string | 目录 ID，后续传参原样使用 推荐 |
| `data.directories[].parent_id` | string | 父目录 ID；"0" 表示根目录 |
| `data.directories[].resource_desc` | string | 目录资源说明；无内容时省略 |
| `data.resources` | array | 当前目录的资源 |
| `data.resources[].directory_id` | string | 资源所在目录 ID |
| `data.resources[].note_id` | string | 笔记资源对应的笔记 ID；非笔记资源可省略 |
| `data.resources[].url` | string | 资源地址；无地址时省略 |
| `data.resources[].type` | string | 资源类型 |
| `data.resources[].status` | string | 资源状态 |
| `data.total` | int64 | 当前层级返回的目录与资源总数 |

成功响应

```json
{
  "success": true,
  "data": {
    "directories": [{
      "id": "1901297236063695000",
      "topic_id": "abc123",
      "parent_id": "0",
      "name": "项目资料",
      "type": "directory"
    }],
    "resources": [{
      "id": "1901297236063695001",
      "directory_id": "0",
      "note_id": "1901297236063695760",
      "name": "项目周报",
      "type": "note",
      "status": "normal"
    }],
    "total": 2
  },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

需要 topic.read scope 和目标知识库 view 权限。所有目录、资源和笔记雪花 ID 都按字符串读取和传递。此接口只返回当前目录的直接子目录与资源；遍历深层目录时逐层传 directory_id。

##### 查找知识库目录

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=knowledge-directory-find>
- **slug**：`knowledge-directory-find`
- **方法 / 路径**：`GET` `/resource/knowledge/directory/find`
- **权限**：`topic.read`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `topic_id` | string | 是 | 知识库 ID（alias id） |
| `parent_id` | decimal string | 否 | 父目录 ID；省略或传 "0" 表示根目录 |
| `name` | string | 是 | 要查找的目录名称 |

###### 请求示例

```bash
curl --get 'https://openapi.biji.com/open/api/v1/resource/knowledge/directory/find'   -H 'X-Client-ID: cli_xxx'   -H 'Authorization: gk_live_xxx'   --data-urlencode 'topic_id=abc123'   --data-urlencode 'parent_id=0'   --data-urlencode 'name=项目资料'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.exists` | bool | 同一父目录下是否存在该名称的目录 |
| `data.directory` | object | 命中时返回目录对象，未命中时省略 |

成功响应

```json
{
  "success": true,
  "data": {
    "exists": true,
    "directory": {
      "id": "1901297236063695000",
      "topic_id": "abc123",
      "parent_id": "0",
      "name": "项目资料",
      "type": "directory"
    }
  },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

需要 topic.read scope 和目标知识库 view 权限。这是同一 parent_id 下按名称精确查找，适合创建目录前做幂等检查，不是全文搜索。

##### 创建知识库目录

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=knowledge-directory-create>
- **slug**：`knowledge-directory-create`
- **方法 / 路径**：`POST` `/resource/knowledge/directory/create`
- **权限**：`topic.write`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`、`Content-Type`
- **body 字段（据示例 JSON，完整字段见「请求参数」表）**：`topic_id`、`parent_id`、`name`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `topic_id` | string | 是 | 知识库 ID（alias id） |
| `parent_id` | decimal string | 否 | 父目录 ID；省略或传 "0" 表示根目录 |
| `name` | string | 是 | 新目录名称 |

###### 请求示例

```bash
curl -X POST 'https://openapi.biji.com/open/api/v1/resource/knowledge/directory/create'   -H 'X-Client-ID: cli_xxx'   -H 'Authorization: gk_live_xxx'   -H 'Content-Type: application/json'   -d '{
    "topic_id": "abc123",
    "parent_id": "0",
    "name": "项目资料"
  }'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.id` | string | 新目录 ID，后续传参原样使用 推荐 |
| `data.topic_id` | string | 所属知识库 ID |
| `data.parent_id` | string | 父目录 ID；"0" 表示根目录 |
| `data.name` | string | 目录名称 |

成功响应

```json
{
  "success": true,
  "data": {
    "id": "1901297236063695000",
    "topic_id": "abc123",
    "parent_id": "0",
    "name": "项目资料",
    "type": "directory"
  },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

需要 topic.write scope 和目标知识库 edit 权限。团队知识库也会校验成员权限；拥有 Scope 不等于有权维护该团队知识库。建议先调用“查找知识库目录”避免重复创建。

##### 更新知识库目录

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=knowledge-directory-update>
- **slug**：`knowledge-directory-update`
- **方法 / 路径**：`POST` `/resource/knowledge/directory/update`
- **权限**：`topic.write`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`、`Content-Type`
- **body 字段（据示例 JSON，完整字段见「请求参数」表）**：`topic_id`、`directory_id`、`parent_id`、`name`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `topic_id` | string | 是 | 知识库 ID（alias id） |
| `directory_id` | decimal string | 是 | 要更新的目录 ID |
| `parent_id` | decimal string | 否 | 不传表示不移动；显式传 "0" 表示移动到根目录 |
| `name` | string | 否 | 新目录名称；不传表示不改名 |

###### 请求示例

```bash
curl -X POST 'https://openapi.biji.com/open/api/v1/resource/knowledge/directory/update'   -H 'X-Client-ID: cli_xxx'   -H 'Authorization: gk_live_xxx'   -H 'Content-Type: application/json'   -d '{
    "topic_id": "abc123",
    "directory_id": "1901297236063695000",
    "parent_id": "0",
    "name": "归档资料"
  }'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.updated` | bool | 是否更新成功 |
| `data.directory_id` | string | 已更新的目录 ID |

成功响应

```json
{
  "success": true,
  "data": {
    "updated": true,
    "directory_id": "1901297236063695000"
  },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

需要 topic.write scope 和目标知识库 edit 权限。parent_id 不传表示保持原父目录，显式传字符串 "0" 才表示移动到根目录；只重命名时不要传 parent_id。

##### 删除知识库目录

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=knowledge-directory-delete>
- **slug**：`knowledge-directory-delete`
- **方法 / 路径**：`POST` `/resource/knowledge/directory/delete`
- **权限**：`topic.write`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`、`Content-Type`
- **body 字段（据示例 JSON，完整字段见「请求参数」表）**：`topic_id`、`directory_id`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `topic_id` | string | 是 | 知识库 ID（alias id） |
| `directory_id` | decimal string | 是 | 要删除的目录 ID |

###### 请求示例

```bash
curl -X POST 'https://openapi.biji.com/open/api/v1/resource/knowledge/directory/delete'   -H 'X-Client-ID: cli_xxx'   -H 'Authorization: gk_live_xxx'   -H 'Content-Type: application/json'   -d '{
    "topic_id": "abc123",
    "directory_id": "1901297236063695000"
  }'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.deleted` | bool | 是否删除成功 |
| `data.directory_id` | string | 已删除的目录 ID |

成功响应

```json
{
  "success": true,
  "data": {
    "deleted": true,
    "directory_id": "1901297236063695000"
  },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

需要 topic.write scope 和目标知识库 edit 权限。只允许删除空目录，不会递归删除子目录或资源；非空、目录不存在或无权限时 success=false，请根据 error.reason 和 request_id 处理，不要把请求已发出当成删除成功。

##### 知识库笔记列表

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=knowledge-notes>
- **slug**：`knowledge-notes`
- **方法 / 路径**：`GET` `/resource/knowledge/notes`
- **权限**：`note.topic.read`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`
- **query 参数（据示例 URL）**：`topic_id`、`note_type`、`page_size`、`page`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `topic_id` | string | 是 | 知识库 alias ID；在当前用户可访问原文的范围内过滤。 |
| `page` | int | 否 | 从 1 开始；仅知识库范围可用，与 cursor 互斥。 |
| `page_size` | int | 否 | 1–100，默认 20；新分页契约。不能中途更改筛选或 page_size。 |
| `source` | string | 否 | 来源精确筛选：getseed=录音卡、recording_station=录音台、earphones=耳机，dedao=得到；兼容 vendor_moan、earclip。个人无需登记 SN；企业设备笔记须匹配企业白名单。查询全部设备笔记时不默认叠加 note_type。 |
| `note_type` | string | 否 | 真实笔记类型精确筛选，例如 ref；不把引用笔记当普通文字笔记。 |
| `reference_resource_type` | string | 否 | 引用资源类型：ebook / course_article / audio_book；必须使用真实 reference 值。 |
| `reference_resource_id` | string | 否 | 正整数十进制字符串；同时传 source 和 reference_resource_type。 |
| `reference_article_url` | string | 否 | 文稿 URL 精确匹配，保留 query 和 fragment；不能传课程主页 URL。 |
| `created_from` | string | 否 | RFC3339 带时区，包含下界；created=创建，edited=正文编辑，record_updated=记录更新。 |
| `created_to` | string | 否 | RFC3339 带时区，不包含上界；必须大于对应 from。 |
| `edited_from` | string | 否 | RFC3339 带时区，包含下界；created=创建，edited=正文编辑，record_updated=记录更新。 |
| `edited_to` | string | 否 | RFC3339 带时区，不包含上界；必须大于对应 from。 |
| `record_updated_from` | string | 否 | RFC3339 带时区，包含下界；created=创建，edited=正文编辑，record_updated=记录更新。 |
| `record_updated_to` | string | 否 | RFC3339 带时区，不包含上界；必须大于对应 from。 |

###### 请求示例

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/knowledge/notes?topic_id=synthetic-book-kb&note_type=ref&page_size=20&page=1' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'Authorization: gk_live_xxx'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.notes[].note_id` | string | 笔记 ID（本接口只返回字符串 note_id，无 int64 的 id） 推荐 |
| `data.notes[].title` | string | 笔记标题 |
| `data.notes[].content` | string? | ref 类型为个人评论；使用新筛选或 page_size 的列表省略，旧列表保持兼容。 |
| `data.notes[].note_type` | string | 笔记类型（同列表接口） |
| `data.notes[].tags` | array | 标签数组 |
| `data.notes[].is_ai_generated` | bool | 是否 AI 生成 |
| `data.notes[].created_at` | string | 创建时间 |
| `data.notes[].edit_time` | string | 最后编辑时间（等价列表接口的 updated_at） |
| `data.has_more` | bool | 是否还有下一页 |
| `data.total` | int | 历史兼容计数，可能是未筛选主页总数；新查询总数看 pagination.total_count，未知为 null |
| `meta.capabilities` | string[] | 仅声明当前端点实际支持的能力；请求新功能时须验证，不能把忽略参数当成功。 |
| `data.applied_filters` | object | 本次服务端实际应用的规范化条件，无筛选时为 {}；必须与请求一致。 |
| `data.pagination` | object | 统一分页对象；筛选在分页前执行。笔记按创建时间及服务端唯一键稳定倒序；知识库按候选匹配度及稳定顺序返回。 |
| `data.pagination.mode` | string | cursor 或 page。 |
| `data.pagination.page` | int\|null | 页码模式为当前页；游标模式为 null。 |
| `data.pagination.page_size` | int | 本次实际页容量，1–100。 |
| `data.pagination.returned_count` | int | 本页实际条数，不等于总数。 |
| `data.pagination.total_count` | int\|null | 相同筛选/授权范围的精确总数；未知必须为 null，不能用本页长度补值。 |
| `data.pagination.has_more` | bool | 是否确实存在下一页。 |
| `data.pagination.next_page` | int\|null | 页码模式续页；结束为 null。 |
| `data.pagination.next_cursor` | string\|null | 不透明续页游标，原样回传；结束为 null。 |
| `data.notes[].display_title` | string | 仅用于展示；原始 title 保持原值，包括空字符串。 |
| `data.notes[].reference` | object? | 引用来源白名单，来自真实元数据，不从标签/名称推断；普通笔记可省略。 |
| `data.notes[].reference.source` | string | 原始来源平台，例如 dedao。 |
| `data.notes[].reference.resource_type` | string | ebook / course_article / audio_book / unknown。 |
| `data.notes[].reference.ptype` | int | 保留原始来源枚举，0 也有意义；不是公开 resource_type 的替代。 |
| `data.notes[].reference.resource_id` | string? | 引用所属资源 ID，无损字符串；缺失则省略。 |
| `data.notes[].reference.original_note_id` | string? | 来源侧划线 ID；同一文章的多条划线保留独立身份。 |
| `data.notes[].reference.title` | string? | 来源资源真实标题。 |
| `data.notes[].reference.author` | string? | 来源真实作者；缺失不推断。 |
| `data.notes[].reference.url` | string? | 来源 URL；不改写参数。 |
| `data.notes[].reference.article` | object? | 文章/课节原始 title/url，按真实字段返回。 |
| `data.notes[].reference.book_id` | string? | 来源书籍 ID，存在才返回。 |
| `data.notes[].reference.is_source_private` | bool | 保留来源隐私标记，不替代当前 API 权限校验。 |
| `data.notes[].reference.location` | object? | chapter_id/chapter_name/page/start_offset/end_offset；0 是有效位置。 |
| `data.notes[].timestamps` | object | created_at/edited_at/record_updated_at 三个独立时钟，RFC3339 带时区；缺失时省略，不能彼此替代。 |
| `data.notes[].preview` | object | text/source/truncated；最多 160 个字素的定位片段，截断包含省略号。 |
| `data.notes[].content_state` | object | 表示 content/ref_content 的实际返回状态。详情返回完整内容；使用新筛选或 page_size 的列表省略正文，旧列表调用保留原有正文行为。 |
| `data.notes[].metadata_state` | object | reference/topics 各自的 complete / partial / unavailable 状态。 |
| `data.notes[].children_count` | int? | 使用新筛选或 page_size 的列表不额外读取子笔记数量；详情接口返回真实数量。父子身份仍由 is_child_note/parent_note_id 保留。 |
| `data.notes[].topics` | array | 普通知识库只含 id/name；BOOKSPACE 才附 scope/book_info（book_id/title/author 和存在时的 platform/source/isbn）。 |
| `data.notes[].ref_content` | string? | 引用的完整原文；使用新筛选或 page_size 的列表省略，按需调用 detail 读取。 |
| `data.total_scope` | string? | legacy_home 表示旧 total 是历史主页计数，不是当前筛选总量 |
| `data.coverage` | object? | 课程筛选时 kind=course_references、note_types=[ref]；仅已同步且获授权的课程引用 |
| `data.partial / data.warnings` | bool / array? | 部分返回及原因，不能忽略后宣称全量完成 |

成功响应

```json
{
  "success": true,
  "data": {
    "notes": [
      {
        "note_id": "100101",
        "note_url": "https://example.invalid/note/100101",
        "tags": [],
        "created_at": "2026-10-09 11:00:00",
        "title": "",
        "display_title": "《合成书》｜合成划线片段",
        "note_type": "ref",
        "source": "dedao",
        "reference": {
          "source": "dedao",
          "resource_type": "ebook",
          "ptype": 2,
          "resource_id": "10001",
          "book_id": "10001",
          "title": "合成书",
          "author": "合成作者",
          "original_note_id": "10002",
          "is_source_private": false,
          "location": {
            "chapter_id": "10003",
            "chapter_name": "第一章",
            "page": 0,
            "start_offset": 0,
            "end_offset": 8
          }
        },
        "topics": [
          {
            "id": "synthetic-book-kb",
            "name": "合成书",
            "scope": "BOOKSPACE",
            "book_info": {
              "book_id": "10001",
              "title": "合成书",
              "author": "合成作者",
              "source": "dedao"
            }
          }
        ],
        "timestamps": {
          "created_at": "2026-10-09T11:00:00+08:00",
          "edited_at": "2026-10-09T11:00:00+08:00",
          "record_updated_at": "2026-10-09T11:00:00+08:00"
        },
        "preview": {
          "text": "合成划线片段",
          "source": "ref_content",
          "truncated": false
        },
        "content_state": {
          "content": "omitted",
          "ref_content": "omitted"
        },
        "metadata_state": {
          "reference": "complete",
          "topics": "complete"
        },
        "is_ai_generated": false,
        "edit_time": "2026-10-09 11:00:00"
      }
    ],
    "has_more": false,
    "total": 1,
    "applied_filters": {
      "topic_id": "synthetic-book-kb",
      "note_type": "ref"
    },
    "pagination": {
      "mode": "page",
      "page": 1,
      "page_size": 20,
      "returned_count": 1,
      "total_count": null,
      "has_more": false,
      "next_page": null,
      "next_cursor": null
    }
  },
  "error": null,
  "meta": {
    "timestamp": 1782962708,
    "capabilities": [
      "note.reference.v1",
      "note.filters.v1",
      "pagination.v1",
      "note.timestamps.v1"
    ]
  },
  "request_id": "f9ce3b15483f001"
}
```

字段与「笔记列表」略有不同：此接口每条只给字符串 note_id（无 int64 的 id）。页码分页，用 has_more / total 翻页。 兼容说明：未使用新筛选或 page_size 的旧列表调用（含原有 cursor/since_id/limit，库内原有 topic_id/page）保持原有正文和分页行为；下方示例显式使用 page_size，正文省略并通过 detail 按需读取。没有 view 参数。 新请求必须验证 meta.capabilities 与 applied_filters；不支持时明确失败，不移除条件返回未筛选结果。每页保持相同筛选与容量，按 pagination.next_page/next_cursor 继续到 has_more=false。重复游标/页码、空中间页、无新增 ID 或中途失败都不能声称全量完成；去重依据字符串 note_id。旧 total 保留兼容语义，新的筛选总数只读 pagination.total_count（未知为 null）。 新分页取 pagination.has_more / next_cursor，游标不透明，不能转整数或与 since_id 混用。旧 total 不是筛选总数；课程还须检查 coverage、partial、warnings。

##### 添加笔记到知识库

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=knowledge-batch-add>
- **slug**：`knowledge-batch-add`
- **方法 / 路径**：`POST` `/resource/knowledge/note/batch-add`
- **权限**：`note.topic.write`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`、`Content-Type`
- **body 字段（据示例 JSON，完整字段见「请求参数」表）**：`topic_id`、`directory_id`、`note_ids`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `topic_id` | string | 是 | 知识库 ID（alias id） |
| `directory_id` | decimal string | 否 | 目标目录 ID，推荐十进制字符串；省略或传 "0" 表示知识库根目录 |
| `note_ids` | array | 是 | 笔记 ID 列表，每批最多 20 条 |

###### 请求示例

```bash
curl -X POST 'https://openapi.biji.com/open/api/v1/resource/knowledge/note/batch-add' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'Authorization: gk_live_xxx' \
  -H 'Content-Type: application/json' \
  -d '{
    "topic_id": "abc123",
    "directory_id": "1901297236063695000",
    "note_ids": ["1901297236063695760"]
  }'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.topic_id` | string | 目标知识库 ID |
| `data.success_count` | int | 成功加入的笔记数量 |
| `data.failed_note_ids` | string[] | 加入失败的笔记 ID；空数组表示全部成功 |

成功响应

```json
{
  "success": true,
  "data": {
    "topic_id": "abc123",
    "success_count": 1,
    "failed_note_ids": []
  },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

每批最多 20 条 note_id。directory_id 省略或传 "0" 表示根目录；传其它值时按字符串使用，避免 JavaScript 大整数精度丢失。团队知识库还需目标知识库 edit 权限。需要确认最终目录归属时，重新调用目录浏览接口，核对 resources[] 中同一 note_id 的 directory_id。

##### 从知识库移除笔记

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=knowledge-note-remove>
- **slug**：`knowledge-note-remove`
- **方法 / 路径**：`POST` `/resource/knowledge/note/remove`
- **权限**：`note.topic.write`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`、`Content-Type`
- **body 字段（据示例 JSON，完整字段见「请求参数」表）**：`topic_id`、`note_ids`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `topic_id` | string | 是 | 知识库 ID（alias id） |
| `note_ids` | array | 是 | 笔记 ID 列表 |

###### 请求示例

```bash
curl -X POST 'https://openapi.biji.com/open/api/v1/resource/knowledge/note/remove' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'Authorization: gk_live_xxx' \
  -H 'Content-Type: application/json' \
  -d '{
    "topic_id": "abc123",
    "note_ids": ["1901297236063695760"]
  }'
```

成功响应

```json
{
  "success": true,
  "data": null,
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

把 note_ids 里的笔记移出该知识库（不会删除笔记本身）。成功 data 为 null，以 success 判断；失败看 error。

##### 订阅知识库列表

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=knowledge-subscribe-list>
- **slug**：`knowledge-subscribe-list`
- **方法 / 路径**：`GET` `/resource/knowledge/subscribe/list`
- **权限**：`topic.read`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`
- **query 参数（据示例 URL）**：`page`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `page` | int | 否 | 页码 |
| `scope` | string | 否 | DEFAULT（默认）/ BOOKSPACE / CUSTOMER / TEAMSPACE；查询书籍必须显式传 BOOKSPACE。 |
| `query` | string | 否 | 只匹配知识库名/书名，不匹配作者；与 author 同传时为 AND。NFKC、外围书名号/引号、大小写归一化；精确匹配优先，其次前缀和包含。 |
| `author` | string | 否 | 作者定位，仅 BOOKSPACE；只知道作者时仅传 author，省略 query。候选多于一项时仍需消歧。 |
| `book_id` | string | 否 | 书籍 ID 精确定位，仅 BOOKSPACE；与 topic_id 不同。 |
| `page_size` | int | 否 | 1–100，默认 20；新分页契约。不能中途更改筛选或 page_size。 |

###### 请求示例

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/knowledge/subscribe/list?page=1' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'Authorization: gk_live_xxx'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.topics` | array | 订阅知识库数组 |
| `data.topics[].id` | int64 | 知识库数字 ID（大整数），JS 会丢精度，优先用 topic_id |
| `data.topics[].topic_id` | string | 知识库 ID 字符串形式，传参优先用它 推荐 |
| `data.topics[].name` | string | 知识库名称 |
| `data.topics[].description` | string | 知识库描述 |
| `data.topics[].scope` | string | 知识库类型：DEFAULT / BOOKSPACE / CUSTOMER / TEAMSPACE |
| `data.topics[].cover` | string | 封面图 URL |
| `data.topics[].stats` | object | 统计：note_count / file_count / blogger_count / live_count |
| `data.topics[].created_at` | string | 创建时间 |
| `data.topics[].updated_at` | string | 更新时间 |
| `data.has_more` | bool | 是否还有下一页 |
| `data.total` | int | 订阅知识库总数 |
| `meta.capabilities` | string[] | 仅声明当前端点实际支持的能力；请求新功能时须验证，不能把忽略参数当成功。 |
| `data.applied_filters` | object | 本次服务端实际应用的规范化条件，无筛选时为 {}；必须与请求一致。 |
| `data.pagination` | object | 统一分页对象；筛选在分页前执行。笔记按创建时间及服务端唯一键稳定倒序；知识库按候选匹配度及稳定顺序返回。 |
| `data.pagination.mode` | string | cursor 或 page。 |
| `data.pagination.page` | int\|null | 页码模式为当前页；游标模式为 null。 |
| `data.pagination.page_size` | int | 本次实际页容量，1–100。 |
| `data.pagination.returned_count` | int | 本页实际条数，不等于总数。 |
| `data.pagination.total_count` | int\|null | 相同筛选/授权范围的精确总数；未知必须为 null，不能用本页长度补值。 |
| `data.pagination.has_more` | bool | 是否确实存在下一页。 |
| `data.pagination.next_page` | int\|null | 页码模式续页；结束为 null。 |
| `data.pagination.next_cursor` | string\|null | 不透明续页游标，原样回传；结束为 null。 |
| `data.topics[].book_info` | object? | BOOKSPACE 的 book_id/title/author，以及真实存在的平台、来源、ISBN；普通库不添加空书籍对象。 |

成功响应

```json
{
  "success": true,
  "data": {
    "topics": [
      {
        "id": 1234567890123456789,
        "topic_id": "abc123",
        "name": "订阅知识库名称",
        "description": "知识库描述",
        "scope": "DEFAULT",
        "cover": "https://...",
        "stats": {"note_count": 10, "file_count": 2, "blogger_count": 0, "live_count": 0},
        "created_at": "2026-01-01 00:00:00",
        "updated_at": "2026-01-02 00:00:00"
      }
    ],
    "has_more": false,
    "total": 1
  },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

返回用户订阅且有权访问的全部知识库类型，包括 TEAMSPACE。团队知识库的读写能力仍由成员 view/edit 权限决定。 显式 scope=BOOKSPACE 按 query/author/book_id 查书，多候选须按 book_info 消歧，不能取第一项代替。 新请求必须验证 meta.capabilities 与 applied_filters；不支持时明确失败，不移除条件返回未筛选结果。每页保持相同筛选与容量，按 pagination.next_page/next_cursor 继续到 has_more=false。重复游标/页码、空中间页、无新增 ID 或中途失败都不能声称全量完成；去重依据字符串 note_id。旧 total 保留兼容语义，新的筛选总数只读 pagination.total_count（未知为 null）。

#### 模块：标签

##### 添加标签

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=tags-add>
- **slug**：`tags-add`
- **方法 / 路径**：`POST` `/resource/note/tags/add`
- **权限**：`note.tag.write`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`、`Content-Type`
- **body 字段（据示例 JSON，完整字段见「请求参数」表）**：`note_id`、`tags`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `note_id` | decimal string / int64 | 是 | 笔记 ID，推荐字符串 |
| `tags` | array | 是 | 标签名称列表 |

###### 请求示例

```bash
curl -X POST 'https://openapi.biji.com/open/api/v1/resource/note/tags/add' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'Authorization: gk_live_xxx' \
  -H 'Content-Type: application/json' \
  -d '{
    "note_id": "1901297236063695760",
    "tags": ["工作", "重要"]
  }'
```

成功响应

```json
{
  "success": true,
  "data": null,
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

##### 删除标签

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=tags-delete>
- **slug**：`tags-delete`
- **方法 / 路径**：`POST` `/resource/note/tags/delete`
- **权限**：`note.tag.write`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`、`Content-Type`
- **body 字段（据示例 JSON，完整字段见「请求参数」表）**：`note_id`、`tag_id`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `note_id` | decimal string / int64 | 是 | 笔记 ID，推荐字符串 |
| `tag_id` | string | 是 | 标签 ID（取自笔记详情 tags 元素的 id） |

###### 请求示例

```bash
curl -X POST 'https://openapi.biji.com/open/api/v1/resource/note/tags/delete' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'Authorization: gk_live_xxx' \
  -H 'Content-Type: application/json' \
  -d '{
    "note_id": "1901297236063695760",
    "tag_id": "123"
  }'
```

成功响应

```json
{
  "success": true,
  "data": null,
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

tag_id 取自笔记详情 tags 元素的 id。系统标签（type=system）不可删除；成功 data 为 null，以 success 判断，失败看 error。

#### 模块：博主订阅

##### 订阅抖音博主

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=blogger-follow>
- **slug**：`blogger-follow`
- **方法 / 路径**：`POST` `/resource/knowledge/blogger/follow`
- **权限**：`topic.write`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`、`Content-Type`
- **body 字段（据示例 JSON，完整字段见「请求参数」表）**：`topic_id`、`link`、`platform`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `topic_id` | string | 是 | 用于收录博主内容的知识库 ID |
| `link` | string | 是 | 抖音博主主页链接 |
| `platform` | string | 否 | 平台；当前仅支持 douyin，不传时默认 douyin |

###### 请求示例

```bash
curl -X POST 'https://openapi.biji.com/open/api/v1/resource/knowledge/blogger/follow'   -H 'X-Client-ID: cli_xxx'   -H 'Authorization: gk_live_xxx'   -H 'Content-Type: application/json'   -d '{
    "topic_id": "abc123",
    "link": "https://v.douyin.com/xxxxxx/",
    "platform": "douyin"
  }'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.follow_id` | int64 | 历史兼容关注 ID；JavaScript 不应使用 不推荐 |
| `data.follow_id_str` | string | 无损关注 ID，查询博主内容时优先使用 推荐 |
| `data.type` | string | 订阅类型 |
| `data.url` | string | 已订阅的博主链接 |
| `data.platform` | string | 平台，当前为 douyin |
| `data.created_at` | string | 订阅创建时间 |

成功响应

```json
{
  "success": true,
  "data": {
    "follow_id": 1916020531058082912,
    "follow_id_str": "1916020531058082912",
    "type": "1",
    "url": "https://v.douyin.com/xxxxxx/",
    "platform": "douyin",
    "created_at": "2026-08-12 10:00:00"
  },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

需要 topic.write scope 和目标知识库 edit 权限。当前只支持抖音博主链接；platform 不传时默认 douyin，传其它值会返回参数错误。

##### 博主列表

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=bloggers-list>
- **slug**：`bloggers-list`
- **方法 / 路径**：`GET` `/resource/knowledge/bloggers`
- **权限**：`topic.blogger.read`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`
- **query 参数（据示例 URL）**：`topic_id`、`page`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `topic_id` | string | 是 | 知识库 ID |
| `page` | int | 否 | 页码 |

###### 请求示例

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/knowledge/bloggers?topic_id=abc123&page=1' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'Authorization: gk_live_xxx'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.bloggers[].follow_id` | int64 | 历史兼容关注 ID；JavaScript 不应使用 不推荐 |
| `data.bloggers[].follow_id_str` | string | 无损关注 ID，查询博主内容时优先传它 推荐 |
| `data.bloggers[].account_name` | string | 博主名称 |
| `data.bloggers[].account_avatar` | string | 博主头像 URL |
| `data.bloggers[].platform` | string | 来源平台（自由值，如 douyin，非固定 DEDAO） |
| `data.bloggers[].notes_count` | int | 博主内容数量 |
| `data.bloggers[].hook_state` | string | 抓取状态，如 READY |
| `data.bloggers[].follow_link` | string | 博主主页/关注链接 |
| `data.bloggers[].follow_time` | string | 关注时间 |
| `data.has_more` | bool | 是否还有下一页 |
| `data.total` | int | 博主总数 |

成功响应

```json
{
  "success": true,
  "data": {
    "bloggers": [
      {
        "follow_id": 1181911,
        "account_name": "博主名称",
        "account_avatar": "https://...",
        "platform": "douyin",
        "notes_count": 842,
        "hook_state": "READY",
        "follow_link": "https://...",
        "follow_time": "2026-01-15 10:00:00"
      }
    ],
    "has_more": false,
    "total": 1
  },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

##### 博主内容列表

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=blogger-contents>
- **slug**：`blogger-contents`
- **方法 / 路径**：`GET` `/resource/knowledge/blogger/contents`
- **权限**：`topic.blogger.read`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`
- **query 参数（据示例 URL）**：`topic_id`、`follow_id`、`page`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `topic_id` | string | 是 | 知识库 ID |
| `follow_id` | decimal string / int64 | 是 | 博主关注 ID，优先取列表的 follow_id_str |
| `page` | int | 否 | 页码 |

###### 请求示例

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/knowledge/blogger/contents?topic_id=abc123&follow_id=123456&page=1' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'Authorization: gk_live_xxx'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.contents[].post_id_alias` | string | 内容 ID（别名，查询详情时作为 post_id 传入） 推荐 |
| `data.contents[].post_name` | string | 内容标题 |
| `data.contents[].post_summary` | string | 内容摘要 |
| `data.contents[].post_publish_time` | string | 发布时间 |
| `data.has_more` | bool | 是否还有下一页 |
| `data.total` | int | 博主内容总数 |

成功响应

```json
{
  "success": true,
  "data": {
    "contents": [
      {
        "post_id_alias": "xyz789",
        "post_name": "内容标题",
        "post_summary": "内容摘要...",
        "post_publish_time": "2026-03-15 10:00:00"
      }
    ],
    "has_more": false,
    "total": 842
  },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

##### 博主内容详情

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=blogger-content-detail>
- **slug**：`blogger-content-detail`
- **方法 / 路径**：`GET` `/resource/knowledge/blogger/content/detail`
- **权限**：`topic.blogger.read`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`
- **query 参数（据示例 URL）**：`topic_id`、`post_id`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `topic_id` | string | 是 | 知识库 ID |
| `post_id` | string | 是 | 内容 ID（取自内容列表的 post_id_alias） |

###### 请求示例

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/knowledge/blogger/content/detail?topic_id=abc123&post_id=xyz789' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'Authorization: gk_live_xxx'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.post_id_alias` | string | 内容 ID（别名） |
| `data.post_name` | string | 内容标题 |
| `data.post_title` | string | AI 生成标题 |
| `data.post_summary` | string | AI 摘要（Markdown） |
| `data.post_media_text` | string | 原文内容 |
| `data.post_publish_time` | string | 发布时间 |

成功响应

```json
{
  "success": true,
  "data": {
    "post_id_alias": "xyz789",
    "post_name": "内容标题",
    "post_title": "AI 生成标题",
    "post_summary": "AI 摘要（Markdown）",
    "post_media_text": "原文内容...",
    "post_publish_time": "2026-03-15 10:00:00"
  },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

#### 模块：直播订阅

##### 已完成直播列表

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=lives-list>
- **slug**：`lives-list`
- **方法 / 路径**：`GET` `/resource/knowledge/lives`
- **权限**：`topic.live.read`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`
- **query 参数（据示例 URL）**：`topic_id`、`page`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `topic_id` | string | 是 | 知识库 ID |
| `page` | int | 否 | 页码 |

###### 请求示例

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/knowledge/lives?topic_id=abc123&page=1' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'Authorization: gk_live_xxx'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.lives[].live_id` | string | 直播 ID 字符串形式（查询详情时作为 live_id 传入，大整数优先用字符串） 推荐 |
| `data.lives[].follow_id` | int64 | 历史兼容关注 ID；JavaScript 不应使用 不推荐 |
| `data.lives[].follow_id_str` | string | 无损关注 ID 推荐 |
| `data.lives[].name` | string | 直播标题 |
| `data.lives[].cover` | string | 直播封面图 URL |
| `data.lives[].sub_title` | string | 直播副标题 |
| `data.lives[].link` | string | 直播链接 |
| `data.lives[].platform` | string | 来源平台（自由值，如 DEDAO） |
| `data.lives[].status` | string | 直播状态，如 FINISHED（已结束） |
| `data.lives[].follow_time` | string | 关注时间 |
| `data.has_more` | bool | 是否还有下一页 |
| `data.total` | int | 直播总数 |

成功响应

```json
{
  "success": true,
  "data": {
    "lives": [
      {
        "live_id": "789012345678901234",
        "follow_id": 123456,
        "name": "直播标题",
        "cover": "https://...",
        "sub_title": "直播副标题",
        "link": "https://...",
        "platform": "DEDAO",
        "status": "FINISHED",
        "follow_time": "2026-03-15 20:00:00"
      }
    ],
    "has_more": false,
    "total": 1
  },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

##### 直播详情

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=live-detail>
- **slug**：`live-detail`
- **方法 / 路径**：`GET` `/resource/knowledge/live/detail`
- **权限**：`topic.live.read`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`
- **query 参数（据示例 URL）**：`topic_id`、`live_id`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `topic_id` | string | 是 | 知识库 ID |
| `live_id` | string | 是 | 直播 ID（把列表返回的 live_id 原样传入） |

###### 请求示例

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/knowledge/live/detail?topic_id=abc123&live_id=789' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'Authorization: gk_live_xxx'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.post_id_alias` | string | 内容 ID（别名） |
| `data.post_name` | string | 直播标题 |
| `data.post_title` | string | AI 生成标题 |
| `data.post_summary` | string | AI 摘要（Markdown） |
| `data.post_media_text` | string | 直播原文转写 |
| `data.post_publish_time` | string | 发布时间 |

成功响应

```json
{
  "success": true,
  "data": {
    "post_id_alias": "xyz",
    "post_name": "直播标题",
    "post_title": "AI 生成标题",
    "post_summary": "AI 摘要（Markdown）",
    "post_media_text": "直播原文转写...",
    "post_publish_time": "2026-03-15 20:00:00"
  },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

##### 关注直播

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=live-follow>
- **slug**：`live-follow`
- **方法 / 路径**：`POST` `/resource/knowledge/live/follow`
- **权限**：`topic.live.write`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`、`Content-Type`
- **body 字段（据示例 JSON，完整字段见「请求参数」表）**：`topic_id`、`link`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `topic_id` | string | 是 | 知识库 ID |
| `link` | string | 是 | 得到 App 直播链接 |
| `platform` | string | 否 | 平台，可省略并由服务端自动识别 |

###### 请求示例

```bash
curl -X POST 'https://openapi.biji.com/open/api/v1/resource/knowledge/live/follow' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'Authorization: gk_live_xxx' \
  -H 'Content-Type: application/json' \
  -d '{
    "topic_id": "abc123",
    "link": "https://m.dedao.cn/live/xxxxx"
  }'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.follow_id` | int64 | 历史兼容关注 ID；JavaScript 不应使用 不推荐 |
| `data.follow_id_str` | string | 无损关注 ID 推荐 |
| `data.url` | string | 已订阅直播链接 |

成功响应

```json
{
  "success": true,
  "data": {
    "follow_id": 1916020531058082912,
    "follow_id_str": "1916020531058082912",
    "url": "https://m.dedao.cn/live/xxxxx",
    "platform": "dedao",
    "type": "live",
    "created_at": "2026-07-24 10:00:00"
  },
  "error": null,
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

需要 topic.live.write scope。目前仅支持得到 App 直播链接。

#### 模块：语义召回

##### 全局笔记召回

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=recall-global>
- **slug**：`recall-global`
- **方法 / 路径**：`POST` `/resource/recall`
- **权限**：`note.recall.read`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`、`Content-Type`
- **body 字段（据示例 JSON，完整字段见「请求参数」表）**：`query`、`top_k`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `query` | string | 是 | 搜索关键词或语义描述 |
| `top_k` | int | 否 | 返回数量，默认 3，最大 10 |
| `response_mode` | string | 否 | 可选 snippet：短片段模式；省略保持默认兼容响应 |
| `max_snippet_chars` | int | 否 | 仅 response_mode=snippet 可用，100–1000，默认 400；不能单独传此字段 |

###### 请求示例

```bash
curl -X POST 'https://openapi.biji.com/open/api/v1/resource/recall' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'Authorization: gk_live_xxx' \
  -H 'Content-Type: application/json' \
  -d '{
    "query": "大模型 API",
    "top_k": 3
  }'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.results` | array | 召回结果数组 |
| `data.results[].note_id` | string | 笔记 ID（仅 note_type 为 NOTE 时可用） 推荐 |
| `data.results[].note_type` | string | NOTE（笔记）/ FILE（文件）/ BLOGGER（博主内容）/ LIVE（直播）/ URL（全网内容）/ DEDAO（得到内容） |
| `data.results[].title` | string | 标题 |
| `data.results[].content` | string | 相关内容片段 |
| `data.results[].created_at` | string | 创建时间 |
| `data.partial` | bool | 是否有因授权或来源不可验证而省略的片段；true 时检查 warnings，不能宣称全部返回。 |
| `data.warnings` | array? | 受影响的资源类型、数量和错误分类；不暴露未授权资源内容。 |
| `data.result_mode` | string | top_k；语义召回不是全量枚举。 |
| `data.is_exhaustive` | bool | false，不能用 Top-K 断言全部已找到。 |
| `data.returned_count` | int | 实际命中片段数。 |
| `data.distinct_note_count` | int | 按字符串 note_id 去重后的笔记数。 |
| `data.results[].resource_type` | string | note/file 等小写资源类别；旧顶层 note_type 仍为 NOTE/FILE。 |
| `data.results[].note` | object? | NOTE 命中的笔记定位信息；note.note_type 才是 ref/link/audio 等真实笔记类型。 |
| `data.results[].snippet` | string | 保留搜索实际片段，不用详情 preview 替换。 |
| `data.results[].snippet_source` | string | 原文/评论/摘要等来源；无法证实时为 unknown。 |
| `data.results[].score` | number\|null | 真实上游评分；未知为 null，不补 0。 |
| `data.response_mode / max_snippet_chars / max_total_bytes` | string / int | 仅 snippet 模式的模式与预算 |
| `data.results[].truncated / content_state` | bool / object | 仅 snippet 模式；content 被省略、snippet 可截断，content_state 明确两者状态 |

成功响应

```json
{
  "success": true,
  "data": {
    "partial": false,
    "result_mode": "top_k",
    "is_exhaustive": false,
    "returned_count": 1,
    "distinct_note_count": 1,
    "results": [
      {
        "note_id": "100101",
        "note_type": "NOTE",
        "resource_type": "note",
        "title": "",
        "content": "实际命中的合成片段",
        "snippet": "实际命中的合成片段",
        "snippet_source": "unknown",
        "score": null,
        "note": {
          "id": 100101,
          "note_id": "100101",
          "note_url": "https://example.invalid/note/100101",
          "tags": [],
          "is_child_note": false,
          "created_at": "2026-10-09 11:00:00",
          "updated_at": "2026-10-09 11:00:00",
          "title": "",
          "display_title": "《合成书》｜合成划线片段",
          "note_type": "ref",
          "source": "dedao",
          "reference": {
            "source": "dedao",
            "resource_type": "ebook",
            "ptype": 2,
            "resource_id": "10001",
            "book_id": "10001",
            "title": "合成书",
            "author": "合成作者",
            "original_note_id": "10002",
            "is_source_private": false,
            "location": {
              "chapter_id": "10003",
              "chapter_name": "第一章",
              "page": 0,
              "start_offset": 0,
              "end_offset": 8
            }
          },
          "topics": [
            {
              "id": "synthetic-book-kb",
              "name": "合成书",
              "scope": "BOOKSPACE",
              "book_info": {
                "book_id": "10001",
                "title": "合成书",
                "author": "合成作者",
                "source": "dedao"
              }
            }
          ],
          "timestamps": {
            "created_at": "2026-10-09T11:00:00+08:00",
            "edited_at": "2026-10-09T11:00:00+08:00",
            "record_updated_at": "2026-10-09T11:00:00+08:00"
          },
          "preview": {
            "text": "合成划线片段",
            "source": "ref_content",
            "truncated": false
          },
          "content_state": {
            "content": "omitted",
            "ref_content": "omitted"
          },
          "metadata_state": {
            "reference": "complete",
            "topics": "complete"
          }
        }
      }
    ]
  },
  "error": null,
  "meta": {
    "timestamp": 1782962708
  },
  "request_id": "f9ce3b15483f001"
}
```

只有 note_type 为 NOTE 的结果才有可用的 note_id，其余类型无法用于笔记详情等接口。 返回是 Top-K 片段而非全量笔记；先按 note_id 去重，再按需读详情/原文。NOTE 和 FILE 的内容均在返回前校验当前访问权限。非笔记资源不能伪造 note_id 或笔记链接。 上方成功样例为默认模式；response_mode=snippet 时声明 search.snippet.v1，省略原 content，按 truncated/content_state 和预算解释片段，不能当完整原文。

##### 知识库内容召回

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=recall-knowledge>
- **slug**：`recall-knowledge`
- **方法 / 路径**：`POST` `/resource/recall/knowledge`
- **权限**：`note.topic.recall.read`；只能访问账号有权使用的数据，并计入相应调用额度。
- **请求头（据请求示例归纳）**：`X-Client-ID`、`Authorization`、`Content-Type`
- **body 字段（据示例 JSON，完整字段见「请求参数」表）**：`topic_id`、`query`、`top_k`


###### 请求参数

| 参数 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `topic_id` | string | 是 | 知识库 ID（alias id） |
| `query` | string | 是 | 搜索关键词或语义描述 |
| `top_k` | int | 否 | 返回数量，默认 3，最大 10 |
| `response_mode` | string | 否 | 可选 snippet：短片段模式；省略保持默认兼容响应 |
| `max_snippet_chars` | int | 否 | 仅 response_mode=snippet 可用，100–1000，默认 400；不能单独传此字段 |

###### 请求示例

```bash
curl -X POST 'https://openapi.biji.com/open/api/v1/resource/recall/knowledge' \
  -H 'X-Client-ID: cli_xxx' \
  -H 'Authorization: gk_live_xxx' \
  -H 'Content-Type: application/json' \
  -d '{
    "topic_id": "abc123",
    "query": "RAG 技术",
    "top_k": 3
  }'
```

###### 响应字段

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `data.results` | array | 召回结果数组（结构与全局召回一致） |
| `data.results[].note_id` | string | 笔记 ID（仅 note_type 为 NOTE 时可用） 推荐 |
| `data.results[].note_type` | string | NOTE（笔记）/ FILE（文件）/ BLOGGER（博主内容）/ LIVE（直播）/ URL（全网内容）/ DEDAO（得到内容） |
| `data.results[].title` | string | 标题 |
| `data.results[].content` | string | 相关内容片段 |
| `data.results[].created_at` | string | 创建时间 |
| `data.partial` | bool | 是否有因授权或来源不可验证而省略的片段；true 时检查 warnings，不能宣称全部返回。 |
| `data.warnings` | array? | 受影响的资源类型、数量和错误分类；不暴露未授权资源内容。 |
| `data.result_mode` | string | top_k；语义召回不是全量枚举。 |
| `data.is_exhaustive` | bool | false，不能用 Top-K 断言全部已找到。 |
| `data.returned_count` | int | 实际命中片段数。 |
| `data.distinct_note_count` | int | 按字符串 note_id 去重后的笔记数。 |
| `data.results[].resource_type` | string | note/file 等小写资源类别；旧顶层 note_type 仍为 NOTE/FILE。 |
| `data.results[].note` | object? | NOTE 命中的笔记定位信息；note.note_type 才是 ref/link/audio 等真实笔记类型。 |
| `data.results[].snippet` | string | 保留搜索实际片段，不用详情 preview 替换。 |
| `data.results[].snippet_source` | string | 原文/评论/摘要等来源；无法证实时为 unknown。 |
| `data.results[].score` | number\|null | 真实上游评分；未知为 null，不补 0。 |
| `data.response_mode / max_snippet_chars / max_total_bytes` | string / int | 仅 snippet 模式的模式与预算 |
| `data.results[].truncated / content_state` | bool / object | 仅 snippet 模式；content 被省略、snippet 可截断，content_state 明确两者状态 |

成功响应

```json
{
  "success": true,
  "data": {
    "partial": false,
    "result_mode": "top_k",
    "is_exhaustive": false,
    "returned_count": 1,
    "distinct_note_count": 1,
    "results": [
      {
        "note_id": "100101",
        "note_type": "NOTE",
        "resource_type": "note",
        "title": "",
        "content": "实际命中的合成片段",
        "snippet": "实际命中的合成片段",
        "snippet_source": "unknown",
        "score": null,
        "note": {
          "id": 100101,
          "note_id": "100101",
          "note_url": "https://example.invalid/note/100101",
          "tags": [],
          "is_child_note": false,
          "created_at": "2026-10-09 11:00:00",
          "updated_at": "2026-10-09 11:00:00",
          "title": "",
          "display_title": "《合成书》｜合成划线片段",
          "note_type": "ref",
          "source": "dedao",
          "reference": {
            "source": "dedao",
            "resource_type": "ebook",
            "ptype": 2,
            "resource_id": "10001",
            "book_id": "10001",
            "title": "合成书",
            "author": "合成作者",
            "original_note_id": "10002",
            "is_source_private": false,
            "location": {
              "chapter_id": "10003",
              "chapter_name": "第一章",
              "page": 0,
              "start_offset": 0,
              "end_offset": 8
            }
          },
          "topics": [
            {
              "id": "synthetic-book-kb",
              "name": "合成书",
              "scope": "BOOKSPACE",
              "book_info": {
                "book_id": "10001",
                "title": "合成书",
                "author": "合成作者",
                "source": "dedao"
              }
            }
          ],
          "timestamps": {
            "created_at": "2026-10-09T11:00:00+08:00",
            "edited_at": "2026-10-09T11:00:00+08:00",
            "record_updated_at": "2026-10-09T11:00:00+08:00"
          },
          "preview": {
            "text": "合成划线片段",
            "source": "ref_content",
            "truncated": false
          },
          "content_state": {
            "content": "omitted",
            "ref_content": "omitted"
          },
          "metadata_state": {
            "reference": "complete",
            "topics": "complete"
          }
        }
      }
    ]
  },
  "error": null,
  "meta": {
    "timestamp": 1782962708
  },
  "request_id": "f9ce3b15483f001"
}
```

仅在指定 topic_id 的知识库范围内检索。只有 note_type 为 NOTE 的结果才有可用的 note_id。 返回是 Top-K 片段而非全量笔记；先按 note_id 去重，再按需读详情/原文。NOTE 和 FILE 的内容均在返回前校验当前访问权限。非笔记资源不能伪造 note_id 或笔记链接。 上方成功样例为默认模式；response_mode=snippet 时声明 search.snippet.v1，省略原 content，按 truncated/content_state 和预算解释片段，不能当完整原文。

### 4.3 配额与错误

#### ⚠️ 错误与响应

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=errors>
- **slug**：`errors`


###### 错误码

| 错误码 | HTTP 状态码 | 说明 |
| --- | --- | --- |
| `10000` | 200（业务失败） | 参数错误；可带 field / constraint / expected_type |
| `10004` | 200 或 401 | 未授权 / API Key 无效 |
| `10201` | 200（业务失败） | 当前调用要求有效会员；仅在接口实际返回此错误时引导开通或续费 |
| `10202` | 200 或 429 | 请求频率超限，请稍后重试 |
| `10203` | 200 或 429 | 请求配额已用尽，请明天或下个月再试 |
| `10500` | 200（业务失败） | 笔记不存在 |
| `10502` | 200（业务失败） | 幂等键已用于不同请求 |
| `10503` | 200（业务失败） | 相同幂等请求正在处理中 |
| `10504` | 200（业务失败） | 幂等服务暂不可用 |
| `30000` | 200 或 5xx | 下游服务调用失败 |

不要只按 HTTP 状态码判断成功：资源接口的业务失败可能仍返回 HTTP 200，必须检查 success。success=false 时应读取 error.reason / retryable，并保留 request_id 便于排查。

###### reason 取值

- not_member - 当前调用要求有效会员；免费额度开放后，个人调用不再仅因非会员而返回此错误
- qps_global - 全局 QPS 超限
- qps_bucket - 桶级 QPS 超限
- quota_day - 当日配额已用尽
- quota_month - 当月配额已用尽
- note_not_found - 笔记不存在
- invalid_request - 请求字段或约束不满足
- idempotency_conflict - 同一幂等键对应了不同请求，不可原样重试
- idempotency_in_progress - 同一请求仍在处理，可稍后原样重试
- idempotency_unavailable - 幂等服务暂不可用，可稍后原样重试

###### 结构化错误字段

code / message 为历史兼容字段；新客户端应优先使用稳定字段做恢复决策。

| 字段 | 说明 |
| --- | --- |
| `reason` | 稳定的机器可读错误原因，避免解析中文 message |
| `retryable` | 是否可在不修改请求的前提下安全重试 |
| `field` | 服务端能准确识别时返回的出错字段 |
| `constraint` | 稳定的字段约束，如 non_negative_decimal_integer / unsupported_field |
| `expected_type` | 推荐输入格式，如 decimal string or JSON integer |
| `membership_url` | 会员准入错误返回的购买入口，不表示其他错误都需购买会员；原始 API 使用 openapi_api 渠道，客户端可使用自己的 openapi_* 渠道 |
| `request_id` | 外层请求追踪 ID，反馈问题时必须保留 |
| `rate_limit_detail` | 实际拒绝维度及策略，含 dimension、bucket、algorithm、policy_version、request_execution、retry_action 等 |
| `rate_limit_detail.retry_after_ms / retry_after_seconds / reset_at` | 建议等待时间（毫秒 / 秒）或重置 Unix 秒；优先服务端返回，不硬编码睡眠 |
| `rate_limit_detail.retry_action` | retry_same_operation / pause_until_reset / contact_admin / pause；不能一律自动重试 |
| `retry_after_seconds` | 顶层兼容重试秒数；同时兼容 Retry-After 响应头 |
| `supported_values` | 服务端能提供时返回的允许值列表 |

###### 限流响应示例

当触发频率或配额限制时，error 字段中会带回详细原因和剩余额度信息。

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": 10203,
    "message": "请求配额已用尽，请明天或下个月再试",
    "reason": "quota_day",
    "rate_limit": {
      "read": {
        "daily": {"limit": 1000, "used": 1000, "remaining": 0, "reset_at": 1741190400},
        "monthly": {"limit": 10000, "used": 3000, "remaining": 7000, "reset_at": 1743811200}
      },
      "write": {
        "daily": {"limit": 200, "used": 200, "remaining": 0, "reset_at": 1741190400},
        "monthly": {"limit": 2000, "used": 600, "remaining": 1400, "reset_at": 1743811200}
      },
      "write_note": {
        "daily": {"limit": 50, "used": 50, "remaining": 0, "reset_at": 1741190400},
        "monthly": {"limit": 500, "used": 150, "remaining": 350, "reset_at": 1743811200}
      },
      "ai_chat": {
        "daily": {"limit": 200, "used": 12, "remaining": 188, "reset_at": 1741190400},
        "monthly": {"limit": 2000, "used": 120, "remaining": 1880, "reset_at": 1743811200}
      }
    }
  },
  "meta": { "timestamp": 1782962708 },
  "request_id": "f9ce3b15483f001"
}
```

遇到 429 时应按 error.reason 区分是频率限制还是配额耗尽；QPS 按 retry_after_seconds / Retry-After 等待，日/月配额按 reset_at，优先遵循 rate_limit_detail.retry_action。

###### 上传凭据与操作恢复

图片、文件凭据使用独立 upload_credential 频率桶，仍计 write 日/月额度。只有 runtime 明确支持 operation_replay 时，才使用其 idempotency_header 与 operation_status_endpoint 恢复。出现结果未确认时保留原操作并查询，不要更换幂等键重复申请。详见配额页、图片上传能力及文件上传能力。

#### 配额

- **来源 URL**：<https://www.biji.com/openapi?tab=docs&doc=quota>
- **slug**：`quota`


###### 查询当前额度

GET /resource/rate-limit/quota（相对资源 Base URL），使用与资源 API 相同的 API Key + X-Client-ID，企业代授权同时携带 X-Grant-Id。该查询无需额外业务 Scope，但需要鉴权并经过读取限流，不能无限轮询。

```bash
curl 'https://openapi.biji.com/open/api/v1/resource/rate-limit/quota' -H 'X-Client-ID: cli_xxx' -H 'Authorization: gk_live_xxx'
```

###### 如何理解返回值

- 启用免费额度后，read 为读取数据、write 为写入数据总额度、write_note 为图片和网页转笔记的子额度；普通文本保存仅占 write，图片和网页转笔记同时占 write 与 write_note。data.read / write / write_note：分别返回 daily 与 monthly；每个周期含 limit、used、remaining、reset_at。reset_at 为 Unix 秒，日/月边界按北京时间计算。
- data.ai_chat 是渠道 AI 独立的个人额度，即使企业调用也按授权 UID 计量；不代表产品所有 AI 对话额度。
- data.rate_limit_policy（存在时）给出 version、algorithm、rates、quotas。rates 包含 global、read、write、write_note、upload_credential，各有 sustained_rate_per_second 和 burst；不要将 burst 当每秒请求数。
- quotas 是 read、write、write_note 的 day / month 上限。图片与文件申请凭据共享独立 upload_credential 频率桶，同时仍计 write 日/月额度；不会占用紧接着保存笔记的 write QPS。
- 个人按 UID 共享额度；已认证企业代授权按 Client 计量并有会员豁免，其他场景按当前鉴权主体与策略计量；不要为每个员工、Key 或连接另建一套独立预算。实际额度以响应为准，不从示例、策略缺失或界面中的固定数字推断无限制。

###### 遇到限制如何恢复

- 先检查 HTTP 状态和 success；资源业务失败可能仍返回 HTTP 200。频率、额度或上传治理拒绝也可能返回 HTTP 429。
- 优先读取 error.rate_limit_detail：dimension、bucket、algorithm、policy_version、retry_after_ms / retry_after_seconds、reset_at、request_execution、retry_action。并兼容 error.retry_after_seconds、Retry-After 和旧 error.rate_limit。
- retry_same_operation：等待指定时长后，用原请求和原幂等键重试；pause_until_reset：等到重置时间；contact_admin：联系管理员；pause：先暂停并确认状态，不要无间隔重试。
- request_execution 用于区分请求是否已进入业务处理。上传结果不确定时保留原 Idempotency-Key / operation_id，查询原操作结果，不能换一个键重复领取凭据。

###### 上传能力与恢复协商

- 先查 image/config 或 knowledge/file/capabilities。runtime 的 governance_enabled、upload_quota_enforced、operation_replay 分别说明治理、上传额度与恢复是否启用，不能从代码存在推断环境已开放。
- 条件字段包括 rolling_limit、rolling_window_seconds、rate_limit_policy、idempotency_header、operation_status_endpoint、dedup_retention_seconds、recovery_deadline；只使用本次返回的值。operation_status_endpoint 是包含 /open/api/v1/... 的同源路径，不要再次拼接资源 Base URL。
- 图片使用 upload_token 返回的 host / object_key / policy / signature 等字段做 multipart POST，上传后用 access_url 保存笔记；文件使用 file/upload_token 返回的 put_sign_url 上传，再用 get_url 调 file/upload 入库，不能照搬图片表单。
- 仅 operation_replay=true 时用 runtime 指定的幂等头申请凭据，并持久保存原 Idempotency-Key、operation_id、resume_until。查询操作响应中的 credential 是嵌套原凭据，不等于普通 upload_token 的 data。
- processing / needs_reconciliation 时保留原操作查询，不自动换 key 重新申请；issued 按恢复截止时间复用；expired 不代表可以无条件重复签发。记录保留时长不等于签名有效期，不能自行延长 resume_until。

## 5. 未抓取到 / 站点未提供

以下项目**未能抓取或站点未提供**，此处仅记录事实与原因，未做任何补写：

| 项目 | 状态 | 原因 |
| --- | --- | --- |
| 官方 OpenAPI JSON / YAML 规范文件 | 未提供 | 站点文档仅以 HTML 渲染，未挂载 spec 文件。已探测 `https://www.biji.com/openapi/openapi.json`、`/openapi.json`、`/swagger.json`、`/openapi.yaml`、`/docs.json`，以及 `https://openapi.biji.com/openapi.json`、`/openapi.yaml`、`/llms.txt`：前者均返回 SPA 空壳 HTML（1849 字节、无标题），后者返回 404。 |
| SDK 下载包 | 未提供下载 | 站点仅给出 npm 安装方式（`npm install -g @getnote/cli`、`npx -y @getnote/mcp`），未提供 SDK 包或压缩包下载地址。 |
| 「应用管理」「API Key」「我的授权」「AI Agent」「概览」Tab | 未抓取 | 属登录后的控制台页面，非公开文档；未登录访问只显示「登录 / 注册」。本次抓取未使用任何账号凭据。 |
| 各接口单独的错误码表 | 未提供 | 45 个操作页只给出请求参数、示例、响应字段；错误码仅集中在一页（[错误与响应](https://www.biji.com/openapi?tab=docs&doc=errors)）。 |
| 每页显式「请求头」小节 | 未提供 | 站点只在 curl 示例中体现请求头，本文的「请求头」均由示例归纳并标注来源。 |
| 分组标题（如「笔记接口」）的独立页面 | 不存在 | 侧边栏分组标题只是折叠开关，点击不改变正文，未产生独立 URL。 |
| 站点搜索 / 更新日志 / 版本号 | 未提供 | 文档 Tab 内无搜索框、无 changelog、无 API 版本字段（仅路径固定为 `/open/api/v1`）。 |

## 6. 抓取清单

| # | 分组 | 页面标题 | slug | 方法 | 路径 | 内容块 | 复核（deep link） | 来源 URL |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 开始 | 快速开始 | `quickstart` | — | — | 18 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=quickstart> |
| 2 | 开始 | 👤 个人开发者接入指南 | `personal-integration` | — | — | 32 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=personal-integration> |
| 3 | 开始 | 🔌 MCP（连接器）与 AI 工具接入 | `mcp-integration` | — | — | 19 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=mcp-integration> |
| 4 | 开始 | 🏢 企业开发者接入指南 | `enterprise-integration` | — | — | 97 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=enterprise-integration> |
| 5 | API 文档 | 查询当前调用额度 | `quota-query` | GET | `/resource/rate-limit/quota` | 7 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=quota-query> |
| 6 | API 文档 | 获取笔记列表 | `note-list` | GET | `/resource/note/list` | 11 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=note-list> |
| 7 | API 文档 | 获取笔记详情 | `note-detail` | GET | `/resource/note/detail` | 11 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=note-detail> |
| 8 | API 文档 | 按名称或作者查课程 | `reference-list` | GET | `/resource/reference/list` | 9 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=reference-list> |
| 9 | API 文档 | 批量读取笔记详情 | `note-batch-detail` | POST | `/resource/note/batch-detail` | 9 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=note-batch-detail> |
| 10 | API 文档 | 读取录音标记 | `note-marks` | GET | `/resource/note/marks` | 9 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=note-marks> |
| 11 | API 文档 | 读取发芽报告 | `note-sprout` | GET | `/resource/note/sprout` | 9 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=note-sprout> |
| 12 | API 文档 | 按月查发芽报告 | `note-sprouts` | GET | `/resource/note/sprouts` | 9 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=note-sprouts> |
| 13 | API 文档 | 创建笔记 | `note-save` | POST | `/resource/note/save` | 11 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=note-save> |
| 14 | API 文档 | 更新笔记 | `note-update` | POST | `/resource/note/update` | 11 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=note-update> |
| 15 | API 文档 | 删除笔记 | `note-delete` | POST | `/resource/note/delete` | 9 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=note-delete> |
| 16 | API 文档 | 查询任务进度 | `note-task-progress` | POST | `/resource/note/task/progress` | 11 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=note-task-progress> |
| 17 | API 文档 | 创建笔记分享链接 | `note-sharing-create` | POST | `/resource/note/sharing` | 11 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=note-sharing-create> |
| 18 | API 文档 | 获取录音设备笔记列表 | `recorder-note-list` | GET | `/resource/note/recorder/list` | 11 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=recorder-note-list> |
| 19 | API 文档 | 获取录音设备笔记详情 | `recorder-note-detail` | GET | `/resource/note/recorder/detail` | 11 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=recorder-note-detail> |
| 20 | API 文档 | 录音设备笔记事件推送 | `webhook-note-event` | POST | — | 9 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=webhook-note-event> |
| 21 | API 文档 | 查询图片上传能力 | `image-config` | GET | `/resource/image/config` | 7 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=image-config> |
| 22 | API 文档 | 获取图片上传凭证 | `image-upload-token` | GET | `/resource/image/upload_token` | 11 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=image-upload-token> |
| 23 | API 文档 | 查询图片凭据申请结果 | `image-upload-operation` | GET | `/resource/image/upload_operation` | 9 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=image-upload-operation> |
| 24 | API 文档 | 获取知识库列表 | `knowledge-list` | GET | `/resource/knowledge/list` | 11 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=knowledge-list> |
| 25 | API 文档 | 创建知识库 | `knowledge-create` | POST | `/resource/knowledge/create` | 11 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=knowledge-create> |
| 26 | API 文档 | 查询文件上传能力 | `knowledge-file-capabilities` | GET | `/resource/knowledge/file/capabilities` | 7 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=knowledge-file-capabilities> |
| 27 | API 文档 | 申请文件上传凭据 | `knowledge-file-upload-token` | GET | `/resource/knowledge/file/upload_token` | 9 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=knowledge-file-upload-token> |
| 28 | API 文档 | 将已上传文件加入知识库 | `knowledge-file-upload` | POST | `/resource/knowledge/file/upload` | 9 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=knowledge-file-upload> |
| 29 | API 文档 | 查询文件凭据申请结果 | `knowledge-file-upload-operation` | GET | `/resource/knowledge/file/upload_operation` | 9 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=knowledge-file-upload-operation> |
| 30 | API 文档 | 浏览知识库目录和资源 | `knowledge-directories` | GET | `/resource/knowledge/directories` | 11 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=knowledge-directories> |
| 31 | API 文档 | 查找知识库目录 | `knowledge-directory-find` | GET | `/resource/knowledge/directory/find` | 11 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=knowledge-directory-find> |
| 32 | API 文档 | 创建知识库目录 | `knowledge-directory-create` | POST | `/resource/knowledge/directory/create` | 11 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=knowledge-directory-create> |
| 33 | API 文档 | 更新知识库目录 | `knowledge-directory-update` | POST | `/resource/knowledge/directory/update` | 11 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=knowledge-directory-update> |
| 34 | API 文档 | 删除知识库目录 | `knowledge-directory-delete` | POST | `/resource/knowledge/directory/delete` | 11 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=knowledge-directory-delete> |
| 35 | API 文档 | 知识库笔记列表 | `knowledge-notes` | GET | `/resource/knowledge/notes` | 11 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=knowledge-notes> |
| 36 | API 文档 | 添加笔记到知识库 | `knowledge-batch-add` | POST | `/resource/knowledge/note/batch-add` | 11 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=knowledge-batch-add> |
| 37 | API 文档 | 从知识库移除笔记 | `knowledge-note-remove` | POST | `/resource/knowledge/note/remove` | 9 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=knowledge-note-remove> |
| 38 | API 文档 | 订阅知识库列表 | `knowledge-subscribe-list` | GET | `/resource/knowledge/subscribe/list` | 11 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=knowledge-subscribe-list> |
| 39 | API 文档 | 添加标签 | `tags-add` | POST | `/resource/note/tags/add` | 8 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=tags-add> |
| 40 | API 文档 | 删除标签 | `tags-delete` | POST | `/resource/note/tags/delete` | 9 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=tags-delete> |
| 41 | API 文档 | 订阅抖音博主 | `blogger-follow` | POST | `/resource/knowledge/blogger/follow` | 11 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=blogger-follow> |
| 42 | API 文档 | 博主列表 | `bloggers-list` | GET | `/resource/knowledge/bloggers` | 10 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=bloggers-list> |
| 43 | API 文档 | 博主内容列表 | `blogger-contents` | GET | `/resource/knowledge/blogger/contents` | 10 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=blogger-contents> |
| 44 | API 文档 | 博主内容详情 | `blogger-content-detail` | GET | `/resource/knowledge/blogger/content/detail` | 10 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=blogger-content-detail> |
| 45 | API 文档 | 已完成直播列表 | `lives-list` | GET | `/resource/knowledge/lives` | 10 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=lives-list> |
| 46 | API 文档 | 直播详情 | `live-detail` | GET | `/resource/knowledge/live/detail` | 10 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=live-detail> |
| 47 | API 文档 | 关注直播 | `live-follow` | POST | `/resource/knowledge/live/follow` | 11 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=live-follow> |
| 48 | API 文档 | 全局笔记召回 | `recall-global` | POST | `/resource/recall` | 11 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=recall-global> |
| 49 | API 文档 | 知识库内容召回 | `recall-knowledge` | POST | `/resource/recall/knowledge` | 11 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=recall-knowledge> |
| 50 | 配额与错误 | ⚠️ 错误与响应 | `errors` | — | — | 24 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=errors> |
| 51 | 配额与错误 | 配额 | `quota` | — | — | 21 | 通过 | <https://www.biji.com/openapi?tab=docs&doc=quota> |

合计 **51** 个页面，全部通过 deep link 复核（HTTP 渲染成功、`h1` 与导航项一致）。

## 附录 A：侧边栏导航树

- **开始**
  - 快速开始 — <https://www.biji.com/openapi?tab=docs&doc=quickstart>
  - 👤 个人开发者接入指南 — <https://www.biji.com/openapi?tab=docs&doc=personal-integration>
  - 🔌 MCP（连接器）与 AI 工具接入 — <https://www.biji.com/openapi?tab=docs&doc=mcp-integration>
  - 🏢 企业开发者接入指南 — <https://www.biji.com/openapi?tab=docs&doc=enterprise-integration>
- **API 文档**
  - 查询当前调用额度 — <https://www.biji.com/openapi?tab=docs&doc=quota-query>
  - 获取笔记列表 — <https://www.biji.com/openapi?tab=docs&doc=note-list>
  - 获取笔记详情 — <https://www.biji.com/openapi?tab=docs&doc=note-detail>
  - 按名称或作者查课程 — <https://www.biji.com/openapi?tab=docs&doc=reference-list>
  - 批量读取笔记详情 — <https://www.biji.com/openapi?tab=docs&doc=note-batch-detail>
  - 读取录音标记 — <https://www.biji.com/openapi?tab=docs&doc=note-marks>
  - 读取发芽报告 — <https://www.biji.com/openapi?tab=docs&doc=note-sprout>
  - 按月查发芽报告 — <https://www.biji.com/openapi?tab=docs&doc=note-sprouts>
  - 创建笔记 — <https://www.biji.com/openapi?tab=docs&doc=note-save>
  - 更新笔记 — <https://www.biji.com/openapi?tab=docs&doc=note-update>
  - 删除笔记 — <https://www.biji.com/openapi?tab=docs&doc=note-delete>
  - 查询任务进度 — <https://www.biji.com/openapi?tab=docs&doc=note-task-progress>
  - 创建笔记分享链接 — <https://www.biji.com/openapi?tab=docs&doc=note-sharing-create>
  - 获取录音设备笔记列表 — <https://www.biji.com/openapi?tab=docs&doc=recorder-note-list>
  - 获取录音设备笔记详情 — <https://www.biji.com/openapi?tab=docs&doc=recorder-note-detail>
  - 录音设备笔记事件推送 — <https://www.biji.com/openapi?tab=docs&doc=webhook-note-event>
  - 查询图片上传能力 — <https://www.biji.com/openapi?tab=docs&doc=image-config>
  - 获取图片上传凭证 — <https://www.biji.com/openapi?tab=docs&doc=image-upload-token>
  - 查询图片凭据申请结果 — <https://www.biji.com/openapi?tab=docs&doc=image-upload-operation>
  - 获取知识库列表 — <https://www.biji.com/openapi?tab=docs&doc=knowledge-list>
  - 创建知识库 — <https://www.biji.com/openapi?tab=docs&doc=knowledge-create>
  - 查询文件上传能力 — <https://www.biji.com/openapi?tab=docs&doc=knowledge-file-capabilities>
  - 申请文件上传凭据 — <https://www.biji.com/openapi?tab=docs&doc=knowledge-file-upload-token>
  - 将已上传文件加入知识库 — <https://www.biji.com/openapi?tab=docs&doc=knowledge-file-upload>
  - 查询文件凭据申请结果 — <https://www.biji.com/openapi?tab=docs&doc=knowledge-file-upload-operation>
  - 浏览知识库目录和资源 — <https://www.biji.com/openapi?tab=docs&doc=knowledge-directories>
  - 查找知识库目录 — <https://www.biji.com/openapi?tab=docs&doc=knowledge-directory-find>
  - 创建知识库目录 — <https://www.biji.com/openapi?tab=docs&doc=knowledge-directory-create>
  - 更新知识库目录 — <https://www.biji.com/openapi?tab=docs&doc=knowledge-directory-update>
  - 删除知识库目录 — <https://www.biji.com/openapi?tab=docs&doc=knowledge-directory-delete>
  - 知识库笔记列表 — <https://www.biji.com/openapi?tab=docs&doc=knowledge-notes>
  - 添加笔记到知识库 — <https://www.biji.com/openapi?tab=docs&doc=knowledge-batch-add>
  - 从知识库移除笔记 — <https://www.biji.com/openapi?tab=docs&doc=knowledge-note-remove>
  - 订阅知识库列表 — <https://www.biji.com/openapi?tab=docs&doc=knowledge-subscribe-list>
  - 添加标签 — <https://www.biji.com/openapi?tab=docs&doc=tags-add>
  - 删除标签 — <https://www.biji.com/openapi?tab=docs&doc=tags-delete>
  - 订阅抖音博主 — <https://www.biji.com/openapi?tab=docs&doc=blogger-follow>
  - 博主列表 — <https://www.biji.com/openapi?tab=docs&doc=bloggers-list>
  - 博主内容列表 — <https://www.biji.com/openapi?tab=docs&doc=blogger-contents>
  - 博主内容详情 — <https://www.biji.com/openapi?tab=docs&doc=blogger-content-detail>
  - 已完成直播列表 — <https://www.biji.com/openapi?tab=docs&doc=lives-list>
  - 直播详情 — <https://www.biji.com/openapi?tab=docs&doc=live-detail>
  - 关注直播 — <https://www.biji.com/openapi?tab=docs&doc=live-follow>
  - 全局笔记召回 — <https://www.biji.com/openapi?tab=docs&doc=recall-global>
  - 知识库内容召回 — <https://www.biji.com/openapi?tab=docs&doc=recall-knowledge>
- **配额与错误**
  - ⚠️ 错误与响应 — <https://www.biji.com/openapi?tab=docs&doc=errors>
  - 配额 — <https://www.biji.com/openapi?tab=docs&doc=quota>

## 附录 B：抓取产物

- 本文档：`docs/integrations/biji-openapi.md`
- 抓取清单 CSV：`biji-openapi-crawl-manifest.csv`（交付目录内）
- 原始 HTML 快照：未随仓库提交（体量大且可随时按「来源 URL」复现）。如需留档，可按清单逐页执行 `?tab=docs&doc=<slug>` 抓取。
