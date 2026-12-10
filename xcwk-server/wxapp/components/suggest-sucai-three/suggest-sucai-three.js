(global.webpackJsonp = global.webpackJsonp || []).push([ [ "components/suggest-sucai-three/suggest-sucai-three" ], {
    "858f": function(e, i, t) {
        t.d(i, "b", function() {
            return a;
        }), t.d(i, "c", function() {
            return s;
        }), t.d(i, "a", function() {});
        var a = function() {
            this.$createElement;
            this._self._c;
        }, s = [];
    },
    cdac: function(e, i, t) {
        (function(e) {
            Object.defineProperty(i, "__esModule", {
                value: !0
            }), i.default = void 0;
            var a = t("b7d6"), s = {
                name: "suggest-sucai-three",
                props: {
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
                data: function() {
                    return {
                        sucaiList: [],
                        is_show_price: 1,
                        sucai_cover: "",
                        detail_template: 1,
                        doc_preview: 0
                    };
                },
                created: function() {
                    this.getMiniConfig();
                },
                methods: {
                    getMiniConfig: function() {
                        var e = this, i = this;
                        null != i.miniprogramConfig && (i.miniprogramConfig.forEach(function(e) {
                            "is_show_price" == e.name && (i.is_show_price = e.data), "sucai_cover" == e.name && (i.sucai_cover = e.data), 
                            "detail_template" == e.name && (i.detail_template = e.data), "doc_preview" == e.name && (i.doc_preview = e.data);
                        }), (0, a.getIndexSuggestSucaiList)({
                            type: 1
                        }).then(function(i) {
                            e.sucaiList = i;
                            for (var t = 0; t < e.sucaiList.length; t++) if (null != e.sucaiList[t].sucai_images && "" != e.sucaiList[t].sucai_images && "null" != e.sucaiList[t].sucai_images) 0 == e.sucaiList[t].sucai_images.indexOf("[{") ? (e.sucaiList[t].sucai_images = JSON.parse(e.sucaiList[t].sucai_images), 
                            e.sucaiList[t].sucai_images = e.sucaiList[t].sucai_images.length > 0 ? e.sucaiList[t].sucai_images[0].url : e.sucai_cover) : e.sucaiList[t].sucai_images = e.sucai_cover; else if (4 == e.sucaiList[t].sucai_type_id && 1 == e.doc_preview) {
                                var a = e.sucaiList[t].sucai_doc.substr(0, e.sucaiList[t].sucai_doc.lastIndexOf(".")) + "/";
                                "xls" == e.getFileExt(e.sucaiList[t].sucai_doc) || "xlsx" == e.getFileExt(e.sucaiList[t].sucai_doc) ? e.sucaiList[t].sucai_images = a + "1-1.jpg" : e.sucaiList[t].sucai_images = a + "1.jpg";
                            } else e.sucaiList[t].sucai_images = e.sucai_cover;
                        }));
                    },
                    goSucai: function(i) {
                        1 == this.detail_template ? e.navigateTo({
                            url: "/templete/detail/detail-simple?sucai_id=" + i
                        }) : e.navigateTo({
                            url: "/templete/detail/detail-doc?sucai_id=" + i
                        });
                    },
                    gotoUserpage: function(i) {
                        e.navigateTo({
                            url: "/pages/resource/userpage?user_id=" + i
                        });
                    }
                }
            };
            i.default = s;
        }).call(this, t("543d").default);
    },
    d495: function(e, i, t) {},
    d843: function(e, i, t) {
        t.r(i);
        var a = t("cdac"), s = t.n(a);
        for (var c in a) [ "default" ].indexOf(c) < 0 && function(e) {
            t.d(i, e, function() {
                return a[e];
            });
        }(c);
        i.default = s.a;
    },
    dcec: function(e, i, t) {
        t.r(i);
        var a = t("858f"), s = t("d843");
        for (var c in s) [ "default" ].indexOf(c) < 0 && function(e) {
            t.d(i, e, function() {
                return s[e];
            });
        }(c);
        t("e01d");
        var u = t("f0c5"), n = Object(u.a)(s.default, a.b, a.c, !1, null, "013cad1d", null, !1, a.a, void 0);
        i.default = n.exports;
    },
    e01d: function(e, i, t) {
        var a = t("d495");
        t.n(a).a;
    }
} ]), (global.webpackJsonp = global.webpackJsonp || []).push([ "components/suggest-sucai-three/suggest-sucai-three-create-component", {
    "components/suggest-sucai-three/suggest-sucai-three-create-component": function(e, i, t) {
        t("543d").createComponent(t("dcec"));
    }
}, [ [ "components/suggest-sucai-three/suggest-sucai-three-create-component" ] ] ]);