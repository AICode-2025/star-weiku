# xcwk-server 开发说明（P0 骨架）

> 星辰微库知识付费系统 · 后端自研版
> 基于明文框架 xhcms2（现位于 `临时文件/参考源码/xhcms2-framework`）派生，**无加密、无授权、完全自有**
> 生成日期：2026-11-18
> ⚠️ **时效说明（2026-12-10）**：本文为 2026-11-18 上手快照，控制器数 / 表数 / 接口清单已过时；现行规则见 `xcwk-server/DEV_RULES.md`，接口真源见 `xcwk-server/docs/shared/接口契约.md`，冲突处以代码为准。

---

## 一、当前状态

| 项 | 状态 |
|---|---|
| 框架 | ThinkPHP 6.0.12 LTS（vendor 取自加密包，兼容 PHP 8.2） |
| 数据库 | MySQL `bxb`，30 张规范表已建好，初始数据已导入 |
| 接口 | 5 个核心控制器已实现并通过真实 HTTP 测试 |
| 鉴权 | JWT 已打通，契约与前端一致（status 200/101/102） |
| 支付 | V2 JSAPI + Native + 回调验签 + V3 转账已封装，填配置即用 |
| 后台 | 登录已打通：**admin / 123456**，登录后首页可正常渲染 |
| 启动 | 已验证可启动，无阻塞项 |

**冒烟测试结果（已验证）**：
- `POST /api/Sucai/findList` → `{"status":"200","data":{...}}`
- `POST /api/Sucai/find` → 返回素材 + `is_access` + `unlock_list`
- `POST /api/Vip/getVipList` → 3 个会员等级
- `POST /api/SucaiCat/getCatTree` → 分类树
- `POST /api/User/getUserInfo`（无 token）→ `{"status":"201","msg":"token不能为空"}`

---

## 二、目录结构

```
F:\变现宝\xcwk-server\
├─ app\
│  ├─ api\
│  │  ├─ controller\
│  │  │  ├─ Common.php      统一响应/构造/setToken/optionalUid
│  │  │  ├─ Base.php        上传、验证码
│  │  │  ├─ User.php        登录、资料
│  │  │  ├─ Sucai.php       列表、详情、推荐、我的作品
│  │  │  ├─ SucaiCat.php    分类
│  │  │  ├─ SucaiOrder.php  下单、支付、回调、分润
│  │  │  └─ Vip.php         会员套餐、卡密兑换
│  │  ├─ middleware\JwtAuth.php   统一鉴权
│  │  ├─ model\                   User/Sucai/SucaiCat/SucaiOrder/Vip
│  │  ├─ service\
│  │  │  ├─ AccessService.php     ★ 权益引擎（六种解锁统一判定）
│  │  │  └─ WechatPayService.php  微信支付封装
│  │  └─ route\route.php          路由 + 鉴权挂载
│  ├─ admin\                      后台（框架原有，待按业务改造）
│  └─ common.php                  全局函数（已修 PHP8 兼容）
├─ config\my.php                  ★ 业务配置（支付/分销/积分/上传）
├─ database\schema.sql            ★ 30 张表结构 + 初始数据
├─ extend\utils\Jwt.php           JWT 工具
├─ vendor\                        依赖（来自加密包，TP 6.0.12）
├─ .env                           数据库配置
└─ DEV_GUIDE.md                   本文件
```

---

## 三、启动方式

### 3.1 环境要求

| 项 | 要求 | 本机现状 |
|---|---|---|
| PHP | ≥ 8.1（扩展：pdo_mysql、curl、mbstring、openssl、fileinfo） | 8.2.31 ✅ |
| MySQL | ≥ 5.7（推荐 8.x） | 8.4.9 ✅ |
| 依赖 | 已随 `vendor/` 提供，无需 Composer | ✅ |
| 可写目录 | `runtime/`、`public/uploads/` | 需确认 |

### 3.2 首次初始化（已在本机完成，新环境按此做）

```powershell
# 1) 创建数据库并导入表结构（30+ 张表 + 初始数据）
#    注意用 mysql 客户端 source，避免 PowerShell 重定向问题
mysql --host=127.0.0.1 --port=3306 --user=root --password=你的密码 --default-character-set=utf8mb4 -e "CREATE DATABASE IF NOT EXISTS bxb DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql --host=127.0.0.1 --port=3306 --user=root --password=你的密码 --default-character-set=utf8mb4 bxb -e "source F:/变现宝/xcwk-server/database/schema.sql"

# 2) 配置数据库连接
#    编辑 .env 的 [DATABASE] 段（HOSTNAME/DATABASE/USERNAME/PASSWORD/PREFIX=cd_）
```

### 3.3 启动服务

**一键启动（推荐）**：双击项目根目录 `start.bat`；停止双击 `stop.bat`。

命令行方式：

```powershell
cd F:\变现宝\xcwk-server

# 方式一（推荐）
php think run -H 127.0.0.1 -p 8899

# 方式二
php -S 127.0.0.1:8899 -t public public/router.php
```

> ⚠️ **这是常驻进程**：关闭命令行窗口 / 结束进程后服务即停止，页面就打不开了。电脑重启后需要重新启动。
> 生产环境请用 Nginx + PHP-FPM，不要用 `php -S`。

**打不开时的排查顺序**：

```powershell
# 1) 端口是否在监听
netstat -ano | findstr ":8899"

# 2) 是否有 php 进程
Get-Process php

# 3) 本机请求
curl -I http://127.0.0.1:8899/admin/Login/index
```

若 8899 无监听 → 服务没启动，执行 `start.bat` 即可。

启动成功标志：控制台无 Fatal error，访问下列地址有响应：

| 地址 | 预期 |
|---|---|
| `http://127.0.0.1:8899/admin/Login/index` | 后台登录页（200） |
| `http://127.0.0.1:8899/api/Sucai/findList` | `{"status":"200",...}` |

### 3.4 生产部署

- Web 根目录指向 `public/`
- Nginx 伪静态：`location / { if (!-e $request_filename) { rewrite ^(.*)$ /index.php?s=/$1 last; } }`
- `runtime/`、`public/uploads/` 需可写
- 关闭 `APP_DEBUG`

### 3.5 启动常见阻塞项（已全部解决，供新环境排查）

| 现象 | 原因 | 解决 |
|---|---|---|
| 500 + `Paginator::offsetExists` 类型错误 | PHP 8.2 与旧 vendor（TP 6.0.x-dev）不兼容 | 已换成 TP 6.0.12 vendor |
| 500 + `htmlspecialchars(): Passing null` | PHP 8.1+ 弃用告警被转异常 | 已修 `app/common.php` 的 `html_in()` |
| 500 + 登录成功时白屏 | 缺 `cd_log` 表（登录日志） | 已补表 |
| 后台首页 500 | 缺 `cd_node`/`cd_extend` 表（菜单） | 已补表 |
| 后台登录提示用户名密码错误 | 框架后台用 `cd_user` 表，与业务用户表冲突 | 已改为 `cd_admin_user` |

---

## 四、已实现接口

| 接口 | 方法 | 鉴权 | 说明 |
|---|---|---|---|
| `/api/User/qrcodeLogin` | POST | 否 | code 换 openid，注册/登录，签发 JWT |
| `/api/User/getUserInfo` | POST | ✅ | 当前用户信息 |
| `/api/User/refreshUserInfo` | POST | ✅ | 刷新信息 |
| `/api/User/saveProfile` | POST | ✅ | 保存资料 |
| `/api/User/find` | POST | 否 | 公开资料 |
| `/api/Sucai/findList` | POST | 否 | 素材列表（分类/类型/关键词） |
| `/api/Sucai/find` | POST | 可选 | 详情 + 权限判定 + 解锁方式 |
| `/api/Sucai/getIndexSuggestSucaiList` | POST | 否 | 首页推荐 |
| `/api/Sucai/getMySucaiList` | POST | ✅ | 我的作品 |
| `/api/Sucai/fieldCountInc` | POST | 否 | 浏览量/下载量自增 |
| `/api/SucaiCat/find` | POST | 否 | 分类详情 |
| `/api/SucaiCat/findList` | POST | 否 | 分类列表 |
| `/api/SucaiCat/getCatTree` | POST | 否 | 分类树 |
| `/api/Vip/getVipList` | POST | 否 | 会员套餐 |
| `/api/Vip/find` | POST | 否 | 套餐详情 |
| `/api/Vip/getNextVip` | POST | 否 | 下一等级 |
| `/api/Vip/exchangeByCard` | POST | ✅ | 卡密兑换 |
| `/api/SucaiOrder/wechatPay` | POST | ✅ | 下单 + 返回支付参数 |
| `/api/SucaiOrder/getSucaiStatus` | POST | ✅ | 访问状态 |
| `/api/SucaiOrder/getAuthorOrderCount` | POST | ✅ | 创作者订单统计 |
| `/api/SucaiOrder/notify` | POST | 否 | 微信支付回调 |
| `/api/SucaiOrder/mockPay` | POST | ✅ | ★开发期模拟支付成功（仅 pay_mock=true） |
| `/api/User/mockLogin` | POST | 否 | ★开发期一键拿 token（仅 pay_mock=true） |

---

## 五、微信支付配置（填 `config/my.php`）

```php
'mini_program' => [
    'app_id' => '小程序appid',   // 支付用这个
    'secret' => '小程序secret',
],
'wechart_pay' => [
    'app_id'     => '小程序appid',
    'mch_id'     => '商户号',
    'key'        => 'APIv2密钥',
    'api_v3_key' => 'APIv3密钥',      // 提现转账必须
    'cert_path'  => 'D:/certs/apiclient_cert.pem',
    'key_path'   => 'D:/certs/apiclient_key.pem',
    'notify_url' => 'https://your.domain/api/SucaiOrder/notify',
],
'score_record' => ...
```

**注意**：
- 回调域名必须是 HTTPS 且已备案
- 小程序支付用**小程序 appid**，不是服务号 appid
- 提现（V3 转账）需商户号在商户平台单独开通「商家转账到零钱」

### 5.1 开发期模拟支付（当前默认开启）

上线前**不填任何支付参数也能完整联调**。`config/my.php` 中：

```php
'pay_mock' => false,  // 默认已为 false；实际开关按应用存 cd_config（见 DEV_RULES.md §5，生产必须关闭）
```

开启后：
- `wechatPay` 不校验真实配置，返回结构正确的**假支付参数**（`paySign=MOCK_SIGN`, `package=prepay_id=mock_xxx`）
- 提供 `/api/User/mockLogin`：无需微信 code，直接返回可用 token
- 提供 `/api/SucaiOrder/mockPay`：把订单标记为已支付，触发分润与积分

**已验证闭环**（本地实测通过）：
```
POST /api/User/mockLogin            → {"status":200,"data":{"token":"eyJ..."}}
POST /api/SucaiOrder/wechatPay      → {"order_no":"...","paySign":"MOCK_SIGN","mock":true}
POST /api/SucaiOrder/mockPay        → {"msg":"模拟支付成功","data":{"is_unlock":1}}
POST /api/SucaiOrder/getSucaiStatus → {"data":{"is_unlock":1,"access_type":"paid"}}
```

### 5.2 上线前检查清单

- [ ] `config/my.php` → `pay_mock = false`
- [ ] 填写 `wechart_pay` 全部参数（appid/mch_id/key/api_v3_key/证书/notify_url）
- [ ] 填写 `mini_program` appid/secret
- [ ] 修改 `jwt_secrect`、`password_secrect` 为随机值
- [ ] 修改后台默认账号密码
- [ ] 删除测试素材/分类
- [ ] 确认 `vendor_old` 已删

---

## 六、新增业务接口模板

### 1. 控制器

```php
<?php
namespace app\api\controller;

use think\facade\Db;
use think\exception\ValidateException;

class Foo extends Common
{
    // 公开接口
    public function findList()
    {
        $list = Db::name('foo')->select()->toArray();
        return $this->ajaxReturn(config('my.successCode'), 'ok', ['data' => $list]);
    }

    // 需登录接口：$uid = (int)$this->request->userInfo;
    public function my()
    {
        $uid = (int) $this->request->userInfo;
        return $this->ajaxReturn(config('my.successCode'), 'ok', ['uid' => $uid]);
    }
}
```

### 2. 路由（`app/api/route/route.php`）

```php
Route::rule('Foo/findList', 'Foo/findList');                                  // 公开
Route::rule('Foo/my', 'Foo/my')->middleware(['JwtAuth']);                     // 需登录
```

> 未写路由也能通过 PATHINFO 访问，但**不会自动挂鉴权**，务必显式注册需登录的接口。

### 3. 模型

```php
namespace app\api\model;
use think\Model;
class Foo extends Model
{
    protected $name = 'foo';
    protected $pk   = 'foo_id';
    protected $autoWriteTimestamp = false;
}
```

### 4. 建表

参照 `database/schema.sql` 的风格：InnoDB + utf8mb4、金额 `decimal(12,2)`、`tenant_id`、`create_time`、高频字段加索引。

---

## 七、权益引擎用法（核心）

```php
use app\api\service\AccessService;

$access = AccessService::check($userId, $sucaiArray);
// => ['access'=>true, 'method'=>'paid', 'reason'=>'']

$methods = AccessService::methods($userId, $sucaiArray);
// => [['method'=>'wechat','price'=>9.9], ['method'=>'score','score'=>299], ...]
```

判定顺序：免费 → 已购 → 积分兑换 → 专题购买 → 会员额度 → 会员专属 → 会员每日免费 → 任务完成 → 邀请助力。
**所有"能不能看"的判断都必须走这里**，不要在控制器里另写一套。

---

## 八、已知问题与注意事项

| # | 问题 | 说明 |
|---|---|---|
| 1 | **PHP 8.2 兼容** | TP 6.0.12 在 PHP 8.2 下会因 deprecation 报 500。已修 `app/common.php` 的 `html_in()`（去掉 `get_magic_quotes_gpc`）。若再遇类似报错，按日志修对应 deprecated 调用即可。 |
| 2 | **vendor 来源** | `vendor/` 取自加密包（TP 6.0.12），因本机无 Composer。如需新增依赖，建议先修好 Composer 或手动放置。 |
| 3 | **vendor_old 待删** | `F:\变现宝\xcwk-server\vendor_old` 是旧 vendor，因批量删除保护未删，请手动删除释放空间。 |
| 4 | **密钥未填** | `config/my.php` 的 `password_secrect`、`jwt_secrect` 必须改成随机值；支付配置需填。 |
| 5 | **后台账号** | 初始化为 `admin / 123456`（MD5+密钥，与 `schema.sql` 初始数据一致），首次登录务必改密。 |
| 6 | **演示数据** | 库中保留 1 条测试素材 + 1 个测试分类，上线前删除。 |
| 7 | **admin 后台** | 仍是框架原生 CMS 后台，尚未按素材/会员/订单业务改造，属下一步工作。 |

---

## 九、后续待实现（按 P0 → P1）

### P0 剩余
- [ ] 后台管理模块（素材/分类/订单/会员/用户 CRUD）
- [ ] 专题接口（SucaiTopic / TopicOrder）
- [ ] 收藏、关注、举报接口
- [ ] 上传接口对接 OSS/本地
- [ ] 登录态 unionid 打通（服务号 H5 + 小程序）

### P1
- [ ] 分销：推广员/创作者申请与审核
- [ ] 提现：申请/审核/转账（V3 已封装）
- [ ] 积分：签到、流水、兑换、升级
- [ ] 任务：激励视频、邀请助力
- [ ] 卡密批量生成
- [ ] 订阅消息
- [ ] 轮播/热词/主题配置接口

---

## 十、验证命令

```powershell
# 语法检查
php -l app\api\controller\Sucai.php

# 启动
php think run -H 127.0.0.1 -p 8899

# 测试
curl -X POST http://127.0.0.1:8899/api/Sucai/findList -d "tenant_id=1"
```

---

## 十一、后台登录与凭据

### 11.1 当前凭据

| 项 | 值 |
|---|---|
| 登录地址 | `http://127.0.0.1:8899/admin/Login/index` |
| 用户名 | `admin` |
| 密码 | `123456` |
| 角色 | 超级管理员（role_id=1，跳过权限节点校验） |

### 11.2 修改凭据涉及的位置

| 位置 | 作用 | 说明 |
|---|---|---|
| `cd_admin_user.username` | 登录名 | 数据库字段 |
| `cd_admin_user.password` | 密码哈希 | = `MD5(明文密码 + password_secrect)` |
| `config/my.php` → `password_secrect` | 密码加密盐 | **改动后所有账号密码需重算** |
| `config/my.php` → `login_captcha` | 验证码开关 | 开发期 `false`，上线改 `true` |
| `app/admin/controller/Login.php::checkLogin()` | 登录校验逻辑 | 查询 `cd_admin_user`，join `cd_role` |
| `app/admin/controller/Admin.php::initialize()` | 登录态与权限 | 校验 session，role_id=1 跳过节点校验 |
| `database/schema.sql` | 初始化数据 | 新环境导入即生成 admin/123456 |

### 11.3 改密码方法

```sql
-- 明文新密码 + 当前 password_secrect
UPDATE `cd_admin_user`
SET `password` = MD5(CONCAT('新密码','CHANGE_ME_PASSWORD_SECRET'))
WHERE `username` = 'admin';
```

> 若先改了 `config/my.php` 的 `password_secrect`，必须用新盐重算，否则登录失败。

### 11.4 本次验证结果

| 测试 | 结果 |
|---|---|
| `GET /admin/Login/index` | 200，登录页正常（5097 字节） |
| `POST admin/123456` | 200，返回"登录成功"并跳转 |
| 登录后 `GET /admin/Index/index` | 200，后台框架页正常渲染（11487 字节，标题"星辰微库"） |
| 错误密码 `wrong` | `{"status":411,"msg":"请检查用户名或者密码"}`（正确拒绝） |
| `POST /api/Sucai/findList` | `{"status":"200","data":{"total":1,...}}`（API 正常） |

### 11.5 本次修复的关键问题

框架原生后台的设计是**用 `cd_user` 表存管理员**（字段 `user`/`pwd`），但本项目的 `cd_user` 是**业务用户表**（`openid`/`nickname`），二者冲突。已改为：

- `app/admin/controller/Login.php`：`db('user')` → `db('admin_user')`，字段 `user`→`username`、`pwd`→`password`
- 补充 `cd_role.status`、`cd_access`、`cd_log`、`cd_node`、`cd_extend` 五处表结构
- 初始化 `admin / 123456`

> 注意：后台菜单目前只挂了框架原生模块（系统/内容/扩展模型），业务模块（素材/会员/订单）的菜单与控制器尚未开发，属下一步工作。

### 11.6 验证码（GD 扩展）

**现象**：登录页验证码图片无法显示（`/admin/Login/verify` 返回 500）。

**两个原因**：

1. **PHP 未启用 GD 扩展**：`php.ini` 中 `;extension=gd` 是注释状态（但 `php_gd.dll` 存在）。
2. **captcha 机制不匹配**：这套 `think-captcha` 被改造为返回 `{key, img(base64)}` 数组（前后端分离用），而后台视图是传统 `<img src="/admin/Login/verify">` 模式，直接 `return captcha()` 会抛 `variable type error: array`。

**已修复**：

| 文件 | 改动 |
|---|---|
| `app/admin/controller/Login.php::verify()` | 把 base64 解码成 PNG 二进制输出，`Content-Type: image/png`，同时把 key 存 session |
| `app/admin/controller/Login.php::index()` | 校验改为从 `session('captcha_key')` 取 key（仅 `login_captcha=true` 时生效） |
| `start.bat` | 启动时自动加 `-d extension_dir=... -d extension=gd` 加载 GD |
| `vendor/.../exception/Handle.php` | 修 `GBK2312`→`GB2312`，且只对字符串做编码转换（否则 PHP8 下抛 TypeError 掩盖真实错误） |

**验证结果**：`GET /admin/Login/verify` → 200，`Content-Type: image/png`，1014 字节，PNG 魔数 `89 50 4E 47`。

**永久启用 GD（推荐，需管理员权限）**：

用管理员权限编辑 `D:\Program Files\php-8.2.31\php.ini`，把

```ini
;extension=gd
```

改成

```ini
extension=gd
```

然后重启服务。之后 `start.bat` 里即使不加 `-d` 参数也能正常出图。

> 当前 `login_captcha = false`（开发期不校验验证码），图片已能正常显示。上线前改为 `true` 即启用校验。

---

## 十二、已实现业务模块全清单

### 12.1 API 控制器（33 个）

| 模块 | 控制器 | 主要接口 |
|---|---|---|
| 用户 | `User` | qrcodeLogin / mockLogin / getUserInfo / saveProfile / getUserMobile / upgradeUser / findSpreadUserList |
| 素材 | `Sucai` | findList / find / getIndexSuggestSucaiList / getMySucaiList / publishSucai / getAuthorSucaiList / getSubscribeSucaiList |
| 分类 | `SucaiCat` | find / findList / getCatTree |
| 专题 | `SucaiTopic` | findList / find / findTopicSucaiList |
| 订单 | `SucaiOrder` / `TopicOrder` / `VipOrder` | 下单、支付、状态、回调、模拟支付 |
| 会员 | `Vip` / `VipUnlock` | 套餐、卡密、额度解锁 |
| 收藏关注 | `UserFav` / `Subscribe` | 增删查、关注/取关 |
| 互动 | `SucaiReport` / `SucaiReportType` / `ViewLog` | 举报、浏览上报 |
| 积分 | `ScoreRecord` / `ScoreOrder` | 签到、流水、兑换 |
| 分销 | `RebateRecord` / `SpreadApply` / `AuthorApply` | 分润、推广员/创作者申请 |
| 提现 | `WithdrawApply` | 申请、列表、统计 |
| 任务 | `TaskRecord` / `InviteRecord` | 激励视频、邀请助力 |
| 运营 | `Swiper` / `HotKeyword` / `DocIcon` / `MyStyle` / `MiniProgram` | 轮播、热词、图标、主题、小程序码 |
| 上传 | `Upload` | 文件上传 |

### 12.2 核心服务

- `AccessService`：**权益引擎**，统一判定六种解锁方式（免费/已购/积分/专题/会员额度/会员专属/任务/邀请）
- `WechatPayService`：V2 JSAPI/Native + 回调验签 + V3 转账 + **mock 模拟模式**

### 12.3 后台

| 功能 | 位置 |
|---|---|
| 数据总览 | `admin/Dashboard/index`（视图 + JSON） |
| 通用业务列表 | `admin/Biz/index?table=xxx`（支持素材/分类/订单/用户/会员/提现/分润/申请/积分） |
| 业务 JSON 接口 | `admin/Biz/lists`、`detail`、`setStatus` |
| 菜单 | `cd_node` 已写入 26 条（系统/内容/扩展/业务管理） |

### 12.4 数据库

| 脚本 | 内容 |
|---|---|
| `database/schema.sql` | 34 张核心表 + 初始数据（含后台账号、菜单、会员等级） |
| `database/schema_p2.sql` | 二期表（热词/文档图标/主题/小程序配置/升级记录/社群） |
| `database/menu_p2.sql` | 数据总览菜单 + 测试数据 |
| `database/menu_p3.sql` | 业务管理菜单（12 项） |

### 12.5 已知遗留（后续迭代）

| # | 遗留项 | 说明 |
|---|---|---|
| 1 | 后台编辑/新增表单 | 目前只有列表与状态更新，无新增/编辑表单页 |
| 2 | 素材标签/评论 | 原系统有评论与标签，本期未实现 |
| 3 | 订阅消息推送 | 需小程序模板审核后接入 |
| 4 | 视频/音频试看 | 前端播放器逻辑已具备，后端仅下发地址与试看秒数 |
| 5 | 文档在线预览 | 需第三方转换服务（腾讯文档等） |
| 6 | 退款流程 | 原系统也没有，属新增需求 |
| 7 | 优惠券 | 原系统也没有，属新增需求 |
| 8 | 多租户隔离粒度 | 已保留 `tenant_id` 字段，但查询未强制全局过滤 |
| 9 | 后台操作日志展示页 | `cd_log` 已记录，无展示界面 |
