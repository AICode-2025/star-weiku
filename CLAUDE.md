本项目的 AI 开发规则见同目录 `AGENTS.md`，开工前必须先读，全部规则对每次会话强制生效。

必须记住的几条：
1. 品牌只用「星辰微库」；文档与交接一律写相对路径，不写盘符。改名/换品牌需同时核对 `ZWXC-Star/pages.json` 的 `globalStyle.navigationBarTitleText`，不能只改数据库 `cd_config`。
2. 临时文件、参考源码克隆、试跑脚本、分析草稿、预览截图一律放入 `临时文件\<tmp|参考源码|分析草稿|截图与导出件|试编译与临时数据库>\`；项目根与源码树只保留稳定资产和确认过的定稿；只读目录不得改动。
3. 前端固定使用 uni-app x 蒸汽模式 + uni-ui-x + TypeScript + Pinia，vapor-first 且兼容 VDOM；禁止选项式 API、mixin、scoped、关系选择器；平台差异只写在 `ZWXC-Star/platform/` 与 `ZWXC-Star/common/`。
4. 收尾默认跑三端编译：`publish web`、`publish mp-weixin`、`publish app --type appResource`（`--project` 指向 `ZWXC-Star`）。
5. 请求统一走 `ZWXC-Star/common/request.ts`，遵守 `{status,msg,data}` 契约；支付仅微信，iOS 不做虚拟内容禁售拦截。
6. 素材内容走 API 通道、CMS 内容走后台静态化，二者不混；CMS 站群（`app/index`、`public/news`）本期不进发布物。
7. 后台授权树键为节点 `val`（必须唯一），权限是登录时快照，改节点或角色后需重新登录；菜单类改动只走幂等 SQL，并排在 `menu_p4.sql` 之后登记到 `deploy/pull.sh`。
8. 复杂改动先计划、先列影响面、先改一个文件验证再批量；同一方案失败两次即停手换思路。
9. 交付前只清理本次任务的一次性中间件（HANDOFF、截图、草稿、参考源码保留），汇总改动、验证结果、未完成项，并分别列出「本次清理」与「本次保留」路径。
10. 省 TOKEN：禁读 `vendor/`、`runtime/`、`wxapp/`（仅 `siteinfo.js` 可按需）、`public/static`（`static/cms/` 除外）、`public/assets`、`临时文件/参考源码/`、`.trae/attachments`；先 Grep/Glob 拿「文件:行号」再按行段读（单次 ≤200 行）；`CODE_WIKI.md` 按节 grep 不整篇读；入口先查 `PROJECT_MAP.md`；交接写 `临时文件/tmp/HANDOFF-<任务名>.md`，待办清空后归档不删；输出只报结论与「文件:行号」。
