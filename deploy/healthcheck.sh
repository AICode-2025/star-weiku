#!/usr/bin/env bash
# 星辰微库 · 健康检查探针（阶段 0.8 运维基线）
# 分发位置：<仓库根>/deploy/healthcheck.sh
# 手动执行：bash /www/wwwroot/wk.zwxc.cc/deploy/healthcheck.sh
# cron（每 5 分钟，输出追加到日志，交给监控采集）：
#   */5 * * * * /bin/bash /www/wwwroot/wk.zwxc.cc/deploy/healthcheck.sh >> /www/wwwlogs/wk-health.log 2>&1
#
# 可选环境变量：
#   HEALTH_URL          站点根地址，默认 https://wk.zwxc.cc
#   BACKUP_DIR          备份目录，默认 /www/backup/wk-db
#   BACKUP_STALE_HOURS  备份过期阈值（小时），默认 26
#   DISK_WARN_PCT       磁盘使用率告警阈值（%），默认 85
#   TIMEOUT             HTTP 超时秒数，默认 8
#
# 退出码（供监控直接判定）：
#   0 = 全部通过；1 = 有告警但服务可用；2 = 有关键项失败（对外不可用/配置不合格）
# 说明：本探针只读，不写业务数据、不改配置、不启停服务。
set -uo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APP_DIR="$REPO_DIR/xcwk-server"
ENV_FILE="$APP_DIR/.env"
HEALTH_URL="${HEALTH_URL:-https://wk.zwxc.cc}"
BACKUP_DIR="${BACKUP_DIR:-/www/backup/wk-db}"
BACKUP_STALE_HOURS="${BACKUP_STALE_HOURS:-26}"
DISK_WARN_PCT="${DISK_WARN_PCT:-85}"
TIMEOUT="${TIMEOUT:-8}"
MYSQL_BIN="${MYSQL_BIN:-$(command -v mysql 2>/dev/null || echo /usr/bin/mysql)}"

RC=0
ok()   { printf '[OK]   %-18s %s\n' "$1" "$2"; }
warn() { printf '[WARN] %-18s %s\n' "$1" "$2"; [ "$RC" -lt 1 ] && RC=1; }
bad()  { printf '[FAIL] %-18s %s\n' "$1" "$2"; RC=2; }

env_get() {
    awk -v key="$1" '{i=index($0,"="); if(i>0){k=substr($0,1,i-1); gsub(/^[ \t]+|[ \t]+$/,"",k); if(k==key){v=substr($0,i+1); gsub(/^[ \t]+|[ \t]+$|[\r"]/,"",v); print v; exit}}}' "$ENV_FILE"
}

printf '===== healthcheck %s =====\n' "$(date '+%F %T')"

# 1) .env 存在性：后续检查都依赖它
if [ -f "$ENV_FILE" ]; then
    ok "env" "$ENV_FILE 存在"
else
    bad "env" "缺失 $ENV_FILE，站点配置不完整"
fi

# 2) 生产开关：APP_DEBUG 必须关闭，调试页会暴露 SQL 与路径
if [ -f "$ENV_FILE" ]; then
    app_debug="$(env_get APP_DEBUG)"
    case "${app_debug,,}" in
        true|1|on) warn "app_debug" "APP_DEBUG=$app_debug，生产应为 false" ;;
        *)         ok   "app_debug" "APP_DEBUG=${app_debug:-未设置（默认 false）}" ;;
    esac
fi

# 3) 密钥占位符：JWT 密钥为空/占位符 = token 可伪造，判 FAIL；口令盐待用户确认，判 WARN
#    JWT_SECRET 只存本机 .env（不入库），config/my.php 通过 env('JWT_SECRET') 读取
jwt_secret="$(env_get JWT_SECRET)"
if [ -z "$jwt_secret" ]; then
    bad "jwt_secret" ".env 未配置 JWT_SECRET，config/my.php 取到空密钥，token 可伪造"
elif [ "${jwt_secret#CHANGE_ME}" != "$jwt_secret" ] || [ "${#jwt_secret}" -lt 32 ]; then
    bad "jwt_secret" ".env 的 JWT_SECRET 过短或仍为占位符（需 ≥32 字符随机串）"
else
    ok "jwt_secret" "已配置随机密钥（长度 ${#jwt_secret}）"
fi
if grep -q 'CHANGE_ME_PASSWORD_SECRET' "$APP_DIR/config/my.php" 2>/dev/null; then
    warn "password_secret" "config/my.php 仍为 CHANGE_ME_PASSWORD_SECRET（改动会强制所有后台账号重设密码）"
else
    ok "password_secret" "已替换为随机盐"
fi

# 4) HTTP 可达：能拿到任何非 5xx 响应即说明 nginx+PHP-FPM+框架链路正常
if command -v curl >/dev/null 2>&1; then
    http_code="$(curl -sS -o /dev/null -m "$TIMEOUT" -w '%{http_code}' "$HEALTH_URL/" 2>/dev/null || true)"
    case "$http_code" in
        000|"") bad "http" "$HEALTH_URL/ 无响应（curl 超时/连接失败）" ;;
        5*)     bad "http" "$HEALTH_URL/ 返回 $http_code，PHP/框架异常" ;;
        2*|3*|4*) ok "http" "$HEALTH_URL/ 返回 $http_code" ;;
        *)      warn "http" "$HEALTH_URL/ 返回未知状态码 $http_code" ;;
    esac
else
    warn "http" "未安装 curl，跳过 HTTP 探测"
fi

# 5) 数据库：连库 + 核心表存在（与 pull.sh 的安全阀口径一致）
if [ -f "$ENV_FILE" ] && [ -x "$MYSQL_BIN" ]; then
    db_host="$(env_get HOSTNAME)"; [ -z "$db_host" ] && db_host="$(env_get HOST)"
    db_port="$(env_get HOSTPORT)"; [ -z "$db_port" ] && db_port="$(env_get PORT)"
    db_name="$(env_get DATABASE)"
    db_user="$(env_get USERNAME)"; [ -z "$db_user" ] && db_user="$(env_get USER)"
    db_pass="$(env_get PASSWORD)"
    if [ -z "$db_name" ] || [ -z "$db_user" ]; then
        bad "database" ".env 数据库配置不完整（DATABASE/USERNAME 为空）"
    elif MYSQL_PWD="$db_pass" "$MYSQL_BIN" -h"${db_host:-127.0.0.1}" -P"${db_port:-3306}" -u"$db_user" \
            -N -e "SELECT 1 FROM cd_user LIMIT 1" >/dev/null 2>&1; then
        ok "database" "$db_name 可连接且核心表 cd_user 存在"
    else
        bad "database" "$db_name 连接失败或核心表 cd_user 缺失"
    fi
else
    warn "database" "缺少 .env 或 mysql 客户端，跳过数据库探测"
fi

# 6) runtime 可写：模板缓存/日志写不进去会直接白屏
if [ -d "$APP_DIR/runtime" ]; then
    probe="$APP_DIR/runtime/.healthcheck.$$"
    if touch "$probe" 2>/dev/null; then
        rm -f "$probe"
        ok "runtime" "runtime 目录可写"
    else
        bad "runtime" "runtime 目录不可写（属主/权限异常，模板缓存会失败）"
    fi
else
    bad "runtime" "runtime 目录不存在"
fi

# 7) 磁盘使用率
if command -v df >/dev/null 2>&1; then
    used="$(df -P "$APP_DIR" 2>/dev/null | awk 'NR==2{gsub("%","",$5); print $5}')"
    if [ -n "$used" ] && [ "$used" -ge "$DISK_WARN_PCT" ] 2>/dev/null; then
        warn "disk" "分区使用率 ${used}% ≥ 阈值 ${DISK_WARN_PCT}%"
    else
        ok "disk" "分区使用率 ${used:-未知}%"
    fi
fi

# 8) 备份新鲜度：超过阈值说明 backup-db.sh 没跑成功
latest="$(ls -1t "$BACKUP_DIR"/wk-*.sql.gz 2>/dev/null | head -1)"
if [ -n "$latest" ]; then
    latest_ts="$(stat -c %Y "$latest" 2>/dev/null || echo 0)"
    age_h=$(( ( $(date +%s) - latest_ts ) / 3600 ))
    if [ "$age_h" -gt "$BACKUP_STALE_HOURS" ]; then
        warn "backup" "最新备份 $((age_h)) 小时前（阈值 ${BACKUP_STALE_HOURS}h）：$latest"
    else
        ok "backup" "最新备份 $((age_h)) 小时前：$(basename "$latest")"
    fi
else
    warn "backup" "$BACKUP_DIR 下没有备份文件，请先执行 deploy/backup-db.sh"
fi

printf '===== healthcheck 结果：%s（退出码 %s）=====\n' \
    "$([ "$RC" -eq 0 ] && echo PASS || { [ "$RC" -eq 1 ] && echo WARN || echo FAIL; })" "$RC"
exit "$RC"
