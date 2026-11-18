(global.webpackJsonp = global.webpackJsonp || []).push([ [ "uni_modules/uview-ui/components/u-link/u-link" ], {
    "12de": function(n, t, e) {
        e.r(t);
        var i = e("a496"), u = e.n(i);
        for (var o in i) [ "default" ].indexOf(o) < 0 && function(n) {
            e.d(t, n, function() {
                return i[n];
            });
        }(o);
        t.default = u.a;
    },
    "5f30": function(n, t, e) {
        e.d(t, "b", function() {
            return i;
        }), e.d(t, "c", function() {
            return u;
        }), e.d(t, "a", function() {});
        var i = function() {
            this.$createElement;
            var n = (this._self._c, this.__get_style([ this.linkStyle, this.$u.addStyle(this.customStyle) ]));
            this.$mp.data = Object.assign({}, {
                $root: {
                    s0: n
                }
            });
        }, u = [];
    },
    "5f7b": function(n, t, e) {
        var i = e("6e82");
        e.n(i).a;
    },
    "6e82": function(n, t, e) {},
    a496: function(n, t, e) {
        (function(n) {
            var i = e("4ea4");
            Object.defineProperty(t, "__esModule", {
                value: !0
            }), t.default = void 0;
            var u = i(e("d963")), o = {
                name: "u-link",
                mixins: [ n.$u.mpMixin, n.$u.mixin, u.default ],
                computed: {
                    linkStyle: function() {
                        return {
                            color: this.color,
                            fontSize: n.$u.addUnit(this.fontSize),
                            lineHeight: n.$u.addUnit(n.$u.getPx(this.fontSize) + 2),
                            textDecoration: this.underLine ? "underline" : "none"
                        };
                    }
                },
                methods: {
                    openLink: function() {
                        var t = this;
                        n.setClipboardData({
                            data: this.href,
                            success: function() {
                                n.hideToast(), t.$nextTick(function() {
                                    n.$u.toast(t.mpTips);
                                });
                            }
                        }), this.$emit("click");
                    }
                }
            };
            t.default = o;
        }).call(this, e("543d").default);
    },
    a9c7: function(n, t, e) {
        e.r(t);
        var i = e("5f30"), u = e("12de");
        for (var o in u) [ "default" ].indexOf(o) < 0 && function(n) {
            e.d(t, n, function() {
                return u[n];
            });
        }(o);
        e("5f7b");
        var a = e("f0c5"), c = Object(a.a)(u.default, i.b, i.c, !1, null, "0f0cb6d2", null, !1, i.a, void 0);
        t.default = c.exports;
    }
} ]), (global.webpackJsonp = global.webpackJsonp || []).push([ "uni_modules/uview-ui/components/u-link/u-link-create-component", {
    "uni_modules/uview-ui/components/u-link/u-link-create-component": function(n, t, e) {
        e("543d").createComponent(e("a9c7"));
    }
}, [ [ "uni_modules/uview-ui/components/u-link/u-link-create-component" ] ] ]);