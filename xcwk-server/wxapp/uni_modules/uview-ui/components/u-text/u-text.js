(global.webpackJsonp = global.webpackJsonp || []).push([ [ "uni_modules/uview-ui/components/u-text/u-text" ], {
    4814: function(e, n, t) {
        t.d(n, "b", function() {
            return u;
        }), t.d(n, "c", function() {
            return o;
        }), t.d(n, "a", function() {
            return i;
        });
        var i = {
            uIcon: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-icon/u-icon") ]).then(t.bind(null, "ad84"));
            },
            uLink: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-link/u-link") ]).then(t.bind(null, "a9c7"));
            }
        }, u = function() {
            var e = this, n = (e.$createElement, e._self._c, e.show && "price" === e.mode ? e.__get_style([ e.valueStyle ]) : null), t = e.show && e.prefixIcon ? e.$u.addStyle(e.iconStyle) : null, i = e.show && "link" !== e.mode && e.openType && e.isMp ? e.__get_style([ e.valueStyle ]) : null, u = !e.show || "link" === e.mode || e.openType && e.isMp ? null : e.__get_style([ e.valueStyle ]), o = e.show && e.suffixIcon ? e.$u.addStyle(e.iconStyle) : null;
            e.$mp.data = Object.assign({}, {
                $root: {
                    s0: n,
                    g0: t,
                    s1: i,
                    s2: u,
                    g1: o
                }
            });
        }, o = [];
    },
    c7bb: function(e, n, t) {
        t.r(n);
        var i = t("4814"), u = t("faab");
        for (var o in u) [ "default" ].indexOf(o) < 0 && function(e) {
            t.d(n, e, function() {
                return u[e];
            });
        }(o);
        t("ff49");
        var l = t("f0c5"), c = Object(l.a)(u.default, i.b, i.c, !1, null, "6bfb644b", null, !1, i.a, void 0);
        n.default = c.exports;
    },
    d0f3: function(e, n, t) {
        (function(e) {
            var i = t("4ea4");
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0;
            var u = i(t("9807")), o = i(t("bd84")), l = i(t("0c79")), c = i(t("80c2")), a = {
                name: "u--text",
                mixins: [ e.$u.mpMixin, e.$u.mixin, u.default, o.default, l.default, c.default ],
                computed: {
                    valueStyle: function() {
                        var n = {
                            textDecoration: this.decoration,
                            fontWeight: this.bold ? "bold" : "normal",
                            wordWrap: this.wordWrap,
                            fontSize: e.$u.addUnit(this.size)
                        };
                        return !this.type && (n.color = this.color), this.isNvue && this.lines && (n.lines = this.lines), 
                        this.lineHeight && (n.lineHeight = e.$u.addUnit(this.lineHeight)), !this.isNvue && this.block && (n.display = "block"), 
                        e.$u.deepMerge(n, e.$u.addStyle(this.customStyle));
                    },
                    isNvue: function() {
                        return !1;
                    },
                    isMp: function() {
                        return !0;
                    }
                },
                data: function() {
                    return {};
                },
                methods: {
                    clickHandler: function() {
                        this.call && "phone" === this.mode && e.makePhoneCall({
                            phoneNumber: this.text
                        }), this.$emit("click");
                    }
                }
            };
            n.default = a;
        }).call(this, t("543d").default);
    },
    f080: function(e, n, t) {},
    faab: function(e, n, t) {
        t.r(n);
        var i = t("d0f3"), u = t.n(i);
        for (var o in i) [ "default" ].indexOf(o) < 0 && function(e) {
            t.d(n, e, function() {
                return i[e];
            });
        }(o);
        n.default = u.a;
    },
    ff49: function(e, n, t) {
        var i = t("f080");
        t.n(i).a;
    }
} ]), (global.webpackJsonp = global.webpackJsonp || []).push([ "uni_modules/uview-ui/components/u-text/u-text-create-component", {
    "uni_modules/uview-ui/components/u-text/u-text-create-component": function(e, n, t) {
        t("543d").createComponent(t("c7bb"));
    }
}, [ [ "uni_modules/uview-ui/components/u-text/u-text-create-component" ] ] ]);