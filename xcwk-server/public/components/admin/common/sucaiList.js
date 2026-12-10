Vue.component('Sucailist', {
    template: `
		<el-dialog title="选择素材" width="1000px" class="icon-dialog" :visible.sync="show" @open="open" :before-close="closeDialog" append-to-body>
			<el-card shadow="never" style="min-height:650px;">
                <div v-if="search_visible" id="search" class="search">
                    <el-form ref="form" size="small" :model="searchData" inline>
                        <el-form-item label="内容">
                            <el-input id="sucai_content" v-model="searchData.sucai_content"  style="width:150px;" placeholder="请输入内容"></el-input>
                        </el-form-item>
                        <el-form-item label="类型">
                            <el-select   style="width:100px" v-model="searchData.sucai_type_id" filterable clearable placeholder="请选择">
                                <el-option v-for="(item,i) in sucai_type_id" :key="i" :label="item.key" :value="item.val"></el-option>
                            </el-select>
                        </el-form-item>
                    
                        <el-form-item label="上架">
                            <el-select style="width:100px" v-model="searchData.sucai_status" filterable clearable placeholder="请选择">
                                <el-option key="0" label="上架" value="1"></el-option>
                                <el-option key="1" label="下架" value="0"></el-option>
                            </el-select>
                        </el-form-item>
                        <el-form-item label="置顶">
                            <el-select style="width:100px" v-model="searchData.is_top" filterable clearable placeholder="请选择">
                                <el-option key="0" label="开启" value="1"></el-option>
                                <el-option key="1" label="关闭" value="0"></el-option>
                            </el-select>
                        </el-form-item>                    
                        <search-tool :search_data.sync="searchData" :is_clear.sync="is_clear" @refesh_list="index"></search-tool>
                    </el-form>
                </div>
                <el-table :row-class-name="rowClass" @selection-change="selection"  @row-click="handleRowClick"  row-key="sucai_id"  :header-cell-style="{ background: '#eef1f6', color: '#606266' }" @sort-change='sortChange' v-loading="loading"  ref="multipleTable" border class="eltable" :data="list"  style="width: 100%">
                    <el-table-column align="center" type="selection" width="50"></el-table-column>
                    <el-table-column align="center" type = '' property="sucai_id"  label="编号"  width="60">
                    </el-table-column>
                    <el-table-column align="left"  property="sucai_content"  label="内容" show-overflow-tooltip>
                    </el-table-column>
                    <el-table-column align="center"  property="sucaitype.sucai_type_name" width="80px" label="素材类型" show-overflow-tooltip>
                    </el-table-column>
                    <el-table-column align="center"  property="sucai_cat_id"  label="素材分类" show-overflow-tooltip width="100px">
                        <template slot-scope="scope">
                            <div v-if="scope.row.sucai_cat_id" style="display: flex;align-items: center;justify-content: center;flex-wrap: wrap;" v-html="formatTabStr(scope.row.sucai_cat_id,catList)">
        
                            </div>
                        </template>
                    </el-table-column>
                    <el-table-column align="center"  property="is_top" width="120px" label="发布用户" show-overflow-tooltip>
                        <template slot-scope="scope">
                            {{scope.row.user?scope.row.user.nickname:'已删除'}}
                        </template>
                    </el-table-column>
                    <el-table-column align="center"  property="is_top" width="80px" label="置顶" show-overflow-tooltip>
                        <template slot-scope="scope">
                            <el-switch @change="updateExt(scope.row,'is_top')" :active-value="1" :inactive-value="0" v-model="scope.row.is_top"></el-switch>
                        </template>
                    </el-table-column>
                    <el-table-column align="center"  property="sucai_status" width="80px" label="状态" show-overflow-tooltip>
                        <template slot-scope="scope">
                            <el-switch @change="updateExt(scope.row,'sucai_status')" :active-value="1" :inactive-value="0" v-model="scope.row.sucai_status"></el-switch>
                        </template>
                    </el-table-column>
                    <el-table-column align="center"  property="sucai_price" width="80px" label="价格" show-overflow-tooltip>
                    </el-table-column>
                </el-table>
                <Page :total="page_data.total" :page.sync="page_data.page" :limit.sync="page_data.limit" @pagination="index" />
            </el-card>
			<div slot="footer" class="dialog-footer">
				<el-button :size="size" :loading="loading" type="primary" @click="submit" >
					<span v-if="!loading">确 定</span>
					<span v-else>提 交 中...</span>
				</el-button>
				<el-button :size="size" @click="closeDialog">取 消</el-button>
			</div>
		</el-dialog>
	`
    ,
    components:{
    },
    props: {
        show: {
            type: Boolean,
            default: false
        },
        size: {
            type: String,
            default: 'small'
        },
        sucaiids:{
            type:Array,
            default:[]
        }
    },
    watch:{
        show(val){
            if(val){

            }
        },
        sucaiids(val){
            if(val.length>0){
                this.ids = val;
                console.log(this.ids)
            }
        }
    }
    ,
    data(){
        return {
            searchData:{},
            loading:false,
            rules: {
            },
            page_data: {
                limit: 20,
                page: 1,
                total:20,
            },
            order:'',
            sort:'',
            ids: [],
            single:true,
            multiple:true,
            search_visible:true,
            list: [],
            sucai_type_id:null,
            is_clear:false,
            catList:[],
        }
    },
    methods: {
        submit(){
            this.$emit('update:sucaiids', this.ids);
            this.$emit('update:show', false)
        },
        closeDialog(){
            this.$emit('update:show', false)
        },
        sortChange(val){
            if(val.order == 'descending'){
                this.order= 'desc'
            }
            if(val.order == 'ascending'){
                this.order= 'asc'
            }
            this.sort = val.prop
            this.index()
        },
        rowClass ({ row, rowIndex }) {
            for(let i=0;i<this.ids.length;i++) {
                if (row.sucai_id === this.ids[i]) {
                    return 'rowLight'
                }
            }
        },
        selection(selection) {
            if(this.ids.length>3){
                this.$message.info("最多选择3个推荐素材");
                return;
            }
            this.ids = selection.map(item => item.sucai_id)
            this.single = selection.length != 1
            this.multiple = !selection.length
            console.log(this.ids);
        },
        handleRowClick(row, rowIndex,event){
            if(event.target.className !== 'el-input__inner'){
                this.$refs.multipleTable.toggleRowSelection(row)
            }
        },
        index(){
            let param = {limit:this.page_data.limit,page:this.page_data.page,order:this.order,sort:this.sort}
            Object.assign(param, this.searchData,this.urlobj)
            this.loading = true
            axios.post(base_url + '/Sucai/index',param).then(res => {
                if(res.data.status == 200){
                    this.list = res.data.data.data
                    this.catList = res.data.catList.map(item=>{
                        return {"val":item.sucai_cat_id,"key":item.sucai_cat_name};
                    })
                    this.page_data.total = res.data.data.total
                    this.loading = false
                    if(this.page_data.page == 1){
                        this.sucai_type_id = res.data.sql_field_data.sucai_type_ids
                    }
                }else{
                    this.$message.error(res.data.msg);
                }
            })
        },
        open(){
            this.index()
        }
    }
})
