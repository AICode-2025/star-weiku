# 星辰微库 项目指针地图（PROJECT_MAP）

> 用途：AI 会话快速定位，只放 `路径:行号`；细节按节查 `CODE_WIKI.md`。
> 顺序：先查本表 → 再 Grep 符号 → 只读命中行段（单次 ≤200 行）。
> 行号会随代码漂移，失效时用 Grep 重新定位该符号，不要整文件通读。

## 入口 / 路由 / 配置
- 应用入口：`bxb-backend/public/index.php:1`
- API 路由-公开：`bxb-backend/app/api/route/route.php:8`
- API 路由-需登录（JwtAuth）：`bxb-backend/app/api/route/route.php:78`
- 鉴权中间件：`bxb-backend/app/api/middleware/JwtAuth.php:16`
- JWT 工具：`bxb-backend/extend/utils/Jwt.php:14`
- 统一响应：`bxb-backend/app/api/controller/Common.php:71`
- 业务配置：`bxb-backend/config/my.php:34`（JWT 密钥）、`:99`（pay_mock）、`:101`（分销/提现）
- 启动脚本：`bxb-backend/start.bat:1`

## 登录 / 用户
- 扫码登录：`bxb-backend/app/api/controller/User.php:32`
- 登录换 token：`bxb-backend/app/api/controller/User.php:467`
- 刷新用户：`bxb-backend/app/api/controller/User.php:194`
- 资料保存：`bxb-backend/app/api/controller/User.php:215`
- 会员升级：`bxb-backend/app/api/controller/User.php:371`

## 内容 / 素材
- 素材列表：`bxb-backend/app/api/controller/Sucai.php:35`
- 素材详情：`bxb-backend/app/api/controller/Sucai.php:72`
- 素材发布：`bxb-backend/app/api/controller/Sucai.php:223`
- 权益判定：`bxb-backend/app/api/service/AccessService.php:21`

## 订单 / 支付
- 素材支付下单：`bxb-backend/app/api/controller/SucaiOrder.php:22`
- 支付回调：`bxb-backend/app/api/controller/SucaiOrder.php:137`
- 支付成功入账：`bxb-backend/app/api/controller/SucaiOrder.php:217`
- 微信支付封装：`bxb-backend/app/api/service/WechatPayService.php:16`
- 会员订单/支付：`bxb-backend/app/api/controller/VipOrder.php:18`、`:47`
- 会员解锁：`bxb-backend/app/api/controller/VipUnlock.php:16`

## 分润 / 积分 / 提现
- 分润结算：`bxb-backend/app/api/controller/SucaiOrder.php:249`
- 分润记录：`bxb-backend/app/api/controller/RebateRecord.php:14`
- 积分记录/签到：`bxb-backend/app/api/controller/ScoreRecord.php:15`、`:62`
- 提现申请/记录：`bxb-backend/app/api/controller/WithdrawApply.php:30`、`:15`
- 推广申请：`bxb-backend/app/api/controller/SpreadApply.php:15`
- 作者申请：`bxb-backend/app/api/controller/AuthorApply.php:15`

## 数据表 / 后台 / 文档
- 表结构：`bxb-backend/database/schema.sql:18`（user）、`:171`（sucai）、`:225`（sucai_order）、`:297`（score_record）、`:332`（rebate_record）、`:351`（withdraw_apply）
- 后台登录：`bxb-backend/app/admin/controller/Login.php:18`
- Web 端入口：`bxb-backend/app/web/controller/Index.php:11`
- 接口契约：`业务开发蓝图-接口契约清单.md:1`
- CODE_WIKI：总览 `CODE_WIKI.md:32`、API `:405`、后台 `:605`、Web `:691`、数据库 `:787`、配置 `:954`、验证 `:1072`
