(global.webpackJsonp = global.webpackJsonp || []).push([ [ "uni_modules/uview-ui/components/u-safe-bottom/u-safe-bottom" ], {
    "8a3e": function(e, t, n) {},
    "8d6e": function(e, t, n) {
        n.d(t, "b", function() {
            return o;
        }), n.d(t, "c", function() {
            return u;
        }), n.d(t, "a", function() {});
        var o = function() {
            this.$createElement;
            var e = (this._self._c, this.__get_style([ this.style ]));
            this.$mp.data = Object.assign({}, {
                $root: {
                    s0: e
                }
            });
        }, u = [];
    },
    cd87: function(e, t, n) {
        var o = n("8a3e");
        n.n(o).a;
    },
    daf1: function(e, t, n) {
        n.r(t);
        var o = n("ead8"), u = n.n(o);
        for (var a in o) [ "default" ].indexOf(a) < 0 && function(e) {
            n.d(t, e, function() {
                return o[e];
            });
        }(a);
        t.default = u.a;
    },
    e6df: function(e, t, n) {
        n.r(t);
        var o = n("8d6e"), u = n("daf1");
        for (var a in u) [ "default" ].indexOf(a) < 0 && function(e) {
            n.d(t, e, function() {
                return u[e];
            });
        }(a);
        n("cd87");
        var i = n("f0c5"), c = Object(i.a)(u.default, o.b, o.c, !1, null, "01127184", null, !1, o.a, void 0);
        t.default = c.exports;
    },
    ead8: function(e, t, n) {
        (function(e) {
            var o = n("4ea4");
            Object.defineProperty(t, "__esModule", {
                value: !0
            }), t.default = void 0;
            var u = o(n("a47c")), a = {
                name: "u-safe-bottom",
                mixins: [ e.$u.mpMixin, e.$u.mixin, u.default ],
                data: function() {
                    return {
                        safeAreaBottomHeight: 0,
                        isNvue: !1
                    };
                },
                computed: {
                    style: function() {
                        return e.$u.deepMerge({}, e.$u.addStyle(this.customStyle));
                    }
                },
                mounted: function() {}
            };
            t.default = a;
        }).call(this, n("543d").default);
    }
} ]), (global.webpackJsonp = global.webpackJsonp || []).push([ "uni_modules/uview-ui/components/u-safe-bottom/u-safe-bottom-create-component", {
    "uni_modules/uview-ui/components/u-safe-bottom/u-safe-bottom-create-component": function(e, t, n) {
        n("543d").createComponent(n("e6df"));
    }
}, [ [ "uni_modules/uview-ui/components/u-safe-bottom/u-safe-bottom-create-component" ] ] ]);