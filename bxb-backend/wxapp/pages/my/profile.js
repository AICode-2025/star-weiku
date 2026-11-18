(global.webpackJsonp = global.webpackJsonp || []).push([ [ "pages/my/profile" ], {
    "11c9": function(e, n, t) {
        t.r(n);
        var u = t("e2f1"), r = t.n(u);
        for (var s in u) [ "default" ].indexOf(s) < 0 && function(e) {
            t.d(n, e, function() {
                return u[e];
            });
        }(s);
        n.default = r.a;
    },
    "32f2": function(e, n, t) {
        (function(e) {
            var n = t("4ea4");
            t("f2e5"), n(t("66fd"));
            var u = n(t("bef3"));
            wx.__webpack_require_UNI_MP_PLUGIN__ = t, e(u.default);
        }).call(this, t("543d").createPage);
    },
    "69d2": function(e, n, t) {
        var u = t("ecbe");
        t.n(u).a;
    },
    8173: function(e, n, t) {
        t.d(n, "b", function() {
            return r;
        }), t.d(n, "c", function() {
            return s;
        }), t.d(n, "a", function() {
            return u;
        });
        var u = {
            "u-Form": function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u--form/u--form") ]).then(t.bind(null, "883c"));
            },
            uFormItem: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-form-item/u-form-item") ]).then(t.bind(null, "192b"));
            },
            "u-Input": function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u--input/u--input") ]).then(t.bind(null, "6db6"));
            },
            uUpload: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-upload/u-upload") ]).then(t.bind(null, "7795"));
            },
            "u-Textarea": function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u--textarea/u--textarea") ]).then(t.bind(null, "f5f2"));
            },
            uModal: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-modal/u-modal") ]).then(t.bind(null, "95ac"));
            }
        }, r = function() {
            var e = this;
            e.$createElement;
            e._self._c, e._isMounted || (e.e0 = function(n) {
                e.showDeleteQrcode = !1;
            }, e.e1 = function(n) {
                e.showDeleteBackground = !1;
            }, e.e2 = function(n) {
                e.showDeleteHeadimg = !1;
            });
        }, s = [];
    },
    bef3: function(e, n, t) {
        t.r(n);
        var u = t("8173"), r = t("11c9");
        for (var s in r) [ "default" ].indexOf(s) < 0 && function(e) {
            t.d(n, e, function() {
                return r[e];
            });
        }(s);
        t("69d2");
        var o = t("f0c5"), i = Object(o.a)(r.default, u.b, u.c, !1, null, "92da70b4", null, !1, u.a, void 0);
        n.default = i.exports;
    },
    e2f1: function(e, n, t) {
        (function(e) {
            var u = t("4ea4");
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0;
            var r = u(t("2eee")), s = u(t("9523")), o = u(t("c973")), i = t("b7d6");
            function a(e, n) {
                var t = Object.keys(e);
                if (Object.getOwnPropertySymbols) {
                    var u = Object.getOwnPropertySymbols(e);
                    n && (u = u.filter(function(n) {
                        return Object.getOwnPropertyDescriptor(e, n).enumerable;
                    })), t.push.apply(t, u);
                }
                return t;
            }
            function l(e) {
                for (var n = 1; n < arguments.length; n++) {
                    var t = null != arguments[n] ? arguments[n] : {};
                    n % 2 ? a(Object(t), !0).forEach(function(n) {
                        (0, s.default)(e, n, t[n]);
                    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : a(Object(t)).forEach(function(n) {
                        Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(t, n));
                    });
                }
                return e;
            }
            var c = {
                data: function() {
                    var e = this;
                    return {
                        showDeleteQrcode: !1,
                        alipayQrcode: [],
                        showDeleteBackground: !1,
                        userBackground: [],
                        headimg: [],
                        showDeleteHeadimg: !1,
                        userinfo: null,
                        alreadyUsername: !1,
                        userForm: {
                            user_id: null,
                            username: null,
                            password: null,
                            repassword: null,
                            alipay_account: null,
                            alipay_qrcode: null,
                            user_background: null,
                            user_sign: null,
                            nickname: null,
                            headimg: null
                        },
                        token: null,
                        rules: {
                            username: [ {
                                required: !0,
                                trigger: [ "blur" ],
                                message: "请输入登录名"
                            }, {
                                asyncValidator: function(n, t, u) {
                                    "" === t ? u(new Error("请输入登录名")) : (0, i.isUsernameExist)({
                                        username: t,
                                        user_id: e.userinfo.user_id
                                    }).then(function(e) {
                                        200 == e.data.status ? u() : u(new Error(e.data.msg));
                                    });
                                },
                                trigger: [ "blur" ]
                            } ]
                        }
                    };
                },
                onReady: function() {
                    this.$refs.userForm.setRules(this.rules);
                },
                onLoad: function() {
                    this.init();
                },
                methods: {
                    init: function() {
                        (0, i.addViewLog)({
                            view_page: "个人资料页"
                        }), this.userinfo = e.getStorageSync("userinfo"), this.token = e.getStorageSync("token"), 
                        null != this.userinfo.alipay_qrcode && this.alipayQrcode.push({
                            status: "success",
                            message: "",
                            url: this.userinfo.alipay_qrcode
                        }), null != this.userinfo.user_background && this.userBackground.push({
                            status: "success",
                            message: "",
                            url: this.userinfo.user_background
                        }), null != this.userinfo.headimg && this.headimg.push({
                            status: "success",
                            message: "",
                            url: this.userinfo.headimg
                        }), this.userinfo.username && (this.alreadyUsername = !0), this.userForm = {
                            user_id: this.userinfo.user_id,
                            username: this.userinfo.username,
                            alipay_account: this.userinfo.alipay_account,
                            alipay_qrcode: this.userinfo.alipay_qrcode,
                            user_sign: null == this.userinfo.user_sign ? "" : this.userinfo.user_sign,
                            user_background: this.userinfo.user_background,
                            nickname: this.userinfo.nickname,
                            headimg: this.userinfo.headimg
                        };
                    },
                    afterRead: function(e) {
                        var n = this;
                        return (0, o.default)(r.default.mark(function t() {
                            var u;
                            return r.default.wrap(function(t) {
                                for (;;) switch (t.prev = t.next) {
                                  case 0:
                                    return console.log(e), n.alipayQrcode.push(l(l({}, e.file), {}, {
                                        status: "uploading",
                                        message: "上传中"
                                    })), t.next = 4, n.uploadFilePromise(e.file.url);

                                  case 4:
                                    u = t.sent, console.log(u), 200 == u.status && (Object.assign(n.alipayQrcode[0], {
                                        status: "success",
                                        message: "",
                                        url: u.data
                                    }), n.userForm.alipay_qrcode = u.data);

                                  case 7:
                                  case "end":
                                    return t.stop();
                                }
                            }, t);
                        }))();
                    },
                    deletePic: function() {
                        this.showDeleteQrcode = !0;
                    },
                    deletePicHandle: function() {
                        this.showDeleteQrcode = !1, this.alipayQrcode = [], this.userForm.alipay_qrcode = null;
                    },
                    afterReadBackground: function(e) {
                        var n = this;
                        return (0, o.default)(r.default.mark(function t() {
                            var u;
                            return r.default.wrap(function(t) {
                                for (;;) switch (t.prev = t.next) {
                                  case 0:
                                    return console.log(e), n.userBackground.push(l(l({}, e.file), {}, {
                                        status: "uploading",
                                        message: "上传中"
                                    })), t.next = 4, n.uploadFilePromise(e.file.url);

                                  case 4:
                                    u = t.sent, console.log(u), 200 == u.status && (Object.assign(n.userBackground[0], {
                                        status: "success",
                                        message: "",
                                        url: u.data
                                    }), n.userForm.user_background = u.data);

                                  case 7:
                                  case "end":
                                    return t.stop();
                                }
                            }, t);
                        }))();
                    },
                    deleteBackground: function() {
                        this.showDeleteBackground = !0;
                    },
                    deleteBackgroundHandle: function() {
                        this.showDeleteBackground = !1, this.userBackground = [], this.userForm.user_background = null;
                    },
                    afterReadHeadimg: function(e) {
                        var n = this;
                        return (0, o.default)(r.default.mark(function t() {
                            var u;
                            return r.default.wrap(function(t) {
                                for (;;) switch (t.prev = t.next) {
                                  case 0:
                                    return console.log(e), n.headimg.push(l(l({}, e.file), {}, {
                                        status: "uploading",
                                        message: "上传中"
                                    })), t.next = 4, n.uploadFilePromise(e.file.url);

                                  case 4:
                                    u = t.sent, console.log(u), 200 == u.status && (Object.assign(n.headimg[0], {
                                        status: "success",
                                        message: "",
                                        url: u.data
                                    }), n.userForm.headimg = u.data);

                                  case 7:
                                  case "end":
                                    return t.stop();
                                }
                            }, t);
                        }))();
                    },
                    deleteHeadimg: function() {
                        this.showDeleteHeadimg = !0;
                    },
                    deleteHeadimgHandle: function() {
                        this.showDeleteHeadimg = !1, this.headimg = [], this.userForm.headimg = null;
                    },
                    uploadFilePromise: function(n) {
                        var t = this;
                        return new Promise(function(u, r) {
                            e.uploadFile({
                                url: t.siteinfo.api_url + "/Upload/upload",
                                filePath: n,
                                name: "file",
                                header: {
                                    Authorization: "".concat(t.token)
                                },
                                formData: {
                                    user_id: t.userinfo.user_id,
                                    tenant_id: t.siteinfo.tenant_id
                                },
                                success: function(e) {
                                    u(JSON.parse(e.data));
                                }
                            });
                        });
                    },
                    saveProfile: function() {
                        var n = this;
                        this.$refs.userForm.validate().then(function(t) {
                            (0, i.saveProfile)(n.userForm).then(function(t) {
                                200 == t.code ? (e.showToast({
                                    title: "保存成功"
                                }), n.userinfo.headimg = n.userForm.headimg, n.userinfo.nickname = n.userForm.nickname, 
                                n.userinfo.user_background = n.userForm.user_background, e.setStorageSync("userinfo", n.userinfo)) : e.showToast({
                                    type: "fail",
                                    title: "保存失败"
                                });
                            });
                        }).catch(function(e) {});
                    }
                }
            };
            n.default = c;
        }).call(this, t("543d").default);
    },
    ecbe: function(e, n, t) {}
}, [ [ "32f2", "common/runtime", "common/vendor" ] ] ]);