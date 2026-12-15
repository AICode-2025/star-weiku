---
description: 星辰微库协作交接约定（ADR、openapi.yaml、master 基线、测试报告、Super Agent 边界）
globs: 决策台账.md,openapi.yaml,xcwk-server/docs/**,.trae/**/*.md,.github/**
alwaysApply: false
---

# 协作交接约定

> 触发范围：`决策台账.md`、`openapi.yaml`、`xcwk-server/docs/` 下的契约与报告、`.trae/` 下的规则与 subagent 定义、`.github/` 下的 PR 模板。未命中时以 `AGENTS.md:146`「六、AI 协作流程」为准。

## 1. ADR 写入 `决策台账.md`，续编号 D-014

- 唯一落点：仓库根 `决策台账.md`，表格列固定 `D-ID | 主题 | 现行结论 | 落地位置`。
- 编号续 **D-014**，只增不改；同一主题结论变化时新增一行并在旧行注明「被 D-0xx 取代」，不复制全文到其他文档。
- `落地位置` 必须写真实路径，能定位到文件（必要时带行号）；没有落地代码的决策要写明「待落地」。
- 需要用户拍板的方案，先给选项、利弊与代价，不替用户决策；拍板后再登记 ADR。

## 2. 接口契约变更必须更新 `openapi.yaml`，PR 附变更说明

- `openapi.yaml` 是接口唯一事实来源；任何新增、修改、废弃接口都必须先改契约再改实现。
- 每次契约变更递增 `info.version`（语义化版本）：破坏兼容升主版本，新增字段/接口升次版本，文档修正升修订号。
- PR 说明必须包含「契约变更」小节：变更的 `operationId` 或路径、是否破坏兼容、前端/后端受影响文件、契约版本号。
- 过渡期（`openapi.yaml` 尚未创建时）同步更新 `xcwk-server/docs/shared/接口契约.md`，并在 PR 标注「待迁移至 openapi.yaml」。

## 3. 工作分支以 `master` 为基线

- 分支从 `origin/master` 切出，PR 目标分支为 `master`；**不要以 `main` 为基线**（`main` 仍是只有 README 的空骨架）。
- 一个 PR 只做一件事，说明中引用对应 ADR 编号（如 `D-014`）与契约版本。
- 不直接在 `master` 上提交；不擅自推送生产环境、不改 `deploy/` 脚本的生产路径。

## 4. 测试报告关联 PR 与契约版本

- 测试报告必须写清：PR 编号/链接、`openapi.yaml` 的 `info.version`、验证端（h5 / mp-weixin / android / ios / harmony）、构建方式（release / debug）、用例与结果、未覆盖项。
- Playwright 结论只覆盖 H5 / Web；App 与小程序的结论必须来自真机或 HBuilderX 验收，没有证据就写「未验证」。
- 报告草稿放 `临时文件/分析草稿/YYYYMMDD-测试报告-简述.md`；经用户确认的定稿才放 `xcwk-server/docs/`。

## 5. Super Agent 只汇总，不替代角色做技术决策

- Super Agent 负责汇总架构师、开发、后端、前端、测试的产出，检查交接物是否齐全（ADR / 契约 / PR / 测试报告）。
- 不得代替架构师定架构、代替开发改代码、代替测试下通过结论；角色间结论冲突时升级给架构师出 ADR，仍无法收敛则提交用户拍板。
- 汇总输出固定三段：改了什么（文件:行号）、怎么验证、遗留什么。

## 6. 交接最小模板

```markdown
- ADR：D-0xx（决策台账.md）
- 契约：openapi.yaml info.version=x.y.z（变更 operationId 列表）
- 代码：PR #号 → master，分支 xxx
- 测试：报告路径 / PR 评论链接（端 + 构建方式）
- 未验证：……
```
