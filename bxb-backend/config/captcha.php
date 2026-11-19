<?php
// +----------------------------------------------------------------------
// | ThinkPHP [ WE CAN DO IT JUST THINK ]
// +----------------------------------------------------------------------
// | Copyright (c) 2006~2018 http://thinkphp.cn All rights reserved.
// +----------------------------------------------------------------------
// | Licensed ( http://www.apache.org/licenses/LICENSE-2.0 )
// +----------------------------------------------------------------------
// | Author: liu21st <liu21st@gmail.com>
// +----------------------------------------------------------------------

// +----------------------------------------------------------------------
// | 验证码配置
// +----------------------------------------------------------------------
// 字体解析：依次尝试 Windows 开发环境、Linux 服务器常见路径，最后回落 think-captcha 自带 ttf
$captchaFonts = [
    'C:/Windows/Fonts/arial.ttf',
    'C:/Windows/Fonts/arialbd.ttf',
    '/usr/share/fonts/dejavu/DejaVuLGCSans-Bold.ttf',
    '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',
];
$captchaFont = '';
foreach ($captchaFonts as $captchaFontFile) {
    if (is_file($captchaFontFile)) {
        $captchaFont = $captchaFontFile;
        break;
    }
}
if ($captchaFont === '') {
    $captchaFont = dirname(__DIR__) . '/vendor/topthink/think-captcha/assets/ttfs/1.ttf';
}

return [

	'codeSet'	=> '2345678abcdefhijkmnpqrstuvwxyzABCDEFGHJKLMNPQRTUVWXY',	//字符码集合（已排除 0/1/l/o 等易混字符）
    'useCurve'  => false,	// 是否画混淆曲线
	'useNoise'	=> false,	// 是否画杂点（关掉更清晰）
	'length'	=> 4,		// 验证码位数
	'expire'	=> 1800,	// 验证码过期时间（s）
	'useZh'		=> false,	// 使用中文验证码
	'useImgBg'	=> false,	// 使用背景图片
	// 以下三项仅在 Login::verify 自绘失败（无 GD / 无字体）时作为 think-captcha 兜底使用
	'fontSize'	=> 22,		// 字体大小
	'imageW'	=> 280,		// 固定图片宽度
	'imageH'	=> 72,		// 固定图片高度
	// 字体必须用英文路径：项目路径含中文时 FreeType 无法读取自带的 ttf
	'fontttf'	=> $captchaFont,
	'bg'		=> [243, 251, 254],
	'math'		=> false,
];
