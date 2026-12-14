---
description: 星辰微库 TOKEN 规则入口（TRAE）
alwaysApply: true
---

# 星辰微库 · TRAE 规则入口

TOKEN 规则真源：`省TOKEN开发规则.md`；入口定位先查 `PROJECT_MAP.md`；完整项目规则见 `AGENTS.md`。

1. 禁读 `xcwk-server/vendor/`、`xcwk-server/runtime/`、`xcwk-server/wxapp/`（仅 `siteinfo.js` 可按需读单行）、`xcwk-server/public/static/`、`xcwk-server/public/assets/`、`临时文件/参考源码/`、`.trae/attachments`；唯一例外是 `xcwk-server/public/static/cms/`（手写主题样式与封面图，可读写）。
2. 先 Grep/Glob 定位「文件:行号」，再按行段读（单次 ≤200 行），禁止整文件通读。
3. 输出只报结论与「文件:行号」，不复贴代码；验证范围以用户指定为准。
4. 以项目实际为准，想法/方案验证阶段只给选项与利弊、不替用户决策；规则与源码冲突时先报冲突点，不静默沿用旧说法。
5. 品牌只用「星辰微库」；改品牌需同时核对 `ZWXC-Star/pages.json` 的 `globalStyle.navigationBarTitleText`。
