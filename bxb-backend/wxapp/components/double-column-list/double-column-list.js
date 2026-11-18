(global.webpackJsonp = global.webpackJsonp || []).push([ [ "components/double-column-list/double-column-list" ], {
    7240: function(i, e, t) {
        t.d(e, "b", function() {
            return n;
        }), t.d(e, "c", function() {
            return s;
        }), t.d(e, "a", function() {
            return a;
        });
        var a = {
            uIcon: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-icon/u-icon") ]).then(t.bind(null, "ad84"));
            }
        }, n = function() {
            var i = this, e = (i.$createElement, i._self._c, i.__map(i.newSucaiList, function(e, t) {
                return {
                    $orig: i.__get_orig(e),
                    m0: i.formatNumber(e.view_count),
                    f0: e.user ? i._f("subNickname")(e.user.nickname) : null,
                    m1: 1 != i.is_show_price || e.vip_id || "ios" == i.platform || 0 == e.sucai_price ? null : i.moneyFormatter(e.sucai_price),
                    m2: 1 != i.is_show_price || e.vip_id || "ios" == i.platform || 0 == e.sucai_price || 0 == e.sucai_virtual_price || null == e.sucai_virtual_price ? null : i.moneyFormatter(e.sucai_virtual_price)
                };
            }));
            i.$mp.data = Object.assign({}, {
                $root: {
                    l0: e
                }
            });
        }, s = [];
    },
    "769e": function(i, e, t) {
        var a = t("f708");
        t.n(a).a;
    },
    "9aa5": function(i, e, t) {
        t.r(e);
        var a = t("7240"), n = t("b283");
        for (var s in n) [ "default" ].indexOf(s) < 0 && function(i) {
            t.d(e, i, function() {
                return n[i];
            });
        }(s);
        t("769e");
        var u = t("f0c5"), c = Object(u.a)(n.default, a.b, a.c, !1, null, "3a227a98", null, !1, a.a, void 0);
        e.default = c.exports;
    },
    b283: function(i, e, t) {
        t.r(e);
        var a = t("d756"), n = t.n(a);
        for (var s in a) [ "default" ].indexOf(s) < 0 && function(i) {
            t.d(e, i, function() {
                return a[i];
            });
        }(s);
        e.default = n.a;
    },
    d756: function(i, e, t) {
        (function(i) {
            Object.defineProperty(e, "__esModule", {
                value: !0
            }), e.default = void 0;
            var t = {
                name: "double-column-list",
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
                filters: {
                    subNickname: function(i) {
                        return i.length > 8 ? i.substring(0, 8) : i;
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
                        detail_template: 1,
                        newSucaiList: [],
                        doc_preview: 0
                    };
                },
                methods: {
                    getMiniConfig: function() {
                        var i = this;
                        null != i.miniprogramConfig && i.miniprogramConfig.forEach(function(e) {
                            "is_show_price" == e.name && (i.is_show_price = e.data), "sucai_cover" == e.name && (i.sucai_cover = e.data), 
                            "detail_template" == e.name && (i.detail_template = e.data), "doc_preview" == e.name && (i.doc_preview = e.data);
                        });
                    },
                    goSucai: function(e) {
                        1 == this.detail_template ? i.navigateTo({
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
    f708: function(i, e, t) {}
} ]), (global.webpackJsonp = global.webpackJsonp || []).push([ "components/double-column-list/double-column-list-create-component", {
    "components/double-column-list/double-column-list-create-component": function(i, e, t) {
        t("543d").createComponent(t("9aa5"));
    }
}, [ [ "components/double-column-list/double-column-list-create-component" ] ] ]);