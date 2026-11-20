/**
 * 微信小程序代码上传（后台「系统 → 小程序上传」第二步调用）
 *
 * 由 app/admin/controller/MiniUpload.php::uploadCode() 通过 exec 调起，参数全部走环境变量：
 *   APPID         小程序 appid
 *   PROJECT_PATH  小程序编译产物目录（HBuilderX 发行到微信小程序的产物）
 *   PRIVATE_KEY   代码上传密钥文件路径（private.key）
 *   VERSION       版本号
 *   DESC          版本描述
 *   PLUGIN        插件选项，逗号分隔。含 personalType 时以「个人主体」身份上传
 *
 * 输出约定：最后一行必须是 JSON {ok:true|false, msg:"..."}，PHP 侧只解析最后一行。
 * 其余进度日志照常打到 stdout，便于排查。
 */

const path = require('path');
const fs = require('fs');

function reply(ok, msg) {
  process.stdout.write(JSON.stringify({ ok: ok, msg: msg }) + '\n');
  process.exit(ok ? 0 : 1);
}

async function main() {
  const appid = (process.env.APPID || '').trim();
  const projectPath = (process.env.PROJECT_PATH || '').trim();
  const privateKey = (process.env.PRIVATE_KEY || '').trim();
  const version = (process.env.VERSION || '').trim();
  const desc = (process.env.DESC || '').trim() || '后台上传';
  const plugin = (process.env.PLUGIN || '').trim();
  const isPersonal = plugin.split(',').map((s) => s.trim()).filter(Boolean).indexOf('personalType') >= 0;

  if (!appid) return reply(false, '缺少 APPID');
  if (!projectPath) return reply(false, '缺少 PROJECT_PATH');
  if (!privateKey) return reply(false, '缺少 PRIVATE_KEY');
  if (!version) return reply(false, '缺少 VERSION');

  if (!fs.existsSync(projectPath)) {
    return reply(false, '小程序源码目录不存在：' + projectPath);
  }
  if (!fs.existsSync(path.join(projectPath, 'app.json'))) {
    return reply(false, '目录里没有 app.json，不是有效的小程序编译产物：' + projectPath);
  }
  if (!fs.existsSync(privateKey)) {
    return reply(false, '上传密钥文件不存在：' + privateKey);
  }

  let ci;
  try {
    ci = require('miniprogram-ci');
  } catch (e) {
    return reply(false, '未安装 miniprogram-ci，请在服务器执行：npm i --omit=dev');
  }

  // 个人主体小程序不包含「创作者」相关代码：上传前剔除对应分包/页面配置
  if (isPersonal) {
    const strip = stripAuthorPages(projectPath);
    console.log('[ci] 个人主体模式：已剔除创作者相关页面 ' + JSON.stringify(strip));
  }

  try {
    const project = new ci.Project({
      appid: appid,
      type: 'miniProgram',
      projectPath: projectPath,
      privateKeyPath: privateKey,
      ignores: ['node_modules/**/*'],
    });

    console.log('[ci] 开始上传 version=' + version);

    const result = await ci.upload({
      project: project,
      version: version,
      desc: desc,
      setting: {
        es6: true,
        es7: true,
        minify: true,
        autoPrefixWXSS: true,
      },
      onProgressUpdate: function (task) {
        if (task && task._msg) console.log('[ci] ' + task._msg);
      },
    });

    console.log('[ci] 上传完成');
    return reply(true, '上传成功（' + version + '）' + (result && result.subPackageInfo ? '' : ''));
  } catch (e) {
    return reply(false, '上传失败：' + (e && e.message ? e.message : String(e)));
  }
}

/**
 * 个人主体：从 app.json 里移除作者相关页面/分包
 * 只处理能在配置层去掉的部分，页面文件本身留着不影响（微信只打包被引用的页面）
 */
function stripAuthorPages(projectPath) {
  const appJsonPath = path.join(projectPath, 'app.json');
  const removed = [];

  let appJson;
  try {
    appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf8'));
  } catch (e) {
    return removed;
  }

  // 主包页面：author/ 开头的
  if (Array.isArray(appJson.pages)) {
    appJson.pages = appJson.pages.filter(function (p) {
      if (String(p).indexOf('author/') === 0) {
        removed.push(p);
        return false;
      }
      return true;
    });
  }

  // 分包：根目录含 author 的整包去掉
  if (Array.isArray(appJson.subPackages)) {
    appJson.subPackages = appJson.subPackages.filter(function (pkg) {
      const root = String((pkg && pkg.root) || '');
      if (root.toLowerCase().indexOf('author') >= 0) {
        removed.push(root + '/*');
        return false;
      }
      // 分包内部页面含 author/ 的单独剔除
      if (pkg && Array.isArray(pkg.pages)) {
        pkg.pages = pkg.pages.filter(function (p) {
          if (String(p).indexOf('author/') >= 0) {
            removed.push(root + '/' + p);
            return false;
          }
          return true;
        });
      }
      return true;
    });
  }

  if (removed.length > 0) {
    fs.writeFileSync(appJsonPath, JSON.stringify(appJson, null, 2), 'utf8');
  }

  return removed;
}

main().catch(function (e) {
  reply(false, '上传异常：' + (e && e.message ? e.message : String(e)));
});
