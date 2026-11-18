<?php

/**
 * Web 端（PC 站）路由
 *
 * 访问前缀：/web
 *   例：/web/vip 、/web/sucai/1 、/web/sucai_cat?sucai_cat_id=1
 * 说明：与原版 app/web/route/route.php 的 15 条规则一一对应，
 *       路由地址中的 web/ 前缀在多应用模式下会被忽略（控制器取倒数第二段）。
 */

use think\facade\Route;

// 关于我们 / 文章栏目
Route::rule('about/:class_id', 'web/About/index');

// 文章详情 / 列表 / 搜索
Route::rule('view/:content_id', 'web/View/index');
Route::rule('view_list', 'web/View/viewList');
Route::rule('view_search', 'web/View/search');

// 素材详情
Route::rule('sucai/:sucai_id', 'web/Sucai/index');

// 素材搜索
Route::rule('search', 'web/Search/index');

// 分类 / 专题
Route::rule('sucai_cat', 'web/SucaiCat/index');
Route::rule('sucai_topic', 'web/SucaiTopic/index');
Route::rule('cat_index', 'web/SucaiCat/catIndex');
Route::rule('topic_index', 'web/SucaiTopic/topicIndex');

// 站点地图
Route::rule('sitemap', 'web/Index/sitemap');

// 会员
Route::rule('vip', 'web/Vip/index');

// 文档试看
Route::rule('preview_doc/:sucai_id', 'web/Sucai/previewTrialDoc');

// 个人中心 / 用户主页
Route::rule('usercenter', 'web/User/index');
Route::rule('userpage/:user_id', 'web/User/userpage');
