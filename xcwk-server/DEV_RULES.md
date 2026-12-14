# xcwk-server 后端开发规则（细则入口）

> 定位：与根目录 `AGENTS.md` §五「前后端接口契约」配套的**后端规则细则**；AGENTS 为顶层约定，本文为落地细则。
> 冲突裁决：细则与代码冲突时**以代码为准**，并回改本文；与 AGENTS 冲突时以 AGENTS 为准。
> 建立：2026-12-10（文档体系整理方案落地）。

## 1. 应用与路由

- 多应用：`admin`（后台）/ `api`（接口）/ `index`（旧 CMS，遗留）；`app/web` 已永久删除，PC/H5 由 `ZWXC-Star` 承载，不存在 Web 控制器入口。
- 接口全部 **POST**；URL = `{baseURL}/{Controller}/{Method}`。
- 路由集中在 `app/api/route/route.php`：`$public`（无需登录）与 `$auth`（挂 `JwtAuth`）两个数组。
- **需登录接口必须显式进 `$auth`**；PATHINFO 兜底路由不会自动挂鉴权，禁止依赖。
- 新增接口后必须同步 `xcwk-server/docs/shared/接口契约.md`（真源，当前公开 34 / 需登录 61）。

## 2. 鉴权与应用上下文

- JWT 30 天，HS256；claim 含 `uid / app_id / app_code / tenant_id`（见 `extend/utils/Jwt.php`、`Common::setToken()`）。
- 应用解析唯一入口 `AppService::resolve()`：JWT 与 `X-App-Code` 互相校验，不一致返回 403（防跨应用重放）。
- **禁止信任前端 `tenant_id`**：`$this->tenantId` 由服务端解析（`Common.php:32-35,63-68`）；前端不传（决策台账 D-002）。
- 端标识 `X-Client-Platform` **只记录不拦截**（iOS 不做禁售，决策台账 D-001）。
- 当前用户一律取 token uid：`$uid = (int) $this->request->userInfo;` **禁止采信前端传入的 `user_id`**；涉及他人数据必须校验归属。

## 3. 响应与错误码

- 统一返回 `{status, msg, data, token?}`；`data` 原样给业务层，不在请求层二次拆包。
- 状态码：`200` 成功；`201` 业务错误；`101` 登录过期；`102` token 失效；`403` 应用不一致；`411` 校验失败（ValidateException）。
- 输出优先 `$this->ok($data, $msg)`（保留 null / 0 / 空串语义）或 `$this->ajaxReturn(...)`；`status` 必须是数字（前端严格比较 `200 !== res.status`）。

## 4. 数据与建表

- 表前缀 `cd_`；表名单数蛇形；主键 `{实体}_id int unsigned AI`。
- 金额 `decimal(12,2)`（存量订单/价格列仍有 `decimal(10,2)`，下次迁移统一）；字符集 `utf8mb4`；引擎 InnoDB。
- 每表保留 `tenant_id`、`app_id`（资金类表必须有 `app_id`）、`create_time`、`update_time`；订单号建唯一索引；高频字段建索引。
- 迁移脚本放 `database/`，命名 `schema_*.sql` / `patch_*.sql` / `menu_*.sql`，**必须幂等**（`CREATE TABLE IF NOT EXISTS` 等），并在 `deploy/pull.sh` 的 `MIGRATE_FILES` 登记顺序。
- 对外字段沿用原版小程序字段名（见 `docs/shared/字段映射表.md`），由控制器 `map*` / `AdminCrud::$fieldMap` 转换；**不得改表消除差异**。

## 5. 支付与资金（红线）

- 权益判定统一走 `AccessService::check() / methods()`，**禁止在控制器另写一套**「能不能看」。
- 支付回调：验签 → **校验实付金额与订单金额一致**（不一致 `notifyFail('amount mismatch')`）→ 各 `markPaid*` 幂等入账。
- 幂等写法：条件更新 `where('pay_status', 0)` + 影响行数判定；**禁止「先读后写」**（遗留问题 NR-1：`SucaiOrder.php:357-363` 专题分支待修）。
- 提现：事务内条件扣款 `where('money','>=',$money)->dec()`，影响行数 ≠ 1 回滚；待审防重复。
- Mock 支付（`mockLogin` / `mockPay` / `mockPayVip`）开关默认 `false`（`config/my.php:120`），实际按应用存 `cd_config`；**生产必须为 false**，上线检查见根目录《上线配置清单》。
- 分润：一级 `my.distri.first_per`（默认 10%）、二级 `second_per`（默认 5%）、创作者 `author_distri_rate`（默认 70%，可被 `cd_config` / `my.distri.author_per` 覆盖）；总开关 `my.distri.is_open`。

## 6. 越权与安全

- 所有「当前用户」语义只取 token uid；作者数据、邀请助力等已修接口不得回退为采信前端 `user_id`。
- 错误详情：`config/app.php` 经 `Env::get('app.show_error_msg', false)` 控制，生产不设该变量即关闭；生产 `.env` 必须注入（`APP_DEBUG=false`）。
- 密钥：`jwt_secrect` / `password_secrect` 上线必须换随机值并轮换 token；改盐后所有后台密码需重算（`MD5(明文 + password_secrect)`）。
- 默认后台账号仅限开发环境，上线前必改（初始化凭据见 `database/schema.sql` 初始数据）。
- 上传：统一走 `OssService`（后台 `cd_config` 优先，回落 `my.php`）；开关用 `OssService::enabled()`，不要直接读 `config('my.oss_status')`；小程序 appid/secret 统一走 `MiniConfig::miniAppId()/miniAppSecret()`。

## 7. 后台模块

- 新增后台模块继承 `AdminCrud`，配置 `$table / $pk / $searchFields / $likeFields / $fieldMap / $exportTitles`。
- 菜单：向 `cd_node` 插入主菜单与按钮节点；非超管需在 `cd_access` 授权。
- 后台写入不做前端同款校验（如文档标题后缀），运营自行把关；API 侧校验不省略。

## 8. 死代码与遗留

- `app/api/controller/Member.php`、`service/MemberService.php`、`controller/Jwt.php` 为框架遗留，未在路由暴露，勿误用、勿扩展。
- 旧 CMS `app/index` 保留不动；`app/web` 已永久删除，PC/H5 由 `ZWXC-Star` 一套代码承载（决策台账 D-004）。
- 遗留待修：NR-1 专题订单幂等、`VipOrder::markPaidVip` 并发条件、`verify_money` 阈值未消费、金额精度统一（见《项目与源站复审报告》O-1/O-2/O-4/O-5）。

## 9. 验证

- 语法：`php -l app\api\controller\Xxx.php`。
- 接口冒烟：`curl.exe -X POST http://127.0.0.1:8899/api/{Controller}/{Method} -d "..."`，核对 `status` 数字与结构。
- 需登录接口：无 token 应返回 `101/102` 或「token 不能为空」。
- 运行态发布验证以根目录《上线配置清单》V-1~V-8 为准（金额不符回调拒绝、并发回调、并发提现、空库迁移、部署回滚、prod 连通、短信、跨应用隔离）。

## 10. 文档同步

新增接口 / 表 / 后台模块后：① `route.php`；② `docs/shared/接口契约.md`；③ 涉新字段同步 `docs/shared/字段映射表.md`；④ 架构级变更同步 `CODE_WIKI.md` 对应小节与本文。
