(global.webpackJsonp = global.webpackJsonp || []).push([ [ "uni_modules/uview-ui/components/u-loadmore/u-loadmore" ], {
    "432a": function(o, n, e) {},
    "5c1c": function(o, n, e) {
        e.d(n, "b", function() {
            return u;
        }), e.d(n, "c", function() {
            return i;
        }), e.d(n, "a", function() {
            return t;
        });
        var t = {
            uLine: function() {
                return Promise.all([ e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-line/u-line") ]).then(e.bind(null, "15db"));
            },
            uLoadingIcon: function() {
                return Promise.all([ e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-loading-icon/u-loading-icon") ]).then(e.bind(null, "ed84"));
            }
        }, u = function() {
            var o = this, n = (o.$createElement, o._self._c, o.__get_style([ o.$u.addStyle(o.customStyle), {
                backgroundColor: o.bgColor,
                marginBottom: o.$u.addUnit(o.marginBottom),
                marginTop: o.$u.addUnit(o.marginTop),
                height: o.$u.addUnit(o.height)
            } ])), e = o.__get_style([ o.loadTextStyle ]);
            o.$mp.data = Object.assign({}, {
                $root: {
                    s0: n,
                    s1: e
                }
            });
        }, i = [];
    },
    6665: function(o, n, e) {
        e.r(n);
        var t = e("5c1c"), u = e("8b4a");
        for (var i in u) [ "default" ].indexOf(i) < 0 && function(o) {
            e.d(n, o, function() {
                return u[o];
            });
        }(i);
        e("e2b7");
        var a = e("f0c5"), d = Object(a.a)(u.default, t.b, t.c, !1, null, "4fd5f1fd", null, !1, t.a, void 0);
        n.default = d.exports;
    },
    "8b4a": function(o, n, e) {
        e.r(n);
        var t = e("b7b7"), u = e.n(t);
        for (var i in t) [ "default" ].indexOf(i) < 0 && function(o) {
            e.d(n, o, function() {
                return t[o];
            });
        }(i);
        n.default = u.a;
    },
    b7b7: function(o, n, e) {
        (function(o) {
            var t = e("4ea4");
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0;
            var u = t(e("b574")), i = {
                name: "u-loadmore",
                mixins: [ o.$u.mpMixin, o.$u.mixin, u.default ],
                data: function() {
                    return {
                        dotText: "●"
                    };
                },
                computed: {
                    loadTextStyle: function() {
                        return {
                            color: this.color,
                            fontSize: o.$u.addUnit(this.fontSize),
                            lineHeight: o.$u.addUnit(this.fontSize),
                            backgroundColor: this.bgColor
                        };
                    },
                    showText: function() {
                        return "loadmore" == this.status ? this.loadmoreText : "loading" == this.status ? this.loadingText : "nomore" == this.status && this.isDot ? this.dotText : this.nomoreText;
                    }
                },
                methods: {
                    loadMore: function() {
                        "loadmore" == this.status && this.$emit("loadmore");
                    }
                }
            };
            n.default = i;
        }).call(this, e("543d").default);
    },
    e2b7: function(o, n, e) {
        var t = e("432a");
        e.n(t).a;
    }
} ]), (global.webpackJsonp = global.webpackJsonp || []).push([ "uni_modules/uview-ui/components/u-loadmore/u-loadmore-create-component", {
    "uni_modules/uview-ui/components/u-loadmore/u-loadmore-create-component": function(o, n, e) {
        e("543d").createComponent(e("6665"));
    }
}, [ [ "uni_modules/uview-ui/components/u-loadmore/u-loadmore-create-component" ] ] ]);