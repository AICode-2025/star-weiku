---
description: 星辰微库 TOKEN 规则入口（TRAE）
alwaysApply: true
---

# 星辰微库 · TRAE 规则入口

TOKEN 规则真源：`省TOKEN开发规则.md`（唯一真源）；定位先查 `PROJECT_MAP.md`。
1. 禁读 `bxb-backend/vendor/`、`runtime/`、`wxapp/`（仅 siteinfo.js）、`public/static`、`public/assets`、`临时文件/参考源码/`。
2. 先 Grep/Glob 定位「文件:行号」，再按行段读（单次 ≤200 行），禁止整文件通读。
3. 输出只报结论与「文件:行号」，不复贴代码；验证范围以用户指定为准。
其余项目规则见 `AGENTS.md`，与真源冲突时以真源为准。
