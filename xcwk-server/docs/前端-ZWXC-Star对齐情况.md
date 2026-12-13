# 前端现状：ZWXC-Star 与新后端对齐情况

> 记录时间：2026-12-13　范围：`F:\项目开发\变现宝\ZWXC-Star`（配套前端）对照 `F:\项目开发\变现宝\xcwk-server`（后端）
> 结论一句话：**ZWXC-Star 是与 xcwk-server 现接口一一闭合的源码级前端，79 个调用接口后端全部有实现，缺口 0。**

## 一、这份前端解决了什么

此前判断「小程序只有编译产物（`vendor.js` 896KB，无 `pages.json` / `manifest.json`），无法改页面结构，接口清单只能靠正则反推」。ZWXC-Star 的存在直接推翻了这条限制：

| 维度 | 老包前端 | ZWXC-Star |
|---|---|---|
| 源码形态 | 编译产物（JS 混淆） | 完整 TypeScript 源码（`api/*.ts`、`pages/**`、`stores/`） |
| 页面结构 | 不可读不可改 | `pages.json` 明文，16 个主包页面 + 13 个子包页面 |
| 接口契约 | 正则从 `vendor.js` 反推 84 条 | `api/*.ts` 直接声明类型 + 注释标注后端文件与行号 |
| 技术栈 | 原生小程序 | uni-app x（`.uvue`）+ Vue3 + Pinia + TS |
| 主题色 | — | `#FFC200 / #FFC000`（导航与 tabBar 选中色） |

`api/config.ts` 的注释里直接写了「路径以 xcwk-server/app/api/route/route.php:16-28 公开路由为准」，`api/sucai.ts` 标注了 `Sucai.php:36-68`、`Common.php:201-223` 的具体取参行为。**这是对当前后端接口的逐行对齐，不是对老包的复刻。**

## 二、页面清单（pages.json 实测）

主包 16 页：首页、专题、打卡、我的、我解锁的、会员、素材详情、专题详情、搜索、登录、绑定、支付结果、介绍、webview、解锁方式、作者主页。
子包 `pagesSub/user` 11 页：个人资料、收藏、订阅、积分明细、推广申请、我的用户、推广收入、申请提现、提现记录、创作者申请、举报。
子包 `pagesSub/author` 4 页：创作中心、开始创作、内容管理、创作订单。
子包 `pagesSub/trade` 2 页：我解锁的、我的订单。
tabBar 4 项：首页 / 打卡 / 专题 / 我的。

## 三、接口覆盖校验（脚本实测）

从 `api/config.ts`、`api/sucai.ts`、`api/member.ts`、`api/user.ts` 抽取 `post('<Ctrl>/<action>')` 全部调用，去重后 **79 条**；逐条到 `app/api/controller/<Ctrl>.php` 里检查 `function <action>(` 是否存在：

```
总数=79  缺失=0
```

后端 `app/api/controller` 共 34 个控制器，覆盖前端全部业务域：AuthorApply、DocIcon、HotKeyword、InviteRecord、MiniProgram、MyStyle、Order、RebateRecord、ScoreOrder、ScoreRecord、SpreadApply、Subscribe、Sucai、SucaiCat、SucaiOrder、SucaiReport、SucaiReportType、SucaiTopic、Swiper、TaskRecord、TopicOrder、User、UserFav、ViewLog、Vip、VipOrder、VipUnlock、WithdrawApply、Upload、Jwt、Member、Base、Common、Error。

## 四、对重写计划的影响

1. **「前端不可改」这条风险从 P0 降级为已解决**——页面、交互、字段都能直接读源码，不再靠反编译猜测。
2. **接口层不需要再从老包反推**：老包那 84 条契约可以退役，以 ZWXC-Star 的 79 条为准（差异见下）。
3. **`app\web`（PHP 模板前台站）的定位需要重新确认**：
   - 若只需要「小程序 + App 客户端」，uni-app x 可以直接构建 Web 端，`app\web` 属于重复建设；
   - 若需要「微信内分享落地页 / PC 访问 / SEO 收录」，才需要独立 PHP 模板站（微信内 H5 分享体验和首次加载更快）。
   - 当前已按「需要落地页」的假设写了首页、列表、详情三页骨架。

## 五、已完成的 app\web 第一批代码（可运行）

| 文件 | 作用 | 验证 |
|---|---|---|
| `app\web\controller\Base.php` | 应用/租户解析、站点配置加载、模板渲染、素材行整形 | `php -l` 通过 |
| `app\web\controller\Index.php` | 首页：轮播 + 一级分类 + 推荐素材 12 条 | `/web` 返回 200 |
| `app\web\controller\Sucai.php` | 列表（分类/类型/关键词/排序/分页）+ 详情（含 AccessService 权益判定） | `/web/sucai`、`/web/sucai/1` 返回 200 |
| `app\web\route\route.php` | 4 条路由 | 已验证 |
| `app\web\view\common\{header,footer,404}.html`、`index/index.html`、`sucai/{index,detail}.html` | 移动优先自适应模板 | 已渲染出 7 张素材卡、5 个分类 |

实测结果：`/web` 200、`/web/sucai` 200（7 条数据）、`/web/sucai/1` 200（标题「测试素材-接口连通」，未解锁显示付费提示）、`/web/sucai/999` 404 页面。

踩到的两个坑（已修复，后续写代码注意）：
- `cd_swiper` 字段是 `title/image/url/sort/status`，`cd_sucai_cat` 是 `name/sort/status`，**不是** `swiper_image`、`sucai_cat_name` 这类带表名前缀的命名。
- `config/route.php` 里 `route_complete_match = false`，路由是前缀匹配且先命中先生效，所以 `sucai/<id>` 必须写在 `sucai` 之前，否则详情页会被列表规则吃掉。

## 六、待确认（影响后续排期）

1. `app\web` 是否继续做完整前台站（老包有 19 个模板 + sitemap），还是交给 uni-app x 构建 Web 端。
2. 若继续做：前台登录态用微信网页授权，还是账号密码，还是干脆只读（游客可浏览，购买跳小程序）。
3. 老包有、ZWXC-Star 没有的功能（如 `SocialGroup`、`SubscribeMsg`、`SucaiType` 等死接口），是否确认永久放弃。
