Vue.component('Add', {
    template: `
		<el-dialog title="添加" width="900px" class="icon-dialog" :visible.sync="show" @open="open" :before-close="closeForm" append-to-body>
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
					<el-form-item label="用户">
						<el-select   style="width:150px" v-model="searchData.user_id" filterable clearable placeholder="请选择">
							<el-option v-for="(item,i) in user_id" :key="i" :label="item.key" :value="item.val"></el-option>
						</el-select>
					</el-form-item>
					<search-tool :search_data.sync="searchData" @refesh_list="index"></search-tool>
				</el-form>
			</div>
			<el-form :size="size" ref="form" :model="form" :rules="rules" :label-width=" ismobile()?'90px':'16%'">
				<el-row >
					<el-col :span="24">
						<el-table :row-class-name="rowClass" @selection-change="selection" @row-click="handleRowClick" row-key="sucai_id" :header-cell-style="{ background: '#eef1f6', color: '#606266' }" @sort-change='sortChange' v-loading="loading" ref="multipleTable" border class="eltable" :data="list" style="width: 100%">
				
				            <el-table-column align="center" type="selection" width="50"></el-table-column>
				            <el-table-column align="center" type='' property="sucai_id" label="编号" width="60">
				            </el-table-column>
				            <el-table-column align="center" property="sucai_content" label="内容" show-overflow-tooltip>
				            </el-table-column>
				            <el-table-column align="center" property="sucaitype.sucai_type_name" width="80px" label="素材类型" show-overflow-tooltip>
				            </el-table-column>
				            <el-table-column align="center"  property="sucai_cat_id"  label="素材分类" show-overflow-tooltip width="100px">
								<template slot-scope="scope">
									<div v-if="scope.row.sucai_cat_id" style="display: flex;align-items: center;justify-content: center;flex-wrap: wrap;" v-html="formatTabStr(String(scope.row.sucai_cat_id),catList)">
						
									</div>
								</template>
							</el-table-column>
				            <el-table-column align="center" property="is_top" width="120px" label="发布用户" show-overflow-tooltip>
				                <template slot-scope="scope">
				                    {{scope.row.user?scope.row.user.nickname:'已删除'}}
				                </template>
				            </el-table-column>
				            <el-table-column align="center"  property="sucai_price" width="80px" label="价格" show-overflow-tooltip>
							</el-table-column>		
				        </el-table>
				        <Page :total="page_data.total" :page.sync="page_data.page" :limit.sync="page_data.limit" @pagination="index" />
					</el-col>
				</el-row>
			</el-form>
			<div slot="footer" class="dialog-footer">
				<el-button :size="size" :loading="loading" type="primary" @click="submit" >
					<span v-if="!loading">确 定</span>
					<span v-else>提 交 中...</span>
				</el-button>
				<el-button :size="size" @click="closeForm">取 消</el-button>
			</div>
		</el-dialog>
	`,
    components: {},
    props: {
        show: {
            type: Boolean,
            default: false
        },
        size: {
            type: String,
            default: 'small'
        },
    },
    data() {
        return {
            form: {
                sucai_topic_id: '',
                sucai_id: '',
                sucai_topic_id: '',
            },
            loading: false,
			page_data: {
				limit: 10,
				page: 1,
				total:20,
			},
			order:'',
			sort:'',
			ids: [],
			single:true,
			multiple:true,
			search_visible:true,
			searchData:{},
			list: [],
			sucai_type_id: [],
			sucai_cat_id: [],
			user_id: [],
            rules: {},
			catList:[]
        }
    },
    mounted(){
		this.index()
	},
    methods: {
    	index(){
			let param = {limit:this.page_data.limit,page:this.page_data.page,order:this.order,sort:this.sort,sucai_status:1}
			Object.assign(param, this.searchData,this.urlobj)
			this.loading = true
			axios.post(base_url + '/Sucai/index',param).then(res => {
				if(res.data.status == 200){
					this.catList = res.data.catList.map(item=>{
						return {"val":item.sucai_cat_id,"key":item.sucai_cat_name};
					})
					this.list = res.data.data.data
					this.page_data.total = res.data.data.total
					this.loading = false
					if(this.page_data.page == 1){
						this.sucai_type_id = res.data.sql_field_data.sucai_type_ids
						this.sucai_cat_id = res.data.sql_field_data.sucai_cat_ids
						this.user_id = res.data.sql_field_data.user_ids
					}
				}else{
					this.$message.error(res.data.msg);
				}
			})
		},
        open() {
            const myURL = new URL(window.location.href)
            const urlobj = param2Obj(myURL.href)
            this.form.sucai_topic_id = urlobj.sucai_topic_id
        },
        submit() {
        	const myURL = new URL(window.location.href)
            const urlobj = param2Obj(myURL.href)
            this.form.sucai_topic_id = urlobj.sucai_topic_id
        	let json = {
        		idx:this.ids.join(","),
        		sucai_topic_id:this.form.sucai_topic_id
        	}
            this.loading = true
            axios.post(base_url + '/TopicSucai/batchAdd', json).then(res => {
                if (res.data.status == 200) {
                    this.$message({ message: res.data.msg, type: 'success' })
                    this.$emit('refesh_list')
                    this.closeForm()
                } else {
                    this.loading = false
                    this.$message.error(res.data.msg)
                }
            }).catch(() => {
                this.loading = false
            })
        },
        closeForm() {
            this.$emit('update:show', false)
            this.loading = false
            if (this.$refs['form'] !== undefined) {
                this.$refs['form'].resetFields()
            }
        },
        selection(selection) {
			this.ids = selection.map(item => item.sucai_id)
			this.single = selection.length != 1
			this.multiple = !selection.length
		},
		handleRowClick(row, rowIndex,event){
			if(event.target.className !== 'el-input__inner'){
				this.$refs.multipleTable.toggleRowSelection(row)
			}
		},
		rowClass ({ row, rowIndex }) {
			for(let i=0;i<this.ids.length;i++) {
				if (row.sucai_id === this.ids[i]) {
					return 'rowLight'
				}
			}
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
		/** 转换菜单数据结构 */
		normalizer(node) {
			if (node.children && !node.children.length) {
				delete node.children
			}
			return {
				id: node.val,
				label: node.key,
				children: node.children
			}
		}
    }
})