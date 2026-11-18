(global.webpackJsonp = global.webpackJsonp || []).push([ [ "uni_modules/uview-ui/components/u-tag/u-tag" ], {
    "02b6": function(n, t, o) {
        var e = o("7f61");
        o.n(e).a;
    },
    1956: function(n, t, o) {
        o.d(t, "b", function() {
            return i;
        }), o.d(t, "c", function() {
            return u;
        }), o.d(t, "a", function() {
            return e;
        });
        var e = {
            uTransition: function() {
                return Promise.all([ o.e("common/vendor"), o.e("uni_modules/uview-ui/components/u-transition/u-transition") ]).then(o.bind(null, "3b14"));
            },
            uIcon: function() {
                return Promise.all([ o.e("common/vendor"), o.e("uni_modules/uview-ui/components/u-icon/u-icon") ]).then(o.bind(null, "ad84"));
            }
        }, i = function() {
            var n = this, t = (n.$createElement, n._self._c, n.__get_style([ {
                marginRight: n.closable ? "10px" : 0,
                marginTop: n.closable ? "10px" : 0
            }, n.style ])), o = n.icon ? n.$u.test.image(n.icon) : null, e = n.icon && o ? n.__get_style([ n.imgStyle ]) : null, i = n.__get_style([ n.textColor ]);
            n.$mp.data = Object.assign({}, {
                $root: {
                    s0: t,
                    g0: o,
                    s1: e,
                    s2: i
                }
            });
        }, u = [];
    },
    4510: function(n, t, o) {
        o.r(t);
        var e = o("1956"), i = o("f04d");
        for (var u in i) [ "default" ].indexOf(u) < 0 && function(n) {
            o.d(t, n, function() {
                return i[n];
            });
        }(u);
        o("02b6");
        var r = o("f0c5"), c = Object(r.a)(i.default, e.b, e.c, !1, null, "41bb1d57", null, !1, e.a, void 0);
        t.default = c.exports;
    },
    "7f61": function(n, t, o) {},
    cde8: function(n, t, o) {
        (function(n) {
            var e = o("4ea4");
            Object.defineProperty(t, "__esModule", {
                value: !0
            }), t.default = void 0;
            var i = e(o("5031")), u = {
                name: "u-tag",
                mixins: [ n.$u.mpMixin, n.$u.mixin, i.default ],
                data: function() {
                    return {};
                },
                computed: {
                    style: function() {
                        var n = {};
                        return this.bgColor && (n.backgroundColor = this.bgColor), this.color && (n.color = this.color), 
                        this.borderColor && (n.borderColor = this.borderColor), n;
                    },
                    textColor: function() {
                        var n = {};
                        return this.color && (n.color = this.color), n;
                    },
                    imgStyle: function() {
                        var n = "large" === this.size ? "17px" : "medium" === this.size ? "15px" : "13px";
                        return {
                            width: n,
                            height: n
                        };
                    },
                    closeSize: function() {
                        return "large" === this.size ? 15 : "medium" === this.size ? 13 : 12;
                    },
                    iconSize: function() {
                        return "large" === this.size ? 21 : "medium" === this.size ? 19 : 16;
                    },
                    elIconColor: function() {
                        return this.iconColor ? this.iconColor : this.plain ? this.type : "#ffffff";
                    }
                },
                methods: {
                    closeHandler: function() {
                        this.$emit("close", this.name);
                    },
                    clickHandler: function() {
                        this.$emit("click", this.name);
                    }
                }
            };
            t.default = u;
        }).call(this, o("543d").default);
    },
    f04d: function(n, t, o) {
        o.r(t);
        var e = o("cde8"), i = o.n(e);
        for (var u in e) [ "default" ].indexOf(u) < 0 && function(n) {
            o.d(t, n, function() {
                return e[n];
            });
        }(u);
        t.default = i.a;
    }
} ]), (global.webpackJsonp = global.webpackJsonp || []).push([ "uni_modules/uview-ui/components/u-tag/u-tag-create-component", {
    "uni_modules/uview-ui/components/u-tag/u-tag-create-component": function(n, t, o) {
        o("543d").createComponent(o("4510"));
    }
}, [ [ "uni_modules/uview-ui/components/u-tag/u-tag-create-component" ] ] ]);