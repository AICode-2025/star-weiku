(global.webpackJsonp = global.webpackJsonp || []).push([ [ "pages/common/bind" ], {
    "0cbe": function(e, n, t) {
        var i = t("3542");
        t.n(i).a;
    },
    "21a7": function(e, n, t) {
        t.r(n);
        var i = t("a946"), r = t.n(i);
        for (var o in i) [ "default" ].indexOf(o) < 0 && function(e) {
            t.d(n, e, function() {
                return i[e];
            });
        }(o);
        n.default = r.a;
    },
    3542: function(e, n, t) {},
    a946: function(e, n, t) {
        (function(e) {
            var i = t("4ea4");
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0;
            var r = i(t("9523")), o = t("b7d6");
            function a(e, n) {
                var t = Object.keys(e);
                if (Object.getOwnPropertySymbols) {
                    var i = Object.getOwnPropertySymbols(e);
                    n && (i = i.filter(function(n) {
                        return Object.getOwnPropertyDescriptor(e, n).enumerable;
                    })), t.push.apply(t, i);
                }
                return t;
            }
            function c(e) {
                for (var n = 1; n < arguments.length; n++) {
                    var t = null != arguments[n] ? arguments[n] : {};
                    n % 2 ? a(Object(t), !0).forEach(function(n) {
                        (0, r.default)(e, n, t[n]);
                    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : a(Object(t)).forEach(function(n) {
                        Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(t, n));
                    });
                }
                return e;
            }
            var s = {
                data: function() {
                    return {
                        username: null,
                        password: null,
                        pid: 0,
                        userinfo: null
                    };
                },
                onLoad: function(n) {
                    if (this.pid = e.getStorageSync("pid"), this.userinfo = e.getStorageSync("userinfo"), 
                    null != this.pid && "" != this.pid && null != this.pid || (this.pid = 0), n.scene) {
                        var t = decodeURIComponent(n.scene);
                        this.username = t.split("&")[0], this.password = t.split("&")[1], (0, o.updateQrcodeBindStatus)({
                            username: this.username,
                            status: 1
                        });
                    } else e.showToast({
                        title: "扫码绑定出错，请在web端刷新小程序码",
                        icon: "none",
                        duration: 5e3
                    });
                },
                methods: {
                    getUserProfile: function() {
                        var e = this;
                        wx.showLoading({
                            title: "账号绑定中"
                        });
                        var n = new Promise(function(e, n) {
                            wx.login({
                                success: function(n) {
                                    e(n);
                                }
                            });
                        }), t = new Promise(function(e, n) {
                            wx.getUserProfile({
                                desc: "用于绑定会员账号",
                                success: function(n) {
                                    e(n), wx.hideLoading();
                                },
                                fail: function(e) {
                                    wx.hideLoading();
                                }
                            });
                        });
                        Promise.all([ n, t ]).then(function(n) {
                            e.handleUserInfo(c(c({}, n[0]), n[1]));
                        });
                    },
                    handleUserInfo: function(n) {
                        var t = this, i = this, r = n.code, a = (n.encryptedData, n.userInfo), c = (n.iv, 
                        n.rawData, n.signature, {
                            nickname: a.nickName,
                            headimg: a.avatarUrl,
                            sex: a.gender,
                            district: a.country + "," + a.province + "," + a.city,
                            username: this.username,
                            password: this.password,
                            code: r,
                            pid: this.pid
                        });
                        (0, o.qrcodeBind)(c).then(function(n) {
                            200 == n.status ? (t.userinfo = n.userinfo, e.setStorageSync("userinfo", i.userinfo), 
                            e.setStorageSync("token", n.token), e.showToast({
                                title: "绑定成功",
                                duration: 5e3,
                                complete: function() {
                                    e.reLaunch({
                                        url: "/pages/index/index"
                                    });
                                }
                            })) : e.showToast({
                                title: "绑定失败，请在web端刷新重试",
                                icon: "none",
                                duration: 5e3
                            });
                        });
                    },
                    cancel: function() {
                        (0, o.updateQrcodeBindStatus)({
                            username: this.username,
                            status: -2
                        }).then(function(n) {
                            e.reLaunch({
                                url: "/pages/index/index"
                            });
                        });
                    }
                }
            };
            n.default = s;
        }).call(this, t("543d").default);
    },
    c6af: function(e, n, t) {
        t.d(n, "b", function() {
            return i;
        }), t.d(n, "c", function() {
            return r;
        }), t.d(n, "a", function() {});
        var i = function() {
            this.$createElement;
            this._self._c;
        }, r = [];
    },
    e844: function(e, n, t) {
        (function(e) {
            var n = t("4ea4");
            t("f2e5"), n(t("66fd"));
            var i = n(t("f42c"));
            wx.__webpack_require_UNI_MP_PLUGIN__ = t, e(i.default);
        }).call(this, t("543d").createPage);
    },
    f42c: function(e, n, t) {
        t.r(n);
        var i = t("c6af"), r = t("21a7");
        for (var o in r) [ "default" ].indexOf(o) < 0 && function(e) {
            t.d(n, e, function() {
                return r[e];
            });
        }(o);
        t("0cbe");
        var a = t("f0c5"), c = Object(a.a)(r.default, i.b, i.c, !1, null, null, null, !1, i.a, void 0);
        n.default = c.exports;
    }
}, [ [ "e844", "common/runtime", "common/vendor" ] ] ]);