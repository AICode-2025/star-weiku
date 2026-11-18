(global.webpackJsonp = global.webpackJsonp || []).push([ [ "uni_modules/uview-ui/components/u-gap/u-gap" ], {
    "09fb": function(n, t, e) {
        e.d(t, "b", function() {
            return u;
        }), e.d(t, "c", function() {
            return a;
        }), e.d(t, "a", function() {});
        var u = function() {
            this.$createElement;
            var n = (this._self._c, this.__get_style([ this.gapStyle ]));
            this.$mp.data = Object.assign({}, {
                $root: {
                    s0: n
                }
            });
        }, a = [];
    },
    "0a24": function(n, t, e) {
        e.r(t);
        var u = e("09fb"), a = e("a602");
        for (var o in a) [ "default" ].indexOf(o) < 0 && function(n) {
            e.d(t, n, function() {
                return a[n];
            });
        }(o);
        e("7e4b");
        var i = e("f0c5"), c = Object(i.a)(a.default, u.b, u.c, !1, null, "72836044", null, !1, u.a, void 0);
        t.default = c.exports;
    },
    1446: function(n, t, e) {},
    "7e4b": function(n, t, e) {
        var u = e("1446");
        e.n(u).a;
    },
    a602: function(n, t, e) {
        e.r(t);
        var u = e("f9d5"), a = e.n(u);
        for (var o in u) [ "default" ].indexOf(o) < 0 && function(n) {
            e.d(t, n, function() {
                return u[n];
            });
        }(o);
        t.default = a.a;
    },
    f9d5: function(n, t, e) {
        (function(n) {
            var u = e("4ea4");
            Object.defineProperty(t, "__esModule", {
                value: !0
            }), t.default = void 0;
            var a = u(e("afda")), o = {
                name: "u-gap",
                mixins: [ n.$u.mpMixin, n.$u.mixin, a.default ],
                computed: {
                    gapStyle: function() {
                        var t = {
                            backgroundColor: this.bgColor,
                            height: n.$u.addUnit(this.height),
                            marginTop: n.$u.addUnit(this.marginTop),
                            marginBottom: n.$u.addUnit(this.marginBottom)
                        };
                        return n.$u.deepMerge(t, n.$u.addStyle(this.customStyle));
                    }
                }
            };
            t.default = o;
        }).call(this, e("543d").default);
    }
} ]), (global.webpackJsonp = global.webpackJsonp || []).push([ "uni_modules/uview-ui/components/u-gap/u-gap-create-component", {
    "uni_modules/uview-ui/components/u-gap/u-gap-create-component": function(n, t, e) {
        e("543d").createComponent(e("0a24"));
    }
}, [ [ "uni_modules/uview-ui/components/u-gap/u-gap-create-component" ] ] ]);