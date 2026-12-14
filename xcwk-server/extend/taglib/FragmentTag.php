<?php
/**
 * ============================================================================
 * * COPYRIGHT 2016-2019 xhadmin.com , and all rights reserved.
 * * WEBSITE: http://www.xhadmin.com;
 * ----------------------------------------------------------------------------
 * This is not a free software!You have not used for commercial purposes in the
 * premise of the program code to modify and use; and publication does not allow
 * any form of code for any purpose.
 * ============================================================================
 * Author: 寒塘冷月 QQ：274363574
 */
 
 
namespace taglib;

use think\template\TagLib;

class FragmentTag extends TagLib
{

    protected $tags = array(
		'sql'    	 => ['attr' => 'query', 'alias' => 'iterate'],
		'relate'     => ['attr' => 'sqlstr','level'=>3],
		'newslist'=>['attr'=>'classid,field,order,num,sqlstr,flag,group,result,empty,cache','level'=>3],
		'list'=>['attr'=>'table,classid,field,num,order,sqlstr,cache','level'=>3],
		'query'=>['attr'=>'table,field,num,order,sqlstr,cache','level'=>3],
		'class'=>['attr'=>'field,num,order,sqlstr,cache','level'=>3],
		'page'=>['attr'=>'table,field,num,order,sqlstr,cache','level'=>1],
		'sig'  => ['attr'=>'id,field,cache,result','close'=>0],
		'showsub' => ['attr'=>'classid,field,num,order,cache,empty,result,wrap','level'=>3],
		'input' => ['attr' => 'id,name,hidden,readonly,onclick,style','close' => 0],
    );

	public function tagSql($tag, $content)
    {   
        $result= !empty($tag['result'])?$tag['result']: 'sql';
		preg_match_all('/select(.*)from/iUs',$tag['query'],$all);
		if(!empty($all[1][0])){
			$sqlvalue = explode(',',trim($all[1][0]));
		}
		
		$tag['query'] = str_replace('pre_',config('database.connections.mysql.prefix'),$tag['query']);
		if(false == strpos($tag['query'],'.')){
			$tag['query'] = str_replace('\'','"',$tag['query']);
		}
        // TP6 的 db() 返回 Query 对象，没有 query() 方法；原生 SQL 必须走 Db 门面
        $data ="\\think\\facade\\Db::query('{$tag['query']}')";
		
        //下面拼接输出语句
        $parsestr  = '<?php $_result=htmlOutList('.$data.',false);';
		$parsestr .= 'if($_result)';
		if(!empty($sqlvalue[2])){
			$fieldConfig = $sqlvalue[0].','.$sqlvalue[2].','.$sqlvalue[1].','.$sqlvalue[1];
			$parsestr .= '$_result = formartList(explode(",","'.$fieldConfig.'"),$_result);';
		}
        $parsestr .= 'foreach($_result as $key=>$'.$result.'):?>';
        $parsestr .= $content;//解析在article标签中的内容
        $parsestr .= '<?php endforeach?>';
        return  $parsestr;
    }
	
	public function tagRelate($tag, $content)
    {   
        $result= !empty($tag['result'])?$tag['result']: 'relate';
        // 同上：原生 SQL 用 Db 门面，db() 是 Query 实例
        $sql ="\\think\\facade\\Db::query(\"{$tag['sqlstr']}\")";
		
        //下面拼接输出语句
        $parsestr  = '<?php $_result=htmlOutList('.$sql.',false);';
		$parsestr .= 'if($_result)';
        $parsestr .= 'foreach($_result as $key=>$'.$result.'):?>';
        $parsestr .= $content;//解析在article标签中的内容
        $parsestr .= '<?php endforeach?>';
        return  $parsestr;
    }
	
	//数据查询标签
	public function tagQuery($tag,$content) {       
		// PHP8 下未初始化变量参与 .= 会触发 Warning，TP6 将其转成异常，必须先初始化
		$map = '';
        $result= !empty($tag['result'])?$tag['result']: 'query';
		$map.=($tag['sqlstr'])?"{$tag['sqlstr']} ":"1=1";
        $sql ="db('{$tag['table']}')->";
		$sql.=($tag['field'])?"field('{$tag['field']}')->":"";
		$sql.="where(\"{$map}\")->";
        $sql.=($tag['order'])?"order('{$tag['order']}')->":"";
		$sql.=($tag['group'])?"group('{$tag['group']}')->":"";
        $sql.=($tag['num'])?"limit({$tag['num']})->":"";
		$sql.=($tag['cache'])?"cache(true,{$tag['cache']})->":"";
        $sql.="select()->toArray()";
		$empty =    isset($tag['empty'])?$tag['empty']:'';

        //下面拼接输出语句

        $parsestr  = '<?php $_result=htmlOutList('.$sql.',false);';
		$parsestr .= 'if($_result)';
        $parsestr .= 'foreach($_result as $key=>$'.$result.'):?>';
        $parsestr .= $content;//解析在article标签中的内容
        $parsestr .= '<?php endforeach;else?>';
		$parsestr .='<?php echo "'.$empty.'";?>';
        return  $parsestr;
   }
   
   //栏目查询标签
	public function tagClass($tag,$content) {       
		$map = '';
        $result= !empty($tag['result'])?$tag['result']: 'class';
		$map.=($tag['sqlstr'])?" {$tag['sqlstr']} ":"1=1";
        $sql ="db('catagory')->";
		$sql.=($tag['field'])?"field('class_id,filepath,filename,class_name,jumpurl,{$tag['field']}')->":"field('class_id,class_name,jumpurl,filepath,filename')->";
		$sql.="where(\"{$map}\")->";
        $sql.=($tag['order'])?"order('{$tag['order']}')->":"order('sortid asc')->";
		$sql.=($tag['group'])?"group('{$tag['group']}')->":"";
        $sql.=($tag['num'])?"limit({$tag['num']})->":"";
		$sql.=($tag['cache'])?"cache(true,{$tag['cache']})->":"";
       $sql.="select()->toArray()";
		$empty =    isset($tag['empty'])?$tag['empty']:'';

        //下面拼接输出语句

        $parsestr  = '<?php $_result=htmlOutList('.$sql.',false);';
		$parsestr .= 'if($_result)';
        $parsestr .= 'foreach($_result as $key=>$'.$result.'):?>';
		$url = "U(\$class['class_id'])";
		$subdata = "db('catagory')->where('pid',\$class['class_id'])->count()";
		$parsestr .= '<?php $'.$result.'["url"]='.$url.';$'.$result.'["subdata"]='.$subdata.'; ?>';
        $parsestr .= $content;//解析在article标签中的内容
        $parsestr .= '<?php endforeach;else?>';
		$parsestr .='<?php echo "'.$empty.'";?>';
        return  $parsestr;
   }
	
	//内容列表查询标签
	public function tagNewslist($tag,$content) {       
		$map = '';
        $result= !empty($tag['result'])?$tag['result']: 'newslist';
		$app = '\app\admin\service\Cms\SiteService';
		$ids = $app::getSubClassId($tag['classid']);
		$ids = empty($ids) ? $tag['classid'] : $tag['classid'].','.$ids;
		$map.=($tag['classid'])?" class_id in (".$ids.") and status = 1":"1=1";
		$map.=($tag['sqlstr'])?" and {$tag['sqlstr']} ":"";
        $sql ="db('content')->";
		$sql.=($tag['field'])?"field('content_id,title,pic,jumpurl,create_time,class_id,{$tag['field']}')->":"field('content_id,title,pic,jumpurl,create_time')->";
		$sql.="where(\"{$map}\")->";
        $sql.=($tag['order'])?"order('{$tag['order']}')->":"order('sortid desc,content_id desc')->";
		$sql.=($tag['group'])?"group('{$tag['group']}')->":"";
        $sql.=($tag['num'])?"limit({$tag['num']})->":"";
		$sql.=($tag['cache'])?"cache(true,{$tag['cache']})->":"";
        $sql.="select()->toArray()";
		$empty =    isset($tag['empty'])?$tag['empty']:'';

        //下面拼接输出语句

        $parsestr  = '<?php $_result=htmlOutList('.$sql.',false);';
		$parsestr .= 'if($_result)';
        $parsestr .= 'foreach($_result as $key=>$'.$result.'):?>';
		$url = "getListUrl(\$newslist)";
		$spic = "getSpic(\$newslist)";
		$parsestr .= '<?php $'.$result.'["url"]='.$url.'; $'.$result.'["spic"]='.$spic.'; ?>';
        $parsestr .= $content;//解析在article标签中的内容
        $parsestr .= '<?php endforeach;else?>';
		$parsestr .='<?php echo "'.$empty.'";?>';
        return  $parsestr;
   }

   
   
   //带分页的内容查询标签
   public function tagList($tag,$content) {
        $result= !empty($tag['result'])?$tag['result']: 'list';
		$map = " class_id in(\".\\app\\admin\\service\\Cms\\SiteService::getSubClassId(\$classid).\") and status =1 ";
        $map.=($tag['sqlstr'])?" and {$tag['sqlstr']} ":"";
        $sql ="db('content')->";
		$sql.=($tag['field'])?"field('content_id,title,pic,jumpurl,create_time,class_id,{$tag['field']}')->":"field('content_id,title,pic,jumpurl,create_time')->";
		$sql.="where(\"{$map}\")->";
        $sql.=($tag['order'])?"order('{$tag['order']}')->":"order('sortid desc,content_id desc')->";
		if(empty($tag['num'])){
			$tag['num'] = 20;
		}
        $sql.=($tag['num'])?'limit(($p-1)*'.$tag['num'].','.$tag['num'].')->':"";
		$sql.=($tag['cache'])?"cache(true,{$tag['cache']})->":"";
        $sql.="select()->toArray()";
        $parsestr  = '<?php $_result=htmlOutList('.$sql.',false);';
		$parsestr .= "\$count=db('content')->where(\"{$map}\")->count();";
		$url_type = config('xhadmin.url_type') ? config('xhadmin.url_type') : 1;
		if($url_type == 1){
			$parsestr .=  '$Page=new \org\Page($count,'.$tag['num'].',["class_id"=>$classid]);';
		}else{
			//此处的参数p很有技巧 传入当前的页码 静态化的时候获取不到当前页码 必须从这里传入
			//静态化分页的真实落地路径是 filepath/N/filename，因此把「目录+文件名」整体作为参数拼进运行时代码
			$parsestr .=  '$Page=new \org\PageHtml($count,'.$tag['num'].',"/".trim((string)$info["filepath"],"/")."/".$info["filename"],$p);';
		}
		
		$parsestr .=  '$showpage=$Page->show();';
        $parsestr .= 'foreach($_result as $key=>$'.$result.'):?>';
		$url = "getListUrl(\$list)";
		$spic = "getSpic(\$list)";
		$parsestr .= '<?php $'.$result.'["url"]='.$url.'; $'.$result.'["spic"]='.$spic.'; ?>';
        $parsestr .= $content;//解析在article标签中的内容
        $parsestr .= '<?php endforeach?>';
        return  $parsestr;
   }

   
    //带分页的万能查询标签
   public function tagPage($tag,$content) {
		$map = '';
        $result= !empty($tag['result'])?$tag['result']: 'page';
        $map.=($tag['sqlstr'])?" {$tag['sqlstr']} ":"1=1";
        $sql ="db('{$tag['table']}')->";
		$sql.="where(\"{$map}\")->";
        $sql.=($tag['field'])?"field('{$tag['field']}')->":"";
        $sql.=($tag['order'])?"order('{$tag['order']}')->":"";
		if(empty($tag['num'])){
			$tag['num'] = 20;
		}
        $sql.=($tag['num'])?"limit((input('param.p',1,'intval')-1)*{$tag['num']},{$tag['num']})->":"";
		$sql.=($tag['cache'])?"cache(true,{$tag['cache']})->":"";
        $sql.="select()->toArray()";
        $parsestr  = '<?php $_result=htmlOutList('.$sql.',false);';
		$parsestr .= "\$count=db('{$tag['table']}')->where(\"{$map}\")->count();";
		$parsestr .=  '$Page=new \org\Page($count,'.$tag['num'].',["class_id"=>input("param.class_id")]);';
		$parsestr .=  '$showpage=$Page->show();';
        $parsestr .= 'foreach($_result as $key=>$'.$result.'):?>';
        $parsestr .= $content;//解析在article标签中的内容
        $parsestr .= '<?php endforeach?>';
        return  $parsestr;
   }
   
   //定义查询数据库标签（碎片）
   // id 支持两种写法：{sig id="3" /}（固定 id）与 {sig id="$copyright_id" /}（运行时变量，老包页脚即此用法）
   // 碎片不存在或内容为空时输出空串，不产生 "Trying to access array offset on null" 级 Warning
   public function tagSig($tag,$content) {
        $result= !empty($tag['result'])?$tag['result']: 'sig';
        $idv   = isset($tag['id']) ? trim((string)$tag['id']) : '';
        if($idv !== '' && $idv[0] === '$'){
            $idExpr = $idv;				// 变量形式，交给运行时求值
        }else{
            $idExpr = (string)(int)$idv;	// 固定 id；空值统一按 0 处理（= 不渲染）
        }
        $field = (isset($tag['field']) && $tag['field'] !== '') ? $tag['field'] : 'content,pic';
        $cache = !empty($tag['cache']) ? 'cache(true,'.(int)$tag['cache'].')->' : '';

        $parsestr  = '<?php ';
        $parsestr .= '$'.$result.' = ('.$idExpr.') ? db("frament")->field("'.$field.'")->where("frament_id", '.$idExpr.')->'.$cache.'find() : []; ';
        $parsestr .= 'if(empty($'.$result.')){ $'.$result.' = ["content"=>"","pic"=>""]; } ';
        $parsestr .= 'echo html_out((string)$'.$result.'["content"]);';
        $parsestr .= '?>';
        return  $parsestr;
   }

   // 子栏目标签：输出当前栏目的下级栏目
   // 用法：{showsub}<a class="chip" href="{$sub.url}">{$sub.class_name}</a>{/showsub}
   //   classid  省略时取运行时 $classid（DoHtml 已为列表页/详情页赋值）；也可写 $pid 等变量
   //   wrap     外层容器类名，默认 subnav；写 none 则不包裹
   //   empty    无子栏目时的输出文本（默认空 = 整块不渲染）
   public function tagShowsub($tag,$content) {
        $result = !empty($tag['result']) ? $tag['result'] : 'sub';

        $cid = isset($tag['classid']) ? trim((string)$tag['classid']) : '';
        if($cid === ''){
            $cidExpr = '$classid';
        }elseif($cid[0] === '$'){
            $cidExpr = $cid;
        }else{
            $cidExpr = (string)(int)$cid;
        }

        $field = (isset($tag['field']) && $tag['field'] !== '') ? $tag['field'] : 'class_id,class_name,subtitle,pic,filepath,filename,jumpurl';
        $order = (isset($tag['order']) && $tag['order'] !== '') ? $tag['order'] : 'sortid asc,class_id asc';
        $num   = !empty($tag['num']) ? 'limit('.(int)$tag['num'].')->' : '';
        $cache = !empty($tag['cache']) ? 'cache(true,'.(int)$tag['cache'].')->' : '';
        $empty = isset($tag['empty']) ? addslashes((string)$tag['empty']) : '';
        $wrap  = isset($tag['wrap']) ? trim((string)$tag['wrap']) : 'subnav';

        $sql = "db('catagory')->field('{$field}')->where('pid', {$cidExpr})->where('status', 1)->order('{$order}')->{$num}{$cache}select()->toArray()";

        $parsestr  = '<?php $_showsub=htmlOutList('.$sql.',false); ?>';
        $parsestr .= '<?php if($_showsub): ?>';
        if($wrap !== '' && $wrap !== 'none'){
            $parsestr .= '<div class="'.$wrap.'">';
        }
        $parsestr .= '<?php foreach($_showsub as $key=>$'.$result.'): ?>';
        $parsestr .= '<?php $'.$result.'["url"]=U($'.$result.'["class_id"]); $'.$result.'["subdata"]=db("catagory")->where("pid",$'.$result.'["class_id"])->count(); ?>';
        $parsestr .= $content;
        $parsestr .= '<?php endforeach; ?>';
        if($wrap !== '' && $wrap !== 'none'){
            $parsestr .= '</div>';
        }
        $parsestr .= '<?php else: echo "'.$empty.'"; endif; ?>';
        return  $parsestr;
   }

	
}
?>