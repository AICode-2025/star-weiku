(global.webpackJsonp = global.webpackJsonp || []).push([ [ "pages/my/intro" ], {
    "2beb": function(n, e, t) {
        (function(n) {
            var e = t("4ea4");
            t("f2e5"), e(t("66fd"));
            var i = e(t("b1d5"));
            wx.__webpack_require_UNI_MP_PLUGIN__ = t, n(i.default);
        }).call(this, t("543d").createPage);
    },
    "347c": function(n, e, t) {
        var i = t("8bed");
        t.n(i).a;
    },
    "8bed": function(n, e, t) {},
    b1d5: function(n, e, t) {
        t.r(e);
        var i = t("eff9"), o = t("b54f");
        for (var a in o) [ "default" ].indexOf(a) < 0 && function(n) {
            t.d(e, n, function() {
                return o[n];
            });
        }(a);
        t("347c");
        var u = t("f0c5"), r = Object(u.a)(o.default, i.b, i.c, !1, null, "4dc8e9af", null, !1, i.a, void 0);
        e.default = r.exports;
    },
    b54f: function(n, e, t) {
        t.r(e);
        var i = t("d23d"), o = t.n(i);
        for (var a in i) [ "default" ].indexOf(a) < 0 && function(n) {
            t.d(e, n, function() {
                return i[n];
            });
        }(a);
        e.default = o.a;
    },
    d23d: function(n, e, t) {
        Object.defineProperty(e, "__esModule", {
            value: !0
        }), e.default = void 0;
        var i = t("b7d6"), o = {
            data: function() {
                return {
                    intro: ""
                };
            },
            onLoad: function() {
                this.init();
            },
            methods: {
                init: function() {
                    var n = this;
                    (0, i.addViewLog)({
                        view_page: "简介页"
                    }), (0, i.getMiniprogramConfig)().then(function(e) {
                        e.data.forEach(function(e) {
                            "mini_intro" == e.name && (n.intro = e.data);
                        });
                    });
                }
            }
        };
        e.default = o;
    },
    eff9: function(n, e, t) {
        t.d(e, "b", function() {
            return o;
        }), t.d(e, "c", function() {
            return a;
        }), t.d(e, "a", function() {
            return i;
        });
        var i = {
            uParse: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-parse/u-parse") ]).then(t.bind(null, "5378"));
            }
        }, o = function() {
            this.$createElement;
            this._self._c;
        }, a = [];
    }
}, [ [ "2beb", "common/runtime", "common/vendor" ] ] ]);