(global.webpackJsonp = global.webpackJsonp || []).push([ [ "pages/common/login" ], {
    "0571": function(e, n, t) {
        var o = t("b86b");
        t.n(o).a;
    },
    1915: function(e, n, t) {
        t.d(n, "b", function() {
            return o;
        }), t.d(n, "c", function() {
            return i;
        }), t.d(n, "a", function() {});
        var o = function() {
            this.$createElement;
            this._self._c;
        }, i = [];
    },
    "82ab": function(e, n, t) {
        (function(e) {
            var n = t("4ea4");
            t("f2e5"), n(t("66fd"));
            var o = n(t("bb24"));
            wx.__webpack_require_UNI_MP_PLUGIN__ = t, e(o.default);
        }).call(this, t("543d").createPage);
    },
    b86b: function(e, n, t) {},
    bb24: function(e, n, t) {
        t.r(n);
        var o = t("1915"), i = t("dbff");
        for (var r in i) [ "default" ].indexOf(r) < 0 && function(e) {
            t.d(n, e, function() {
                return i[e];
            });
        }(r);
        t("0571");
        var a = t("f0c5"), c = Object(a.a)(i.default, o.b, o.c, !1, null, null, null, !1, o.a, void 0);
        n.default = c.exports;
    },
    dbff: function(e, n, t) {
        t.r(n);
        var o = t("df20"), i = t.n(o);
        for (var r in o) [ "default" ].indexOf(r) < 0 && function(e) {
            t.d(n, e, function() {
                return o[e];
            });
        }(r);
        n.default = i.a;
    },
    df20: function(e, n, t) {
        (function(e) {
            var o = t("4ea4");
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0;
            var i = o(t("9523")), r = t("b7d6");
            function a(e, n) {
                var t = Object.keys(e);
                if (Object.getOwnPropertySymbols) {
                    var o = Object.getOwnPropertySymbols(e);
                    n && (o = o.filter(function(n) {
                        return Object.getOwnPropertyDescriptor(e, n).enumerable;
                    })), t.push.apply(t, o);
                }
                return t;
            }
            function c(e) {
                for (var n = 1; n < arguments.length; n++) {
                    var t = null != arguments[n] ? arguments[n] : {};
                    n % 2 ? a(Object(t), !0).forEach(function(n) {
                        (0, i.default)(e, n, t[n]);
                    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : a(Object(t)).forEach(function(n) {
                        Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(t, n));
                    });
                }
                return e;
            }
            var u = {
                data: function() {
                    return {
                        token: null,
                        appName: null,
                        pid: 0,
                        userinfo: null
                    };
                },
                onLoad: function(n) {
                    var t = this;
                    if (console.log(n), this.pid = e.getStorageSync("pid"), this.userinfo = e.getStorageSync("userinfo"), 
                    null != this.pid && "" != this.pid && null != this.pid || (this.pid = 0), (0, r.getMiniprogramConfig)().then(function(e) {
                        e.data.forEach(function(e) {
                            "app_name" == e.name && (t.appName = e.data);
                        });
                    }), n.scene) {
                        var o = decodeURIComponent(n.scene);
                        this.token = o, (0, r.updateQrcodeLoginStatus)({
                            token: this.token,
                            status: 1
                        });
                    } else e.showToast({
                        title: "扫码登录出错，请在web端刷新登录码",
                        icon: "none",
                        duration: 5e3
                    });
                },
                methods: {
                    getUserProfile: function() {
                        var e = this;
                        wx.showLoading({
                            title: "登录中"
                        });
                        var n = new Promise(function(e, n) {
                            wx.login({
                                success: function(n) {
                                    e(n);
                                }
                            });
                        }), t = new Promise(function(e, n) {
                            wx.getUserProfile({
                                desc: "用于完善会员资料",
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
                        var t = this, o = this, i = n.code, a = (n.encryptedData, n.userInfo), c = (n.iv, 
                        n.rawData, n.signature, {
                            nickname: a.nickName,
                            headimg: a.avatarUrl,
                            sex: a.gender,
                            district: a.country + "," + a.province + "," + a.city,
                            token: this.token,
                            code: i,
                            pid: this.pid
                        });
                        (0, r.qrcodeLogin)(c).then(function(n) {
                            200 == n.status ? (t.userinfo = n.userinfo, e.setStorageSync("userinfo", o.userinfo), 
                            e.setStorageSync("token", n.token), e.showToast({
                                title: "登录成功",
                                duration: 5e3,
                                complete: function() {
                                    e.reLaunch({
                                        url: "/pages/index/index"
                                    });
                                }
                            })) : e.showToast({
                                title: "登录失败，请在web端刷新重试",
                                icon: "none",
                                duration: 5e3
                            });
                        });
                    },
                    cancel: function() {
                        (0, r.updateQrcodeLoginStatus)({
                            token: this.token,
                            status: -2
                        }).then(function(n) {
                            e.reLaunch({
                                url: "/pages/index/index"
                            });
                        });
                    }
                }
            };
            n.default = u;
        }).call(this, t("543d").default);
    }
}, [ [ "82ab", "common/runtime", "common/vendor" ] ] ]);