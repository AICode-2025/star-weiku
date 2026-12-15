#!/usr/bin/env bash
# 星辰微库 · MySQL 数据库备份（阶段 0.8 运维基线）
# 分发位置：<仓库根>/deploy/backup-db.sh
# 手动执行：bash /www/wwwroot/wk.zwxc.cc/deploy/backup-db.sh
# cron（每天 03:00）：
#   0 3 * * * /bin/bash /www/wwwroot/wk.zwxc.cc/deploy/backup-db.sh >> /www/wwwlogs/wk-backup.log 2>&1
#
# 可选环境变量：
#   BACKUP_DIR     备份输出目录，默认 /www/backup/wk-db
#   KEEP_DAYS      保留天数，默认 7；每月 1 号的备份永久保留
#   RUN_USER       备份文件属主，默认 www
#   MYSQL_BIN / MYSQLDUMP_BIN  客户端路径（默认取 PATH）
#
# 行为约定：
#   - 数据库连接只从 xcwk-server/.env 读取，与站点运行时一致，不另存一份口令
#   - 单事务一致性快照（--single-transaction），只读导出，不执行任何 DROP/TRUNCATE
#   - gzip 压缩；umask 077，备份含用户数据，仅属主可读
#   - 导出后自检：gzip 完整性 + mysqldump 结束标记 + 文件大小下限，任一不通过即失败
#   - 完成后刷新 latest.sql.gz 软链，便于恢复演练取最新文件
#   - 恢复演练步骤见 deploy/README.md
set -uo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APP_DIR="$REPO_DIR/xcwk-server"
ENV_FILE="$APP_DIR/.env"
BACKUP_DIR="${BACKUP_DIR:-/www/backup/wk-db}"
KEEP_DAYS="${KEEP_DAYS:-7}"
RUN_USER="${RUN_USER:-www}"
MYSQL_BIN="${MYSQL_BIN:-$(command -v mysql 2>/dev/null || echo /usr/bin/mysql)}"
MYSQLDUMP_BIN="${MYSQLDUMP_BIN:-$(command -v mysqldump 2>/dev/null || echo /usr/bin/mysqldump)}"
LOCK_FILE="/tmp/wk-db-backup.lock"
MIN_BYTES=1024

umask 077

log() { echo "[$(date '+%F %T')] $*"; }
die() { log "备份失败：$*"; exit 1; }

# .env 取值：等号切分 + 去空格/引号/\r，值与 pull.sh 保持一致
env_get() {
    awk -v key="$1" '{i=index($0,"="); if(i>0){k=substr($0,1,i-1); gsub(/^[ \t]+|[ \t]+$/,"",k); if(k==key){v=substr($0,i+1); gsub(/^[ \t]+|[ \t]+$|[\r"]/,"",v); print v; exit}}}' "$ENV_FILE"
}

# 并发锁：上一次备份未结束时直接跳过，避免两份 dump 争 IO
exec 9>"$LOCK_FILE" || die "无法创建锁文件 $LOCK_FILE"
if ! flock -n 9; then
    log "已有备份任务在执行，本次跳过"
    exit 0
fi

[ -f "$ENV_FILE" ] || die "未找到 $ENV_FILE，无法读取数据库连接"
[ -x "$MYSQLDUMP_BIN" ] || die "未找到 mysqldump（$MYSQLDUMP_BIN）"
[ -x "$MYSQL_BIN" ] || die "未找到 mysql 客户端（$MYSQL_BIN）"

db_host="$(env_get HOSTNAME)"; [ -z "$db_host" ] && db_host="$(env_get HOST)"
db_port="$(env_get HOSTPORT)"; [ -z "$db_port" ] && db_port="$(env_get PORT)"
db_name="$(env_get DATABASE)"
db_user="$(env_get USERNAME)"; [ -z "$db_user" ] && db_user="$(env_get USER)"
db_pass="$(env_get PASSWORD)"
db_host="${db_host:-127.0.0.1}"
db_port="${db_port:-3306}"
{ [ -n "$db_name" ] && [ -n "$db_user" ]; } || die ".env 中数据库配置不完整（DATABASE/USERNAME 为空）"

MYSQL_PWD="$db_pass" "$MYSQL_BIN" -h"$db_host" -P"$db_port" -u"$db_user" \
    -N -e "SELECT 1" >/dev/null 2>&1 || die "数据库连不上（$db_user@$db_host:$db_port/$db_name），请先核对 .env 与库状态"

mkdir -p "$BACKUP_DIR" || die "无法创建备份目录 $BACKUP_DIR"
[ "$(id -u)" = "0" ] && chown "$RUN_USER:$RUN_USER" "$BACKUP_DIR" 2>/dev/null

STAMP="$(date +%Y%m%d-%H%M%S)"
FINAL="$BACKUP_DIR/wk-${db_name}-${STAMP}.sql.gz"
TMP_OUT="$FINAL.part"
ERR_FILE="$(mktemp "/tmp/wk-db-backup-err.XXXXXX")"
trap 'rm -f "$TMP_OUT" "$ERR_FILE"' EXIT

# 单次导出；"$@" 为额外参数（用于去掉不被支持的选项后重试）
run_dump() {
    MYSQL_PWD="$db_pass" "$MYSQLDUMP_BIN" \
        -h"$db_host" -P"$db_port" -u"$db_user" \
        --single-transaction --quick --skip-lock-tables \
        --default-character-set=utf8mb4 \
        --routines --triggers --events --hex-blob \
        "$@" "$db_name" 2>"$ERR_FILE" | gzip -9 >"$TMP_OUT"
    return "${PIPESTATUS[0]}"
}

START_TS="$(date +%s)"
log "开始备份 $db_name@$db_host:$db_port -> $FINAL"

DUMP_ARGS=(--no-tablespaces)
# 空数组展开在 bash 4.2（CentOS 7 默认）+ set -u 下会报 unbound variable，这里用 ${arr[@]+...} 兜底
if ! run_dump ${DUMP_ARGS[@]+"${DUMP_ARGS[@]}"}; then
    # MySQL 5.7 早期版本 / 部分 MariaDB 不认 --no-tablespaces，去掉后重试一次
    if grep -qiE 'unknown (option|variable)|unrecognized option' "$ERR_FILE"; then
        log "当前 mysqldump 不支持 --no-tablespaces，去掉该选项重试"
        DUMP_ARGS=()
        run_dump ${DUMP_ARGS[@]+"${DUMP_ARGS[@]}"} || die "mysqldump 执行失败：$(tr -d '\r' <"$ERR_FILE" | tail -3 | tr '\n' ' ')"
    else
        die "mysqldump 执行失败：$(tr -d '\r' <"$ERR_FILE" | tail -3 | tr '\n' ' ')"
    fi
fi

# 自检：gzip 完整 + 结束标记 + 最小体积，避免把半截/空文件当备份
gzip -t "$TMP_OUT" 2>/dev/null || die "备份文件 gzip 校验失败（文件可能被截断）"
gzip -dc "$TMP_OUT" 2>/dev/null | tail -3 | grep -q 'Dump completed' || die "备份文件缺少 mysqldump 结束标记，视为不完整"
out_bytes="$(wc -c <"$TMP_OUT" | tr -d ' ')"
[ "$out_bytes" -ge "$MIN_BYTES" ] || die "备份文件仅 ${out_bytes} 字节，低于下限 $MIN_BYTES"

mv -f "$TMP_OUT" "$FINAL" || die "备份文件落盘失败"
ln -sfn "$FINAL" "$BACKUP_DIR/latest.sql.gz"
[ "$(id -u)" = "0" ] && chown "$RUN_USER:$RUN_USER" "$FINAL" 2>/dev/null

# 轮转：删除超过 KEEP_DAYS 的日备份；每月 1 号的备份不删（长期留存）
deleted=0
if [ -d "$BACKUP_DIR" ]; then
    while IFS= read -r old; do
        [ -n "$old" ] || continue
        rm -f "$old" && deleted=$((deleted + 1))
    done <<EOF
$(find "$BACKUP_DIR" -maxdepth 1 -type f -name 'wk-*.sql.gz' -mtime +"$KEEP_DAYS" ! -name '*-0101-*' 2>/dev/null)
EOF
fi

COST=$(( $(date +%s) - START_TS ))
log "备份完成：$FINAL（$(awk -v b="$out_bytes" 'BEGIN{printf "%.1f", b/1048576}') MB，耗时 ${COST}s，轮转删除 ${deleted} 个过期文件）"
log "提示：本脚本只做本机备份，异地/对象存储副本需另行同步（尚未纳入本轮范围）"
