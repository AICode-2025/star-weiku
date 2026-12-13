<?php
/**
 * 前台 H5/PC 路由
 * 访问前缀为 /web，例如 /web/sucai、/web/sucai/12
 *
 * 注意：config/route.php 里 route_complete_match = false，
 * 规则是前缀匹配、先命中先生效，因此带变量的规则必须排在无变量规则之前。
 */
use think\facade\Route;

Route::get('/', 'Index/index');
Route::get('index', 'Index/index');

Route::get('sucai/<id>', 'Sucai/detail')->pattern(['id' => '\d+']);
Route::get('sucai', 'Sucai/index');
