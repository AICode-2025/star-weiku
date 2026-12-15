# deploy 运维脚本（阶段 0.8 运维基线）

本目录随仓库分发，服务器上只检出 `xcwk-server/` 与 `deploy/`（见 `pull.sh` 的稀疏检出说明）。
所有脚本**只读**业务数据，不启停服务、不改配置。

| 文件 | 用途 |
|---|---|
| `pull.sh` | 已有的定时拉取/迁移脚本 |
| `backup-db.sh` | MySQL 全量备份 + 自检 + 轮转 |
| `healthcheck.sh` | 健康检查探针（HTTP / 数据库 / runtime / 磁盘 / 备份新鲜度 / 生产开关） |
| `logrotate-wk.conf` | 日志轮转配置（部署日志、备份日志、探针日志、ThinkPHP runtime 日志） |

约定路径：仓库根 `/www/wwwroot/wk.zwxc.cc`，站点根 `xcwk-server/public`，运行用户 `www`。
脚本均可用 `bash <路径>` 手动执行；服务器需有 `mysql`、`mysqldump`、`curl`、`gzip`、`flock`。

---

## 1. 数据库备份 `backup-db.sh`

### 执行
```bash
# 手动执行一次
bash /www/wwwroot/wk.zwxc.cc/deploy/backup-db.sh

# cron：每天 03:00，输出进独立日志（日志轮转见第 3 节）
0 3 * * * /bin/bash /www/wwwroot/wk.zwxc.cc/deploy/backup-db.sh >> /www/wwwlogs/wk-backup.log 2>&1
```

### 行为
- 数据库连接**只从 `xcwk-server/.env` 读取**（与站点运行时同一份口令，不另存凭据）。
- `--single-transaction` 一致性快照，`--routines --triggers --events`，gzip 压缩。
- 输出 `$BACKUP_DIR/wk-<库名>-YYYYmmdd-HHMMSS.sql.gz`，并刷新 `latest.sql.gz` 软链。
- 自检三道：`gzip -t` 完整性 → 文件尾部含 `Dump completed` → 体积不低于 1 KB；任一不过即报失败并保留日志。
- 轮转：删除超过 `KEEP_DAYS`（默认 7 天）的日备份，**每月 1 号的备份永久保留**。
- 并发锁 `/tmp/wk-db-backup.lock`：上一次没跑完时本次直接跳过。
- `umask 077`：备份含用户数据，仅属主可读。

### 可调参数（环境变量，cron 里写在命令行前）
| 变量 | 默认 | 说明 |
|---|---|---|
| `BACKUP_DIR` | `/www/backup/wk-db` | 输出目录，建议与站点不同分区 |
| `KEEP_DAYS` | `7` | 日备份保留天数 |
| `RUN_USER` | `www` | 备份文件属主 |
| `MYSQLDUMP_BIN` / `MYSQL_BIN` | PATH | 客户端路径；宝塔多版本时显式指定 |

### 恢复演练（建议每月一次，不影响生产）
```bash
LATEST=$(readlink -f /www/backup/wk-db/latest.sql.gz)

# 1) 建独立演练库，绝不动生产库 bxb
mysql -uroot -p -e "CREATE DATABASE IF NOT EXISTS bxb_drill DEFAULT CHARSET utf8mb4"

# 2) 导入（备份文件不含 CREATE DATABASE / USE，必须显式指定目标库）
gunzip -c "$LATEST" | mysql -uroot -p bxb_drill

# 3) 抽查：表数量与核心表行数，和生产库对照
mysql -uroot -p -N -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='bxb_drill'"
mysql -uroot -p -N -e "SELECT COUNT(*) FROM bxb_drill.cd_user"
mysql -uroot -p -N -e "SELECT COUNT(*) FROM bxb_drill.cd_config"

# 4) 清理演练库
mysql -uroot -p -e "DROP DATABASE bxb_drill"
```
通过标准：导入过程无 `ERROR`；表数量与生产库一致；`cd_user`、`cd_config` 行数与生产同量级（不完全相等属正常，备份有时间差）。

### 真实故障恢复（需停站窗口，非演练）
1. 停 PHP-FPM 或摘流量，避免写入覆盖；
2. `gunzip -c <备份> | mysql -uroot -p bxb`（确认目标库就是 `bxb`）；
3. 按第 3 步同口径抽查，并访问站点自检；
4. 起服务。**本流程尚未在真实生产演练，首次执行请安排窗口并提前再留一份当前库快照。**

---

## 2. 健康检查 `healthcheck.sh`

### 执行
```bash
HEALTH_URL=https://wk.zwxc.cc bash /www/wwwroot/wk.zwxc.cc/deploy/healthcheck.sh

# cron：每 5 分钟，交给日志/监控采集
*/5 * * * * /bin/bash /www/wwwroot/wk.zwxc.cc/deploy/healthcheck.sh >> /www/wwwlogs/wk-health.log 2>&1
```

### 退出码
| 码 | 含义 |
|---|---|
| 0 | 全部通过 |
| 1 | 有告警，服务可用（如 `APP_DEBUG=true`、备份偏旧、磁盘接近阈值） |
| 2 | 关键项失败（HTTP 5xx/无响应、连不上库、核心表缺失、runtime 不可写、JWT 仍为占位符） |

### 检查项
| 项 | 判据 |
|---|---|
| `env` | `xcwk-server/.env` 存在 |
| `app_debug` | `APP_DEBUG` 应为 `false`，为 `true` 记 WARN |
| `jwt_secret` / `password_secret` | `config/my.php` 仍是 `CHANGE_ME_*` 时：JWT 记 FAIL，口令盐记 WARN |
| `http` | `$HEALTH_URL/` 返回非 5xx 即视为 nginx + PHP-FPM + 框架链路通 |
| `database` | 用 `.env` 凭据执行 `SELECT 1 FROM cd_user LIMIT 1` |
| `runtime` | `runtime/` 可写（写不进去会模板缓存失败、白屏） |
| `disk` | 分区使用率 ≥ `DISK_WARN_PCT`（默认 85%）记 WARN |
| `backup` | 最新备份超过 `BACKUP_STALE_HOURS`（默认 26h）或没有备份，记 WARN |

可调环境变量：`HEALTH_URL`、`BACKUP_DIR`、`BACKUP_STALE_HOURS`、`DISK_WARN_PCT`、`TIMEOUT`、`MYSQL_BIN`。

---

## 3. 日志轮转 `logrotate-wk.conf`

### 安装与校验
```bash
cp /www/wwwroot/wk.zwxc.cc/deploy/logrotate-wk.conf /etc/logrotate.d/wk
chmod 644 /etc/logrotate.d/wk
logrotate -d /etc/logrotate.d/wk   # 演练，只打印不执行
logrotate -f /etc/logrotate.d/wk   # 立即执行一次
```

覆盖 `/www/wwwlogs/wk-deploy.log`、`wk-backup.log`、`wk-health.log` 与 `xcwk-server/runtime/log/*/*.log`；
保留 14 天、压缩、按日期后缀命名；用 `copytruncate`，不需要重启进程。
logrotate 版本过旧报 `unknown option 'su'` 时，删掉各块中的 `su www www` 行即可。

---

## 4. 本轮未覆盖（遗留项）

- 备份异地副本 / 对象存储同步：脚本目前只落本机目录，单机故障会同时丢站点与备份。
- 备份加密：当前仅靠 `umask 077` 控制权限，未做加密。
- MySQL binlog 增量备份与时间点恢复（PITR）：仅有每日全量。
- 真实生产恢复演练：仅提供演练步骤，尚未在服务器执行。
- 探针尚未接入外部监控平台（当前只写日志 + 退出码）。
