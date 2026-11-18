# 路线 A 执行结果：xhcms2 明文框架 × 加密包 逐文件对照

> 明框架已克隆至：`F:\变现宝\临时文件\参考源码\xhcms2-framework`（Gitee `704289189/xhcms2`，132 个明文 PHP）
> 加密包：`F:\变现宝\临时文件\参考源码\梦想贩卖机最新升级版变现宝知识付费小程序独立版+前端\后端`
> 结论基于 83 次只读文件检索比对，未修改任何源码。

---

## 一、一句话结论（先看这个）

**明文框架是"参考蓝本 + 8 个通用配置"，不是"可直接粘贴的补丁包"。**

- 能无脑覆盖的：仅 `config/` 下 8 个完全相同的文件 + 少量通用工具类。
- 能开发期临时替换的：`BaseController`、`ExceptionHandle`（让报错可读）。
- **四处红线绝对不能碰**：`app/common.php`（授权）、`config/my.php`（密钥/授权）、`app/Request.php`（缺函数会全站 500）、admin 的 CRUD 生成器（`Sys.Base`）。
- 加密包里**唯一能直接用于新接口的明文资产**：`app/api/middleware/JwtAuth.php` + `extend/utils/Jwt.php`。
- 业务控制器（Sucai/Vip/Withdraw/Rebate…）**框架里没有对应物，必须自己重写**。

---

## 二、根本原因：为什么能直接复用的很少

1. **加密包是同源二次定制分支，不是框架的简单扩展**
   - api 控制器：框架 5 个 vs 加密包 33 个
   - admin 控制器：框架 15+8 个 vs 加密包 52+Sys
2. **公共函数被"授权化"改造**：加密包 `app/common.php` 里 `formatWhere/loadList/doOrderSn` 改成 POST 到 `miniprogram-api.yuntianxing.net`（硬编码 token）；框架版是纯本地实现。覆盖 = 全站列表/下单瘫痪。
3. **版本不同**：框架 TP `6.0.x-dev` + jwt `3.3.1`；加密包 TP `v6.0.12` + jwt `3.4.6`，且多出 `overtrue/wechat`、`cos-sdk` 等。→ **不要替换 vendor/**。

---

## 三、可复用性三级清单

### A 类 · 可直接复制覆盖（逻辑通用、无业务耦合）

| 文件（均在 `F:\变现宝\临时文件\参考源码\xhcms2-framework\`） | 说明 |
|---|---|
| `config\route.php` | 与加密包逐行一致 |
| `config\cache.php` | 一致 |
| `config\captcha.php` | 一致 |
| `config\cookie.php` | 一致 |
| `config\log.php` | 一致 |
| `config\lang.php` | 一致 |
| `config\trace.php` | 一致 |
| `config\middleware.php` | 一致 |
| `app\api\config\middleware.php` | 与加密包一致（3 条 alias） |
| `extend\org\Category.php` | 通用无限分类，两侧同源 |
| `extend\org\Pinyin.php` | 两侧完全一致 |
| `extend\taglib\FragmentTag.php` | 模板标签，可覆盖 |

### B 类 · 需改造后复用

| 文件 | 必改点 |
|---|---|
| `app\BaseController.php` | 加密版 15KB（含业务方法），框架版 5KB；确认无继承方后再替换 |
| `app\ExceptionHandle.php` | 开发期可替换让报错可读，需补回业务异常分支 |
| `app\Request.php` | **必须先补 `html_in()` 函数**，否则每请求 500 |
| `app\event.php` / `service.php` / `AppService.php` / `provider.php` | 四者联动，加密版含业务绑定 |
| `app\middleware.php` | 框架版仅 SessionInit，会丢加密侧全局中间件 |
| `config\app.php` | 改回 `default_app=web`、`app_map=['admin'=>'admin']` |
| `config\database.php` | 保留库名/账号、`utf8mb4` |
| `config\view.php` | `__PUBLIC__ => ''` |
| `config\session.php` | `expire = 3600*24` |
| `config\filesystem.php` | public 磁盘 `root/url` 改回 `/uploads` |
| `config\console.php` | 保留 `csv` 命令 |
| `config\my.php` | ❌ 禁止覆盖，以加密包为准 |
| `app\common.php` | **只挑函数**（`html_in/html_out/checkData/htmlOutList/getTag/filterEmptyArray`），不整体覆盖 |
| `extend\xhadmin\CommonService.php` | `loadList()` 返回 `rows` → 需改成加密侧的 `data` |
| `app\api\controller\Base.php` / `Common.php` | `successCode/errorCode` 配置键、JWT 类、上传路径 |
| `app\api\middleware\CaptchaAuth.php` | 改双参 `captcha_check($key,$captcha)` |
| `app\admin\service\FieldSetService.php` | 字段类型字典可直接抄，写库/生成逻辑重写 |
| `app\admin\middleware\{SetTable,UpTable,SetField,UpField,DeleteField,DeleteMenu}.php` | 需映射到 `Sys.Base/createTable` 等新方法名，框架中间件在加密包里不会被路由解析 |

### C 类 · 加密包独有业务，框架无对应物，必须自己重写

- 素材：`app\api\controller\Sucai.php`（355KB）、`app\admin\controller\Sucai.php`（239KB）、`SucaiCat/Order/Report/Topic/Type`
- 会员：`Vip.php`、`VipOrder.php`、`VipCard.php`、`VipUnlock.php`
- 交易：`WithdrawApply.php`（提现）、`RebateRecord.php`（分销）、`TopicOrder`、`ScoreOrder/Record`
- 其他：`Tenant.php`、`MiniProgram.php`、`Subscribe`、`TaskRecord`、`InviteRecord`、`SocialGroup`…
- CRUD 生成器黑盒：`app\admin\controller\Sys\Base.php`（417KB）
- `app\common.php` 的授权代理函数（`doOrderSn/loadList/formatWhere`）——明文但不可删，需本地化重写

---

## 四、可直接复用的关键：明文 JWT 鉴权链

加密包的 `JwtAuth.php` 是**明文**，新接口可直接用，无需任何黑盒：

```php
use utils\Jwt;                      // extend/utils/Jwt.php（明文）
// 校验后注入：
$request->userInfo = $uid;          // 注意：是 userInfo，不是框架版的 uid
```

- 空 token → `ValidateException` → 统一 `status`
- 过期 → `my.jwtExpireCode(101)`「登录过期，请重新打开小程序」
- ❌ 不要用框架版 `JwtAuth.php` 覆盖：会把 `userInfo` 改成 `uid`，新接口取值全 null。

---

## 五、最大的 3 个坑（务必记住）

| # | 坑 | 规避 |
|---|---|---|
| 1 | **版本差异**：TP 6.0.x-dev vs 6.0.12、jwt 3.3.1 vs 3.4.6、PhpSpreadsheet 1.12 vs 1.21 | 不替换 `vendor/`，只动 app/config，改一个验一个 |
| 2 | **公共函数结构不一致**：`formatWhere` 本地数组 vs 远程代理；`loadList` 返回 `rows` vs `data`；`html_in` 有/无；`captcha_check` 1 参 vs 2 参 | 建独立"适配层"文件集中封装，所有补丁用 `function_exists` 包裹且可一键回退 |
| 3 | **`cd_field` 元数据/CRUD 生成器不兼容**：框架用 `cd_extend/cd_field`+`SetTable`；加密包用 `cd_application/cd_menu/cd_field`+`Sys.Base` 7 个加密中间件 | 把 admin CRUD 生成器视为黑盒禁区，只在数据库层理解 `cd_*` 表 |

---

## 六、落地实施顺序（可逆、可验证）

| 阶段 | 动作 | 验证 |
|---|---|---|
| 0 | 全量备份加密包，对 134+ 个 sg_load 文件保留原样副本 | 校验 app 下文件数 |
| 1 | 只覆盖 A 类 8 个 config + `api/config/middleware.php` + `extend/org/*`、`extend/taglib/*` | 后台登录、列表页、验证码正常 |
| 2 | 临时替换 `ExceptionHandle.php` 让异常可读（勿动 provider/Request） | 访问不存在控制器看报错渲染 |
| 3 | 在 `app/common.php` **末尾追加**框架的 `html_in` 等函数（`function_exists` 包裹），不动授权函数 | 接口传参不报错 |
| 4 | 调现有列表接口，观察 `formatWhere/loadList` 远程请求是否成功 | 若返回"非法令牌"/null → 授权服务器失效，进第 5 步 |
| 5 | **本地化脱授权**：本地 `formatWhere`（抄框架）+ `loadList`（抄 CommonService，返回键改 `data`）+ `doOrderSn`（自己写 `date('Ymd').random(6,'number')`） | 逐接口回归 |
| 6 | 新接口：复用加密包明文 `JwtAuth + utils\Jwt`，照框架 `Base/Common` 骨架写自己的 Controller/Service/Model | 用 `$request->userInfo` 取 uid，验 401/403 |
| 7 | 需恢复 CMS/表单生成器时，以框架 `FieldSetService`、`FormData.php` 为蓝本按 `Sys` 命名空间重写 | 新功能走 `Sys.Base/...` 路由风格 |

---

## 七、建议的下一步

1. 按阶段 0 备份加密包。
2. 我先帮你写一份**本地化脱授权的适配层**（`formatWhere`/`loadList`/`doOrderSn` 的本地实现，返回结构与加密侧一致，用 `function_exists` 包裹可回退）——这是整个路线 A 能否走通的关键瓶颈。
3. 再基于明文 `JwtAuth` 写一个**新接口模板**（Controller + Service + Model），你照着批量写业务接口即可。
