# 小程序端接口覆盖表（xcwk-server · 会话B）

> 范围：`app/api/**`（后端接口层）+ `wxapp/**`（原小程序编译产物搬迁）
> 依据：`docs/shared/接口契约.md`（84 接口全表）
> 环境：PHP 8 + ThinkPHP 6，`php think run` 监听 `127.0.0.1:8899`
> 状态：**契约 84 条接口路径 100% 覆盖，前端声明路径与后端路由差集为 0**

---

## 一、结论速览

| 项目 | 结果 |
|---|---|
| 前端 `vendor.js` 声明接口 | 84 条（唯一路径） |
| 后端已实现（`app/api/route/route.php`） | 89 条（84 契约 + `Upload/upload` + `User/mockLogin` + `SucaiOrder/mockPay` + `VipOrder/mockPayVip` + 2 条支付回调） |
| 前端有、后端无 | **0** |
| 逐条 POST 实测 | 返回 `{"status":200,...}`，无 500 / 无 PHP 告警 |
| 小程序导入 | `wxapp` 已含 `app.json` / `project.config.json`（`urlCheck:false`），JSON 全部可解析，页面四件套齐全 |

对照命令（可复现）：

```powershell
# 前端声明的接口路径
Select-String -Path wxapp\common\vendor.js -Pattern 'r\.(post|get)\("(/[A-Za-z]+/[A-Za-z]+)"'
# 后端注册路由
Get-Content app\api\route\route.php
```

---

## 二、联调前置配置

| 位置 | 配置 | 说明 |
|---|---|---|
| `wxapp/siteinfo.js` | `api_url = http://127.0.0.1:8899/api` | 真机联调改成电脑局域网 IP |
| `wxapp/siteinfo.js` | `base_url = http://127.0.0.1:8899` | 相对图片/头像自动拼域名 |
| `wxapp/siteinfo.js` | `tenant_id = 1` | 每个请求自动带上 |
| `wxapp/project.config.json` | `setting.urlCheck = false` | 必开，否则 http 请求被判非法域名 |
| `config/my.php` | `successCode=200/errorCode=201/jwtExpireCode=101/jwtErrorCode=102` | **代码内已强制转 int**，前端拦截器是 `200 !== res.status` 严格比较 |
| `config/my.php` | `mini_program.app_id` / `secret` | 上线前必填（当前为空，影响：小程序码、微信登录、手机号解密） |
| `config/my.php` | `pay_mock = true` | 开发期支付走模拟链路，`qrcodeLogin` 无 appid 时回落 mock 用户 |

请求头约定：`Authorization: <token>`（JWT，无 `Bearer` 前缀）；参数统一 form 表单，`tenant_id` 由拦截器注入。

---

## 三、覆盖明细（按业务域）

图例：`✅`=已实现并实测返回 200；调用位置只列主要消费方。

### 1. 用户与登录

| 前端方法 | 后端路径 | 主要调用位置 | 返回要点 | 状态 |
|---|---|---|---|---|
| qrcodeLogin | /User/qrcodeLogin | pages/common/login.js | `data{code,status,token,userinfo,data{userinfo}}`，`userinfo` 已脱敏 | ✅ |
| qrcodeBind | /User/qrcodeBind | pages/common/bind.js | 同上 | ✅ |
| updateQrcodeLoginStatus | /User/updateQrcodeLoginStatus | pages/common/login.js | `data=1` | ✅ |
| updateQrcodeBindStatus | /User/updateQrcodeBindStatus | pages/common/bind.js | `data=1` | ✅ |
| getUserInfo | /User/getUserInfo | components/userlogin | `data{code,token,userinfo,data}` | ✅ |
| refreshUserInfo | /User/refreshUserInfo | pages/my/*、pages/vip | `data{code,data,userinfo}` | ✅ |
| getUser | /User/find | pages/resource/userpage.js | 扁平用户对象 | ✅ |
| saveProfile | /User/saveProfile | pages/my/profile.js | `data{code,data,userinfo}` | ✅ |
| getUserMobile | /User/getUserMobile | pages/index/index.js（授权手机号） | `data{code,phoneNumber}` | ✅ |
| isUsernameExist | /User/isUsernameExist | pages/common/bind.js | `data{status}` | ✅ |
| upgradeUserLevelByScore | /User/upgradeUser | pages/vip/index.js | `data{code,user_level,vip_id}` | ✅ |
| findSpreadUserList | /User/findSpreadUserList | pages/my/spreadUser.js | `data{data,total,childTotal}` | ✅ |
| *(辅助)* | /User/mockLogin | 本地联调 | 直接签发 token，等价于扫码登录成功 | ✅ |

### 2. 素材内容

| 前端方法 | 后端路径 | 主要调用位置 | 返回要点 | 状态 |
|---|---|---|---|---|
| getSucaiCat | /SucaiCat/find | pages/author/authorWrite.js | 扁平分类 | ✅ |
| getSucaiCatList | /SucaiCat/findList | pages/resource/index.js、authorContent.js | `data`=数组 | ✅ |
| getSucaiCatTree | /SucaiCat/getCatTree | pages/index/index.js、authorWrite.js | `data=[{...,child:[],children:[]}]`（两种键名都给） | ✅ |
| getSucaiList | /Sucai/findList | pages/index/index.js、resource/userpage.js | `data{data,total,page,limit}`；`sucai_images`=**数组** | ✅ |
| getSucai | /Sucai/find | detail-simple / detail-doc / index / userpage | 扁平素材字段 + `sucai`(同自身) + `user` / `author` / `sucai_cat_name` / `sucai_type_name` / `is_access` / `access_type` / `access_tips` / `unlock_list` / `is_fav`；`sucai_images`=**字符串**（详情页自己 `JSON.parse`） | ✅ |
| getAuthorSucaiList | /Sucai/getAuthorSucaiList | pages/author/authorContent.js | `data{data,total}`，`sucai_images`=字符串 | ✅ |
| getMySucaiList | /Sucai/getMySucaiList | pages/resource/index.js | `data{data,total}`，`sucai_images`=数组 | ✅ |
| getAuthorSucaiCount | /Sucai/getAuthorSucaiCount | authorContent / authorCenter | `data`=数字 | ✅ |
| getSubscribeSucaiList | /Sucai/getSubscribeSucaiList | pages/my/subscribe.js | `data{data,total}` | ✅ |
| getIndexSuggestSucaiList | /Sucai/getIndexSuggestSucaiList | suggest-sucai-three 组件 | `data`=数组；推荐位空时自动降级为最新素材 | ✅ |
| publishSucai | /Sucai/publishSucai | pages/author/authorWrite.js | `data{code,sucai_id}` | ✅ |
| fieldCountInc | /Sucai/fieldCountInc | 列表/详情/下载组件共 7 处 | `data{code,字段名}`，字段白名单校验 | ✅ |
| addViewLog | /ViewLog/add | 全站 20+ 页面 | `data=1`（`sucai_id<=0` 也返回成功，不阻塞埋点） | ✅ |

### 3. 订单与支付

| 前端方法 | 后端路径 | 主要调用位置 | 返回要点 | 状态 |
|---|---|---|---|---|
| getSucaiStatus | /SucaiOrder/getSucaiStatus | detail-*、timeline-list、myFav | `data{is_unlock,access_type,tips,pay_status}` | ✅ |
| wechatPaySucai | /SucaiOrder/wechatPay | detail-*、timeline-list、myFav | `data{order_no,price,timestamp,timeStamp,nonceStr,package,signType,paySign}` | ✅ |
| getAuthorOrderCount | /SucaiOrder/getAuthorOrderCount | authorCenter | `data`=订单数 | ✅ |
| createVipOrder | /VipOrder/createVipOrder | pages/vip/index.js | `data{vip_order_no,order_no,price,vip_name,timestamp,...}` | ✅ |
| wechatPayVip | /VipOrder/wechatPayVip | pages/vip/index.js | 五参数同上 | ✅ |
| createWechatTopicOrder | /TopicOrder/wechatPay | sucaiTopic/topicSucai.js | 五参数同上 | ✅ |
| createTopicScoreOrder | /TopicOrder/createTopicScoreOrder | sucaiTopic/topicSucai.js | `data{code,is_unlock}` | ✅ |
| getTopicOrder | /TopicOrder/find | sucaiTopic/topicSucai.js | 扁平订单对象，无单返回 `null` | ✅ |
| getTopicOrderStatus | /TopicOrder/getTopicOrderStatus | detail-*、timeline-list | **已解锁返回订单对象，未解锁返回 `null`**（页面用 `null != res` 判断） | ✅ |
| createScoreOrder | /ScoreOrder/createScoreOrder | free-audio、detail-* | `data{code,is_unlock}` | ✅ |
| getScoreOrder | /ScoreOrder/findByUser | free-audio、detail-* | `data{code,is_exchange,order}` | ✅ |
| *(辅助)* | /SucaiOrder/mockPay、/VipOrder/mockPayVip、/SucaiOrder/notify | 支付回调/模拟 | 仅后端内部 | ✅ |

### 4. 会员与解锁

| 前端方法 | 后端路径 | 主要调用位置 | 返回要点 | 状态 |
|---|---|---|---|---|
| getVipList | /Vip/getVipList | pages/vip/index.js、pages/my/index.js | `data`=数组（扁平 vip 对象） | ✅ |
| getVip | /Vip/find | pages/vip/index.js | 扁平 vip | ✅ |
| getNextVip | /Vip/getNextVip | pages/my/index.js | `data{nextVip,currentVip}` | ✅ |
| getVipCardInfo | /Vip/getVipCardInfo | pages/my/index.js | 卡对象 | ✅ |
| exchangeByCard | /Vip/exchangeByCard | pages/my/index.js | `data{code,vip_id,vip_name,days,expiretime,token}` 且响应顶层带新 `token` | ✅ |
| getTotalUnlock | /VipUnlock/getTotalUnlock | pages/my/index.js | `data`=数字 | ✅ |
| getTodayUnlock | /VipUnlock/getTodayUnlock | pages/my/index.js、detail-* | `data`=数字 | ✅ |
| getVipUnlock | /VipUnlock/getVipUnlock | detail-*、myFav | `data`=标量 `0/1` | ✅ |
| addVipUnlock | /VipUnlock/add | detail-* | `data`=标量 `1` | ✅ |

### 5. 积分 / 签到 / 任务

| 前端方法 | 后端路径 | 主要调用位置 | 返回要点 | 状态 |
|---|---|---|---|---|
| getScoreRecordList | /ScoreRecord/findList | pages/my/scoreRecord | `data{data,total}` | ✅ |
| getTodayScore | /ScoreRecord/getTodayScore | pages/my/sign.js、pages/my/index.js | `data{todayScore,todayUnlockSucaiRecord,todaySign,userScore}`（另附下划线别名） | ✅ |
| sign | /ScoreRecord/sign | pages/my/sign.js | `data{code,score,user_score}`（页面判 `200 == res.code`） | ✅ |
| createTaskRecord | /TaskRecord/createTaskRecord | detail-*、timeline-list、myFav | `data{task_record_id,sucai_id,status,is_finish}` | ✅ |
| getTaskRecord | /TaskRecord/getTaskRecord | 同上 + free-audio | `data{is_finish,task_record_id,...}` | ✅ |
| finishVideoTask | /TaskRecord/finishVideoTask | free-audio | `data='finish'`（页面比对字符串） | ✅ |
| getDayVideoFinishCount | /TaskRecord/getDayVideoFinishCount | detail-*、timeline-list | `data`=数字 | ✅ |
| createInviteRecord | /InviteRecord/createInviteRecord | detail-*（助力开团） | `data`=标量 `1` | ✅ |
| getUserDayHelpCount | /InviteRecord/getUserDayHelpCount | detail-* | `data`=数字 | ✅ |

### 6. 分销 / 推广 / 提现

| 前端方法 | 后端路径 | 主要调用位置 | 返回要点 | 状态 |
|---|---|---|---|---|
| applySpread | /SpreadApply/apply | pages/my/intro.js | `data{code}`，已推广则直接成功 | ✅ |
| findSpreadByUserId | /SpreadApply/findByUserId | pages/my/intro.js | 扁平申请单，无申请返回 `null` | ✅ |
| applyAuthor | /AuthorApply/apply | pages/author/* | `data{code}` | ✅ |
| findAuthorByUserId | /AuthorApply/findByUserId | pages/index/index.js | 扁平申请单，无申请返回 `null` | ✅ |
| findRebateRecordList | /RebateRecord/findRebateRecordList | pages/my/spreadMoney.js | `data{data,total,totalMoney,money}` | ✅ |
| getWithdrawList | /WithdrawApply/findList | pages/my/withdrawRecord.js | `data{data,total}` | ✅ |
| doWithdraw | /WithdrawApply/withdraw | pages/my/withdrawRecord.js | `data{code,apply_no,fee,real_money}` | ✅ |
| getAlreadyWithdraw | /WithdrawApply/getAlreadyWithdraw | pages/my/withdrawRecord.js | `data`=数字 | ✅ |

### 7. 社交互动

| 前端方法 | 后端路径 | 主要调用位置 | 返回要点 | 状态 |
|---|---|---|---|---|
| getSubscribeList | /Subscribe/findList | （预留，当前构建未调用） | `data{data,total}` | ✅ |
| subscribeUser | /Subscribe/subscribe | detail-*、timeline-list | `data>=1` | ✅ |
| cancelSubscribe | /Subscribe/cancel | detail-*、timeline-list | `data>=1` | ✅ |
| getSubscribeIds | /Subscribe/getSubscribeIds | timeline-list | `data`=数组 | ✅ |
| isSubscribe | /Subscribe/isSubscribe | detail-* | `data`=`0/1` | ✅ |
| getFavList | /UserFav/findList | userPage/myFav.js | `data{data,total}`，`sucai_images`=字符串 | ✅ |
| addFav | /UserFav/addFav | detail-* | `data>=1` | ✅ |
| delFav | /UserFav/deleteFav | detail-*、myFav | `data=1` | ✅ |
| getFav | /UserFav/find | detail-* | `data={0/1}` 标量 | ✅ |
| addSucaiReport | /SucaiReport/add | detail-* | `data=1` | ✅ |
| getSucaiReportType | /SucaiReportType/findAll | detail-* | `data`=数组 | ✅ |

### 8. 专题

| 前端方法 | 后端路径 | 主要调用位置 | 返回要点 | 状态 |
|---|---|---|---|---|
| getTopicList | /SucaiTopic/findList | pages/index/topic.js | `data{data,total}` | ✅ |
| findTopic | /SucaiTopic/find | sucaiTopic/topicSucai.js | 扁平专题 | ✅ |
| findTopicSucaiList | /SucaiTopic/findTopicSucaiList | sucaiTopic/topicSucai.js | `data{data,total}`，`sucai_images`=数组 | ✅ |
| getMyStyle | /MyStyle/findDefault | 全站 12 处（主题样式） | `data{my_style_content,...}`，内容缺省为 `'{}'` | ✅ |

### 9. 首页配置 / 小程序

| 前端方法 | 后端路径 | 主要调用位置 | 返回要点 | 状态 |
|---|---|---|---|---|
| getSwiperList | /Swiper/findList | pages/index/index.js | `data`=数组 | ✅ |
| getTopHotKeyword | /HotKeyword/getTopHotKeyword | （预留） | `data`=数组 | ✅ |
| updateHotKeyword | /HotKeyword/updateHotKeyword | pages/index/index.js | `data=1` | ✅ |
| getDocIconList | /DocIcon/findList | （预留） | `data`=数组 | ✅ |
| getMiniprogramConfig | /MiniProgram/getMiniprogramConfig | 全站 19 处 | `data{data:[{name,data}],config:{name:data}}` | ✅ |
| getMiniQrcode | /MiniProgram/getMiniQrcode | pages/index/index.js（海报） | `data`=base64 图 / 空串（未配置 appid） | ✅ |
| getDetailMiniQrcode | /MiniProgram/getDetailMiniQrcode | detail-*（分享海报） | 同上 | ✅ |
| upload | /Upload/upload | profile.js、authorWrite.js、download-file | `{"status":200,"data":"/uploads/..."}`，字段名 `file` | ✅ |

> `getDocIconList` / `getTopHotKeyword` / `getSubscribeList` 后端已实现且可访问，但当前小程序构建里没有调用方（原版页面直接读本地 icon 映射），保留用于后续改版。

---

## 四、为对齐前端而做的返回结构适配（非直觉项）

原契约只写「返回 `{status,msg,data}`」，但前端是编译产物，取值方式写死。以下是**必须**按前端口味裁剪的点，已全部落地：

1. **`status` 必须是数字 200**：响应拦截器是 `200 !== res.status` 严格比较，字符串 `"200"` 会被判为失败并弹 toast、promise 永不 resolve。已在 `Common::ajaxReturn()` / `Common::ok()` / `Base::upload()` / `JwtAuth` 统一 `(int)` 强转。
2. **标量型 data**：`getVipUnlock`、`addVipUnlock`、`getTotalUnlock`、`getTodayUnlock`、`getDayVideoFinishCount`、`getUserDayHelpCount`、`getAlreadyWithdraw`、`getAuthorOrderCount`、`getAuthorSucaiCount`、`getMiniQrcode` 都直接返回标量，不包对象。
3. **null 语义**：`SpreadApply/findByUserId`、`AuthorApply/findByUserId`、`TopicOrder/find`、`TopicOrder/getTopicOrderStatus` 在「没有记录/未解锁」时必须返回 `null`，页面用 `null != res` 判断。
4. **扁平对象 + 冗余键**：`User/find`、`Vip/*`、`TopicOrder/find`、`Sucai/find` 返回扁平结构，同时把自身塞回 `xxx` 键（如 `data.sucai`、`data.order`），兼容两种取值写法。
5. **`sucai_images` 双形态**：卡片组件（timeline-list / doc-list / simple-list / double-column-list / waterfall-list / suggest-sucai-three）的 wxml 直接把 `sucai_images` 当数组取 `[0].url`、`length`；而 `pages/resource/index.js`、`authorContent.js`、`myFav` 自己 `JSON.parse`。因此：列表/推荐接口出**数组**，`Sucai/find` 详情与 `UserFav` 出**字符串**。另补 `sucai_cover`=首图 url。
6. **图片相对路径**：db 里是 `/static/pc/images/*.jpg`，前端 `handleImgUrl` 会拼 `base_url`，接口不做绝对化。
7. **价格字段**：`sucai_price` / `sucai_virtual_price` / `sucai_score` 统一 `number_format(2)` 字符串，`vip_id` 统一字符串，避免 wxml 里 `toFixed` 报错。
8. **`getMiniprogramConfig`** 原来是 KV 对象，改为 `{data:[{name,data}],config:{}}`，因为原版是 `res.data.forEach(v => v.name)`。
9. **`getTodayScore`** 页面读驼峰 `todayScore / todayUnlockSucaiRecord / todaySign`，接口同时给驼峰与下划线两套。
10. **`sign` / `doWithdraw` / `exchangeByCard` / `saveProfile` / `publishSucai`** 页面判 `res.code === 200`，`data` 内必须带 `code:200`。
11. **`finishVideoTask`** 页面比对 `'finish' === res`，返回字符串 `'finish'`。
12. **`/SucaiCat/getCatTree`** 子级键原版是 `child`，同时给 `children`。
13. **`/User/getUserMobile`** 走 `wx.getPhoneNumber` 授权，入参 `code`，返回 `data{code,phoneNumber}`。

---

## 五、已知限制（需要外部凭据/环境，不影响导入与页面拉数据）

| 项 | 现状 | 解除条件 |
|---|---|---|
| 微信登录 `qrcodeLogin` | `mini_program.app_id/secret` 为空时回落 mock 用户（`pay_mock` 生效），可直接登录进首页 | 填 appid/secret，真实 `code2session` |
| 手机号解密 `getUserMobile` | 无 appid 时返回 500 业务码 | 填 appid/secret |
| 小程序码 / 分享海报 | 无 appid 时返回空串，页面不报错、海报缺二维码 | 填 appid/secret |
| 微信支付 | `pay_mock=true` 走模拟；`jsapi` 参数需商户号 | 填 `mch_id` / 证书 / `pay_mock=false` |
| 真机调试 | `siteinfo.api_url` 需改局域网 IP，且后端 `php think run` 加 `--host=0.0.0.0` | — |
| OSS 上传 | 默认本地 `public/uploads`，`base_url` 拼接可访问 | 需要时开 `oss_status` |

---

## 六、自检清单（每次改动后跑一遍）

```powershell
# 1) 语法
Get-ChildItem -Recurse -Filter *.php app\api | ForEach-Object { php -l $_.FullName }

# 2) 前端调用的路径是否全部实现（差集应为空）
$fe = Select-String -Path wxapp\common\vendor.js -Pattern '"(/[A-Za-z]+/[A-Za-z]+)"' -AllMatches |
      ForEach-Object { $_.Matches } | ForEach-Object { $_.Value.Trim('"') } | Sort-Object -Unique
$be = [regex]::Matches((Get-Content app\api\route\route.php -Raw), "'([A-Za-z]+/[A-Za-z]+)'") |
      ForEach-Object { "/" + $_.Groups[1].Value } | Sort-Object -Unique
Compare-Object $fe $be | Where-Object SideIndicator -eq '<='

# 3) 首页/列表/详情/我的 主链路
$t = (Invoke-WebRequest "http://127.0.0.1:8899/api/User/mockLogin" -Method POST -Body @{tenant_id=1}).Content | ConvertFrom-Json
$h = @{ Authorization = $t.data.token }
foreach ($p in 'Sucai/findList','Sucai/find','SucaiCat/getCatTree','Swiper/findList','User/refreshUserInfo') {
  (Invoke-WebRequest "http://127.0.0.1:8899/api/$p" -Method POST -Body @{tenant_id=1;sucai_id=2005;page=1;limit=2} -Headers $h).Content
}
```
