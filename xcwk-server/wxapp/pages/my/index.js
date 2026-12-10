(global.webpackJsonp = global.webpackJsonp || []).push([ [ "pages/my/index" ], {
    "69f4": function(e, n, t) {
        t.d(n, "b", function() {
            return o;
        }), t.d(n, "c", function() {
            return s;
        }), t.d(n, "a", function() {
            return i;
        });
        var i = {
            uIcon: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-icon/u-icon") ]).then(t.bind(null, "ad84"));
            },
            uSlider: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-slider/u-slider") ]).then(t.bind(null, "71f2"));
            },
            uTag: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-tag/u-tag") ]).then(t.bind(null, "4510"));
            },
            uButton: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-button/u-button") ]).then(t.bind(null, "5f96"));
            },
            uOverlay: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-overlay/u-overlay") ]).then(t.bind(null, "1342"));
            },
            "u-Form": function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u--form/u--form") ]).then(t.bind(null, "883c"));
            },
            uTabbar: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-tabbar/u-tabbar") ]).then(t.bind(null, "db00"));
            },
            uTabbarItem: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-tabbar-item/u-tabbar-item") ]).then(t.bind(null, "4649"));
            },
            uToast: function() {
                return t.e("uni_modules/uview-ui/components/u-toast/u-toast").then(t.bind(null, "b333"));
            },
            userlogin: function() {
                return t.e("components/userlogin/userlogin").then(t.bind(null, "6681"));
            },
            uModal: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-modal/u-modal") ]).then(t.bind(null, "95ac"));
            },
            "u-Input": function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u--input/u--input") ]).then(t.bind(null, "6db6"));
            },
            uParse: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-parse/u-parse") ]).then(t.bind(null, "5378"));
            },
            customerService: function() {
                return t.e("components/customer-service/customer-service").then(t.bind(null, "7aee"));
            },
            lPainter: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/lime-painter/components/l-painter/l-painter") ]).then(t.bind(null, "8856"));
            },
            lPainterImage: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/lime-painter/components/l-painter-image/l-painter-image") ]).then(t.bind(null, "974e"));
            },
            lPainterView: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/lime-painter/components/l-painter-view/l-painter-view") ]).then(t.bind(null, "7e62"));
            },
            lPainterText: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/lime-painter/components/l-painter-text/l-painter-text") ]).then(t.bind(null, "c3d2"));
            }
        }, o = function() {
            var e = this, n = (e.$createElement, e._self._c, e.userinfo.user_id && null != e.userinfo.vip && null != e.nextVip && 1 == e.is_open_vip && null != e.nextVip ? parseFloat(e.userinfo.user_score / e.nextVipUpgradeScore).toFixed(2) : null), t = e.userinfo && 1 == e.userinfo.is_spread && 1 == e.is_open_distri && 0 == e.is_verify_mode && null != e.userinfo.spread_money ? parseFloat(e.userinfo.spread_money).toFixed(2) : null;
            e._isMounted || (e.e0 = function(n) {
                e.showIncomeIntro = !0;
            }, e.e1 = function(n) {
                e.showShare = !0;
            }, e.e2 = function(n) {
                e.showApplySpread = !1;
            }, e.e3 = function(n) {
                e.showApplyAuthor = !1;
            }, e.e4 = function(n) {
                e.showPoster = !1;
            }, e.e5 = function(n) {
                e.showCardDegrade = !1;
            }, e.e6 = function(n) {
                e.showIncomeIntro = !1;
            }, e.e7 = function(n) {
                e.showShare = !1;
            }, e.e8 = function(n) {
                e.path = n;
            }), e.$mp.data = Object.assign({}, {
                $root: {
                    g0: n,
                    g1: t
                }
            });
        }, s = [];
    },
    "6db1": function(e, n, t) {
        (function(e) {
            var n = t("4ea4");
            t("f2e5"), n(t("66fd"));
            var i = n(t("aa45"));
            wx.__webpack_require_UNI_MP_PLUGIN__ = t, e(i.default);
        }).call(this, t("543d").createPage);
    },
    a636: function(e, n, t) {
        (function(e) {
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0;
            var i = t("b7d6"), o = {
                data: function() {
                    return {
                        showCardDegrade: !1,
                        userCode: null,
                        is_open_distri: 0,
                        mini_type: 1,
                        is_open_vip: 1,
                        subscribeMsgId: [],
                        showIncomeIntro: !1,
                        spreadIncomeIntro: "",
                        isOpenBanner: 0,
                        bannerId: "",
                        showCardNo: !1,
                        vipCardNo: null,
                        userScore: 0,
                        moreIcon: t("d227"),
                        vipIcon: t("5b77"),
                        favIcon: t("0b91"),
                        shareIcon: t("4410"),
                        authorIcon: t("bf7a"),
                        unlockIcon: t("6a5f"),
                        subscribeIcon: t("f2b0"),
                        joinAuthorImg: "",
                        path: "",
                        app_name: "",
                        platform: "ios",
                        shareImg: null,
                        poster_recommend_text: "为您推荐了一个素材",
                        poster_desc: "长按上方二维码,识别进入小程序",
                        poster_image: null,
                        poster_qrcode: null,
                        showPoster: !1,
                        showApplySpread: !1,
                        showApplyAuthor: !1,
                        windowHeight: 0,
                        navIndex: 3,
                        userinfo: {},
                        showLoginModal: !1,
                        loginContent: "",
                        customStyleData:{marginLeft:'.5em'},
                        customStyleOne:{color:'#333'},
                        showLoginTips: "您尚未登录，无法使用该功能，是否去登录？",
                        mini_logo: "",
                        copyright: "",
                        spreadInfo: null,
                        authorInfo: null,
                        isApplySpread: !1,
                        isApplyAuthor: !1,
                        nextVip: null,
                        currentVip: null,
                        nextVipUpgradeScore: 100,
                        spreadForm: {
                            user_id: null,
                            realname: null,
                            mobilephone: null,
                            wechat: null
                        },
                        share_button: {
                            color: "#242528",
                            border: "none"
                        },
                        writeType: 1,
                        spreadRules: {},
                        is_verify_mode: 0,
                        navList: null,
                        myStyle: null,
                        preNickname: "",
                        showShare: !1,
                        appid: "",
                        miniprogramConfig: null
                    };
                },
                onShareAppMessage: function(e) {
                    var n = "/pages/index/index?pid=" + this.userinfo.user_id + "&isInvite=" + this.isInviteUser;
                    return this.isInviteUser = 0, void 0 !== this.userinfo && "" != this.userinfo && "{}" != JSON.stringify(this.userinfo) && null != this.userinfo.user_id && null != this.userinfo.user_id || (n = "/pages/index/index"), 
                    {
                        title: "我发现了一个好素材，快来看看吧~",
                        type: 0,
                        path: n,
                        summary: "我发现了一个好素材，快来看看吧~",
                        imageUrl: this.shareImg
                    };
                },
                onLoad: function() {
                    this.init();
                },
                onReady: function() {
                    this.$refs.spreadForm.setRules(this.spreadRules);
                },
                onShow: function() {
                    var n = this;
                    this.navIndex = 3, this.userinfo = e.getStorageSync("userinfo"), void 0 === this.userinfo || "" == this.userinfo || "{}" == JSON.stringify(this.userinfo) || null == this.userinfo.user_id || null == this.userinfo.user_id ? this.showLoginModal = !0 : ((0, 
                    i.refreshUserInfo)({
                        user_id: this.userinfo.user_id
                    }).then(function(t) {
                        n.userinfo = t.data, e.setStorageSync("token", t.token), e.setStorageSync("userinfo", n.userinfo), 
                        null != n.userinfo.vip_id && 0 != n.userinfo.vip_id && (0, i.getNextVip)({
                            vip_id: n.userinfo.vip_id
                        }).then(function(e) {
                            200 == e.code && (n.nextVip = e.nextVip, n.currentVip = e.currentVip, n.nextVipUpgradeScore = n.nextVip.upgrade_condi, 
                            n.userScore = 100 * parseFloat(n.userinfo.user_score / n.nextVipUpgradeScore).toFixed(2));
                        });
                    }), (0, i.findSpreadByUserId)({
                        user_id: this.userinfo.user_id
                    }).then(function(e) {
                        null != e && (n.spreadInfo = e, n.spreadForm = {
                            user_id: e.user_id,
                            realname: e.realname,
                            mobilephone: e.mobilephone,
                            wechat: e.wechat
                        });
                    }), (0, i.findAuthorByUserId)({
                        user_id: this.userinfo.user_id
                    }).then(function(e) {
                        null != e && (n.authorInfo = e, n.spreadForm = {
                            user_id: e.user_id,
                            realname: e.realname,
                            mobilephone: e.mobilephone,
                            wechat: e.wechat
                        });
                    }));
                },
                methods: {
                    afterLogin: function(n) {
                        var t = this;
                        this.userinfo = n, (0, i.refreshUserInfo)({
                            user_id: this.userinfo.user_id
                        }).then(function(n) {
                            t.userinfo = n.data, e.setStorageSync("token", n.token), e.setStorageSync("userinfo", t.userinfo), 
                            null != t.userinfo.vip_id && 0 != t.userinfo.vip_id && (0, i.getNextVip)({
                                vip_id: t.userinfo.vip_id
                            }).then(function(e) {
                                200 == e.code && (t.nextVip = e.nextVip, t.currentVip = e.currentVip, t.nextVipUpgradeScore = t.nextVip.upgrade_condi, 
                                t.userScore = 100 * parseFloat(t.userinfo.user_score / t.nextVipUpgradeScore).toFixed(2));
                            }), (0, i.getMiniQrcode)({
                                user_id: t.userinfo.user_id,
                                openid: t.userinfo.openid
                            }).then(function(e) {
                                t.poster_qrcode = e;
                            });
                        }), (0, i.findSpreadByUserId)({
                            user_id: this.userinfo.user_id
                        }).then(function(e) {
                            null != e && (t.spreadInfo = e, t.spreadForm = {
                                user_id: e.user_id,
                                realname: e.realname,
                                mobilephone: e.mobilephone,
                                wechat: e.wechat
                            });
                        }), (0, i.findAuthorByUserId)({
                            user_id: this.userinfo.user_id
                        }).then(function(e) {
                            null != e && (t.authorInfo = e, t.spreadForm = {
                                user_id: e.user_id,
                                realname: e.realname,
                                mobilephone: e.mobilephone,
                                wechat: e.wechat
                            });
                        });
                    },
                    init: function() {
                        var n = this, t = this;
                        (0, i.addViewLog)({
                            view_page: "我的页"
                        }), this.setMyStyle(), this.windowHeight = e.getSystemInfoSync().windowHeight, this.userinfo = e.getStorageSync("userinfo"), 
                        null != this.userinfo.vip_id && 0 != this.userinfo.vip_id && (0, i.getNextVip)({
                            vip_id: this.userinfo.vip_id
                        }).then(function(e) {
                            200 == e.code && (n.nextVip = e.nextVip, n.currentVip = e.currentVip, n.nextVipUpgradeScore = n.nextVip.upgrade_condi, 
                            n.userScore = 100 * parseFloat(n.userinfo.user_score / n.nextVipUpgradeScore).toFixed(2));
                        }), this.platform = e.getSystemInfoSync().platform, this.userinfo && (0, i.getMiniQrcode)({
                            user_id: this.userinfo.user_id,
                            openid: this.userinfo.openid
                        }).then(function(e) {
                            n.poster_qrcode = e;
                        }), (0, i.getMiniprogramConfig)().then(function(e) {
                            n.miniprogramConfig = e.data, e.data.forEach(function(e) {
                                "mini_appid" == e.name && (n.appid = e.data), "pre_nickname" == e.name && (n.preNickname = e.data), 
                                "is_open_vip" == e.name && (n.is_open_vip = e.data), "app_name" == e.name && (n.app_name = e.data), 
                                "mini_type" == e.name && (n.mini_type = e.data), "mini_logo" == e.name && (n.mini_logo = e.data, 
                                n.shareImg = e.data, t.loginContent = "<div style='text-align:center;'>\n\t\t\t\t\t\t\t\t<img src=\"" + e.data + "\" style=\"margin-top:2em;width: 50%;border-radius:50%;\"></img>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div style='text-align:center;padding:20px;'>\n\t\t\t\t\t\t\t\t<span style='font-size:30px;font-weight:900;color:#000000;'>您尚未登录</span>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div style='text-align:center;margin-bottom:50px;'>\n\t\t\t\t\t\t\t\t<span style='font-size:16px;color:#666666;'>（登录后享受更多精彩哦）</span>\n\t\t\t\t\t\t\t</div>"), 
                                "author_write_type" == e.name && (null != e.data && "" != e.data || (n.writeType = 0)), 
                                "copyright" == e.name && (n.copyright = e.data), "poster_image" == e.name && ("" == e.data ? n.poster_image = n.mini_logo : n.poster_image = e.data), 
                                "poster_recommend_text" == e.name && (n.poster_recommend_text = e.data), "poster_desc" == e.name && (n.poster_desc = e.data), 
                                "join_author_image" == e.name && (n.joinAuthorImg = e.data), "is_open_banner" == e.name && (n.isOpenBanner = e.data), 
                                "banner_id" == e.name && (n.bannerId = e.data), "spread_income_intro" == e.name && (n.spreadIncomeIntro = e.data), 
                                "verify_id" == e.name && n.subscribeMsgId.push(e.data), "is_open_distri" == e.name && (n.is_open_distri = e.data), 
                                "is_verify_mode" == e.name && (n.is_verify_mode = e.data);
                            }), 1 != n.is_verify_mode && 2 != n.mini_type || (n.platform = "ios");
                        });
                    },
                    setMyStyle: function() {
                        var e = this;
                        (0, i.getMyStyle)().then(function(n) {
                            e.myStyle = JSON.parse(n.my_style_content), e.myStyle.my_top_backimg = e.handleImgUrl(e.myStyle.my_top_backimg), 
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
                    showLogin: function() {
                        return void 0 !== this.userinfo && "" != this.userinfo && "{}" != JSON.stringify(this.userinfo) && null != this.userinfo.user_id && null != this.userinfo.user_id || (this.showLoginModal = !0, 
                        !1);
                    },
                    changeNav: function(e) {
                        this.navIndex = e;
                    },
                    switchPage: function(n) {
                        2 != n || this.showLogin() ? e.switchTab({
                            url: this.navList[n].pagePath
                        }) : e.showToast({
                            title: "请先登录"
                        });
                    },
                    goVip: function() {
                        this.showLogin() && e.navigateTo({
                            url: "/pages/vip/index"
                        });
                    },
                    applySpread: function() {
                        this.showLogin() && (this.subscribeMsgId.length > 0 && e.requestSubscribeMessage({
                            tmplIds: this.subscribeMsgId,
                            success: function(e) {
                                console.log(e);
                            }
                        }), null != this.spreadInfo ? 1 == this.spreadInfo.spread_apply_status ? (this.getLoginCode(), 
                        this.showApplySpread = !0) : this.$refs.uToast.show({
                            type: "warning",
                            message: "正在审核中"
                        }) : this.isApplySpread ? this.$refs.uToast.show({
                            type: "warning",
                            message: "正在审核中"
                        }) : (this.getLoginCode(), this.showApplySpread = !0));
                    },
                    submitSpread: function(e) {
                        var n = this, t = this;
                        this.spreadForm.user_id = this.userinfo.user_id, this.spreadForm.mobilephone = e, 
                        this.$refs.spreadForm.validate().then(function(e) {
                            (0, i.applySpread)(t.spreadForm).then(function(e) {
                                n.$refs.uToast.show({
                                    type: "success",
                                    message: "申请成功，审核中",
                                    complete: function() {
                                        t.showApplySpread = !1, t.isApplySpread = !0;
                                    }
                                });
                            });
                        }).catch(function(e) {
                            console.log(e);
                        });
                    },
                    applyAuthor: function() {
                        this.showLogin() && (this.subscribeMsgId.length > 0 && e.requestSubscribeMessage({
                            tmplIds: this.subscribeMsgId,
                            success: function(e) {
                                console.log(e);
                            }
                        }), null != this.authorInfo ? 1 == this.authorInfo.author_apply_status ? (this.getLoginCode(), 
                        this.showApplyAuthor = !0) : this.$refs.uToast.show({
                            type: "warning",
                            message: "正在审核中"
                        }) : this.isApplyAuthor ? this.$refs.uToast.show({
                            type: "warning",
                            message: "正在审核中"
                        }) : (this.getLoginCode(), this.showApplyAuthor = !0));
                    },
                    submitAuthor: function(e) {
                        var n = this, t = this;
                        this.spreadForm.user_id = this.userinfo.user_id, this.spreadForm.mobilephone = e, 
                        this.$refs.spreadForm.validate().then(function(e) {
                            (0, i.applyAuthor)(t.spreadForm).then(function(e) {
                                n.$refs.uToast.show({
                                    type: "success",
                                    message: "申请成功，审核中",
                                    complete: function() {
                                        t.showApplyAuthor = !1, t.isApplyAuthor = !0;
                                    }
                                });
                            });
                        }).catch(function(e) {
                            console.log(e);
                        });
                    },
                    saveImage: function() {
                        var n = this;
                        e.getSetting({
                            complete: function(e) {
                                console.log(e);
                            }
                        }), e.saveImageToPhotosAlbum({
                            filePath: this.path,
                            success: function(e) {
                                n.showPoster = !1, n.$refs.uToast.show({
                                    message: "保存成功，请到相册分享",
                                    type: "success",
                                    duration: "2000"
                                });
                            },
                            fail: function(e) {
                                "saveImageToPhotosAlbum:fail:auth denied" !== e.errMsg && "saveImageToPhotosAlbum:fail auth deny" !== e.errMsg && "saveImageToPhotosAlbum:fail authorize no response" !== e.errMsg || wx.showModal({
                                    message: "提示",
                                    content: "需要您授权保存相册",
                                    showCancel: !1,
                                    success: function(e) {
                                        wx.openSetting({
                                            success: function(e) {
                                                e.authSetting["scope.writePhotosAlbum"] ? n.$refs.uToast.show({
                                                    message: "授权成功，请重新保存",
                                                    type: "success",
                                                    duration: "2000"
                                                }) : (n.showPoster = !1, n.$refs.uToast.show({
                                                    message: "授权失败，无法保存",
                                                    type: "error",
                                                    duration: "2000"
                                                }));
                                            }
                                        });
                                    }
                                });
                            }
                        });
                    },
                    gotoPath: function(n) {
                        e.navigateTo({
                            url: n
                        });
                    },
                    goScore: function() {
                        this.showLogin() ? e.switchTab({
                            url: this.navList[2].pagePath
                        }) : e.showToast({
                            title: "请先登录"
                        });
                    },
                    changeSlider: function(e) {
                        this.userinfo.user_socre = e, this.userScore = 100 * parseFloat(this.userinfo.user_score / this.nextVipUpgradeScore).toFixed(2);
                    },
                    showPosterFunc: function() {
                        this.showLogin() && (this.showPoster = !0);
                    },
                    gotoProfile: function() {
                        this.showLogin() && e.navigateTo({
                            url: "/pages/my/profile"
                        });
                    },
                    gotoWithdraw: function() {
                        this.showLogin() && e.navigateTo({
                            url: "/pages/my/withdrawRecord"
                        });
                    },
                    gotoAuthor: function() {
                        e.navigateTo({
                            url: "/pages/author/authorCenter"
                        });
                    },
                    cardDegrade: function() {
                        var n = this;
                        (0, i.exchangeByCard)({
                            user_id: this.userinfo.user_id,
                            vip_card_no: this.vipCardNo,
                            is_usercenter: 1
                        }).then(function(t) {
                            switch (t.code) {
                              case 200:
                                e.showToast({
                                    title: t.msg,
                                    complete: function() {
                                        (0, i.refreshUserInfo)({
                                            user_id: n.userinfo.user_id
                                        }).then(function(t) {
                                            n.userinfo = t.data, e.setStorageSync("token", t.token), e.setStorageSync("userinfo", n.userinfo), 
                                            null != n.userinfo.vip_id && 0 != n.userinfo.vip_id && (0, i.getNextVip)({
                                                vip_id: n.userinfo.vip_id
                                            }).then(function(e) {
                                                200 == e.code && (n.nextVip = e.nextVip, n.currentVip = e.currentVip, n.nextVipUpgradeScore = n.nextVip.upgrade_condi, 
                                                n.userScore = 100 * parseFloat(n.userinfo.user_score / n.nextVipUpgradeScore).toFixed(2));
                                            });
                                        }), n.showCardDegrade = !1;
                                    }
                                });
                                break;

                              case 201:
                                e.showToast({
                                    title: t.msg,
                                    icon: "error"
                                });
                                break;

                              case 202:
                              case 203:
                              case 204:
                              case 205:
                                e.showToast({
                                    title: t.msg
                                });
                            }
                            n.showCardDegrade = !1;
                        });
                    },
                    exchangeVip: function() {
                        var n = this, t = this;
                        null != this.vipCardNo ? (0, i.getVipCardInfo)({
                            vip_card_no: this.vipCardNo
                        }).then(function(o) {
                            n.userinfo.vip ? parseInt(n.userinfo.vip.vip_level) > parseInt(o.vip_level) ? (n.showCardNo = !1, 
                            n.showCardDegrade = !0) : (0, i.exchangeByCard)({
                                user_id: n.userinfo.user_id,
                                vip_card_no: n.vipCardNo,
                                is_usercenter: 1
                            }).then(function(n) {
                                switch (n.code) {
                                  case 200:
                                    e.showToast({
                                        title: n.msg,
                                        complete: function() {
                                            (0, i.refreshUserInfo)({
                                                user_id: t.userinfo.user_id
                                            }).then(function(n) {
                                                t.userinfo = n.data, e.setStorageSync("token", n.token), e.setStorageSync("userinfo", t.userinfo), 
                                                null != t.userinfo.vip_id && 0 != t.userinfo.vip_id && (0, i.getNextVip)({
                                                    vip_id: t.userinfo.vip_id
                                                }).then(function(e) {
                                                    200 == e.code && (t.nextVip = e.nextVip, t.currentVip = e.currentVip, t.nextVipUpgradeScore = t.nextVip.upgrade_condi, 
                                                    t.userScore = 100 * parseFloat(t.userinfo.user_score / t.nextVipUpgradeScore).toFixed(2));
                                                });
                                            }), t.showCardNo = !1, t.showCardDegrade = !1;
                                        }
                                    });
                                    break;

                                  case 201:
                                    e.showToast({
                                        title: n.msg,
                                        icon: "error"
                                    });
                                    break;

                                  case 202:
                                  case 203:
                                  case 204:
                                  case 205:
                                    e.showToast({
                                        title: n.msg
                                    }), t.showCardDegrade = !1;
                                }
                            }) : (0, i.exchangeByCard)({
                                user_id: n.userinfo.user_id,
                                vip_card_no: n.vipCardNo,
                                is_usercenter: 1
                            }).then(function(n) {
                                switch (n.code) {
                                  case 200:
                                    e.showToast({
                                        title: n.msg,
                                        complete: function() {
                                            (0, i.refreshUserInfo)({
                                                user_id: t.userinfo.user_id
                                            }).then(function(n) {
                                                t.userinfo = n.data, e.setStorageSync("token", n.token), e.setStorageSync("userinfo", t.userinfo), 
                                                null != t.userinfo.vip_id && 0 != t.userinfo.vip_id && (0, i.getNextVip)({
                                                    vip_id: t.userinfo.vip_id
                                                }).then(function(e) {
                                                    200 == e.code && (t.nextVip = e.nextVip, t.currentVip = e.currentVip, t.nextVipUpgradeScore = t.nextVip.upgrade_condi, 
                                                    t.userScore = 100 * parseFloat(t.userinfo.user_score / t.nextVipUpgradeScore).toFixed(2));
                                                });
                                            }), t.showCardNo = !1, t.showCardDegrade = !1;
                                        }
                                    });
                                    break;

                                  case 201:
                                  case 202:
                                  case 203:
                                  case 204:
                                  case 205:
                                    e.showToast({
                                        title: n.msg
                                    }), t.showCardDegrade = !1;
                                }
                            });
                        }) : e.showToast({
                            title: "请输入卡密"
                        });
                    },
                    closeCardNo: function() {
                        this.showCardNo = !1;
                    },
                    openVipCard: function() {
                        this.showCardNo = !0;
                    },
                    gotoUserpage: function() {
                        this.showLogin() && e.navigateTo({
                            url: "/pages/resource/userpage?user_id=" + this.userinfo.user_id
                        });
                    },
                    getLoginCode: function() {
                        var n = this;
                        e.login({
                            success: function(e) {
                                n.userCode = e.code, console.log(n.userCode);
                            }
                        });
                    },
                    getUserMobileSpread: function(e) {
                        var n = this;
                        if (1 == this.mini_type) if ("getPhoneNumber:ok" == e.detail.errMsg) {
                            var t = {
                                code: n.userCode,
                                iv: e.detail.iv,
                                encryptedData: e.detail.encryptedData,
                                user_id: n.userinfo.user_id
                            };
                            (0, i.getUserMobile)(t).then(function(e) {
                                e ? (n.submitSpread(e.phoneNumber), n.showApplySpread = !1) : n.$refs.uToast.show({
                                    type: "warning",
                                    message: "获取手机号失败，请重试"
                                });
                            });
                        } else this.$refs.uToast.show({
                            type: "warning",
                            message: "请先授权手机号方可申请"
                        }); else n.submitSpread(), n.showApplySpread = !1;
                    },
                    copyText: function(n) {
                        wx.setClipboardData({
                            data: n,
                            success: function() {
                                e.showToast({
                                    title: "复制成功"
                                });
                            }
                        });
                    },
                    getUserMobileAuthor: function(n) {
                        var t = this;
                        1 == this.mini_type ? "getPhoneNumber:ok" == n.detail.errMsg ? e.login({
                            provider: "weixin",
                            success: function(e) {
                                var o = {
                                    code: e.code,
                                    iv: n.detail.iv,
                                    encryptedData: n.detail.encryptedData,
                                    user_id: t.userinfo.user_id
                                };
                                (0, i.getUserMobile)(o).then(function(e) {
                                    e ? (t.submitAuthor(e.phoneNumber), t.showApplyAuthor = !1) : t.$refs.uToast.show({
                                        type: "warning",
                                        message: "获取手机号失败，请重试"
                                    });
                                });
                            }
                        }) : this.$refs.uToast.show({
                            type: "warning",
                            message: "请先授权手机号方可申请"
                        }) : (t.submitAuthor(), t.showApplyAuthor = !1);
                    }
                }
            };
            n.default = o;
        }).call(this, t("543d").default);
    },
    aa45: function(e, n, t) {
        t.r(n);
        var i = t("69f4"), o = t("dbb1");
        for (var s in o) [ "default" ].indexOf(s) < 0 && function(e) {
            t.d(n, e, function() {
                return o[e];
            });
        }(s);
        t("b73c");
        var r = t("f0c5"), a = Object(r.a)(o.default, i.b, i.c, !1, null, "ee88697e", null, !1, i.a, void 0);
        n.default = a.exports;
    },
    b73c: function(e, n, t) {
        var i = t("bb52");
        t.n(i).a;
    },
    bb52: function(e, n, t) {},
    dbb1: function(e, n, t) {
        t.r(n);
        var i = t("a636"), o = t.n(i);
        for (var s in i) [ "default" ].indexOf(s) < 0 && function(e) {
            t.d(n, e, function() {
                return i[e];
            });
        }(s);
        n.default = o.a;
    }
}, [ [ "6db1", "common/runtime", "common/vendor" ] ] ]);