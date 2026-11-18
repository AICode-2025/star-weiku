(global.webpackJsonp = global.webpackJsonp || []).push([ [ "uni_modules/uview-ui/components/u-badge/u-badge" ], {
    "602a": function(e, t, u) {
        var n = u("f6c8"), o = u.n(n);
        o.a;
    },
    9469: function(e, t, u) {
        u.r(t);
        var n = u("a3ff"), o = u("fdc0");
        for (var a in o) [ "default" ].indexOf(a) < 0 && function(e) {
            u.d(t, e, function() {
                return o[e];
            });
        }(a);
        u("602a");
        var i = u("f0c5"), r = Object(i.a)(o.default, n.b, n.c, !1, null, "361197e0", null, !1, n.a, void 0);
        t.default = r.exports;
    },
    "9f3e": function(e, t, u) {
        (function(e) {
            var n = u("4ea4");
            Object.defineProperty(t, "__esModule", {
                value: !0
            }), t.default = void 0;
            var o = n(u("187f")), a = {
                name: "u-badge",
                mixins: [ e.$u.mpMixin, o.default, e.$u.mixin ],
                computed: {
                    boxStyle: function() {
                        return {};
                    },
                    badgeStyle: function() {
                        var t = {};
                        if (this.color && (t.color = this.color), this.bgColor && !this.inverted && (t.backgroundColor = this.bgColor), 
                        this.absolute && (t.position = "absolute", this.offset.length)) {
                            var u = this.offset[0], n = this.offset[1] || u;
                            t.top = e.$u.addUnit(u), t.right = e.$u.addUnit(n);
                        }
                        return t;
                    },
                    showValue: function() {
                        switch (this.numberType) {
                          case "overflow":
                            return Number(this.value) > Number(this.max) ? this.max + "+" : this.value;

                          case "ellipsis":
                            return Number(this.value) > Number(this.max) ? "..." : this.value;

                          case "limit":
                            return Number(this.value) > 999 ? Number(this.value) >= 9999 ? Math.floor(this.value / 1e4 * 100) / 100 + "w" : Math.floor(this.value / 1e3 * 100) / 100 + "k" : this.value;

                          default:
                            return Number(this.value);
                        }
                    }
                }
            };
            t.default = a;
        }).call(this, u("543d").default);
    },
    a3ff: function(e, t, u) {
        u.d(t, "b", function() {
            return n;
        }), u.d(t, "c", function() {
            return o;
        }), u.d(t, "a", function() {});
        var n = function() {
            var e = this, t = (e.$createElement, e._self._c, e.show && (0 !== Number(e.value) || e.showZero || e.isDot)), u = t ? e.__get_style([ e.$u.addStyle(e.customStyle), e.badgeStyle ]) : null;
            e.$mp.data = Object.assign({}, {
                $root: {
                    m0: t,
                    s0: u
                }
            });
        }, o = [];
    },
    f6c8: function(e, t, u) {},
    fdc0: function(e, t, u) {
        u.r(t);
        var n = u("9f3e"), o = u.n(n);
        for (var a in n) [ "default" ].indexOf(a) < 0 && function(e) {
            u.d(t, e, function() {
                return n[e];
            });
        }(a);
        t.default = o.a;
    }
} ]), (global.webpackJsonp = global.webpackJsonp || []).push([ "uni_modules/uview-ui/components/u-badge/u-badge-create-component", {
    "uni_modules/uview-ui/components/u-badge/u-badge-create-component": function(e, t, u) {
        u("543d").createComponent(u("9469"));
    }
}, [ [ "uni_modules/uview-ui/components/u-badge/u-badge-create-component" ] ] ]);