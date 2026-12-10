(global.webpackJsonp = global.webpackJsonp || []).push([ [ "uni_modules/uview-ui/components/u-swiper/u-swiper" ], {
    "478b": function(e, t, n) {
        n.d(t, "b", function() {
            return u;
        }), n.d(t, "c", function() {
            return o;
        }), n.d(t, "a", function() {
            return i;
        });
        var i = {
            uLoadingIcon: function() {
                return Promise.all([ n.e("common/vendor"), n.e("uni_modules/uview-ui/components/u-loading-icon/u-loading-icon") ]).then(n.bind(null, "ed84"));
            },
            uSwiperIndicator: function() {
                return Promise.all([ n.e("common/vendor"), n.e("uni_modules/uview-ui/components/u-swiper-indicator/u-swiper-indicator") ]).then(n.bind(null, "48f2"));
            }
        }, u = function() {
            var e = this, t = (e.$createElement, e._self._c, e.$u.addUnit(e.height)), n = e.$u.addUnit(e.radius), i = e.loading ? null : e.$u.addUnit(e.height), u = e.loading ? null : e.$u.addUnit(e.previousMargin), o = e.loading ? null : e.$u.addUnit(e.nextMargin), r = e.loading ? null : e.__map(e.list, function(t, n) {
                var i = e.__get_orig(t), u = e.__get_style([ e.itemStyle(n) ]), o = e.getItemType(t), r = "image" === o ? e.$u.addUnit(e.height) : null, a = "image" === o ? e.$u.addUnit(e.radius) : null, d = "image" === o ? e.getSource(t) : null, c = e.getItemType(t);
                return {
                    $orig: i,
                    s0: u,
                    m0: o,
                    g5: r,
                    g6: a,
                    m1: d,
                    m2: c,
                    g7: "video" === c ? e.$u.addUnit(e.height) : null,
                    m3: "video" === c ? e.getSource(t) : null,
                    m4: "video" === c ? e.getPoster(t) : null,
                    g8: "video" === c ? e.showTitle && e.$u.test.object(t) && t.title : null,
                    g9: e.showTitle && e.$u.test.object(t) && t.title && e.$u.test.image(e.getSource(t))
                };
            }), a = e.__get_style([ e.$u.addStyle(e.indicatorStyle) ]);
            e.$mp.data = Object.assign({}, {
                $root: {
                    g0: t,
                    g1: n,
                    g2: i,
                    g3: u,
                    g4: o,
                    l0: r,
                    s1: a
                }
            });
        }, o = [];
    },
    "6e59": function(e, t, n) {},
    "75d3": function(e, t, n) {
        n.r(t);
        var i = n("478b"), u = n("d6e4");
        for (var o in u) [ "default" ].indexOf(o) < 0 && function(e) {
            n.d(t, e, function() {
                return u[e];
            });
        }(o);
        n("d178");
        var r = n("f0c5"), a = Object(r.a)(u.default, i.b, i.c, !1, null, "ed671f4a", null, !1, i.a, void 0);
        t.default = a.exports;
    },
    "89f4": function(e, t, n) {
        (function(e) {
            var i = n("4ea4");
            Object.defineProperty(t, "__esModule", {
                value: !0
            }), t.default = void 0;
            var u = i(n("7037")), o = i(n("20f4")), r = {
                name: "u-swiper",
                mixins: [ e.$u.mpMixin, e.$u.mixin, o.default ],
                data: function() {
                    return {
                        currentIndex: 0
                    };
                },
                watch: {
                    current: function(e, t) {
                        e !== t && (this.currentIndex = e);
                    }
                },
                computed: {
                    itemStyle: function() {
                        var t = this;
                        return function(n) {
                            var i = {};
                            return t.nextMargin && t.previousMargin && (i.borderRadius = e.$u.addUnit(t.radius), 
                            n !== t.currentIndex && (i.transform = "scale(0.92)")), i;
                        };
                    }
                },
                methods: {
                    getItemType: function(t) {
                        return "string" == typeof t ? e.$u.test.video(this.getSource(t)) ? "video" : "image" : "object" === (0, 
                        u.default)(t) && this.keyName ? t.type ? "image" === t.type ? "image" : "video" === t.type ? "video" : "image" : e.$u.test.video(this.getSource(t)) ? "video" : "image" : void 0;
                    },
                    getSource: function(t) {
                        return "string" == typeof t ? t : "object" === (0, u.default)(t) && this.keyName ? t[this.keyName] : (e.$u.error("请按格式传递列表参数"), 
                        "");
                    },
                    change: function(e) {
                        var t = e.detail.current;
                        this.pauseVideo(this.currentIndex), this.currentIndex = t, this.$emit("change", e.detail);
                    },
                    pauseVideo: function(t) {
                        var n = this.getSource(this.list[t]);
                        e.$u.test.video(n) && e.createVideoContext("video-".concat(t), this).pause();
                    },
                    getPoster: function(e) {
                        return "object" === (0, u.default)(e) && e.poster ? e.poster : "";
                    },
                    clickHandler: function(e) {
                        this.$emit("click", e);
                    }
                }
            };
            t.default = r;
        }).call(this, n("543d").default);
    },
    d178: function(e, t, n) {
        var i = n("6e59");
        n.n(i).a;
    },
    d6e4: function(e, t, n) {
        n.r(t);
        var i = n("89f4"), u = n.n(i);
        for (var o in i) [ "default" ].indexOf(o) < 0 && function(e) {
            n.d(t, e, function() {
                return i[e];
            });
        }(o);
        t.default = u.a;
    }
} ]), (global.webpackJsonp = global.webpackJsonp || []).push([ "uni_modules/uview-ui/components/u-swiper/u-swiper-create-component", {
    "uni_modules/uview-ui/components/u-swiper/u-swiper-create-component": function(e, t, n) {
        n("543d").createComponent(n("75d3"));
    }
}, [ [ "uni_modules/uview-ui/components/u-swiper/u-swiper-create-component" ] ] ]);