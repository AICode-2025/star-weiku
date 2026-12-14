<?php
// +----------------------------------------------------------------------
// | CMS 静态站应用模板设置
// | 说明：Cms\DoHtml 通过 $this->view->fetch('index@<主题>/<模板>') 跨应用取模板，
// |      因此必须存在 app/index 应用及其视图目录，否则模板解析失败。
// +----------------------------------------------------------------------

return [
    'type'          => 'Think',
    'auto_rule'     => 1,
    'view_dir_name' => 'view',
    'view_suffix'   => 'html',
    'view_depr'     => DIRECTORY_SEPARATOR,
    'tpl_begin'     => '{',
    'tpl_end'       => '}',
    'taglib_begin'  => '{',
    'taglib_end'    => '}',

    // 直接指定本应用视图绝对路径：app/index/view/
    'view_path'     => dirname(__DIR__) . DIRECTORY_SEPARATOR . 'view' . DIRECTORY_SEPARATOR,

    'default_filter' => '',

    'taglib_build_in' => 'cx,taglib\FragmentTag',

    'tpl_replace_string' => [
        '__PUBLIC__' => '',
    ],
];
