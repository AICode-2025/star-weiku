(global.webpackJsonp = global.webpackJsonp || []).push([ [ "pages/vip/index" ], {
    "00a1": function(e, i, t) {},
    "21aa": function(e, i, t) {
        t.r(i);
        var n = t("5445"), o = t("8b6a");
        for (var s in o) [ "default" ].indexOf(s) < 0 && function(e) {
            t.d(i, e, function() {
                return o[e];
            });
        }(s);
        t("dd0f");
        var a = t("f0c5"), r = Object(a.a)(o.default, n.b, n.c, !1, null, null, null, !1, n.a, void 0);
        i.default = r.exports;
    },
    5445: function(e, i, t) {
        t.d(i, "b", function() {
            return o;
        }), t.d(i, "c", function() {
            return s;
        }), t.d(i, "a", function() {
            return n;
        });
        var n = {
            uNavbar: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-navbar/u-navbar") ]).then(t.bind(null, "a6f3"));
            },
            uAvatar: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-avatar/u-avatar") ]).then(t.bind(null, "a035"));
            },
            "u-Text": function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u--text/u--text") ]).then(t.bind(null, "9c0c"));
            },
            uParse: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-parse/u-parse") ]).then(t.bind(null, "5378"));
            },
            uIcon: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-icon/u-icon") ]).then(t.bind(null, "ad84"));
            },
            uPopup: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-popup/u-popup") ]).then(t.bind(null, "989f"));
            },
            uToast: function() {
                return t.e("uni_modules/uview-ui/components/u-toast/u-toast").then(t.bind(null, "b333"));
            },
            uOverlay: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-overlay/u-overlay") ]).then(t.bind(null, "1342"));
            },
            uModal: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-modal/u-modal") ]).then(t.bind(null, "95ac"));
            },
            "u-Input": function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u--input/u--input") ]).then(t.bind(null, "6db6"));
            },
            customerService: function() {
                return t.e("components/customer-service/customer-service").then(t.bind(null, "7aee"));
            }
        }, o = function() {
            var e = this, i = (e.$createElement, e._self._c, null != e.userVip ? e.$u.timeFormat(e.userinfo.expiretime, "yyyy-mm-dd h:M") : null), t = null != e.selectVip ? parseInt(100 * e.selectVip.first_distr_rate) : null, n = null != e.selectVip ? parseInt(100 * e.selectVip.second_distr_rate) : null, o = null != e.selectVip && "ios" != e.platform && e.selectVip.pay_rate > 0 ? parseFloat(10 * e.selectVip.pay_rate).toFixed(1) : null, s = e.selectVip && parseInt(e.selectVip.upgrade_condi) > 0, a = parseInt(e.selectVip.upgrade_condi) > 0 && parseInt(e.selectVip.upgrade_condi) <= parseInt(e.userinfo.user_score);
            e._isMounted || (e.e0 = function(i) {
                e.showLoading = !1;
            }), e.$mp.data = Object.assign({}, {
                $root: {
                    g0: i,
                    m0: t,
                    m1: n,
                    g1: o,
                    m2: s,
                    m3: a
                }
            });
        }, s = [];
    },
    "8b6a": function(e, i, t) {
        t.r(i);
        var n = t("9e55"), o = t.n(n);
        for (var s in n) [ "default" ].indexOf(s) < 0 && function(e) {
            t.d(i, e, function() {
                return n[e];
            });
        }(s);
        i.default = o.a;
    },
    "9c3d": function(e, i, t) {
        (function(e) {
            var i = t("4ea4");
            t("f2e5"), i(t("66fd"));
            var n = i(t("21aa"));
            wx.__webpack_require_UNI_MP_PLUGIN__ = t, e(n.default);
        }).call(this, t("543d").createPage);
    },
    "9e55": function(e, i, t) {
        (function(e) {
            Object.defineProperty(i, "__esModule", {
                value: !0
            }), i.default = void 0;
            var n = t("b7d6"), o = t("263b"), s = {
                data: function() {
                    return {
                        showVipLoading: !1,
                        showScoreUpgrade: !1,
                        isCountdown: !1,
                        showCardNo: !1,
                        vipCardNo: null,
                        showAndroidPay: !1,
                        showLoading: !1,
                        header: t("e5f4"),
                        vipList: [],
                        selectVip: null,
                        selectIndex: 0,
                        userinfo: null,
                        userVip: null,
                        ValidDay: 0,
                        platform: "android",
                        confirmBtnStyle: {
                            border: "none",
                            "font-size": "17px",
                            color: "#2b85e4"
                        },
                        popCustomStyle: {
                            padding: "2em"
                        },
                        mini_logo: "",
                        is_verify_mode: 0,
                        mini_type: 1,
                        miniprogramConfig: null,
                        myStyle: null
                    };
                },
                onLoad: function() {
                    this.init();
                },
                methods: {
                    init: function() {
                        var i = this;
                        (0, n.addViewLog)({
                            view_page: "VIP页"
                        }), this.userinfo = e.getStorageSync("userinfo"), this.platform = e.getSystemInfoSync().platform, 
                        this.setMyStyle(), (0, n.getMiniprogramConfig)().then(function(e) {
                            i.miniprogramConfig = e.data, e.data.forEach(function(e) {
                                "mini_logo" == e.name && (i.mini_logo = e.data), "is_verify_mode" == e.name && (i.is_verify_mode = e.data), 
                                "mini_type" == e.name && (i.mini_type = e.data);
                            }), 1 != i.is_verify_mode && 2 != i.mini_type || (i.platform = "ios");
                        }), this.getVipList();
                    },
                    setMyStyle: function() {
                        var e = this;
                        (0, n.getMyStyle)().then(function(i) {
                            e.myStyle = JSON.parse(i.my_style_content), e.myStyle.my_top_backimg = e.handleImgUrl(e.myStyle.my_top_backimg), 
                            e.myStyle.my_vip_backimg = e.handleImgUrl(e.myStyle.my_vip_backimg), e.myStyle.top_backimg = e.handleImgUrl(e.myStyle.top_backimg), 
                            e.myStyle.sign_btn_background = e.handleImgUrl(e.myStyle.sign_btn_background), e.myStyle.sign_top_backimg = e.handleImgUrl(e.myStyle.sign_top_backimg), 
                            e.myStyle.sign_icon = e.handleImgUrl(e.myStyle.sign_icon), e.myStyle.ic_index_inactive = e.handleImgUrl(e.myStyle.ic_index_inactive), 
                            e.myStyle.ic_index_active = e.handleImgUrl(e.myStyle.ic_index_active), e.myStyle.ic_topic_inactive = e.handleImgUrl(e.myStyle.ic_topic_inactive), 
                            e.myStyle.ic_topic_active = e.handleImgUrl(e.myStyle.ic_topic_active), e.myStyle.ic_sign_inactive = e.handleImgUrl(e.myStyle.ic_sign_inactive), 
                            e.myStyle.ic_sign_active = e.handleImgUrl(e.myStyle.ic_sign_active), e.myStyle.ic_my_inactive = e.handleImgUrl(e.myStyle.ic_my_inactive), 
                            e.myStyle.ic_my_active = e.handleImgUrl(e.myStyle.ic_my_active), e.navList = [ {
                                iconPath: e.myStyle.ic_index_inactive,
                                selectedIconPath: e.myStyle.ic_index_active,
                                text: e.myStyle.txt_index_text,
                                customIcon: !1,
                                pagePath: "/pages/index/index"
                            }, {
                                iconPath: e.myStyle.ic_topic_inactive,
                                selectedIconPath: e.myStyle.ic_topic_active,
                                text: e.myStyle.txt_topic_text,
                                customIcon: !1,
                                pagePath: "/pages/index/topic"
                            }, {
                                iconPath: e.myStyle.ic_sign_inactive,
                                selectedIconPath: e.myStyle.ic_sign_active,
                                text: e.myStyle.txt_sign_text,
                                customIcon: !1,
                                pagePath: "/pages/my/sign"
                            }, {
                                iconPath: e.myStyle.ic_my_inactive,
                                selectedIconPath: e.myStyle.ic_my_active,
                                text: e.myStyle.txt_my_text,
                                customIcon: !1,
                                pagePath: "/pages/my/index"
                            } ];
                        });
                    },
                    closeShowCard: function() {
                        this.showCardNo = !1;
                    },
                    scoreUpgrade: function() {
                        this.showScoreUpgrade = !0;
                    },
                    closeScoreUpgrade: function() {
                        this.showScoreUpgrade = !1;
                    },
                    getVipList: function() {
                        var e = this;
                        (0, n.getVipList)().then(function(i) {
                            if (e.vipList = i.data, null != e.userinfo.vip_id) for (var t = 0; t < i.data.length; t++) if (i.data[t].vip_id == e.userinfo.vip_id) {
                                t != i.data.length - 1 ? e.selectIndex = t + 1 : e.selectIndex = t, e.userVip = i.data[t];
                                break;
                            }
                            e.selectVip = e.vipList[e.selectIndex], console.log("this.selectVip", e.selectVip);
                        });
                    },
                    changeVip: function(e, i) {
                        this.selectIndex = e, this.selectVip = i;
                    },
                    buyVip: function() {
                        console.log("buyVip"), "ios" == this.platform ? this.showCardNo = !0 : null != this.userinfo.vip_id && this.userinfo.vip.vip_level > this.selectVip.vip_level ? (this.ValidDay = (0, 
                        o.diffDay)(this.userinfo.expiretime), this.showAndroidPay = !0) : (this.ValidDay = 0, 
                        this.payVip());
                    },
                    closePopUp: function() {
                        this.showAndroidPay = !1, this.ValidDay = 0;
                    },
                    refreshVip: function() {
                        for (var e = 0; e < this.vipList.length; e++) if (this.vipList[e].vip_id == this.userinfo.vip_id) {
                            e != this.vipList.length - 1 ? this.selectIndex = e + 1 : this.selectIndex = e, 
                            this.userVip = this.vipList[e];
                            break;
                        }
                        this.selectVip = this.vipList[this.selectIndex];
                    },
                    handleScoreUpgrade: function() {
                        var i = this;
                        (0, n.upgradeUserLevelByScore)({
                            user_id: this.userinfo.user_id,
                            vip_id: this.selectVip.vip_id
                        }).then(function(t) {
                            (0, n.refreshUserInfo)({
                                user_id: i.userinfo.user_id
                            }).then(function(t) {
                                i.userinfo = t.data, e.setStorageSync("userinfo", i.userinfo), i.refreshVip(), i.showScoreUpgrade = !1, 
                                e.showToast({
                                    title: "升级成功",
                                    type: "success"
                                });
                            });
                        });
                    },
                    exchangeVip: function() {
                        var i = this;
                        null != this.vipCardNo ? (0, n.exchangeByCard)({
                            user_id: this.userinfo.user_id,
                            vip_card_no: this.vipCardNo,
                            vip_id: this.selectVip.vip_id
                        }).then(function(t) {
                            switch (t.code) {
                              case 200:
                                e.showToast({
                                    title: t.msg,
                                    complete: function() {
                                        (0, n.refreshUserInfo)({
                                            user_id: i.userinfo.user_id
                                        }).then(function(t) {
                                            i.userinfo = t.data, e.setStorageSync("userinfo", i.userinfo), i.refreshVip(), i.showCardNo = !1;
                                        });
                                    }
                                });
                                break;

                              case 201:
                              case 202:
                              case 203:
                              case 204:
                              case 205:
                                e.showToast({
                                    title: t.msg
                                });
                            }
                        }) : e.showToast({
                            title: "请输入卡密"
                        });
                    },
                    payVip: function(i) {
                        var t = this;
                        console.log("payVip");
                        var o = this, s = this.selectVip.vip_id;
                        1 == i && (s = this.userinfo.vip_id);
                        var a = {
                            user_id: this.userinfo.user_id,
                            vip_id: s
                        };
                        this.showAndroidPay = !1, this.showLoading = !0, (0, n.createVipOrder)(a).then(function(i) {
                            t.showLoading = !1, null != i.vip_order_no && (0, n.wechatPayVip)({
                                vip_order_no: i.vip_order_no,
                                openid: t.userinfo.openid
                            }).then(function(i) {
                                e.requestPayment({
                                    provider: "wxpay",
                                    timeStamp: i.timestamp,
                                    nonceStr: i.nonceStr,
                                    package: i.package,
                                    signType: i.signType,
                                    paySign: i.paySign,
                                    success: function(i) {
                                        e.showToast({
                                            title: "开通成功"
                                        }), (0, n.refreshUserInfo)({
                                            user_id: o.userinfo.user_id
                                        }).then(function(i) {
                                            o.userinfo = i.data, e.setStorageSync("userinfo", o.userinfo), o.refreshVip();
                                        });
                                    },
                                    fail: function(i) {
                                        console.log(i), -1 != i.errMsg.indexOf("requestPayment:fail cancel") ? e.showToast({
                                            title: "取消支付"
                                        }) : e.showToast({
                                            title: "支付错误"
                                        });
                                    }
                                });
                            });
                        });
                    },
                    gotoSign: function() {
                        e.reLaunch({
                            url: "/pages/my/sign"
                        });
                    }
                }
            };
            i.default = s;
        }).call(this, t("543d").default);
    },
    dd0f: function(e, i, t) {
        var n = t("00a1");
        t.n(n).a;
    }
}, [ [ "9c3d", "common/runtime", "common/vendor" ] ] ]);