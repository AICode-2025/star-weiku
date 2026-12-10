# Web 端（H5/PC 站）复刻 · 页面完成清单

> 会话 C 产出　生成日期：2026-11-18
> 工程：`F:\变现宝\bxb-backend`　访问前缀：`/web`（与原版一致）
> 边界：仅写 `app/web/**`、`public/static/pc/**`、`docs/web-*.md`；未改 `app/api/**`、`app/admin/**`、`config/my.php`、`app/common.php`、`app/BaseController.php`、`vendor/**`

---

## 一、总览

| 项 | 结果 |
|---|---|
| 路由 | 15 条，全部 **HTTP 200** |
| 控制器 | 11 个业务控制器 + 1 个 Ajax 适配控制器 |
| 视图 | 24 个（原版全量复用，做了兼容化改造，见第五节） |
| PC 静态资源 | `public/static/pc/**` 130 个文件 / 4.84 MB（已核对与原版一致） |
| 新增 api 接口 | **0 个** |
| 核心页数据 | 首页 / 分类首页 / 分类列表 / 素材详情 / 搜索 / 会员 均由服务端渲染真实数据 |
| 服务 | 本机 `php -S 127.0.0.1:8899 -t public public/router.php`，已实测 |

---

## 二、15 条路由验证结果（实测）

| # | 路由规则 | 实际 URL | 控制器::方法 | 状态 | 响应字节 | 数据命中 |
|---|---|---|---|---|---|---|
| 1 | `about/:class_id` | `/web/about/1` | `About::index` | 200 | 31,369 | 模板渲染（文章表未建，空列表） |
| 2 | `view/:content_id` | `/web/view/1` | `View::index` | 200 | 24,619 | 占位正文 |
| 3 | `view_list` | `/web/view_list?class_id=1` | `View::viewList` | 200 | 31,339 | 空列表 + 栏目标签 |
| 4 | `view_search` | `/web/view_search?keyword=test` | `View::search` | 200 | 33,045 | 空列表 + 关键词回填 |
| 5 | `sucai/:sucai_id` | `/web/sucai/2001` | `Sucai::index` | 200 | 60,232 | 素材标题/价格/图片/推荐/会员列表 |
| 6 | `search` | `/web/search?keyword=素材` | `Search::index` | 200 | 29,213 | 搜索命中素材卡片 |
| 7 | `sucai_cat` | `/web/sucai_cat?sucai_cat_id=2001` | `SucaiCat::index` | 200 | 44,010 | 含子分类素材（2003/2004 段） |
| 8 | `sucai_topic` | `/web/sucai_topic?sucai_topic_id=2001` | `SucaiTopic::index` | 200 | 36,322 | 专题内 3 条素材 |
| 9 | `sitemap` | `/web/sitemap` | `Index::sitemap` | 200 | 30,780 | 本站页面导航 |
| 10 | `cat_index` | `/web/cat_index` | `SucaiCat::catIndex` | 200 | 31,579 | 6 个分类卡片 |
| 11 | `topic_index` | `/web/topic_index` | `SucaiTopic::topicIndex` | 200 | 30,199 | 2 个专题卡片 |
| 12 | `vip` | `/web/vip` | `Vip::index` | 200 | 32,268 | 3 个会员套餐 |
| 13 | `preview_doc/:sucai_id` | `/web/preview_doc/2003` | `Sucai::previewTrialDoc` | 200 | 697 | 文件缺失时返回提示页 |
| 14 | `usercenter` | `/web/usercenter` | `User::index` | 200 | 141,477 | 登录后头部显示昵称/会员 |
| 15 | `userpage/:user_id` | `/web/userpage/2001` | `User::userpage` | 200 | 38,272 | 用户资料 + 作品列表 |
| — | 首页（默认） | `/web/` | `Index::index` | 200 | 55,646 | 7 条素材 + 热词 + 分类 + 专题 + 轮播 |

**校验方式**：`Invoke-WebRequest` 逐条请求；同时断言页面不含 `Warning/Notice/Deprecated/Fatal/Undefined/Array to string`，且不残留 `{$`、`{if`、`{foreach` 等未解析模板标记（12 个页面全部 CLEAN）。

---

## 三、6 个核心页数据来源

| 页面 | URL | 服务端渲染字段 | 异步接口（视图内 JS） |
|---|---|---|---|
| 首页 | `/web/` | `sucaiList`(JSON)、`totalCount`、`hotKeywords`、`sucaiTypeList`、`catList` | `/web/ajax/swiperList`、`/web/ajax/catList`、`/web/ajax/topicList`、`/web/ajax/topicSucaiList`、`/web/ajax/sucaiList`、`/web/ajax/viewLog` |
| 分类首页 | `/web/cat_index` | `catList`（含 `sucai_cat_cover`/`sucai_count`） | `/web/ajax/viewLog` |
| 分类列表 | `/web/sucai_cat` | `sucaiList`、`totalCount`、四级分类树、`orderList` | `/web/ajax/sucaiList`、`/web/ajax/viewLog` |
| 素材详情 | `/web/sucai/2001` | `sucaiInfo`（图片/视频/音频/文档/网盘/价格/会员专属）、`suggestSucaiList`、`vipList` | `/web/ajax/lockStatus`、`/web/ajax/viewLog`、`/web/user/getUserinfoSession` |
| 搜索 | `/web/search` | `sucaiList`、`totalCount`、`keyword` | `/web/ajax/search`、`/web/ajax/viewLog` |
| 会员 | `/web/vip` | `vipList`（名称/价格/天数/免费次数/分润/折扣） | `/web/user/getUserinfoSession`、`/web/ajax/viewLog` |

> 素材列表项统一输出**原版字段名**：`sucai_content`、`sucai_images:[{url,name}]`、`createtime`（unix 时间戳，供 `getDateDiff` 使用）、`user{nickname,headimg}`、`sucaicat{sucai_cat_name}`、`sucaitype{sucai_type_name}`。

---

## 四、控制器与视图对照

| 控制器 | 方法 | 视图 | 说明 |
|---|---|---|---|
| `Base` | — | `index/container`（布局） | 站点配置、公共变量、字段映射、解锁判定、分页查询 |
| `Index` | `index` / `sitemap` | `index/index`、`index/sitemap` | 首页、站点地图 |
| `Sucai` | `index` / `previewTrialDoc` | `index/sucai_detail` | 素材详情、文档试看 |
| `SucaiCat` | `index` / `catIndex` | `index/cat_list`、`index/cat_index` | 分类列表、分类首页 |
| `SucaiTopic` | `index` / `topicIndex` | `index/topic_sucai_list`、`index/sucai_topic_index` | 专题列表、专题首页 |
| `Search` | `index` | `index/search` | 素材搜索 |
| `Vip` | `index` | `index/vip` | 会员套餐 |
| `User` | `index` / `userpage` / `getUserinfoSession` / `login` / `logout` | `index/usercenter`、`index/userpage` | 个人中心、用户主页、Web 登录态 |
| `View` | `index` / `viewList` / `search` / `findList` | `index/view`、`index/view_list`、`index/view_search` | 文章模块（表未建，占位渲染） |
| `About` | `index` | `index/view_list` | 关于我们 / 栏目页 |
| `Form` | `index` / `submit` | —（JSON） | 表单提交，暂不落库 |
| `Ajax` | `sucaiList` / `search` / `topicSucaiList` / `catList` / `topicList` / `swiperList` / `lockStatus` / `viewLog` | —（JSON） | 视图内异步数据适配层 |

**为什么多一个 `Ajax`**：api 层返回新结构（`author`/`cat`/无 `createtime`），原版视图绑定旧结构（`user`/`sucaicat`/`sucaitype`/`createtime`）。按「不新增 api 接口」的约束，在 web 侧做一层字段适配，避免修改 api 层；也顺带满足了原版 `sucai/:sucai_id` 路由会吞掉 `sucai/lockStatus` 的问题。

---

## 五、视图兼容化改造清单（原版 24 个 → 现 24 个）

| 视图 | 改造内容 | 原因 |
|---|---|---|
| `index/container.html` | 删除 `{sig id=...}` → `{$copyright}`；`"{$sucaiInfo}"` → `"{$sucaiInfo.sucai_id}"`；音频 poster 去掉 `sucai_images.0.url` 深层取值；`/User/logout` → `/web/user/logout` | 原版自定义标签本框架不存在；空数组深层取值会抛 PHP 警告（本项目警告会转 500） |
| `index/sucai_detail.html` | `{newslist}…{/newslist}` → `waibutuijian` 循环；`SucaiOrder/getSucaiLockStatus` → `/web/ajax/lockStatus` | 自定义标签不存在；api 层无该接口 |
| `index/view.html` | 两处 `{newslist}` → `otherList` / `waibutuijian` | 同上 |
| `index/sitemap.html` | 两处 `{newslist}` → `benzhanyemian` / `waibutuijian` | 同上 |
| `index/view_list.html`、`index/view_search.html` | `this.keywords = {$keywords}` → `{$keywordsJson}` | 数组直接输出会变成 "Array" 并触发警告 |
| 10 个视图 | `base_url + '/Xxx'` → `{$web_prefix}/ajax/xxx` 等 | 见第三节；共 24 处 |
| 5 个视图 | `JSON.parse(item.sucai_images)` 加类型判断 | 服务端下发已是数组，避免重复 parse 报错 |
| `index/usercenter.html`、`index/vip.html` | `/User/getUserinfoSession` → `/web/user/getUserinfoSession` | api 层无该接口（见 PENDING） |

> 其余内容（样式、Vue 结构、Element 组件、交互逻辑）全部保留原版，未做视觉改动。

---

## 六、静态资源

| 项 | 路径 | 状态 |
|---|---|---|
| PC 模板资源 | `public/static/pc/**` | 130 文件 / 4.84 MB，与原版逐项一致 |
| 依赖库 | `public/assets/{element,vue,axios,common.js,icons}` | 已存在，实测 200 |
| 前端组件 | `public/components/web/login/login.js`、`base.component.js` | 已存在，实测 200 |

实测可加载：`common.css`、`logo.png`、`sucai_cover.png`、`video.min.js`、`vue.js`、`element/index.js`、`axios.min.js`、`login.js`、`templete/index/css/*.css`（均 200）。

---

## 七、数据库与演示数据

- 未改任何表结构；文章（`cd_catagory`/`cd_content`）与留言表**未建**。
- 按会话隔离约定，C 段测试数据使用 **ID ≥ 2000**：

| 表 | 写入内容 |
|---|---|
| `cd_sucai_cat` | 2001 视频素材、2002 图文素材、2003 短视频、2004 直播回放、2005 文档资料、2006 网盘资源 |
| `cd_sucai` | 2001–2006（覆盖图文/视频/文档/网盘、付费/免费/积分/会员专属/置顶/推荐） |
| `cd_user` | 2001 `webdemo` / `123456`（创作者+推广员，青铜会员） |
| `cd_sucai_topic` / `cd_topic_sucai` | 2001「新手起号特训营」+ 3 条关联素材 |
| `cd_swiper` | 2001、2002 两帧 |

> 原库中的 id=1 测试数据保持不变（属 B 段）。

---

## 八、Web 端登录态（临时方案）

原版 PC 端是微信扫码登录（`/User/getLoginQrcode` + 轮询），api 层未实现。为保证站点可用，web 侧提供：

| 接口 | 方法 | 说明 |
|---|---|---|
| `/web/user/login` | POST `username`,`password` | 校验 `cd_user.username`，密码支持 `md5(明文)` 或明文（演示库为 md5），写入 session |
| `/web/user/getUserinfoSession` | POST | 返回当前 session 用户（视图头部/个人中心调用） |
| `/web/user/logout` | POST | 清 session |

实测：`webdemo/123456` 登录成功 → 个人中心头部显示「星辰微库小编 · 青铜会员」→ 退出成功。
**正式扫码登录仍需 api 侧补接口，见第九节。**

---

## 九、缺口与跨会话申请

已写入 `docs/shared/PENDING.md`（WEB-01 ~ WEB-05）：

| 编号 | 缺口 | 影响 | 建议归属 |
|---|---|---|---|
| WEB-01 | api 缺 PC 扫码登录系列：`User/getLoginQrcode`、`User/getUserinfoSession`、`User/updateQrcodeLoginStatus` | PC 端只能账号密码登录 | B（api） |
| WEB-02 | api 缺个人中心数据面板：`User/getUserData`、`Sucai/getAuthorSucaiListWeb`、`User/refreshUserinfoByUserId` | 个人中心「作品/收藏/收益」区块无数据 | B（api） |
| WEB-03 | 缺文章表 `cd_catagory` / `cd_content` | `about`/`view`/`view_list`/`view_search` 只能占位渲染 | 主控裁决（建表） |
| WEB-04 | 缺文档在线预览转换（原版 xdocin） | 文档类素材仅能下载，不能网页内预览 | B / 主控 |
| WEB-05 | 缺留言/表单表（`cd_form`） | `Form` 控制器只返回成功不回写 | 主控裁决（建表） |

---

## 十、如何自查

```powershell
# 1) 启动（控制台常驻；仅主控会话负责启停）
cd F:\变现宝\bxb-backend
php -S 127.0.0.1:8899 -t public public/router.php

# 2) 15 条路由
$urls = @('/web/','/web/about/1','/web/view/1','/web/view_list?class_id=1','/web/view_search?keyword=test',
          '/web/sucai/2001','/web/search?keyword=素材','/web/sucai_cat?sucai_cat_id=2001',
          '/web/sucai_topic?sucai_topic_id=2001','/web/sitemap','/web/cat_index','/web/topic_index',
          '/web/vip','/web/preview_doc/2003','/web/usercenter','/web/userpage/2001')
foreach ($u in $urls) { (Invoke-WebRequest ("http://127.0.0.1:8899" + $u) -UseBasicParsing).StatusCode }

# 3) 语法
Get-ChildItem -Recurse -Filter *.php app\web | ForEach-Object { php -l $_.FullName }
```

---

## 十一、遗留说明（不阻塞验收）

1. 站点入口是 `/web/`（与原版一致）；根路径 `/` 仍指向框架自带 `app/index`（旧 CMS），未做跳转——若要 `/` 直达商城首页，需主控改 `config/app.php` 的 `default_app`（属禁动清单）。
2. 素材「网盘/文档」类在无真实文件时给出提示页，不产生 404。
3. 视频/音频试看秒数、播放器逻辑沿用原版 JS，未接入真实媒资。
4. 视图内少量接口（积分、收藏、关注、提现）仍直连 api 并按 JWT 鉴权，Web 端登录态为 session，这部分交互需在 WEB-01/02 落地后再打通。
