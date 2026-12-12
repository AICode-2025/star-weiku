---
description: 星辰微库 TOKEN 规则入口（TRAE）
alwaysApply: true
---

# 星辰微库 · TRAE 规则入口

TOKEN 规则真源：`省TOKEN开发规则.md`（唯一真源）；定位先查 `PROJECT_MAP.md`。
1. 禁读 `xcwk-server/vendor/`、`runtime/`、`wxapp/`（仅 siteinfo.js）、`public/static`、`public/assets`、`临时文件/参考源码/`。
2. 先 Grep/Glob 定位「文件:行号」，再按行段读（单次 ≤200 行），禁止整文件通读。
3. 输出只报结论与「文件:行号」，不复贴代码；验证范围以用户指定为准。
其余项目规则见 `AGENTS.md`，与真源冲突时以真源为准。
4. 以项目实际为准，想法/方案验证阶段只给选项与利弊、不替用户决策，见 `AGENTS.md`「六、AI 协作流程」第 11 条与「七、禁止清单」末条。
