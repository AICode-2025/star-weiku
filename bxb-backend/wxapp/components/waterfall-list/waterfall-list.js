(global.webpackJsonp = global.webpackJsonp || []).push([ [ "components/waterfall-list/waterfall-list" ], {
    "14f1": function(i, t, e) {
        var s = e("bf88");
        e.n(s).a;
    },
    "328f": function(i, t, e) {
        e.r(t);
        var s = e("901b"), a = e("a51d");
        for (var c in a) [ "default" ].indexOf(c) < 0 && function(i) {
            e.d(t, i, function() {
                return a[i];
            });
        }(c);
        e("14f1");
        var n = e("f0c5"), u = Object(n.a)(a.default, s.b, s.c, !1, null, "e1a3ac12", null, !1, s.a, void 0);
        t.default = u.exports;
    },
    "901b": function(i, t, e) {
        e.d(t, "b", function() {
            return a;
        }), e.d(t, "c", function() {
            return c;
        }), e.d(t, "a", function() {
            return s;
        });
        var s = {
            customWaterfallsFlow: function() {
                return Promise.all([ e.e("common/vendor"), e.e("components/custom-waterfalls-flow/custom-waterfalls-flow") ]).then(e.bind(null, "ef6c"));
            },
            uIcon: function() {
                return Promise.all([ e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-icon/u-icon") ]).then(e.bind(null, "ad84"));
            }
        }, a = function() {
            this.$createElement;
            this._self._c;
        }, c = [];
    },
    a51d: function(i, t, e) {
        e.r(t);
        var s = e("bba6"), a = e.n(s);
        for (var c in s) [ "default" ].indexOf(c) < 0 && function(i) {
            e.d(t, i, function() {
                return s[i];
            });
        }(c);
        t.default = a.a;
    },
    bba6: function(i, t, e) {
        (function(i) {
            Object.defineProperty(t, "__esModule", {
                value: !0
            }), t.default = void 0;
            var e = {
                name: "waterfall-list",
                props: {
                    sucaiList: {
                        type: Array,
                        default: []
                    },
                    myStyle: {
                        type: Object,
                        default: null
                    },
                    userinfo: {
                        type: Object,
                        default: {}
                    },
                    miniprogramConfig: {
                        type: Object,
                        default: null
                    },
                    platform: {
                        type: String,
                        default: "android"
                    }
                },
                watch: {
                    sucaiList: {
                        handler: function(i) {
                            this.newSucaiList = JSON.parse(JSON.stringify(i)), "" == this.sucai_cover && this.getMiniConfig(), 
                            console.log("newSucaiList", this.newSucaiList);
                            for (var t = 0; t < this.newSucaiList.length; t++) {
                                if (null != this.newSucaiList[t].sucai_images && "" != this.newSucaiList[t].sucai_images && "null" != this.newSucaiList[t].sucai_images) 0 == this.newSucaiList[t].sucai_images.indexOf("[{") ? (this.newSucaiList[t].sucai_images = JSON.parse(this.newSucaiList[t].sucai_images), 
                                this.newSucaiList[t].sucai_images = this.newSucaiList[t].sucai_images.length > 0 ? this.newSucaiList[t].sucai_images[0].url : this.sucai_cover) : this.newSucaiList[t].sucai_images = this.sucai_cover; else if (4 == this.newSucaiList[t].sucai_type_id && 1 == this.doc_preview) {
                                    var e = this.newSucaiList[t].sucai_doc.substr(0, this.newSucaiList[t].sucai_doc.lastIndexOf(".")) + "/";
                                    "xls" == this.getFileExt(this.newSucaiList[t].sucai_doc) || "xlsx" == this.getFileExt(this.newSucaiList[t].sucai_doc) ? this.newSucaiList[t].sucai_images = e + "1-1.jpg" : this.newSucaiList[t].sucai_images = e + "1.jpg";
                                } else this.newSucaiList[t].sucai_images = this.sucai_cover;
                                this.newSucaiList[t].headimg = this.newSucaiList[t].user.headimg, this.newSucaiList[t].user_id = this.newSucaiList[t].user.user_id, 
                                this.newSucaiList[t].nickname = this.subNickname(this.newSucaiList[t].user.nickname), 
                                this.newSucaiList[t].priceColor = this.myStyle.c_price_text_color, this.newSucaiList[t].vipBackcolor = this.myStyle.c_vip_sucai_tag_background, 
                                this.newSucaiList[t].vipColor = this.myStyle.c_vip_sucai_tag_text, this.newSucaiList[t].vipTag = this.myStyle.txt_vip_sucai_tag, 
                                this.newSucaiList[t].is_show_price = this.is_show_price, this.newSucaiList[t].type_name = this.newSucaiList[t].sucaitype.sucai_type_name, 
                                "ios" == this.platform ? 0 != this.newSucaiList[t].sucai_score && null != this.newSucaiList[t].sucai_score ? this.newSucaiList[t].show_price = this.newSucaiList[t].sucai_score + "积分" : this.newSucaiList[t].show_price = "限时免费" : 0 != this.newSucaiList[t].sucai_price && null != this.newSucaiList[t].sucai_price ? this.newSucaiList[t].show_price = "￥" + this.moneyFormatter(this.newSucaiList[t].sucai_price) : 0 != this.newSucaiList[t].sucai_score && null != this.newSucaiList[t].sucai_score ? this.newSucaiList[t].show_price = this.newSucaiList[t].sucai_score + "积分" : this.newSucaiList[t].show_price = "限时免费", 
                                0 != this.newSucaiList[t].sucai_virtual_price && null != this.newSucaiList[t].sucai_virtual_price ? this.newSucaiList[t].sucai_virtual_price = this.moneyFormatter(this.newSucaiList[t].sucai_virtual_price) : this.newSucaiList[t].sucai_virtual_price = null, 
                                this.newSucaiList[t].view_count = this.formatNumber(this.newSucaiList[t].view_count);
                            }
                        },
                        immediate: !0
                    }
                },
                data: function() {
                    return {
                        is_show_price: 1,
                        sucai_cover: "",
                        newSucaiList: [],
                        detail_template: 1,
                        doc_preview: 0
                    };
                },
                methods: {
                    refresh: function() {
                        this.$refs.waterfall.refresh();
                    },
                    subNickname: function(i) {
                        return i.length > 8 ? i.substring(0, 8) : i;
                    },
                    getMiniConfig: function() {
                        var i = this;
                        null != i.miniprogramConfig && i.miniprogramConfig.forEach(function(t) {
                            "is_show_price" == t.name && (i.is_show_price = t.data), "sucai_cover" == t.name && (i.sucai_cover = t.data), 
                            "detail_template" == t.name && (i.detail_template = t.data), "doc_preview" == t.name && (i.doc_preview = t.data);
                        });
                    },
                    goSucai: function(t) {
                        1 == this.detail_template ? i.navigateTo({
                            url: "/templete/detail/detail-simple?sucai_id=" + t
                        }) : i.navigateTo({
                            url: "/templete/detail/detail-doc?sucai_id=" + t
                        });
                    },
                    goSucaiItem: function(t) {
                        1 == this.detail_template ? i.navigateTo({
                            url: "/templete/detail/detail-simple?sucai_id=" + t.sucai_id
                        }) : i.navigateTo({
                            url: "/templete/detail/detail-doc?sucai_id=" + t.sucai_id
                        });
                    },
                    gotoUserpage: function(t) {
                        i.navigateTo({
                            url: "/pages/resource/userpage?user_id=" + t
                        });
                    }
                }
            };
            t.default = e;
        }).call(this, e("543d").default);
    },
    bf88: function(i, t, e) {}
} ]), (global.webpackJsonp = global.webpackJsonp || []).push([ "components/waterfall-list/waterfall-list-create-component", {
    "components/waterfall-list/waterfall-list-create-component": function(i, t, e) {
        e("543d").createComponent(e("328f"));
    }
}, [ [ "components/waterfall-list/waterfall-list-create-component" ] ] ]);