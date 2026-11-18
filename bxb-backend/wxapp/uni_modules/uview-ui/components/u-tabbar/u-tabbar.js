(global.webpackJsonp = global.webpackJsonp || []).push([ [ "uni_modules/uview-ui/components/u-tabbar/u-tabbar" ], {
    "0afe": function(e, t, n) {
        n.r(t);
        var a = n("16c0"), u = n.n(a);
        for (var i in a) [ "default" ].indexOf(i) < 0 && function(e) {
            n.d(t, e, function() {
                return a[e];
            });
        }(i);
        t.default = u.a;
    },
    "16c0": function(e, t, n) {
        (function(e) {
            var a = n("4ea4");
            Object.defineProperty(t, "__esModule", {
                value: !0
            }), t.default = void 0;
            var u = a(n("2eee")), i = a(n("c973")), o = a(n("7dba")), r = {
                name: "u-tabbar",
                mixins: [ e.$u.mpMixin, e.$u.mixin, o.default ],
                data: function() {
                    return {
                        placeholderHeight: 0
                    };
                },
                computed: {
                    tabbarStyle: function() {
                        var t = {
                            zIndex: this.zIndex
                        };
                        return e.$u.deepMerge(t, e.$u.addStyle(this.customStyle));
                    },
                    updateChild: function() {
                        return [ this.value, this.activeColor, this.inactiveColor ];
                    },
                    updatePlaceholder: function() {
                        return [ this.fixed, this.placeholder ];
                    }
                },
                watch: {
                    updateChild: function() {
                        this.updateChildren();
                    },
                    updatePlaceholder: function() {
                        this.setPlaceholderHeight();
                    }
                },
                created: function() {
                    this.children = [];
                },
                mounted: function() {
                    this.setPlaceholderHeight();
                },
                methods: {
                    updateChildren: function() {
                        this.children.length && this.children.map(function(e) {
                            return e.updateFromParent();
                        });
                    },
                    setPlaceholderHeight: function() {
                        var t = this;
                        return (0, i.default)(u.default.mark(function n() {
                            return u.default.wrap(function(n) {
                                for (;;) switch (n.prev = n.next) {
                                  case 0:
                                    if (t.fixed && t.placeholder) {
                                        n.next = 2;
                                        break;
                                    }
                                    return n.abrupt("return");

                                  case 2:
                                    return n.next = 4, e.$u.sleep(20);

                                  case 4:
                                    t.$uGetRect(".u-tabbar__content").then(function(e) {
                                        var n = e.height, a = void 0 === n ? 50 : n;
                                        t.placeholderHeight = a;
                                    });

                                  case 5:
                                  case "end":
                                    return n.stop();
                                }
                            }, n);
                        }))();
                    }
                }
            };
            t.default = r;
        }).call(this, n("543d").default);
    },
    "2ef0": function(e, t, n) {
        var a = n("8a28");
        n.n(a).a;
    },
    "8a28": function(e, t, n) {},
    db00: function(e, t, n) {
        n.r(t);
        var a = n("dce6"), u = n("0afe");
        for (var i in u) [ "default" ].indexOf(i) < 0 && function(e) {
            n.d(t, e, function() {
                return u[e];
            });
        }(i);
        n("2ef0");
        var o = n("f0c5"), r = Object(o.a)(u.default, a.b, a.c, !1, null, "2a5dc234", null, !1, a.a, void 0);
        t.default = r.exports;
    },
    dce6: function(e, t, n) {
        n.d(t, "b", function() {
            return u;
        }), n.d(t, "c", function() {
            return i;
        }), n.d(t, "a", function() {
            return a;
        });
        var a = {
            uSafeBottom: function() {
                return Promise.all([ n.e("common/vendor"), n.e("uni_modules/uview-ui/components/u-safe-bottom/u-safe-bottom") ]).then(n.bind(null, "e6df"));
            }
        }, u = function() {
            this.$createElement;
            var e = (this._self._c, this.__get_style([ this.tabbarStyle ]));
            this.$mp.data = Object.assign({}, {
                $root: {
                    s0: e
                }
            });
        }, i = [];
    }
} ]), (global.webpackJsonp = global.webpackJsonp || []).push([ "uni_modules/uview-ui/components/u-tabbar/u-tabbar-create-component", {
    "uni_modules/uview-ui/components/u-tabbar/u-tabbar-create-component": function(e, t, n) {
        n("543d").createComponent(n("db00"));
    }
}, [ [ "uni_modules/uview-ui/components/u-tabbar/u-tabbar-create-component" ] ] ]);