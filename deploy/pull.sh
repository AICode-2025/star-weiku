#!/usr/bin/env bash
# wk.zwxc.cc 服务器端拉取更新脚本
# 部署位置：/www/wwwroot/wk.zwxc.cc/deploy/pull.sh（随仓库分发，避免服务器上手写脚本与版本脱节）
# 调用方：cron 定时执行；也可手动 bash deploy/pull.sh
#
# 行为约定：
#   - 仓库根 = /www/wwwroot/wk.zwxc.cc，站点根 = 仓库根/xcwk-server/public
#   - 只做 git fetch + reset --hard，不做 git clean，保证 .env、cert/*.pem 等未跟踪文件不被删除
#   - composer.lock 未变且 vendor 存在时跳过 composer install
#   - 每次更新后清理 runtime 下编译缓存（runtime/admin/temp 等），避免模板更新不生效
#   - 结束时把仓库属主改回 www:www
set -uo pipefail

# ===== 可调参数 =====
REPO_DIR="/www/wwwroot/wk.zwxc.cc"
# 分支尚未统一：Gitee 当前默认看起来是 master。
# 决定统一到 main 后，把这里改成 main，或 cron 里显式传 DEPLOY_BRANCH=main
BRANCH="${DEPLOY_BRANCH:-master}"
APP_DIR="$REPO_DIR/xcwk-server"
WEB_ROOT="$APP_DIR/public"
RUN_USER="www"
LOG_FILE="/www/wwwlogs/wk-deploy.log"
LOCK_FILE="/tmp/wk-deploy.lock"

# 站点实际跑 PHP 8.2（nginx enable-php-82），fileinfo/gd 也只在 8.2 下齐全；
# 系统 PATH 里的 php 是 8.1，直接用它跑 composer 会因缺 fileinfo 失败
if [ -z "${PHP_BIN:-}" ]; then
    if [ -x /www/server/php/82/bin/php ]; then
        PHP_BIN=/www/server/php/82/bin/php
    else
        PHP_BIN="$(command -v php 2>/dev/null || echo /www/server/php/81/bin/php)"
    fi
fi
if [ -z "${COMPOSER_BIN:-}" ]; then
    if [ -f /usr/local/bin/composer.phar ]; then
        COMPOSER_BIN=/usr/local/bin/composer.phar
    else
        COMPOSER_BIN="$(command -v composer 2>/dev/null || echo /usr/bin/composer)"
    fi
fi

# ===== 日志与并发锁 =====
mkdir -p "$(dirname "$LOG_FILE")" 2>/dev/null || LOG_FILE="/var/log/wk-deploy.log"
log() { echo "[$(date '+%F %T')] $*" >>"$LOG_FILE"; }

# ===== 稀疏检出 =====
# 服务器只保留 xcwk-server 的运行必需子目录 + deploy/（本脚本）。
# 原因：
#   1) ZWXC-Star 前端工程在服务器上不参与编译，全量拉取每次要多传几十 MB；
#   2) 文档、规则、分析报告对运行没有作用，留在服务器反而容易被误改；
#   3) 站点根就在 xcwk-server/public，其余目录本来也用不到。
# 必须用非 cone 模式：cone 模式会连带检出仓库根目录的所有文件，
# 达不到只保留指定路径的效果。
#
# 逐个列顶层子目录（2026-12-14 收窄，排除 xcwk-server/docs）：
#   - 新增 xcwk-server 顶层目录/文件时必须同步登记到 SPARSE_PATHS，否则不会部署到服务器；
#     漏登记不会静默失败，check_sparse_coverage 会在部署日志里逐条告警。
#   - 不在列表内的路径（如 docs/）在 reset 后会被移出工作区。
SPARSE_PATHS=(
    "/xcwk-server/app/"
    "/xcwk-server/config/"
    "/xcwk-server/database/"
    "/xcwk-server/extend/"
    "/xcwk-server/public/"
    "/xcwk-server/tools/"
    "/xcwk-server/uploads/"
    "/xcwk-server/wxapp/"
    "/xcwk-server/composer.json"
    "/xcwk-server/composer.lock"
    "/xcwk-server/think"
    "/xcwk-server/start.bat"
    "/xcwk-server/stop.bat"
    "/xcwk-server/DEV_GUIDE.md"
    "/xcwk-server/DEV_RULES.md"
    "/xcwk-server/LICENSE"
    "/xcwk-server/README.md"
    "/deploy/"
)
# 明确排除：/xcwk-server/docs/（接口契约与分析文档，生产不需要）
SPARSE_IGNORED=("/xcwk-server/docs")

declare -A SPARSE_SET=()
for _p in "${SPARSE_PATHS[@]}"; do
    SPARSE_SET["${_p%/}"]=1
done
declare -A SPARSE_SKIP=()
for _p in "${SPARSE_IGNORED[@]}"; do
    SPARSE_SKIP["${_p%/}"]=1
done

setup_sparse_checkout() {
    git config core.sparseCheckout true
    git config core.sparseCheckoutCone false
    printf '%s\n' "${SPARSE_PATHS[@]}" >.git/info/sparse-checkout
}

# HEAD 里出现未登记的顶层路径时告警（漏登记 = 代码已更新但文件没下来，站点可能直接 500）
check_sparse_coverage() {
    local entry
    while IFS= read -r entry; do
        [ -n "$entry" ] || continue
        [ -z "${SPARSE_SKIP["/$entry"]:-}" ] || continue
        [ -z "${SPARSE_SET["/$entry"]:-}" ] || continue
        log "告警：HEAD 中 $entry 未登记到 deploy/pull.sh 的 SPARSE_PATHS，本次不会部署到服务器，请同步登记"
    done < <(git ls-tree --name-only HEAD xcwk-server/ 2>/dev/null)
}

apply_sparse_checkout() {
    # 宝塔/面板克隆下来的仓库，文件 mtime、权限常与索引记录不一致，
    # read-tree -m 会认为条目 "not uptodate" 而拒绝删除。先刷新索引 stat。
    git update-index -q --refresh >/dev/null 2>&1 || true

    if git read-tree -mu HEAD >>"$LOG_FILE" 2>&1; then
        return 0
    fi

    # 仍有条目归不正：用 reset --hard 重写已跟踪文件（未跟踪的 .env、cert/*.pem 不受影响），
    # 再按稀疏规则裁一次
    log "稀疏裁剪首次未完成（工作区 stat 与索引不一致），用 reset --hard 归正后重试"
    if git reset --hard HEAD >>"$LOG_FILE" 2>&1 && git read-tree -mu HEAD >>"$LOG_FILE" 2>&1; then
        return 0
    fi

    # 不阻断部署：残留的只是根目录已跟踪文件，站点只服务 xcwk-server/public
    log "警告：稀疏裁剪未完成，仓库根目录仍残留 ZWXC-Star、文档等已跟踪文件；残留但无害，站点只服务 xcwk-server/public，不影响本次部署"
    return 0
}

exec 9>"$LOCK_FILE"
if ! flock -n 9; then
    log "已有部署任务在执行，本次跳过"
    exit 0
fi

# ===== 前置检查 =====
cd "$REPO_DIR" 2>/dev/null || { log "仓库目录不存在：$REPO_DIR"; exit 1; }
[ -f "$WEB_ROOT/index.php" ] || { log "站点入口缺失：$WEB_ROOT/index.php"; exit 1; }

# root 操作 www 属主的仓库时，git 会报 dubious ownership
git config --global --get-all safe.directory 2>/dev/null | grep -qxF "$REPO_DIR" \
    || git config --global --add safe.directory "$REPO_DIR" >/dev/null 2>&1 || true

OLD_REV="$(git rev-parse HEAD 2>/dev/null || true)"
[ -n "$OLD_REV" ] || { log "$REPO_DIR 不是有效的 git 仓库"; exit 1; }

# 安全守卫：只允许在目标分支且部署相关路径无未提交改动时自动部署；
# 游离 HEAD / 其它分支 / 有 tracked 改动时明确失败，绝不静默覆盖
CURRENT_BRANCH="$(git symbolic-ref --short -q HEAD || true)"
if [ "$CURRENT_BRANCH" != "$BRANCH" ]; then
    log "部署中止：当前不在 $BRANCH 分支（HEAD=$(git rev-parse --short HEAD 2>/dev/null)，游离或其它分支），拒绝自动覆盖"
    exit 1
fi
if ! git diff --quiet -- xcwk-server deploy || ! git diff --cached --quiet -- xcwk-server deploy; then
    log "部署中止：xcwk-server/deploy 下存在未提交改动，拒绝覆盖，请先人工处理"
    exit 1
fi

# 兜底提醒：.env 一旦被误提交，reset --hard 会覆盖服务器的独立副本
if git ls-files --error-unmatch "xcwk-server/.env" >/dev/null 2>&1; then
    log "警告：xcwk-server/.env 已被 Git 跟踪，reset 会覆盖服务器配置，请尽快从仓库移除"
fi

LOCK_BEFORE="$(md5sum "$APP_DIR/composer.lock" 2>/dev/null | awk '{print $1}')"

# ===== 拉取 =====
# 稀疏规则先落盘：这样即使是旧的完整 clone，本次 reset 后也只检出两个目录
setup_sparse_checkout

export GIT_TERMINAL_PROMPT=0
if ! git fetch --prune origin "$BRANCH" >>"$LOG_FILE" 2>&1; then
    log "git fetch 失败（分支 $BRANCH），请检查部署公钥与网络"
    exit 1
fi

NEW_REV="$(git rev-parse "origin/$BRANCH" 2>/dev/null || true)"
[ -n "$NEW_REV" ] || { log "远程分支不存在：origin/$BRANCH"; exit 1; }

CHANGED=0
if [ "$OLD_REV" != "$NEW_REV" ]; then
    if ! git reset --hard "origin/$BRANCH" >>"$LOG_FILE" 2>&1; then
        log "git reset --hard 失败，当前 HEAD=${OLD_REV:0:8}"
        exit 1
    fi
    CHANGED=1
fi

# 即使没有新提交也要应用一次：旧完整 clone 首次运行靠它清掉模式外的文件
apply_sparse_checkout

# git 只删文件不删目录：稀疏规则移出的目录会留下空壳，显式回收（docs 已不在规则内）
if [ -d "$APP_DIR/docs" ]; then
    rm -rf "$APP_DIR/docs"
    log "已删除稀疏规则外的目录：xcwk-server/docs"
fi

check_sparse_coverage

if [ "$CHANGED" = "0" ]; then
    exit 0   # 无更新，不写日志，避免每 5 分钟刷一条
fi

log "更新 $BRANCH: ${OLD_REV:0:8} -> ${NEW_REV:0:8} $(git log -1 --pretty='%s')"

# ===== 依赖：仅 lock 变化或 vendor 缺失时安装 =====
LOCK_AFTER="$(md5sum "$APP_DIR/composer.lock" 2>/dev/null | awk '{print $1}')"
if [ "$LOCK_BEFORE" != "$LOCK_AFTER" ] || [ ! -d "$APP_DIR/vendor" ]; then
    log "composer install 开始（composer.lock 变化或 vendor 缺失），PHP $("$PHP_BIN" -r 'echo PHP_VERSION;' 2>/dev/null)"
    # 宝塔 php-cli.ini 默认 disable_functions 含 putenv，composer 的 xdebug-handler 会直接致命；
    # 这里仅对本次 composer 进程放开，不影响站点 FPM
    if ! (cd "$APP_DIR" && COMPOSER_ALLOW_SUPERUSER=1 "$PHP_BIN" -d disable_functions= "$COMPOSER_BIN" install \
            --no-dev --optimize-autoloader --no-interaction --prefer-dist >>"$LOG_FILE" 2>&1); then
        log "composer install 失败，更新已中止（代码已切到新版本，请尽快处理）"
        chown -R "$RUN_USER:$RUN_USER" "$REPO_DIR"
        exit 1
    fi
    log "composer install 完成"
fi

# ===== 数据库迁移（O-01）：按固定顺序执行幂等补丁，失败即回滚代码 =====
# 只在「本次有新提交」时执行；所有补丁均为幂等（IF NOT EXISTS / 存在性判断），可重复运行。
# 需要跳过时：DEPLOY_SKIP_MIGRATE=1 bash deploy/pull.sh
# 安全约定：schema.sql 含 34 个无条件 DROP TABLE，仅适用于全新安装，已从自动迁移中移除。
#   新环境初始化请手动执行：mysql -u<user> -p <database> < database/schema.sql
#   若核心表 cd_user 不存在，迁移会明确报错退出（见 db_migrate 安全阀），绝不自动清库。
MIGRATE_FILES=(
    "database/schema_p2.sql"
    "database/patch_app_id.sql"
    "database/patch_cms_tables.sql"
    "database/patch_miniprogram_intro.sql"
    "database/patch_view_log_page.sql"
    "database/patch_vip_intro_icon.sql"
    "database/patch_withdraw_transfer.sql"
    "database/20261121-patch-app-base.sql"
    "database/20261121-patch-app-domain.sql"
    "database/20261121-patch-app-scope.sql"
    "database/20261121-patch-app-wechat.sql"
    "database/20261121-seed-node-feature.sql"
    "database/menu_p2.sql"
    "database/menu_p3.sql"
    "database/menu_p4.sql"
    # CMS/菜单补丁放在 menu_* 之后，避免被 menu_* 的 upsert/清理覆盖
    # 顺序固定：cms-menu → 阶段1.2 菜单收编 → 老包字段 → CMS 发布状态 → 静态页生成菜单
    # （dohtml-menu 必须最后，它要把 id=15 的 is_menu 恢复成 1，覆盖 stage1-2 的隐藏）
    "database/20261211-patch-cms-menu.sql"
    "database/20261214-patch-menu-stage1-2.sql"
    "database/20261214-patch-cms-old-fields.sql"
    "database/20261214-patch-cms-publish-status.sql"
    "database/20261215-patch-cms-gen-error.sql"
    "database/20261214-patch-cms-dohtml-menu.sql"
    # 菜单图标统一必须最后执行：前面的 cms-menu 会把 id=13/14 的 icon 写成 ''
    "database/20261215-patch-menu-icons.sql"
)
# 从 .env 读取数据库连接（与站点运行时一致，避免另存一份凭据）
ENV_FILE="$APP_DIR/.env"
db_migrate() {
    if [ "${DEPLOY_SKIP_MIGRATE:-0}" = "1" ]; then
        log "已按 DEPLOY_SKIP_MIGRATE=1 跳过数据库迁移"
        return 0
    fi
    if [ ! -f "$ENV_FILE" ]; then
        log "迁移中止：未找到 $ENV_FILE，无法连接数据库"
        return 1
    fi
    local db_host db_port db_name db_user db_pass
    # .env 取值统一做 trim（等号两侧空格、行尾 \r、引号），空值由调用方兜底；
    # 值中含 = 也能完整取到（按首个 = 切分）
    env_get() { awk -v key="$1" '{i=index($0,"="); if(i>0){k=substr($0,1,i-1); gsub(/^[ \t]+|[ \t]+$/,"",k); if(k==key){v=substr($0,i+1); gsub(/^[ \t]+|[ \t]+$|[\r"]/,"",v); print v; exit}}}' "$ENV_FILE"; }
    db_host="$(env_get HOSTNAME)"; [ -z "$db_host" ] && db_host="$(env_get HOST)"
    db_port="$(env_get HOSTPORT)"; [ -z "$db_port" ] && db_port="$(env_get PORT)"
    db_name="$(env_get DATABASE)"
    db_user="$(env_get USERNAME)"; [ -z "$db_user" ] && db_user="$(env_get USER)"
    db_pass="$(env_get PASSWORD)"
    db_port="${db_port:-3306}"
    if [ -z "$db_name" ] || [ -z "$db_user" ]; then
        log "迁移中止：.env 中数据库配置不完整"
        return 1
    fi
    # 安全阀：核心表不存在说明是全新环境，必须手动初始化 schema.sql，绝不自动执行清库脚本
    if ! MYSQL_PWD="$db_pass" mysql -h"$db_host" -P"$db_port" -u"$db_user" "$db_name" \
         -N -e "SELECT 1 FROM cd_user LIMIT 1" >/dev/null 2>&1; then
        log "迁移中止：核心表 cd_user 不存在（全新环境？）。请先手动执行 database/schema.sql 初始化后再部署，脚本不会自动清库"
        return 1
    fi
    local f failed=0

    # 二次防护（2026-12-14）：迁移清单里任何脚本含 DROP TABLE / TRUNCATE 立即中止。
    # schema.sql 已不在清单内（见上方安全约定），本守卫用于防止后续误把清库语句加回来。
    # 命中即中止而不执行，宁可不迁移也不破坏数据。
    for f in "${MIGRATE_FILES[@]}"; do
        [ -n "$f" ] || continue
        [ -f "$APP_DIR/$f" ] || continue
        if grep -Eqi '(^|[;[:space:]])[[:space:]]*(DROP[[:space:]]+TABLE|TRUNCATE[[:space:]]+TABLE)' "$APP_DIR/$f"; then
            log "迁移中止：$f 含 DROP TABLE/TRUNCATE，已拒绝自动执行（结构变更请走显式版本化迁移）"
            return 1
        fi
    done

    for f in "${MIGRATE_FILES[@]}"; do
        [ -n "$f" ] || continue
        [ -f "$APP_DIR/$f" ] || { log "迁移跳过（文件不存在）：$f"; continue; }
        if MYSQL_PWD="$db_pass" mysql -h"$db_host" -P"$db_port" -u"$db_user" "$db_name" < "$APP_DIR/$f" >>"$LOG_FILE" 2>&1; then
            log "迁移成功：$f"
        else
            log "迁移失败：$f"
            failed=1
            break
        fi
    done
    return "$failed"
}

if ! db_migrate; then
    # 安全阀：旧提交若在目录改名（bxb-backend→xcwk-server）之前，reset 回去会因稀疏
    # 规则不含该路径而把已跟踪代码全部删除（2026-12-11 事故）；此时跳过自动回滚
    if git cat-file -e "$OLD_REV:xcwk-server" 2>/dev/null; then
        log "数据库迁移失败，回滚代码到 ${OLD_REV:0:8}"
        if git reset --hard "$OLD_REV" >>"$LOG_FILE" 2>&1; then
            log "已回滚到 ${OLD_REV:0:8}，站点保持旧版本可用"
        else
            log "回滚失败！需人工介入（目标 $OLD_REV）"
        fi
    else
        log "迁移失败，且旧提交 ${OLD_REV:0:8} 不含 xcwk-server/（目录改名前），跳过自动回滚以避免删除已跟踪代码；需人工介入"
    fi
    chown -R "$RUN_USER:$RUN_USER" "$REPO_DIR"
    exit 1
fi

# ===== 清编译缓存：模板改了但 runtime/admin/temp 命中旧编译文件 =====
rm -rf "$APP_DIR/runtime/admin/temp" "$APP_DIR/runtime/temp" "$APP_DIR/runtime/cache"
mkdir -p "$APP_DIR/runtime/admin/temp" "$APP_DIR/runtime/temp" "$APP_DIR/runtime/cache"
log "已清理 runtime/admin/temp、runtime/temp、runtime/cache"

# ===== 属主回到 www =====
chown -R "$RUN_USER:$RUN_USER" "$REPO_DIR"
log "属主已恢复为 $RUN_USER:$RUN_USER"
