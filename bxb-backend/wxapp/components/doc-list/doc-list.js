(global.webpackJsonp = global.webpackJsonp || []).push([ [ "components/doc-list/doc-list" ], {
    "245d": function(i, e, t) {
        t.d(e, "b", function() {
            return s;
        }), t.d(e, "c", function() {
            return c;
        }), t.d(e, "a", function() {
            return a;
        });
        var a = {
            uIcon: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-icon/u-icon") ]).then(t.bind(null, "ad84"));
            }
        }, s = function() {
            var i = this, e = (i.$createElement, i._self._c, i.__map(i.newSucaiList, function(e, t) {
                return {
                    $orig: i.__get_orig(e),
                    m0: 4 == e.sucai_type_id ? i.getDocIcon(e.sucai_doc) : null,
                    m1: 4 == e.sucai_type_id ? i.getDocIcon(e.sucai_doc) : null,
                    m2: 4 == e.sucai_type_id ? i.getDocIcon(e.sucai_doc) : null,
                    m3: 1 != i.is_show_price || e.vip_id || "ios" == i.platform || 0 == e.sucai_price ? null : i.moneyFormatter(e.sucai_price),
                    m4: 1 != i.is_show_price || e.vip_id || "ios" == i.platform || 0 == e.sucai_price || 0 == e.sucai_virtual_price || null == e.sucai_virtual_price ? null : i.moneyFormatter(e.sucai_virtual_price),
                    m5: i.formatNumber(e.view_count),
                    m6: i.formatNumber(e.download_count)
                };
            }));
            i.$mp.data = Object.assign({}, {
                $root: {
                    l0: e
                }
            });
        }, c = [];
    },
    3806: function(i, e, t) {
        var a = t("b250");
        t.n(a).a;
    },
    5594: function(i, e, t) {
        t.r(e);
        var a = t("8365"), s = t.n(a);
        for (var c in a) [ "default" ].indexOf(c) < 0 && function(i) {
            t.d(e, i, function() {
                return a[i];
            });
        }(c);
        e.default = s.a;
    },
    8365: function(i, e, t) {
        (function(i) {
            Object.defineProperty(e, "__esModule", {
                value: !0
            }), e.default = void 0;
            var t = {
                name: "simple-list",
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
                            this.newSucaiList = JSON.parse(JSON.stringify(i)), "" == this.sucai_cover && this.getMiniConfig();
                            for (var e = 0; e < this.newSucaiList.length; e++) if (null != this.newSucaiList[e].sucai_images && "" != this.newSucaiList[e].sucai_images && "null" != this.newSucaiList[e].sucai_images) 0 == this.newSucaiList[e].sucai_images.indexOf("[{") ? (this.newSucaiList[e].sucai_images = JSON.parse(this.newSucaiList[e].sucai_images), 
                            this.newSucaiList[e].sucai_images = this.newSucaiList[e].sucai_images.length > 0 ? this.newSucaiList[e].sucai_images[0].url : this.sucai_cover) : this.newSucaiList[e].sucai_images = this.sucai_cover; else if (4 == this.newSucaiList[e].sucai_type_id && 1 == this.doc_preview) {
                                var t = this.newSucaiList[e].sucai_doc.substr(0, this.newSucaiList[e].sucai_doc.lastIndexOf(".")) + "/";
                                "xls" == this.getFileExt(this.newSucaiList[e].sucai_doc) || "xlsx" == this.getFileExt(this.newSucaiList[e].sucai_doc) ? this.newSucaiList[e].sucai_images = t + "1-1.jpg" : this.newSucaiList[e].sucai_images = t + "1.jpg";
                            } else this.newSucaiList[e].sucai_images = this.sucai_cover;
                        },
                        immediate: !0
                    }
                },
                data: function() {
                    return {
                        is_show_price: 1,
                        sucai_cover: "",
                        doc_preview: 0,
                        detail_template: 2,
                        newSucaiList: []
                    };
                },
                methods: {
                    getMiniConfig: function() {
                        var i = this;
                        null != i.miniprogramConfig && i.miniprogramConfig.forEach(function(e) {
                            "is_show_price" == e.name && (i.is_show_price = e.data), "sucai_cover" == e.name && (i.sucai_cover = e.data), 
                            "doc_preview" == e.name && (i.doc_preview = e.data), "detail_template" == e.name && (i.detail_template = e.data);
                        });
                    },
                    goSucai: function(e) {
                        console.log(this.detail_template), 1 == this.detail_template ? i.navigateTo({
                            url: "/templete/detail/detail-simple?sucai_id=" + e
                        }) : i.navigateTo({
                            url: "/templete/detail/detail-doc?sucai_id=" + e
                        });
                    },
                    gotoUserpage: function(e) {
                        i.navigateTo({
                            url: "/pages/resource/userpage?user_id=" + e
                        });
                    }
                }
            };
            e.default = t;
        }).call(this, t("543d").default);
    },
    a58e: function(i, e, t) {
        t.r(e);
        var a = t("245d"), s = t("5594");
        for (var c in s) [ "default" ].indexOf(c) < 0 && function(i) {
            t.d(e, i, function() {
                return s[i];
            });
        }(c);
        t("3806");
        var n = t("f0c5"), u = Object(n.a)(s.default, a.b, a.c, !1, null, "763f2942", null, !1, a.a, void 0);
        e.default = u.exports;
    },
    b250: function(i, e, t) {}
} ]), (global.webpackJsonp = global.webpackJsonp || []).push([ "components/doc-list/doc-list-create-component", {
    "components/doc-list/doc-list-create-component": function(i, e, t) {
        t("543d").createComponent(t("a58e"));
    }
}, [ [ "components/doc-list/doc-list-create-component" ] ] ]);