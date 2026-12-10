# 星辰微库 · 知识付费 / 素材变现系统

> 自研、明文、可自由修改的后端工程与前端工程，业务契约对齐「梦想贩卖机·变现宝（加密商业版）」。

## 功能特性

- 素材（图文 / 视频 / 音频 / 文档 / 网盘）发布与付费解锁
- 会员套餐、卡密兑换、积分签到、任务 / 邀请解锁
- 分销分润、提现、专题与后台运营管理
- 微信支付 V2（JSAPI / Native）与 V3 转账
- JWT 鉴权，ThinkPHP 多应用：`admin` / `api` / `web` / `index`

## 仓库结构

| 路径 | 说明 |
|---|---|
| `bxb-backend/` | 后端主工程：`app/api` 接口、`app/admin` 运营后台、`app/web` PC/H5、`database/schema.sql` 表结构、`config/my.php` 业务配置 |
| `ZWXC-Star/` | uni-app x 前端工程（App / 小程序） |
| `CODE_WIKI.md` | 项目总览、架构、接口、数据库与配置文档 |
| `PROJECT_MAP.md` | 文件定位索引（路径:行号） |
| `AGENTS.md` / `CODEBUDDY.md` | 协作与开发规则 |
| 其他 `*.md` | 可行性评估、接口契约、二次开发分析等定稿文档 |

## 技术栈

PHP 8.2 + ThinkPHP 6.0.12 LTS + MySQL 8 + JWT；运营后台 Vue 2 + Element UI；前端 uni-app x。

## 快速开始

1. 环境：PHP ≥ 8.1（扩展 `pdo_mysql`、`curl`、`mbstring`、`openssl`、`fileinfo`），MySQL ≥ 5.7。
2. 安装依赖（仓库未包含 `vendor/`）：

   ```bash
   cd bxb-backend
   composer install
   ```

3. 创建数据库 `bxb`（`utf8mb4`），导入 `bxb-backend/database/schema.sql`。
4. 新建 `bxb-backend/.env`（该文件已被 Git 忽略），参考：

   ```ini
   APP_DEBUG = false

   [APP]
   DEFAULT_TIMEZONE = Asia/Shanghai

   [DATABASE]
   TYPE = mysql
   HOSTNAME = 127.0.0.1
   DATABASE = bxb
   USERNAME = root
   PASSWORD = 你的数据库密码
   PREFIX = cd_
   HOSTPORT = 3306
   CHARSET = utf8mb4
   ```

5. 业务配置见 `bxb-backend/config/my.php`：填写支付、短信、对象存储等参数。上线前务必修改 `password_secrect` 与 `jwt_secrect`，并将 `pay_mock` 改为 `false`。
6. 启动：

   ```bash
   cd bxb-backend
   php think run -H 127.0.0.1 -p 8899
   ```

   也可双击 `bxb-backend/start.bat`；运营后台入口为 `/admin`。

## 文档索引

- 项目总览与详细设计：[`CODE_WIKI.md`](CODE_WIKI.md)
- 文件定位索引：[`PROJECT_MAP.md`](PROJECT_MAP.md)
- 接口契约：[`业务开发蓝图-接口契约清单.md`](业务开发蓝图-接口契约清单.md)
- 后端开发说明：[`bxb-backend/DEV_GUIDE.md`](bxb-backend/DEV_GUIDE.md)

## 安全提示

`.env`、`*.key`、`*.pem` 等敏感文件已加入 `.gitignore`，请勿把真实密钥、数据库密码提交到仓库。
