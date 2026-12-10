require("../../../../../@babel/runtime/helpers/Arrayincludes"), (global.webpackJsonp = global.webpackJsonp || []).push([ [ "uni_modules/uview-ui/components/u-parse/node/node" ], {
    "0283": function(t, e, n) {
        var o = n("9769");
        n.n(o).a;
    },
    "25ba": function(t, e, n) {
        n.d(e, "b", function() {
            return o;
        }), n.d(e, "c", function() {
            return i;
        }), n.d(e, "a", function() {});
        var o = function() {
            this.$createElement;
            this._self._c;
        }, i = [];
    },
    "274e": function(t, e, n) {
        n.r(e);
        var o = n("4500"), i = n.n(o);
        for (var r in o) [ "default" ].indexOf(r) < 0 && function(t) {
            n.d(e, t, function() {
                return o[t];
            });
        }(r);
        e.default = i.a;
    },
    "394b": function(t, e, n) {
        e.a = function(t) {
            t.options.wxsCallMethods || (t.options.wxsCallMethods = []);
        };
    },
    4500: function(t, e, n) {
        (function(t) {
            Object.defineProperty(e, "__esModule", {
                value: !0
            }), e.default = void 0;
            var o = {
                name: "node",
                options: {
                    virtualHost: !0
                },
                data: function() {
                    return {
                        ctrl: {}
                    };
                },
                props: {
                    name: String,
                    attrs: {
                        type: Object,
                        default: function() {
                            return {};
                        }
                    },
                    childs: Array,
                    opts: Array
                },
                components: {
                    node: function() {
                        Promise.resolve().then(function() {
                            return resolve(n("50b8"));
                        }.bind(null, n)).catch(n.oe);
                    }
                },
                mounted: function() {
                    for (this.root = this.$parent; "mp-html" != this.root.$options.name; this.root = this.root.$parent) ;
                },
                beforeDestroy: function() {},
                methods: {
                    toJSON: function() {},
                    play: function(e) {
                        if (this.root.pauseVideo) {
                            for (var n = !1, o = e.target.id, i = this.root._videos.length; i--; ) this.root._videos[i].id == o ? n = !0 : this.root._videos[i].pause();
                            if (!n) {
                                var r = t.createVideoContext(o, this);
                                r.id = o, this.root._videos.push(r);
                            }
                        }
                    },
                    imgTap: function(e) {
                        var n = this.childs[e.currentTarget.dataset.i];
                        if (n.a) return this.linkTap(n.a);
                        n.attrs.ignore || (this.root.$emit("imgtap", n.attrs), this.root.previewImg && t.previewImage({
                            current: parseInt(n.attrs.i),
                            urls: this.root.imgList
                        }));
                    },
                    imgLongTap: function(t) {},
                    imgLoad: function(t) {
                        var e = t.currentTarget.dataset.i;
                        this.childs[e].w ? (this.opts[1] && !this.ctrl[e] || -1 == this.ctrl[e]) && this.$set(this.ctrl, e, 1) : this.$set(this.ctrl, e, t.detail.width);
                    },
                    linkTap: function(e) {
                        var n = e.currentTarget ? this.childs[e.currentTarget.dataset.i].attrs : e, o = n.href;
                        this.root.$emit("linktap", n), o && ("#" == o[0] ? this.root.navigateTo(o.substring(1)).catch(function() {}) : o.includes("://") ? this.root.copyLink && t.setClipboardData({
                            data: o,
                            success: function() {
                                return t.showToast({
                                    title: "链接已复制"
                                });
                            }
                        }) : t.navigateTo({
                            url: o,
                            fail: function() {
                                t.switchTab({
                                    url: o,
                                    fail: function() {}
                                });
                            }
                        }));
                    },
                    mediaError: function(t) {
                        var e = t.currentTarget.dataset.i, n = this.childs[e];
                        if ("video" == n.name || "audio" == n.name) {
                            var o = (this.ctrl[e] || 0) + 1;
                            if (o > n.src.length && (o = 0), o < n.src.length) return this.$set(this.ctrl, e, o);
                        } else "img" == n.name && this.opts[2] && this.$set(this.ctrl, e, -1);
                        this.root && this.root.$emit("error", {
                            source: n.name,
                            attrs: n.attrs,
                            errMsg: t.detail.errMsg
                        });
                    }
                }
            };
            e.default = o;
        }).call(this, n("543d").default);
    },
    "50b8": function(t, e, n) {
        n.r(e);
        var o = n("25ba"), i = n("274e");
        for (var r in i) [ "default" ].indexOf(r) < 0 && function(t) {
            n.d(e, t, function() {
                return i[t];
            });
        }(r);
        n("0283");
        var s = n("f0c5"), a = n("394b"), u = Object(s.a)(i.default, o.b, o.c, !1, null, null, null, !1, o.a, void 0);
        "function" == typeof a.a && Object(a.a)(u), e.default = u.exports;
    },
    9769: function(t, e, n) {}
} ]), (global.webpackJsonp = global.webpackJsonp || []).push([ "uni_modules/uview-ui/components/u-parse/node/node-create-component", {
    "uni_modules/uview-ui/components/u-parse/node/node-create-component": function(t, e, n) {
        n("543d").createComponent(n("50b8"));
    }
}, [ [ "uni_modules/uview-ui/components/u-parse/node/node-create-component" ] ] ]);