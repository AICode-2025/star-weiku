<?php
/* 静态化分页类
 * 原实现按「参数/页码」拼链接，与 Cms\DoHtml 产出的 filepath/N/filename 目录结构不一致，
 * 静态页第二页起会 404；且 $theFirst/$upPage/$downPage/$theEnd 未初始化，PHP8 下
 * 会触发 Warning，TP6 将 Warning 转异常直接打断渲染。此版按静态站真实路径生成链接。
 */
namespace org;

class PageHtml
{
    public $BeforePages = 5;
    public $AfterPages  = 5;
    // 静态模式：/filepath/filename；普通模式：URL 参数前缀
    public $parameter = '';
    public $listRows  = 5;
    public $firstRow;

    protected $totalPages;
    protected $totalRows;
    protected $nowPage;

    protected $config = [
        'first' => '首页',
        'prev'  => '上一页',
        'next'  => '下一页',
        'last'  => '末页',
        'theme' => '%first% %upPage%  %linkPage%  %downPage% %end%',
    ];

    protected $varPage;

    /**
     * @param int    $totalRows 总记录数
     * @param int    $listRows  每页条数
     * @param string $parameter 静态模式：/filepath/filename；普通模式：URL 参数前缀
     * @param int    $nowpage   当前页码（静态化时必须由生成流程传入）
     */
    public function __construct($totalRows, $listRows = '', $parameter = '', $nowpage = 1)
    {
        $this->totalRows = $totalRows;
        $this->parameter = $parameter;
        $this->varPage   = config('VAR_PAGE') ? config('VAR_PAGE') : 'p';

        if (!empty($listRows)) {
            $this->listRows = intval($listRows);
        }

        $this->totalPages = ceil($this->totalRows / $this->listRows);
        $this->nowPage    = intval($nowpage) > 0 ? intval($nowpage) : 1;

        if (!empty($this->totalPages) && $this->nowPage > $this->totalPages) {
            $this->nowPage = $this->totalPages;
        }

        $this->firstRow = $this->listRows * ($this->nowPage - 1);
    }

    public function setConfig($name, $value)
    {
        if (isset($this->config[$name])) {
            $this->config[$name] = $value;
        }
    }

    /** 静态模式把页码插进目录层：/news/list.html → /news/2/list.html */
    private function pageUrl($page)
    {
        $page = intval($page);
        $base = (string) $this->parameter;

        if ($base === '') {
            return '#';
        }

        if (strpos($base, '.html') !== false) {
            if ($page <= 1) {
                return $base;
            }
            $dir  = rtrim(str_replace('\\', '/', dirname($base)), '/');
            $file = basename($base);
            return $dir . '/' . $page . '/' . $file;
        }

        return $page <= 1 ? $base : $base . '/' . $page;
    }

    public function show()
    {
        if (0 == $this->totalRows || empty($this->totalPages)) {
            return '';
        }

        // PHP8：未初始化变量参与 .= 会 Warning，先全部初始化
        $theFirst = '';
        $upPage   = '';
        $downPage = '';
        $theEnd   = '';
        $linkPage = '';

        $upRow     = $this->nowPage - 1;
        $downRow   = $this->nowPage + 1;
        $theEndRow = $this->totalPages;
        $total     = intval($this->totalPages);

        if ($upRow > 0) {
            $theFirst = "<li><a href='" . $this->pageUrl(1) . "'>" . $this->config['first'] . "</a></li>";
            $upPage   = "<li><a href='" . $this->pageUrl($upRow) . "'>" . $this->config['prev'] . "</a></li>";
        } else {
            $theFirst = "<li class='disabled'><a href='#'>" . $this->config['first'] . "</a></li>";
            $upPage   = "<li class='disabled'><a href='#'>" . $this->config['prev'] . "</a></li>";
        }

        if ($downRow <= $this->totalPages) {
            $downPage = "<li><a href='" . $this->pageUrl($downRow) . "'>" . $this->config['next'] . "</a></li>";
            $theEnd   = "<li><a href='" . $this->pageUrl($theEndRow) . "'>" . $this->config['last'] . "</a></li>";
        } else {
            $downPage = "<li class='disabled'><a href='#'>" . $this->config['next'] . "</a></li>";
            $theEnd   = "<li class='disabled'><a href='#'>" . $this->config['last'] . "</a></li>";
        }

        $start = max(1, $this->nowPage - $this->BeforePages);
        $stop  = min($total, $this->nowPage + $this->AfterPages);

        for ($i = $start; $i <= $stop; $i++) {
            if ($i === $this->nowPage) {
                if ($total != 1) {
                    $linkPage .= "<li class='active'><a href='#'>{$i}</a></li>";
                }
            } else {
                $linkPage .= "<li><a href='" . $this->pageUrl($i) . "'>{$i}</a></li>";
            }
        }

        return str_replace(
            ['%nowPage%', '%totalRow%', '%totalPage%', '%upPage%', '%downPage%', '%first%', '%linkPage%', '%end%'],
            [$this->nowPage, $this->totalRows, $this->totalPages, $upPage, $downPage, $theFirst, $linkPage, $theEnd],
            $this->config['theme']
        );
    }
}
