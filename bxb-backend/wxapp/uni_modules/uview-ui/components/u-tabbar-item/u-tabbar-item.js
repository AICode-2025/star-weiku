(global.webpackJsonp = global.webpackJsonp || []).push([ [ "uni_modules/uview-ui/components/u-tabbar-item/u-tabbar-item" ], {
    "0070": function(t, n, e) {
        e.d(n, "b", function() {
            return i;
        }), e.d(n, "c", function() {
            return u;
        }), e.d(n, "a", function() {
            return a;
        });
        var a = {
            uIcon: function() {
                return Promise.all([ e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-icon/u-icon") ]).then(e.bind(null, "ad84"));
            },
            uBadge: function() {
                return Promise.all([ e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-badge/u-badge") ]).then(e.bind(null, "9469"));
            }
        }, i = function() {
            this.$createElement;
            var t = (this._self._c, this.__get_style([ this.$u.addStyle(this.customStyle) ]));
            this.$mp.data = Object.assign({}, {
                $root: {
                    s0: t
                }
            });
        }, u = [];
    },
    4649: function(t, n, e) {
        e.r(n);
        var a = e("0070"), i = e("9141");
        for (var u in i) [ "default" ].indexOf(u) < 0 && function(t) {
            e.d(n, t, function() {
                return i[t];
            });
        }(u);
        e("c686");
        var o = e("f0c5"), r = Object(o.a)(i.default, a.b, a.c, !1, null, "0087ad7e", null, !1, a.a, void 0);
        n.default = r.exports;
    },
    5859: function(t, n, e) {},
    "7a30": function(t, n, e) {
        (function(t) {
            var a = e("4ea4");
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0;
            var i = a(e("a88f")), u = {
                name: "u-tabbar-item",
                mixins: [ t.$u.mpMixin, t.$u.mixin, i.default ],
                data: function() {
                    return {
                        isActive: !1,
                        parentData: {
                            value: null,
                            activeColor: "",
                            inactiveColor: ""
                        }
                    };
                },
                created: function() {
                    this.init();
                },
                methods: {
                    init: function() {
                        this.updateParentData(), this.parent || t.$u.error("u-tabbar-item必须搭配u-tabbar组件使用");
                        var n = this.parent.children.indexOf(this);
                        this.isActive = (this.name || n) === this.parentData.value;
                    },
                    updateParentData: function() {
                        this.getParentData("u-tabbar");
                    },
                    updateFromParent: function() {
                        this.init();
                    },
                    clickHandler: function() {
                        var t = this;
                        this.$nextTick(function() {
                            var n = t.parent.children.indexOf(t), e = t.name || n;
                            e !== t.parent.value && t.parent.$emit("change", e), t.$emit("click", e);
                        });
                    }
                }
            };
            n.default = u;
        }).call(this, e("543d").default);
    },
    9141: function(t, n, e) {
        e.r(n);
        var a = e("7a30"), i = e.n(a);
        for (var u in a) [ "default" ].indexOf(u) < 0 && function(t) {
            e.d(n, t, function() {
                return a[t];
            });
        }(u);
        n.default = i.a;
    },
    c686: function(t, n, e) {
        var a = e("5859");
        e.n(a).a;
    }
} ]), (global.webpackJsonp = global.webpackJsonp || []).push([ "uni_modules/uview-ui/components/u-tabbar-item/u-tabbar-item-create-component", {
    "uni_modules/uview-ui/components/u-tabbar-item/u-tabbar-item-create-component": function(t, n, e) {
        e("543d").createComponent(e("4649"));
    }
}, [ [ "uni_modules/uview-ui/components/u-tabbar-item/u-tabbar-item-create-component" ] ] ]);