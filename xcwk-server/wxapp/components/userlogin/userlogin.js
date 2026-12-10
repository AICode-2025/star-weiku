(global.webpackJsonp = global.webpackJsonp || []).push([ [ "components/userlogin/userlogin" ], {
    "060f": function(n, e, o) {
        o.r(e);
        var t = o("f1d4"), i = o.n(t);
        for (var u in t) [ "default" ].indexOf(u) < 0 && function(n) {
            o.d(e, n, function() {
                return t[n];
            });
        }(u);
        e.default = i.a;
    },
    6681: function(n, e, o) {
        o.r(e);
        var t = o("e2ac"), i = o("060f");
        for (var u in i) [ "default" ].indexOf(u) < 0 && function(n) {
            o.d(e, n, function() {
                return i[n];
            });
        }(u);
        var r = o("f0c5"), a = Object(r.a)(i.default, t.b, t.c, !1, null, null, null, !1, t.a, void 0);
        e.default = a.exports;
    },
    e2ac: function(n, e, o) {
        o.d(e, "b", function() {
            return i;
        }), o.d(e, "c", function() {
            return u;
        }), o.d(e, "a", function() {
            return t;
        });
        var t = {
            uModal: function() {
                return Promise.all([ o.e("common/vendor"), o.e("uni_modules/uview-ui/components/u-modal/u-modal") ]).then(o.bind(null, "95ac"));
            },
            uButton: function() {
                return Promise.all([ o.e("common/vendor"), o.e("uni_modules/uview-ui/components/u-button/u-button") ]).then(o.bind(null, "5f96"));
            }
        }, i = function() {
            this.$createElement;
            this._self._c;
        }, u = [];
    },
    f1d4: function(n, e, o) {
        (function(n) {
            Object.defineProperty(e, "__esModule", {
                value: !0
            }), e.default = void 0;
            var t = o("b7d6"), i = {
                name: "userlogin",
                props: {
                    _userinfo: {
                        default: {}
                    },
                    showLoginModal: {
                        type: Boolean,
                        default: !1
                    },
                    loginContent: {
                        type: String,
                        default: "登录后方可使用更多功能"
                    },
                    showLoginTips: {
                        type: String,
                        default: "是否登录"
                    },
                    preNickname: {
                        type: String,
                        default: "小橘子"
                    }
                },
                data: function() {
                    return {
                        loginBtnStyle: {
                            border: "none",
                            "font-size": "17px",
                            color: "#2b85e4"
                        }
                    };
                },
                watch: {
                    _userinfo: function(n) {
                        this.$emit("update:_userinfo", n);
                    },
                    showLoginModal: function(n) {
                        this.$emit("update:showLoginModal", n);
                    }
                },
                onLoad: function() {},
                methods: {
                    closeModal: function() {
                        this.showLoginModal = !1;
                    },
                    afterLogin: function(n) {
                        this.$emit("afterLogin", n);
                    },
                    mp_wx_get_userinfo: function() {
                        var e = this;
                        n.getUserProfile({
                            desc: "login",
                            success: function(o) {
                                e._userinfo = o.userInfo;
                                var i = n.getStorageSync("pid");
                                i || (i = 0);
                                var u = e.getRandomArrayElements(getApp().globalData.headimgList, 1);
                                n.login({
                                    success: function(o) {
                                        (0, t.getUserInfo)({
                                            code: o.code,
                                            pid: i,
                                            nickname: e.preNickname + "-" + e.getRandomString(6),
                                            headimg: u[0],
                                            sex: e._userinfo.gender,
                                            district: e._userinfo.country + "," + e._userinfo.province + "," + e._userinfo.city
                                        }).then(function(o) {
                                            200 == o.code ? (e._userinfo = o.data, n.setStorageSync("userinfo", e._userinfo), 
                                            n.setStorageSync("token", o.token), e.showLoginModal = !1, e.afterLogin(e._userinfo), 
                                            n.showToast({
                                                title: "登陆成功",
                                                duration: 2e3
                                            })) : n.showToast({
                                                title: "登陆失败，请重试",
                                                duration: 2e3
                                            });
                                        });
                                    }
                                });
                            },
                            fail: function(n) {
                                console.log(n);
                            }
                        });
                    }
                }
            };
            e.default = i;
        }).call(this, o("543d").default);
    }
} ]), (global.webpackJsonp = global.webpackJsonp || []).push([ "components/userlogin/userlogin-create-component", {
    "components/userlogin/userlogin-create-component": function(n, e, o) {
        o("543d").createComponent(o("6681"));
    }
}, [ [ "components/userlogin/userlogin-create-component" ] ] ]);