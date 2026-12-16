# 星辰微库 · TRAE Skill 包交付报告

生成日期：2026-12-15 ｜ 依据仓库：`star-weiku`（GitHub）`origin/master` @ `0382088`
输出目录：`/workspace/trae-skills-dist/`（仓库外，**未改仓库、未提交、未安装到 Agent**）

## 一、交付物清单

| ZIP | 技能名 | 适用角色 | 来源 | 许可证 | 是否改写 |
|---|---|---|---|---|---|
| `adr.zip` | `adr` | 架构师 | `affaan-m/ECC` → `skills/architecture-decision-records`（323k★，commit `2429a65`） | MIT（© 2026 Affaan Mustafa），随包 `LICENSE` | **改写**：ADR 落点由 `docs/adr/*.md` 改为仓库根 `决策台账.md`，D-NNN 续号（D-013 → **D-014**），四列台账 + 文末详述段，四要素为背景/备选/决策/后果 |
| `openapi-contract.zip` | `openapi-contract` | 架构师 | **项目级自建**（OpenAPI 3.1 规范，无外部技能文本） | 无第三方许可负担 | 自建（含 `templates/openapi.yaml`、`scripts/check-paths.sh`） |
| `thinkphp6-backend.zip` | `thinkphp6-backend` | 后端 | 思路参考 `iserter/laravel-claude-agents`（**48★，低星**） | 未引入其代码；仅借鉴组织思路（该仓库 MIT） | **改写为 ThinkPHP 6 专项**，Laravel 专有命令/概念全部剔除，全文无 Laravel 命令字样 |
| `uni-app-x.zip` | `uni-app-x` | 前端 | **项目级自建** | 无 | 自建（事实取自 `manifest.json` / `pages.json` / `request.ts` / `env.ts`） |
| `testing-qa.zip` | `testing-qa` | 测试 | `sickn33/antigravity-awesome-skills` → `skills/testing-qa`（52k★，commit `e25a992`） | 仓库 MIT + 文档 CC BY 4.0，随包 `LICENSE`（MIT） | **改写**：去掉对未随包分发的兄弟技能（`test-automator`、`playwright-skill` 等）的 `@引用`，改为自包含流程；E2E 限定 H5，App/小程序/鸿蒙补真机与手工清单 |
| `code-review-refactor.zip` | `code-review-refactor` | 开发工程师 | `sickn33/antigravity-awesome-skills` → `skills/code-review`（52k★）；其上游 `phuryn/product-engineering`（1.2k★，MIT，commit `8ebb50b`） | MIT（© 2026 Pawel Huryn），随包 `LICENSE`，`references/` 三个参考文件与 `receipts.md` 为**上游原文** | **改写**：保留「正确性为核 + 性能/安全子维度」「先构造违反执行再报缺陷」「五要素 + 反证」「报告契约」；新增契约层/鉴权资金/前端/迁移/仓库纪律五组项目高频缺陷位，及「小步重构八条」 |

每个 ZIP 内只有一个顶层技能目录，结构为 `<技能名>/SKILL.md`（`SKILL.md` 含 `name`、`description`、正文）。附加件仅上述标注的 `LICENSE` / `references/` / `templates/` / `scripts/`。

## 二、uni-app x 目标端（已核对 manifest 与 pages.json）

结论：**Android、iOS、微信小程序、H5、鸿蒙**，一套代码同批交付。

| 端 | 依据 |
|---|---|
| Android | `manifest.json` → `app.distribute.android.packagename = com.xingchen.weiku`、`app-android` 段 |
| iOS | 同文件 `app.distribute.ios.appid = com.xingchen.weiku`、`app-ios` 段 |
| 微信小程序 | `mp-weixin` 段（`lazyCodeLoading: requiredComponents`；`appid` 当前为 `null`） |
| H5 | `h5.router.mode = hash`，`web` 段开 treeShaking |
| 鸿蒙 | `app-harmony.distribute.bundleName = com.xingchen.weiku`，deviceTypes 含 phone/2in1/tablet/tv/wearable/car |

补充事实（已写进技能）：`vapor: true`、`vapor-render-target: bytecode`、`styleIsolationVersion: 2`、默认脚本语言 `ts`；主包 16 页 + `pagesSub/{user,author,trade}` 三个分包；tabBar 原生顺序「首页/打卡/专题/我的」与自绘 `navList`「首页/专题/打卡/我的」**尚未对齐**（`决策台账.md` D-003）。`AGENTS.md` 另提到「及其它支持的小程序」，但 `manifest.json` 只声明了 `mp-weixin`，技能按 manifest 写实测端，不扩展未声明的端。

## 三、上游来源核验

| 仓库 | Stars | 许可证 | 取用方式 |
|---|---|---|---|
| `affaan-m/ECC` | 323k | MIT | `adr` 原版基座（改写） |
| `ruvnet/ruflo` | 84k | MIT | **未采用**：其 ADR 能力是 `plugins/ruflo-adr/skills` 与 `docs/adr/*.md` 的仓库内实践，没有可直接抽取的独立 `adr-create` 技能目录，结构与需求不匹配；按「二选一」规则选了 ECC 原版 |
| `sickn33/antigravity-awesome-skills` | 52k | MIT（代码）/ CC BY 4.0（文档） | `testing-qa`、`code-review` 按单技能目录提取（改写） |
| `iserter/laravel-claude-agents` | **48** | MIT | **仅思路参考，未接入为资产**（低星，符合「低星不接入」）；技能本体为项目自写 ThinkPHP 6 版 |

「高星或明确来源」判定：ECC / antigravity / ruflo 均 ≥ 50k；`code-review` 有完整上游出处与 MIT 许可证声明（含 `upstream_commit`）；`laravel-claude-agents` 属低星，故只借思路、不接入、不复制文本，并在 `SKILL.md` 第九节明示其星数与「未引入任何代码」。

## 四、导入方式（TRAE）

Settings → Rule & Skills → Skills → Create → 上传对应 ZIP（或解压后选择含 `SKILL.md` 的目录）。六个包互不依赖，可按角色单独导入；`openapi-contract` 的 `scripts/` 与 `templates/` 随包，无需额外下载。

## 五、验证证据

```
$ unzip -tq <每个 zip>                       → 6/6 OK
$ unzip -l <每个 zip>                        → 顶层仅一个技能目录
frontmatter 校验（PyYAML 解析）:
  adr                  name/desc 合法, desc 198 字, 正文 123 行
  openapi-contract     name/desc 合法, desc 241 字, 正文  77 行
  thinkphp6-backend    name/desc 合法, desc 193 字, 正文 119 行
  uni-app-x            name/desc 合法, desc 208 字, 正文 127 行
  testing-qa           name/desc 合法, desc 156 字, 正文 168 行
  code-review-refactor name/desc 合法, desc 132 字, 正文 116 行
openapi 模板: yaml.safe_load 通过, openapi 3.1.0, paths 8 条, 非 POST 方法 0 条
check-paths.sh 对真实 route.php:  路由 101 条（与 docs/shared/接口契约.md 的「公开 38 + 需登录 63」一致）
grep -rni artisan（六个 SKILL.md 全量）:  无命中
```

## 六、未覆盖与风险

1. **未在 TRAE 客户端实测导入**：本环境只能做结构与 frontmatter 校验；`Create` 导入是否对 `description` 长度、附加目录有额外限制，需在客户端点一次确认。
2. **`openapi.yaml` 只做了骨架**：模板覆盖统一 envelope 与 `Sucai`/`Order`/`Upload` 共 8 条路径；其余 93 条需按技能流程逐域补齐，未补齐前不可当全量契约使用。
3. **`mp-weixin.appid` 仍为 `null`**、`env.ts` 的 `smsEnabled = false`，小程序真机预览与短信登录链路在技能中被标为已知约束，不是本交付的缺陷。
4. **低星来源取舍**：`laravel-claude-agents` 只作思路参考；若团队要求「所有内容均有高星出处」，`thinkphp6-backend` 需改标注为「纯项目自建」。
5. 技能正文里的行号（如 `request.ts:44-48`）会随代码漂移，已在技能中要求「行号失效时用 Grep 重新定位」。
