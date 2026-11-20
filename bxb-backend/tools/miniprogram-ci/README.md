# 小程序代码上传（miniprogram-ci）

后台「系统 → 小程序版本 → 上传」三步向导（`admin/MiniUpload/upload`）的后端实现依赖这里的脚本。

## 为什么需要它

微信只允许通过官方 `miniprogram-ci` 上传第三方小程序代码，没有纯 HTTP 接口。
所以 PHP 侧（`app/admin/controller/MiniUpload.php::uploadCode()`）用 `exec` 调起本目录的 `upload.js`，
由 Node 完成真正的上传，再把结果以 JSON 回传给 PHP。

## 一次性安装

服务器需 Node.js 18+，然后在**本目录**执行：

```bash
cd bxb-backend/tools/miniprogram-ci
npm i --omit=dev
```

`node_modules/` 已被根 `.gitignore` 忽略，不会进版本库。

## 运行前提

1. 微信后台下载「代码上传密钥」：`mp.weixin.qq.com` → 开发 → 开发管理 → 开发设置 → 小程序代码上传密钥。
   同时要把服务器出口 IP 加入「IP 白名单」，否则上传会报 `invalid ip`。
2. 在后台「系统 → 小程序版本 → 上传」第一步把密钥粘进去（落 `cd_miniprogram` 的 `miniuploadkey`）。
3. 先用 HBuilderX 把 `ZWXC-Star` 发行到微信小程序，产物目录：
   `ZWXC-Star/unpackage/dist/build/mp-weixin`（`unpackage/` 不进 git，属于本机构建产物）。
   目录不同就在 `.env` 里配 `WECHAT.PROJECT_PATH`，或改 `config/my.php` 的 `mini_program.project_path`。
4. 后台「小程序配置」里的 AppID 必须是同一个主体（`MiniConfig::miniAppId()` 优先取后台值，
   没填才回落 `.env` 的 `WECHAT.APP_ID`）。

## 上传后

上传只是把代码推到微信后台，还**不会**自动成为线上版本：

1. `mp.weixin.qq.com` → 版本管理 → 找到刚上传的版本号 → 设为体验版自测；
2. 测试无误后「提交审核」，审核通过再「发布」。

向导第三步页面的「去微信后台」按钮就是打开 `mp.weixin.qq.com`。

## 个人主体小程序

向导第二步可勾选「个人类型」。勾选后 `upload.js` 会在上传前从 `app.json` 里剔除创作者相关页面/分包
（`author/` 开头的页面、root 含 `author` 的分包），再上传——个人主体小程序没有创作中心资质，
带这些页面提审会被拒。

> 注意：这个剔除是**直接改产物目录里的 `app.json`**。重新用 HBuilderX 发行会覆盖回原始配置，
> 所以每次上传前都应该重新发行，而不是复用被改过的产物。

## 排查

向导页上传失败会直接把脚本的报错显示在「个人类型」提示位，常见原因：

| 报错 | 原因 |
| --- | --- |
| 上传脚本缺失 / 未安装 miniprogram-ci 依赖 | 没执行上面的 `npm i` |
| 未找到小程序源码目录 | 没发行，或 `project_path` 配错 |
| 服务器未找到 node | 未安装 Node.js，或 PHP `disable_functions` 禁了 `exec` |
| `invalid ip` | 服务器出口 IP 没加进微信后台的 IP 白名单 |
| `invalid privateKey` | 密钥粘错/过期，重新下载 |
