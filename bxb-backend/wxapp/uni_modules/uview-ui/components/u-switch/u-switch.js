(global.webpackJsonp = global.webpackJsonp || []).push([ [ "uni_modules/uview-ui/components/u-switch/u-switch" ], {
    "2b37": function(t, i, e) {},
    "3bb0": function(t, i, e) {
        e.d(i, "b", function() {
            return u;
        }), e.d(i, "c", function() {
            return o;
        }), e.d(i, "a", function() {
            return n;
        });
        var n = {
            uLoadingIcon: function() {
                return Promise.all([ e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-loading-icon/u-loading-icon") ]).then(e.bind(null, "ed84"));
            }
        }, u = function() {
            var t = this, i = (t.$createElement, t._self._c, t.__get_style([ t.switchStyle, t.$u.addStyle(t.customStyle) ])), e = t.__get_style([ t.bgStyle ]), n = t.__get_style([ t.nodeStyle ]);
            t.$mp.data = Object.assign({}, {
                $root: {
                    s0: i,
                    s1: e,
                    s2: n
                }
            });
        }, o = [];
    },
    "50b4": function(t, i, e) {
        e.r(i);
        var n = e("e3b8"), u = e.n(n);
        for (var o in n) [ "default" ].indexOf(o) < 0 && function(t) {
            e.d(i, t, function() {
                return n[t];
            });
        }(o);
        i.default = u.a;
    },
    "6b0f": function(t, i, e) {
        var n = e("2b37");
        e.n(n).a;
    },
    9264: function(t, i, e) {
        e.r(i);
        var n = e("3bb0"), u = e("50b4");
        for (var o in u) [ "default" ].indexOf(o) < 0 && function(t) {
            e.d(i, t, function() {
                return u[t];
            });
        }(o);
        e("6b0f");
        var a = e("f0c5"), c = Object(a.a)(u.default, n.b, n.c, !1, null, "21721208", null, !1, n.a, void 0);
        i.default = c.exports;
    },
    e3b8: function(t, i, e) {
        (function(t) {
            var n = e("4ea4");
            Object.defineProperty(i, "__esModule", {
                value: !0
            }), i.default = void 0;
            var u = n(e("6290")), o = {
                name: "u-switch",
                mixins: [ t.$u.mpMixin, t.$u.mixin, u.default ],
                watch: {
                    value: {
                        immediate: !0,
                        handler: function(i) {
                            i !== this.inactiveValue && i !== this.activeValue && t.$u.error("v-model绑定的值必须为inactiveValue、activeValue二者之一");
                        }
                    }
                },
                data: function() {
                    return {
                        bgColor: "#ffffff"
                    };
                },
                computed: {
                    isActive: function() {
                        return this.value === this.activeValue;
                    },
                    switchStyle: function() {
                        var i = {};
                        return i.width = t.$u.addUnit(2 * this.size + 2), i.height = t.$u.addUnit(Number(this.size) + 2), 
                        this.customInactiveColor && (i.borderColor = "rgba(0, 0, 0, 0)"), i.backgroundColor = this.isActive ? this.activeColor : this.inactiveColor, 
                        i;
                    },
                    nodeStyle: function() {
                        var i = {};
                        i.width = t.$u.addUnit(this.size - this.space), i.height = t.$u.addUnit(this.size - this.space);
                        var e = this.isActive ? t.$u.addUnit(this.space) : t.$u.addUnit(this.size);
                        return i.transform = "translateX(-".concat(e, ")"), i;
                    },
                    bgStyle: function() {
                        var i = {};
                        return i.width = t.$u.addUnit(2 * Number(this.size) - this.size / 2), i.height = t.$u.addUnit(this.size), 
                        i.backgroundColor = this.inactiveColor, i.transform = "scale(".concat(this.isActive ? 0 : 1, ")"), 
                        i;
                    },
                    customInactiveColor: function() {
                        return "#fff" !== this.inactiveColor && "#ffffff" !== this.inactiveColor;
                    }
                },
                methods: {
                    clickHandler: function() {
                        var t = this;
                        if (!this.disabled && !this.loading) {
                            var i = this.isActive ? this.inactiveValue : this.activeValue;
                            this.asyncChange || this.$emit("input", i), this.$nextTick(function() {
                                t.$emit("change", i);
                            });
                        }
                    }
                }
            };
            i.default = o;
        }).call(this, e("543d").default);
    }
} ]), (global.webpackJsonp = global.webpackJsonp || []).push([ "uni_modules/uview-ui/components/u-switch/u-switch-create-component", {
    "uni_modules/uview-ui/components/u-switch/u-switch-create-component": function(t, i, e) {
        e("543d").createComponent(e("9264"));
    }
}, [ [ "uni_modules/uview-ui/components/u-switch/u-switch-create-component" ] ] ]);