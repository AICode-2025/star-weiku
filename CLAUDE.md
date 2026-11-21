本项目的 AI 开发规则见同目录 `AGENTS.md`，开工前必须先读，全部规则对每次会话强制生效。

必须记住的几条：
1. 临时文件、参考源码克隆、试跑脚本、分析草稿一律放入 `F:\变现宝\临时文件\<tmp|参考源码|分析草稿|截图与导出件|试编译与临时数据库>\`；项目根与源码树只保留稳定资产和定稿交付件；只读参考目录不得改动。
2. 前端固定使用 uni-app x 蒸汽模式 + uni-ui-x + TypeScript + Pinia，vapor-first 且兼容 VDOM；禁止选项式 API、mixin、scoped、关系选择器；平台差异只写在 `platform/` 与 `common/`。
3. 请求统一走 `common/request.ts`，遵守 `{status,msg,data}` 契约；支付仅微信，iOS 不做虚拟内容禁售拦截。
4. 复杂改动先计划、先列影响面、先改一个文件验证再批量；同一方案失败两次即停手换思路。
5. 交付前只清理本次任务的一次性中间件（HANDOFF、截图、草稿、参考源码保留），汇总改动、验证结果、未完成项，并分别列出「本次清理」与「本次保留」路径。
6. 省 TOKEN：禁读 `vendor/`、`runtime/`、`wxapp/`（仅 siteinfo.js 可按需）、`public/static`、`public/assets`、`临时文件/参考源码/`；先 Grep/Glob 拿「文件:行号」再按行段读（单次 ≤200 行）；`CODE_WIKI.md` 按节 grep 不整篇读；入口先查 `PROJECT_MAP.md`；交接写 `临时文件/tmp/HANDOFF-<任务名>.md`，待办清空后归档不删；输出只报结论与「文件:行号」。
