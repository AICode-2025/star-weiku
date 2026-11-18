# 跨会话变更申请（PENDING）

> 规则：任何会话若发现**必须修改他人目录**或**必须变更共享契约**，不得直接改，
> 在此追加一条申请，由主控会话裁决后执行。

## 申请格式

```
## [申请编号] 日期 | 发起会话 | 涉及路径
- 需求：
- 原因：
- 建议归属会话：
- 状态：待裁决 / 已批准（分配给 X）/ 已拒绝
```

---

## 当前申请

### [WEB-01] 2026-11-18 | 会话 C | `app/api/controller/User.php`、`app/api/route/route.php`
- 需求：补 PC 端微信扫码登录链路：`User/getLoginQrcode`（返回二维码 base64 + 轮询 key）、`User/getUserinfoSession`（session 取用户）、`User/updateQrcodeLoginStatus`
- 原因：原版 PC 站登录组件 `public/components/web/login/login.js` 直接调用这三个接口，api 层缺失导致 PC 端只能账号密码登录（web 侧已用 session 兜底：`/web/user/login`）
- 建议归属会话：B
- 状态：待裁决

### [WEB-02] 2026-11-18 | 会话 C | `app/api/controller/User.php`、`app/api/controller/Sucai.php`
- 需求：补个人中心数据面板接口：`User/getUserData`（作品数/推广数/粉丝数/累计收益）、`Sucai/getAuthorSucaiListWeb`（原版字段名）、`User/refreshUserinfoByUserId`
- 原因：`app/web/view/index/usercenter.html` 直接调用；当前仅页面可渲染，各数据块为空
- 建议归属会话：B
- 状态：待裁决

### [WEB-03] 2026-11-18 | 会话 C | `database/schema_web_p1.sql`（新建，需主控分配归属）
- 需求：补文章模块两张表 `cd_catagory`（栏目：class_id/class_name/description/content_count）与 `cd_content`（内容：content_id/class_id/title/description/detail/pic/views/create_time/status）
- 原因：原版 `about` / `view` / `view_list` / `view_search` 四个路由依赖这两张表；本项目库中不存在，当前只能占位渲染（4 条路由均 200，但无正文数据）
- 建议归属会话：主控裁决（建表脚本可交由 C 写 `database/schema_web_p1.sql`）
- 状态：待裁决

### [WEB-04] 2026-11-18 | 会话 C | `app/api/controller/Sucai.php` 或 web 侧服务
- 需求：文档在线预览（原版 xdocin 转换）能力，或返回可 iframe 的预览地址
- 原因：`sucai_detail.html` 的「在线预览」对话框依赖转换服务，当前仅支持下载/试看跳转
- 建议归属会话：B / 主控
- 状态：待裁决

### [WEB-05] 2026-11-18 | 会话 C | `database/schema_web_p2.sql`（新建，需主控分配归属）
- 需求：补留言/表单表 `cd_form`（name/contact/content/tenant_id/create_time）
- 原因：原版 `Form` 控制器用于留言与举报补充信息；当前 `/web/Form/submit` 只校验不落库
- 建议归属会话：主控裁决
- 状态：待裁决
