Vue.component('Dialogurl', {
	template: `
		<el-dialog title="专题素材" width="1000px" @open="open" class="icon-dialog" :visible.sync="show" :before-close="closeForm" append-to-body>
			<iframe :src="jump" frameborder="0" width="100%" height="600px"></iframe>
		</el-dialog>
	</div>
	`
	,
	props: {
		show: {
			type: Boolean,
			default: true
		},
		size: {
			type: String,
			default: 'mini'
		},
		info: {
			type: Object,
		},
	},
	data() {
		return {
			jump:''
		}
	},
	methods: {
		open(){
			let query = {}
			let path = window.location.pathname;
			let base_url = path.substring(0,path.indexOf("/",1));
			Object.assign(query, {dialogstate:1})
			Object.assign(query, {sucai_topic_id:this.info.sucai_topic_id})
			this.jump = base_url+"/TopicSucai/index?" + param(query)
		},
		closeForm(){
			this.$emit('update:show', false)
		}
	}
})
