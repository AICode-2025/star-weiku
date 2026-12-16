# 得到大脑「关注博主素材源」可行性分析与功能设计

- 分析类型：只读分析，未改代码、未调用真实 API、未登录控制台。
- 证据来源：`/trae/shared/agv2_5f813ee96187b3f72202c289cb4d45588a02f195/biji-openapi/biji-openapi.md`（3961 行，抓取时间 2026-12-16，SHA256 见同目录 `SHA256SUMS.txt`）。下文 `biji-openapi.md:NNNN` 均指该文件行号。
- 补充材料：同目录 `biji-llms-raw.txt`（站点 LLM 摘要，文档正文第 54-55 行声明它**不是**规范文件，仅用于交叉校验）。
- 仓库现状：本工作区仅 `README.md`（26 字节）与一次 `Initial commit`，无 `xcwk-server` 源码。因此本报告第 3 节是**待实施契约**，不是对既有代码的核对结论；落地时需在实际 `master` 工程上复核表前缀 `cd_`、迁移脚本位置与后台菜单注册方式。

---

## 0. 结论摘要

| 问题 | 结论 |
| --- | --- |
| 关注博主列表 | **有**。`GET /resource/knowledge/bloggers`，需要 `topic_id`，页码分页，字段含 `follow_id_str`、`account_name`、`notes_count`、`hook_state` |
| 博主内容列表 | **有**。`GET /resource/knowledge/blogger/contents`，需要 `topic_id` + `follow_id`，**只有 `page`，无 `page_size`、无时间过滤** |
| 内容详情/正文 | **有**。`GET /resource/knowledge/blogger/content/detail`，返回 AI 摘要 Markdown 与「原文内容」`post_media_text` |
| 增量同步 | **文档未提供**。无 `since` / `updated_*` / 变更游标，列表只有页码；也无博主内容 Webhook |
| 搜索 | **部分**。只有语义召回 `POST /resource/recall`（Top-K，`top_k` 最大 10，明确「不是全量枚举」）；**没有**按博主/关键词的普通检索 |
| 标签 | **读不到**。`note.tag.read` 在 scope 表中注明「当前公开资源 API 没有独立标签列表端点」；只有加/删标签两个写接口 |
| Webhook | **有，但不覆盖博主**。仅「录音设备笔记 created/updated/deleted」，且属企业代授权设备链路 |
| 单篇内容原文链接 | **文档未提供**。详情字段里没有任何 per-post `url`，只有博主主页 `follow_link` |
| 版权/转载/商用条款 | **文档未提供**。全文检索「版权/转载/商用/合规」零命中，条款需另找 ToS 并走法务 |

一句话：**「能读到」但「不能增量、不能搜索、拿不到原文链接」**。这三项缺口直接决定 MVP 不应以 API 同步起步。

---

## 1. 逐项能力核对（method / 鉴权 / 分页 / 限流 / 字段）

### 1.1 通用接入前提（所有博主接口共用）

| 项 | 内容 | 出处 |
| --- | --- | --- |
| Base URL | `https://openapi.biji.com/open/api/v1`，资源地址 = Base URL + `/resource/...` | `biji-openapi.md:11`、`:225` |
| 鉴权头 | `Authorization: gk_live_xxx`（**无 Bearer 前缀**）+ `X-Client-ID: cli_xxx`；企业代授权另加 `X-Grant-ID: grt_xxx` | `:61-67`、`:363-368` |
| 响应外层 | `{success, data, error, meta, request_id}`；**业务失败可能仍是 HTTP 200**，必须读 `success` | `:91-105` |
| 分页对象 | `data.pagination`（mode/page/page_size/returned_count/total_count/has_more/next_page/next_cursor） | `:889-897` |
| 限流 | `read` / `write` / `write_note` 日/月额度；`rates` 有 `sustained_rate_per_second` 与 `burst`；恢复读 `error.rate_limit_detail.retry_action` | `:107-115`、`:3805-3818` |
| 具体数值 | **文档未提供**固定值；原文要求「实际额度以响应为准，不从示例数字推断」 | `:3811` |
| 额度自查 | `GET /resource/rate-limit/quota`（无需业务 scope，但走读取限流） | `:143`、`:3797-3803` |
| 错误码 | `10000/10004/10201/10202/10203/10500/10502/10503/10504/30000`，配 `reason`、`retryable` | `:3700-3747` |
| 博主读 scope | `topic.blogger.read`（读）；订阅写操作需 `topic.write` + 目标知识库 edit 权限 | `:686`、`:3012` |

> 个人开发者数据范围仅本人账号（`:296-298`），故「关注博主」实为**当前账号在某个知识库下订阅的抖音博主**，不是任意博主。

### 1.2 关注博主列表 —— 有

| 项 | 内容 |
| --- | --- |
| method / path | `GET /resource/knowledge/bloggers`（`biji-openapi.md:3018`） |
| 鉴权 | `Authorization` + `X-Client-ID`；scope `topic.blogger.read`（`:3019-3020`） |
| 参数 | `topic_id`（必填，知识库 ID）、`page`（可选，页码）（`:3024-3029`） |
| 分页 | 页码分页，返回 `has_more` + `total`；**无 `page_size`、无 `next_cursor`**（`:3039-3053`） |
| 限流 | 计入 read 桶；无专属数值（`:3019`、`:3811`） |
| 字段 | `follow_id`(int64，不推荐) / `follow_id_str`(推荐) / `account_name` / `account_avatar` / `platform`(自由值，现为 douyin) / `notes_count` / `hook_state`(如 READY) / `follow_link` / `follow_time`（`:3043-3053`） |
| 注意 | 文档示例响应里**漏了 `follow_id_str`**，只有 `follow_id`（`:3061-3071`）；字段表与示例不一致，实施时必须以字段表为准并做空值兜底 |

### 1.3 博主内容列表 —— 有

| 项 | 内容 |
| --- | --- |
| method / path | `GET /resource/knowledge/blogger/contents`（`biji-openapi.md:3086`） |
| 鉴权 | 同 1.2，`topic.blogger.read`（`:3087-3088`） |
| 参数 | `topic_id`（必填）、`follow_id`（必填，优先取 `follow_id_str`）、`page`（可选）（`:3092-3098`） |
| 分页 | 仅 `page` + `has_more` + `total`；**`page_size` 文档未提供，页容量未知**；**排序规则文档未提供**（`:3108-3117`） |
| 字段 | `post_id_alias`（内容 ID，查详情用）/ `post_name` / `post_summary` / `post_publish_time`；无正文、无标签、无 URL、无 `updated_at`（`:3112-3115`） |
| 关键缺口 | 无任何时间/增量过滤参数 → **只能整页全量轮询**；且排序未知 → 不能安全「翻到旧数据就停」 |

### 1.4 内容详情 / 正文 —— 有

| 项 | 内容 |
| --- | --- |
| method / path | `GET /resource/knowledge/blogger/content/detail`（`biji-openapi.md:3146`） |
| 参数 | `topic_id`（必填）、`post_id`（必填，取自 `post_id_alias`）（`:3152-3157`） |
| 字段 | `post_id_alias` / `post_name` / `post_title`（AI 生成标题）/ `post_summary`（AI 摘要，Markdown）/ `post_media_text`（**原文内容**）/ `post_publish_time`（`:3167-3176`） |
| 缺失字段 | **无原文 URL、无作者名、无阅读/点赞量、无 `updated_at`**（`:3169-3176` 全表；同段 grep `url` 仅命中博主主页 `follow_link`） |
| 合规含义 | 唯一「可溯源」的字段是 `post_id_alias` + 博主主页 `follow_link`，**无法给读者一个可直接打开的单篇链接** |

### 1.5 增量同步 —— 文档未提供

- 博主链路三个接口都只有 `page`，没有 `since_id` / `created_from` / `edited_from` / 变更游标（`:3024-3029`、`:3092-3098`、`:3152-3157`）。
- 笔记接口的 `cursor`、`created_from/edited_from/record_updated_from`、`page_size`（`:832-851`）**只适用于 `/resource/note/list`**，不能套到 blogger 接口；`knowledge/notes` 也是页码 + 时间过滤（`:2495-2512`），同样与博主内容不是同一资源。
- Webhook 仅录音设备笔记事件，且 payload 只有 `note_id`，正文要回查（`:1786-1804`）——与博主内容无关。
- 结论：所谓「增量」只能自建——**用本地 `post_id_alias` 去重 + 内容 hash 判变**。

### 1.6 搜索 —— 仅语义召回，非关键词检索

| 项 | 内容 |
| --- | --- |
| 接口 | `POST /resource/recall`（全局，`note.recall.read`）、`POST /resource/recall/knowledge`（指定知识库，`note.topic.recall.read`）（`biji-openapi.md:3390`、`:3690`） |
| 参数 | `query`（必填）、`top_k`（默认 3，**最大 10**）、`response_mode=snippet`、`max_snippet_chars`（100–1000）（`:3400-3403`） |
| 结果类型 | `note_type` 可取 `NOTE/FILE/**BLOGGER**/LIVE/URL/DEDAO`，即召回里可能命中博主内容（`:3424`） |
| 硬限制 | `result_mode=top_k`、`is_exhaustive=false`、「语义召回不是全量枚举」；只有 `NOTE` 才有可用 `note_id`（`:3430-3431`、`:3536`） |
| 判定 | 可做「素材语义检索辅助」；**不可**当作「某博主全部内容」或「按关键词穷举」的来源 |

### 1.7 标签 —— 只有写，没有读

- 只有 `POST /resource/note/tags/add` 与 `POST /resource/note/tags/delete`，均需 `note.tag.write`（`:2866-2948`）。
- scope 表原文：`note.tag.read` 只是「权限标识」，「**当前公开资源 API 没有独立标签列表端点**」（`:676`）。
- 笔记列表/详情能读到**已经挂在笔记上的** `tags` 数组（`:875`、`:1060`），但博主内容详情**不返回任何 tags**（`:3171-3176`）。
- 判定：标签能力对「博主素材分类」**不可用**，需自建本地标签（与本项目文章标签体系解耦或复用）。

### 1.8 Webhook —— 有，但两类都不覆盖

| 事件 | 覆盖 | 出处 |
| --- | --- | --- |
| 录音设备笔记 `note.created/updated/deleted` | 企业代授权 + 设备 SN 白名单；payload 仅元数据，需回查详情；平台最多重试 3 次后进死信；同一 `event_id` 可能重复推送 | `biji-openapi.md:1788-1804` |
| 博主内容新增/更新 | **文档未提供**（整份文档只有 1 个 Webhook 页，见 `:130`、`:1756-1804`） | — |

### 1.9 其他相邻能力（评估扩展时有用）

- 订阅新博主：`POST /resource/knowledge/blogger/follow`，body `topic_id` + `link` + `platform`；**当前只支持抖音**，其它 platform 报参数错（`:2958-3012`）。
- 直播订阅：`GET /resource/knowledge/lives`、`GET /resource/knowledge/live/detail`（字段结构同博主：`post_summary` / `post_media_text`）、`POST /resource/knowledge/live/follow`（`:3197-3316`）。
- 知识库列表：`GET /resource/knowledge/list`，`stats.blogger_count` 可用来校验订阅数（`:1930-2016`，统计字段 `:1970`）。

### 1.10 文档明确「未提供」的清单（原文可复核）

| 项目 | 出处 |
| --- | --- |
| 官方 OpenAPI JSON/YAML 规范文件（探测多个路径均失败） | `biji-openapi.md:3834` |
| SDK 下载包（只给 npm CLI / MCP 安装方式） | `:3835` |
| 各接口单独错误码表（仅集中一页） | `:3837` |
| 每页显式「请求头」小节（由示例归纳） | `:3838` |
| 站点搜索 / 更新日志 / 版本号 | `:3840` |
| 版权、转载、商用、合规条款 | 全文检索零命中（本报告实测 grep：`版权|转载|商用|合规` 均无结果） |
| MCP 工具清单（只给端点与 OAuth 流程） | `:405-414` |
| 固定限流数值 | `:3811` |

---

## 2. 替代路径对比：MCP / 浏览器自动化 / 手动导入

### 2.1 MCP（连接器）

- 事实：统一入口 `https://openapi.biji.com/mcp`，`Authorization: Bearer <凭据>`，MCP JSON-RPC，**不套** `success/data` 外壳；OAuth 端点 `POST /oauth/register`、`GET /oauth/authorize`、`POST /oauth/token`、`POST /oauth/revoke`（`biji-openapi.md:405-414`）。
- 权限：连接器复用账号既有权限与额度，Token **可读、可改、可删、可分享笔记**（`:418`）。
- **文档未提供工具清单**（没有 tools/list 的枚举），所以「MCP 是否有博主列表/内容读取工具」**无法从文档确认**。
- 可行性：中。需要一个一次性的连通性验证（连上后列工具、比对是否覆盖 bloggers / blogger contents / content detail）。
- 风险：① 工具集不透明，版本变更无 changelog（`:3840`）；② Token 权限过宽（写/删/分享），一旦泄漏影响大于只读 API Key；③ 返回非 `success/data` 结构，适配层与 REST 不同；④ 仍受同一账号额度约束（`:418`）。
- 维护成本：中高（协议层 + OAuth 刷新 + 非确定性工具名）。
- 结论：**不建议作为 MVP 主链路**，可作为「等 REST 不够用时」的备选，且必须先完成工具清单验证。

### 2.2 浏览器自动化

- 可行做法：用 Playwright 打开博主主页/单篇，截图或抓取 DOM 取标题、发布时间、正文、真实 URL。
- 可行性：低到中。技术上能做，但抖音侧有登录态、风控、DOM 结构频繁变化、懒加载与签名参数等障碍；一旦触发验证码即整条流水线失败。
- 风险：① **平台 ToS 与反爬合规风险最高**（本项目无权代第三方平台做批量抓取）；② 账号被风控/封禁；③ 页面结构与水印策略随时变；④ 抓到的 URL 也可能失效，无法长期溯源。
- 维护成本：最高（选择器与登录态维护是长期负担）。
- 结论：**只允许人工辅助场景**（编辑点开链接、人工判定是否入库），不做后台批量任务。

### 2.3 手动导入

- 做法：后台「素材源 → 手动新增」表单，编辑粘贴 标题 / 摘要 / 作者 / 平台主页链接 / 发布时间，可选粘贴短引用（≤N 字）。
- 可行性：高，零外部依赖，今天就能上线。
- 风险：不可规模化；依赖编辑判断；入库质量取决于人。
- 维护成本：最低（只有表单与审核流）。
- 结论：**MVP 首选**。它同时是 API 同步的「兜底通道」与「字段标准定义者」——先把落库字段定死，后续 API 同步只是往同一张表灌数据。

### 2.4 对比表

| 维度 | REST API（博主订阅） | MCP | 浏览器自动化 | 手动导入 |
| --- | --- | --- | --- | --- |
| 可获取博主列表 | 是 | 未确认 | 是 | 是（人工） |
| 可获取内容列表 | 是（仅页码） | 未确认 | 是 | 是（人工） |
| 可获取正文 | 是（含整篇原文） | 未确认 | 是 | 否（只摘要/短引用） |
| 增量 | **否** | 未确认 | 否 | 天然增量 |
| 单篇可点链接 | **否** | 未确认 | 是 | 是（人工粘贴） |
| 合规风险 | 中（取决于条款） | 中 | **高** | 低 |
| 维护成本 | 低到中 | 中高 | 高 | 低 |
| 额度约束 | 有（read 桶） | 有 | 无（但有限流封禁） | 无 |

---

## 3. 「关注博主素材源」功能设计

> 以下为契约草案，落地在 `xcwk-server`（PHP 8.2 / ThinkPHP 6 / MySQL 8，表前缀 `cd_`）。当前工作区无源码，表名、字段名、菜单注册方式需在实际工程复核后定稿。

### 3.1 数据模型：四张表

#### 3.1.1 `cd_source_author`（素材源·博主）

| 字段 | 类型 | 约束/说明 |
| --- | --- | --- |
| `id` | bigint unsigned PK | 自增 |
| `platform` | varchar(20) | 现固定 `douyin`（`:2970`），枚举预留 |
| `external_follow_id` | varchar(64) | 存 `follow_id_str`，**禁止用 int64**（`:2987`、`:3044`）；与 platform 组唯一键 |
| `topic_id` | varchar(64) | 得到知识库 ID（`knowledge/list` 的 `topic_id`，`:1965`） |
| `account_name` | varchar(128) | `account_name` |
| `account_avatar` | varchar(512) | 头像 URL |
| `profile_url` | varchar(512) | `follow_link`（`:3050`） |
| `hook_state` | varchar(32) | 抓取状态（如 `READY`，`:3049`），仅作展示，不可当同步状态用 |
| `remote_notes_count` | int | `notes_count` 快照（`:3048`） |
| `sync_enabled` | tinyint | 是否参与定时同步 |
| `last_sync_job_id` | bigint | 最近一次任务 |
| `last_sync_at` / `last_sync_status` | datetime / varchar(16) | success / partial / failed |
| `created_at` / `updated_at` | datetime | — |

唯一键：`uk_platform_follow (platform, external_follow_id)`。
索引：`idx_topic (topic_id)`、`idx_sync (sync_enabled, last_sync_at)`。

#### 3.1.2 `cd_source_item`（素材源·单条内容）

| 字段 | 类型 | 约束/说明 |
| --- | --- | --- |
| `id` | bigint unsigned PK | — |
| `author_id` | bigint | 关联 `cd_source_author.id` |
| `platform` | varchar(20) | 冗余，便于跨源唯一 |
| `external_post_id` | varchar(64) | `post_id_alias`（`:3112`、`:3171`） |
| `title` | varchar(255) | `post_name`；`post_title`（AI 标题）另存 |
| `ai_title` | varchar(255) null | `post_title`（`:3173`） |
| `summary` | text | `post_summary`（Markdown，`:3174`） |
| `excerpt` | varchar(500) null | 人工/自动截取的短引用，**入库长度上限硬约束** |
| `source_url` | varchar(512) null | **API 不返回**，手动导入时人工填；API 同步时留空（禁止自行拼接猜测） |
| `published_at` | datetime | `post_publish_time` |
| `content_hash` | char(64) | 详见 3.2.2；变更检测 |
| `dedupe_hash` | char(64) | 详见 3.2.2；唯一去重 |
| `full_text_stored` | tinyint | 是否存了原文（合规开关，默认 0） |
| `full_text` | mediumtext null | **默认不写**；仅当法务结论为「可存」且配置开启（见第 4 节） |
| `ingest_channel` | varchar(16) | `api` / `manual` / `browser` |
| `status` | varchar(16) | `new` / `inbox` / `selected` / `used` / `ignored` / `archived` |
| `first_seen_at` / `last_seen_at` | datetime | 首次/最近一次在列表中出现 |
| `created_at` / `updated_at` | datetime | — |

唯一键：`uk_platform_post (platform, external_post_id)`；`uk_dedupe (author_id, dedupe_hash)`。
索引：`idx_author_pub (author_id, published_at desc)`、`idx_status (status, published_at desc)`。

#### 3.1.3 `cd_source_item_link`（素材↔文章 引用关系）

| 字段 | 类型 | 约束/说明 |
| --- | --- | --- |
| `id` | bigint unsigned PK | — |
| `item_id` | bigint | 关联 `cd_source_item.id` |
| `target_type` | varchar(16) | `article` / `draft` / `note`（预留） |
| `target_id` | bigint | 目标文章/草稿 ID |
| `relation` | varchar(16) | `quote`（引用）/ `rewrite`（改写）/ `reference`（仅参考） |
| `citation_block` | text null | 落库时写入文章的署名块快照（作者、平台、原题、链接、抓取时间） |
| `created_by` | bigint | 后台用户 ID |
| `created_at` | datetime | — |

唯一键：`uk_item_target (item_id, target_type, target_id)`；索引 `idx_target (target_type, target_id)`。
设计要点：**一条素材可被多篇文章复用**（一对多），文章删除不删素材，`citation_block` 保证事后可审计「当时是怎么署名的」。

#### 3.1.4 `cd_sync_job`（同步任务）

| 字段 | 类型 | 约束/说明 |
| --- | --- | --- |
| `id` | bigint unsigned PK | — |
| `job_type` | varchar(24) | `author_list` / `item_list` / `item_detail` / `manual_import` |
| `author_id` | bigint null | 列表/详情任务必填 |
| `status` | varchar(16) | `pending` / `running` / `success` / `partial` / `failed` / `cancelled` |
| `cursor` | json | 续跑状态：`{page, total, page_capacity, last_page_new}`（游标语义见 3.2.1） |
| `page_from` / `page_to` | int | 本次扫描区间，便于失败后按区间重跑 |
| `total_expected` | int null | 接口 `total`（`:3117`） |
| `processed_count` / `new_count` / `dup_count` / `fail_count` | int | 计数 |
| `retry_count` | int | 页级重试次数 |
| `next_retry_at` | datetime null | 退避等待点 |
| `locked_at` / `locked_by` | datetime / varchar(64) | 单 worker 互斥（TTL 过期可抢占） |
| `last_error_code` / `last_error_reason` / `request_id` | varchar | 直接落 `error.code` / `error.reason` / 外层 `request_id`（`:3715`、`:3742`） |
| `started_at` / `finished_at` / `created_at` | datetime | — |

索引：`idx_status_retry (status, next_retry_at)`、`idx_author (author_id, created_at desc)`。

### 3.2 同步流程

#### 3.2.1 游标（无服务端增量，只能自建）

1. **博主列表任务**（`author_list`）：`GET /resource/knowledge/bloggers?topic_id=X&page=1..n`，直到 `has_more=false`（`:3052-3053`）。`cursor.page` 每页成功后 +1 并落库，失败重跑从 `cursor.page` 续。
2. **内容列表任务**（`item_list`）：对每个 `sync_enabled=1` 的博主，`GET .../blogger/contents?topic_id=X&follow_id=Y&page=1..n`，直到 `has_more=false`（`:3116-3117`）。
   - **必须先实测页容量**（文档未给 `page_size`，`:3092-3098`）：首屏 `returned_count` 与 `total` 反推真实页容量，写入 `cursor.page_capacity`，后续用它校验区间完整性。
   - **禁止用「翻到旧数据就停」做增量**：排序规则文档未提供，无法保证新内容在前。若要早停，只允许「连续 2 页 `new_count=0` 则停」，并把它标注为**启发式**，在任务上打 `partial_reason=early_stop`，不得对外宣称已全量。
3. **详情任务**（`item_detail`）：只对 `new` 状态或 `content_hash` 变化的条目调 `GET .../blogger/content/detail`（`:3152-3157`），避免每条都读详情。
4. **页码漂移补偿**：页码分页在同步期间若有新内容插入会导致重复/漏项。补偿手段：以 `external_post_id` 唯一键兜底重复；漏项由下一轮全量扫描补回；`processed_count` 与 `total_expected` 差值写入 `partial` 原因，禁止把「页面翻完」等同于「全量完成」。

#### 3.2.2 Hash 去重与变更检测

- `dedupe_hash = sha256(platform + '|' + external_follow_id + '|' + external_post_id)` → 归属唯一键，解决跨任务/跨渠道重复入库。
- `content_hash = sha256(title + '|' + summary + '|' + ai_title + '|' + published_at)` → 同一 `post_id_alias` 内容变化时更新 `summary/ai_title` 并递增版本；**不得**用正文计算（默认不存正文）。
- 跨博主转载去重：可选二级 hash `sha256(normalize(title) + '|' + published_at[:10])`，命中时只提示「疑似重复」，**不自动合并**（人工判定）。
- 应届定：所有 ID 以字符串入库（`follow_id_str`、`post_id_alias`），因为 int64 在 PHP/JSON 链路上有精度与前端解析风险（`:75`、`:2987`）。

#### 3.2.3 失败重试

| 失败类型 | 判定 | 动作 |
| --- | --- | --- |
| 频率超限 | `reason=qps_global/qps_bucket`、`code=10202`（`:3707`、`:3720-3721`） | 按 `retry_after_ms/retry_after_seconds` 等待后重试同页；`retry_action=retry_same_operation` |
| 额度用尽 | `reason=quota_day/quota_month`、`code=10203`（`:3708`、`:3722-3723`） | **不重试**，置 `paused` 到 `reset_at`（北京时间切日/月，`:3807`） |
| 下游失败 | `code=30000`、`retryable=true`（`:3713`） | 指数退避，最多 3 次，仍失败转 `failed` 并保留 `request_id` |
| 参数错误 | `code=10000`、`retryable=false`（`:3704`） | 不重试，立刻失败并记录 `field/constraint` |
| 鉴权失效 | `code=10004`（`:3705`） | 不重试，告警「Key 失效/scope 未授权」 |
| 部分返回 | `data.partial=true` 或 `warnings` 非空（`:918`、`:2570`） | 任务标 `partial`，写入 warnings 摘要 |

补充：读接口无需幂等键；若后续要「回写笔记到得到大脑」（`note/save`、`note/update`），必须带 `Idempotency-Key` 并处理 `10502/10503/10504`（`:67`、`:3710-3712`）——属于另一条链路，不在本功能 MVP 内。

#### 3.2.4 并发与配额预算

- 单 worker + 行锁（`sync_job.locked_at` TTL）串行执行；并发度跟随运行时 `rates.read.sustained_rate_per_second`，**不硬编码**（`:3809`）。
- 每页 1 次 read；每条新内容详情 1 次 read。粗算：`reads ≈ 博主页数 + 内容总页数 + 新增条数`。
- 量级警示：文档示例中单个博主 `notes_count=842`（`:3067`，示例值非真实数据）。若按固定页容量 20 估算，仅一个博主就要 43 页 + 842 详情 ≈ 885 次 read；10 个博主即近万次。补充材料给出的非会员额度是「读取 5000 次/天、5 万次/月」（`biji-llms-raw.txt:64`，非正式文档，且文档要求以 `quota` 接口为准，`:3811`）——**意味着「全量 + 全详情」不可持续，必须靠去重跳过详情与人工选题收敛**。
- 任务级预算：每轮为 `item_detail` 设上限（例如只对最近 N 天/最新 M 条取详情），超限即 `partial`，留待下一轮。

### 3.3 后台 UI（三屏）

**A. 素材源管理（列表 + 同步）**
- 列表列：博主名 / 平台 / 主页链接（可点）/ 远端内容数 / `hook_state` / 最近同步时间 / 最近同步状态 / 最近任务 request_id。
- 行操作：立即同步、启用/停用、编辑（名称、备注）、查看任务历史。
- 顶部：添加博主（手动填 `profile_url` + 可选 `follow_link`）、`topic_id` 配置、额度余量展示（读 `rate-limit/quota`）。
- 任务详情抽屉：页码进度、`new/dup/fail`、`partial` 原因、`request_id`（便于向对方报障，`:3742`）。

**B. 待创作收件箱**
- 列表列：标题 / 博主 / 发布时间 / 摘要前 N 字 / 入库渠道（api/manual）/ 状态 / 疑似重复标记。
- 筛选：博主、时间范围、状态、渠道、关键词（**本地库 like 检索**，因为对方没有搜索接口）。
- 行操作：标记忽略、标记已选、引用到文章、复制摘要、打开来源（若有 `source_url`）。
- 批量：批量忽略、批量打本地标签（本地标签表，非对方 tags）。

**C. 引用到文章**
- 弹窗：选择「已有文章」或「新建草稿」+ 选择引用方式（`quote` / `rewrite` / `reference`）。
- 落库：写 `source_item_link`，同时生成 `citation_block` 草稿（示例要素：作者名 / 平台 / 原标题 / 链接或 post_id / 抓取时间 / 「本文引用自 XX，观点归原作者」）。
- 冲突提示：同一素材已引用过的文章列表（避免一稿多投/重复引用同一段）。

### 3.4 创作工作流（素材 → 文章草稿）

1. **采集**：API 同步（后期）或手动录入（MVP）→ `source_item.status=inbox`。
2. **筛选**：编辑在收件箱按博主/时间/主题过一遍 → `selected` 或 `ignored`。
3. **选题/提纲**：多条素材聚合为一个选题；记录引用关系（此时可先建 `draft` 记录）。
4. **成稿**：人工或 AI 基于 `summary` + `excerpt` 写稿；**正文写作必须基于摘要与短引用，不基于整篇原文**（第 4 节合规约束）。
5. **署名**：自动插入 `citation_block`，人工确认作者名与链接是否可公开。
6. **审核发布**：审核必须检查「引用比例」「是否大段复述原作」「是否标注来源」三项。
7. **留痕**：`source_item_link` 固化，支持「这篇文章用了哪些素材」与「这条素材被哪些文章用过」双向查询；下架文章时同步标记引用，便于批量撤稿。

状态机：`inbox → selected → used`；旁路 `ignored`；失效（原文 404）→ `archived`。

---

## 4. 版权与合规

### 4.1 事实边界（先说清楚哪些没有依据）

- 得到大脑开放平台文档**只覆盖接入与配额**，全文没有版权、转载、商用、二次分发条款（本报告实测检索「版权/转载/商用/合规」零命中；文档自身「未提供」清单见 `biji-openapi.md:3828-3840`）。
- 因此「得到大脑 ToS 是否允许把博主内容存入自有库并再分发」**当前无证据可判**，必须由法务查 `biji.com` 用户协议/开发者协议原文后定论。
- 我方 API 的授权范围是「账号有权的数据」（`:2959`、`:418`），这只解决**访问合法性**，不自动带来**再发布授权**。

### 4.2 三层权利要分开看

| 层 | 权利人 | 结论 |
| --- | --- | --- |
| 抖音博主原创内容 | 原作者 | 转载/整篇搬运需授权；「引用」需落在合理引用范围内并署名，不得实质替代原作 |
| 得到大脑的加工产物（`post_title`、`post_summary`） | 平台/其上游 | AI 摘要是平台加工结果，能否二次分发**未知**，需条款确认 |
| 平台数据整体（批量抓取、汇编） | 平台 | 批量抓取 + 建库 + 对外提供，最容易被认定为超出授权用途 |

### 4.3 落地建议（默认保守，可配置放宽）

1. **默认只存摘要 + 短引用 + 作者 + 时间 + 标识**：`summary`（≤ 平台原样返回）+ `excerpt`（≤ 500 字）+ `external_post_id`；`full_text_stored=0`，`full_text` 字段保留但默认不写。
2. **不整篇搬运**：`post_media_text` 只在详情请求时用于「人工判断」场景，**默认不落库**；若确需临时查看，走「预览不落地」或短期缓存并设 TTL。
3. **链接与署名**：因 API 不返回单篇 URL（`:3169-3176`），对外发布时**只能署名到博主主页**（`follow_link`）。这意味着「可溯源到单篇」这件事在 API 链路下做不到——这是一条需要产品/法务共同接受的能力缺口，**不要自行拼接抖音 URL**。
4. **发布形态约束**：以「观点转述 + 明确出处 + 我方增量价值」为主；单篇素材在成稿中的直接引用比例设上限（例如 ≤15%，需内容负责人定）；禁止整段翻译/洗稿式改写。
5. **删除与更正通道**：提供「作者/平台要求下架」的操作（按 `author_id` 或 `external_post_id` 一键置 `archived` 并联动引用文章标记），保留操作日志。
6. **内部可见性**：收件箱默认仅后台内部可见，不对外暴露素材库页面。
7. **采集方式选择**：优先手动导入/官方 API；**不使用浏览器自动化做批量采集**（第 2.2 节风险最高）。

### 4.4 需法务确认清单（逐条要结论，不要口头默认）

| # | 待确认问题 | 影响的功能决策 |
| --- | --- | --- |
| L1 | 得到大脑开发者协议是否允许将 `post_summary`/`post_title` 长期存入自有数据库 | 决定 `summary` 能否落库、保留多久 |
| L2 | 是否允许基于这些摘要生成**对外发布**的衍生文章 | 决定「引用到文章」是内部选题工具还是可发布链路 |
| L3 | `post_media_text`（原文）是否允许存储、可存多久 | 决定 `full_text_stored` 是否永远为 0 |
| L4 | 对外署名的最小充分要素（作者名/平台/主页链接/post_id 是否够） | 决定 `citation_block` 模板 |
| L5 | 若文章用于付费/商业内容，是否需要单独授权 | 决定是否限制素材只能进免费内容 |
| L6 | 博主本人投诉/撤回的处理时限与举证要求 | 决定下架 SLA 与日志留存 |
| L7 | 通过 MCP 或浏览器获取的数据是否与 REST 同等对待 | 决定是否永久禁用浏览器自动化 |
| L8 | 抖音平台侧对「第三方平台转述其内容」的要求 | 决定是否加平台特定免责声明 |

---

## 5. MVP 建议

### 5.1 结论：**先手动导入，后 API 同步**

理由（按权重）：
1. **能力缺口**：无增量、无搜索、无单篇 URL、无标签、仅抖音——API 同步只能解决「自动拉取」，解决不了「可溯源」（1.4、1.5、1.6、1.7、1.9）。
2. **成本不可控**：页码全量扫描 + 逐条详情，在 5000 reads/day 量级下不可持续（3.2.4）；页容量与排序均未文档化，无法先做容量规划。
3. **合规未决**：L1–L3 未定前，自动把正文/摘要灌库可能形成「已发生的侵权事实」，回滚成本高于手动。
4. **契约先行**：手动导入先定义 `source_item` 字段与 UI 流，API 同步后续只是「换一个灌数通道」，不返工。

### 5.2 分期与验收标准

**阶段 0：字段与流程闭环（手动导入）**
- 范围：四张表建表 + 后台三屏 + 手动新增 + 引用到文章 + 双向留痕。
- 验收：
  1. 手动录入一条素材，`dedupe_hash` 重复提交时被唯一键拦截并给出可读提示；
  2. 一条素材可被 2 篇文章引用，`source_item_link` 有 2 条记录，文章侧能看到出处块；
  3. 删除文章后，`source_item` 仍在，能反查「曾被哪篇（含已删）引用」；
  4. 收件箱可按博主/时间/状态筛选，1000 条素材下列表首屏 < 1s（本地索引）。
- 风险：编辑录入成本高；字段定错会引发返工（用 3.1 的字段表评审一次再动手）。

**阶段 1：API 只读同步（博主列表 + 内容列表）**
- 范围：`author_list`、`item_list` 两个任务 + 只读展示；`item_detail` 仅对「最新 N 条」按需触发；不落正文，只落 `summary`（若 L1 通过）。
- 前置：确认 `topic_id`；确认 scope `topic.blogger.read` 已授权（`:686`）；实测页容量、排序、`hook_state` 语义。
- 验收：
  1. 同一 `topic_id` 连续跑两次同步，第二次 `new_count=0`（去重生效）；
  2. 人为中断任务后重启，从 `cursor.page` 续跑，最终 `processed_count` 与 `total_expected` 差异可解释并标 `partial`；
  3. 注入 429（`code=10202`）时按 `retry_after` 等待并成功重试；注入 `10203` 时任务进入暂停而非无限重试；
  4. 任务详情页能看到 `request_id`，且 `partial/warnings` 被展示（`:918`、`:2570`）；
  5. 不出现任何 int64 ID 精度问题（全链路字符串）。
- 风险：额度耗尽（日/月）；页容量变更；排序变化导致早停漏项；`follow_id_str` 在示例中缺失（`:3061-3071`）需兜底。

**阶段 2：创作流增强**
- 范围：素材本地标签、疑似重复提示、选题聚合、AI 辅助提纲（基于摘要）、引用比例检查、下架联动撤稿。
- 验收：
  1. 同一作者同标题不同 post 的素材被判为「疑似重复」但不自动合并；
  2. 引用比例超阈值的草稿在审核前被拦截；
  3. 作者下架后，其关联文章在 24h 内出现在「待复核」列表（SLA 由业务确认）。

### 5.3 风险台账（含回滚）

| 风险 | 触发信号 | 影响 | 缓解 / 回滚 |
| --- | --- | --- | --- |
| 合规结论为「不可存储摘要」 | 法务 L1 否决 | 阶段 1 数据全部无使用权 | 表结构保留，`summary` 置空 + 只存标题/链接/作者；必要时按 `ingest_channel='api'` 批量清空，可逆 |
| 额度不足 | `code=10203 quota_day` | 同步中断、数据陈旧 | 任务暂停到 `reset_at`；缩小 `item_detail` 范围；必要时退回纯手动 |
| 页容量/排序变更 | `pagination.returned_count` 与历史不符 | 漏采或重复 | 每轮记录页容量；差异超阈值告警并降级为全量重扫 |
| `post_id_alias` 不稳定 | 同一条内容出现新 alias | 重复素材 | 用 `content_hash` + 标题/时间做二级判定，人工合并 |
| 拿不到单篇 URL | 发布时无法给出处 | 溯源不足 | 对外署名到博主主页；产品文案明确「来源：XX（抖音）」 |
| 抖音单一平台 | 需要视频号/小红书 | 覆盖不足 | 表结构 `platform` 预留；不承诺多平台（`:2970`） |
| MCP 工具集不透明 | 验证发现无博主工具 | 备选路径失效 | 不投入 MCP 开发，保留手动通道 |
| 文档无 changelog | 接口字段突变 | 解析失败 | 全量字段容错解析 + `applied_filters/capabilities` 校验（`:887-888`） |

### 5.4 需要你拍板的事项（不替你决策）

| # | 决策点 | 选项与代价 |
| --- | --- | --- |
| D1 | MVP 起点 | A 先手动导入（慢但可控，推荐）/ B 直接 API 同步（快但合规与额度双风险） |
| D2 | 是否落库 `summary` | A 等法务 L1 结论再落（阻塞阶段 1）/ B 先落并设 30 天 TTL（需接受风险） |
| D3 | 是否申请企业应用 | A 个人 API Key（仅本人账号数据，够用）/ B 企业代授权（多员工、需 `X-Grant-ID`、额度按 Client 计量，`:114`、`:438`） |
| D4 | 是否引入浏览器自动化 | A 仅人工辅助 / B 后台批量（合规与维护成本最高，不建议） |
| D5 | 后台 UI 落点 | A 现有后台新菜单 / B 独立轻量模块（影响菜单注册与权限点，需在真实工程复核） |

### 5.5 建议写入 `决策台账.md` 的 ADR（编号续 D-014）

- **建议 ADR-014：博主素材源以「手动导入先行、API 只读增量后置」推进**；决策依据引用本报告 1.4/1.5/3.2.4/4.3；回滚方式：停用 `sync_job` 调度、保留表与数据、切回手动通道。
- 建议同批冻结 **`source_item` 字段契约**（3.1.2），任何后续字段变更（新增/改名/语义变化）必须与后台 UI、引用块模板同批交付，禁止单边改字段。

---

## 附录 A：博主链路接口速查

| 操作 | method | path | 关键参数 | 返回要点 | 出处 |
| --- | --- | --- | --- | --- | --- |
| 博主列表 | GET | `/resource/knowledge/bloggers` | `topic_id`, `page` | `bloggers[]`（`follow_id_str`、`account_name`、`notes_count`、`hook_state`、`follow_link`）、`has_more`、`total` | `biji-openapi.md:3014-3080` |
| 内容列表 | GET | `/resource/knowledge/blogger/contents` | `topic_id`, `follow_id`, `page` | `contents[]`（`post_id_alias`、`post_name`、`post_summary`、`post_publish_time`）、`has_more`、`total` | `:3082-3140` |
| 内容详情 | GET | `/resource/knowledge/blogger/content/detail` | `topic_id`, `post_id` | `post_title`、`post_summary`、`post_media_text`、`post_publish_time` | `:3142-3195` |
| 订阅博主 | POST | `/resource/knowledge/blogger/follow` | `topic_id`, `link`, `platform`(仅 douyin) | `follow_id_str`、`url`、`created_at` | `:2954-3012` |
| 直播列表/详情 | GET | `/resource/knowledge/lives`、`/resource/knowledge/live/detail` | 同上结构 | 字段同博主内容 | `:3197-3384` |
| 语义召回 | POST | `/resource/recall` | `query`, `top_k`(≤10) | Top-K，`is_exhaustive=false`，含 `BLOGGER` 类型 | `:3386-3440` |

## 附录 B：上线前必须实测的验证清单（文档没写，不猜）

1. `blogger/contents` 的**实际页容量**与**排序方向**（新→旧？）——决定能否早停。
2. 列表接口是否返回 `follow_id_str`（字段表有、示例没有，`:3043-3071`）。
3. `post_id_alias` 是否可用于构造/反查单篇链接（文档无 URL 字段）。
4. `topic.blogger.read` 在**个人应用**下能否申请（文档只说明录音 scope 限企业，`:692`）。
5. 实际 read 日/月额度与限速（`GET /resource/rate-limit/quota`，`:3797-3811`）。
6. `hook_state=READY` 的真实语义（是否代表可拉取）。
7. 429/额度错误在博主接口上的实际 `retry_action` 取值（`:3743-3745`）。
8. MCP 连通后的工具清单（`/mcp`，`:405-414`）。
