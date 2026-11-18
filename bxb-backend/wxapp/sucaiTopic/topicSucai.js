(global.webpackJsonp = global.webpackJsonp || []).push([ [ "sucaiTopic/topicSucai" ], {
    "4db1": function(i, t, e) {
        (function(i) {
            var t = e("4ea4");
            e("f2e5"), t(e("66fd"));
            var n = t(e("f11f"));
            wx.__webpack_require_UNI_MP_PLUGIN__ = e, i(n.default);
        }).call(this, e("543d").createPage);
    },
    "65fa": function(i, t, e) {
        e.d(t, "b", function() {
            return o;
        }), e.d(t, "c", function() {
            return c;
        }), e.d(t, "a", function() {
            return n;
        });
        var n = {
            uIcon: function() {
                return Promise.all([ e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-icon/u-icon") ]).then(e.bind(null, "ad84"));
            },
            uAvatarGroup: function() {
                return Promise.all([ e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-avatar-group/u-avatar-group") ]).then(e.bind(null, "6fa9"));
            },
            uEmpty: function() {
                return Promise.all([ e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-empty/u-empty") ]).then(e.bind(null, "d701"));
            },
            timelineList: function() {
                return Promise.all([ e.e("common/vendor"), e.e("components/timeline-list/timeline-list") ]).then(e.bind(null, "a1a4"));
            },
            simpleList: function() {
                return e.e("components/simple-list/simple-list").then(e.bind(null, "9d58"));
            },
            doubleColumnList: function() {
                return e.e("components/double-column-list/double-column-list").then(e.bind(null, "9aa5"));
            },
            waterfallList: function() {
                return e.e("components/waterfall-list/waterfall-list").then(e.bind(null, "328f"));
            },
            docList: function() {
                return e.e("components/doc-list/doc-list").then(e.bind(null, "a58e"));
            },
            uLoadmore: function() {
                return Promise.all([ e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-loadmore/u-loadmore") ]).then(e.bind(null, "6665"));
            },
            uPopup: function() {
                return Promise.all([ e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-popup/u-popup") ]).then(e.bind(null, "989f"));
            },
            uBackTop: function() {
                return Promise.all([ e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-back-top/u-back-top") ]).then(e.bind(null, "6679"));
            },
            customerService: function() {
                return e.e("components/customer-service/customer-service").then(e.bind(null, "7aee"));
            },
            userlogin: function() {
                return e.e("components/userlogin/userlogin").then(e.bind(null, "6681"));
            },
            uToast: function() {
                return e.e("uni_modules/uview-ui/components/u-toast/u-toast").then(e.bind(null, "b333"));
            }
        }, o = function() {
            this.$createElement;
            var i = (this._self._c, {
                backgroundColor: this.myStyle.c_back2top_background
            }), t = {
                fontSize: "32rpx",
                color: this.myStyle.c_back2top_text
            };
            this.$mp.data = Object.assign({}, {
                $root: {
                    a0: i,
                    a1: t
                }
            });
        }, c = [];
    },
    "7f2c": function(i, t, e) {
        var n = e("84b3");
        e.n(n).a;
    },
    "84b3": function(i, t, e) {},
    "9fb8": function(i, t, e) {
        (function(i) {
            var n = e("4ea4");
            Object.defineProperty(t, "__esModule", {
                value: !0
            }), t.default = void 0;
            var o = n(e("9523")), c = e("b7d6");
            function s(i, t) {
                var e = Object.keys(i);
                if (Object.getOwnPropertySymbols) {
                    var n = Object.getOwnPropertySymbols(i);
                    t && (n = n.filter(function(t) {
                        return Object.getOwnPropertyDescriptor(i, t).enumerable;
                    })), e.push.apply(e, n);
                }
                return e;
            }
            function a(i) {
                for (var t = 1; t < arguments.length; t++) {
                    var e = null != arguments[t] ? arguments[t] : {};
                    t % 2 ? s(Object(e), !0).forEach(function(t) {
                        (0, o.default)(i, t, e[t]);
                    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(i, Object.getOwnPropertyDescriptors(e)) : s(Object(e)).forEach(function(t) {
                        Object.defineProperty(i, t, Object.getOwnPropertyDescriptor(e, t));
                    });
                }
                return i;
            }
            var u = {
                filters: {
                    subNickname: function(i) {
                        return i.length > 8 ? i.substring(0, 8) : i;
                    }
                },
                data: function() {
                    return {
                        mini_logo: "",
                        showLoginModal: !1,
                        loginContent: "",
                        showLoginTips: "您尚未登录，无法使用该功能，是否去登录？",
                        scrollTop: 0,
                        mode: "circle",
                        topicSucaiList: [],
                        page: 1,
                        limit: 8,
                        status: "loadmore",
                        total: 0,
                        myBackground: null,
                        videoImg: e("d3fd"),
                        vipImg: e("296d"),
                        scoreImg: e("79a0"),
                        wechatpayImg: e("ecbc"),
                        inviteImg: e("a0da"),
                        emptyDataImg: e("6ce7"),
                        unlockTip: {
                            type: "success",
                            title: "提示",
                            message: "解锁成功",
                            iconUrl: e("50dc")
                        },
                        userinfo: null,
                        currentOpenSucai: null,
                        shareImg: "",
                        shareText: "",
                        shareDesc: "",
                        share_user_id: null,
                        share_sucai_id: null,
                        share_invite: 0,
                        sucaiTopic: null,
                        platform: "android",
                        index_template: 0,
                        is_open_custom_share: 0,
                        topic_custom_share_text: "",
                        avatarList: [],
                        isTopicUnlock: 0,
                        isTopicUnlockTimeline: !1,
                        showTopicPay: !1,
                        is_verify_mode: 0,
                        mini_type: 1,
                        myStyle: null,
                        navList: null,
                        miniprogramConfig: null,
                        preNickname: ""
                    };
                },
                onShareAppMessage: function(i) {
                    var t = "/sucaiTopic/topicSucai?sucai_topic_id=" + this.sucaiTopic.sucai_topic_id, e = null != this.currentOpenSucai ? this.currentOpenSucai.sucai_content : this.sucaiTopic.sucai_topic_title;
                    return void 0 === this.userinfo || "" == this.userinfo || "{}" == JSON.stringify(this.userinfo) || null == this.userinfo.user_id || null == this.userinfo.user_id ? null != this.currentOpenSucai ? ((0, 
                    c.fieldCountInc)({
                        sucai_id: this.currentOpenSucai.sucai_id,
                        inc_field: "share_count"
                    }).then(function(i) {
                        console.log(i);
                    }), t = "/templete/detail/detail-simple?sucai_id=" + this.currentOpenSucai.sucai_id) : t = "/sucaiTopic/topicSucai?sucai_topic_id=" + this.sucaiTopic.sucai_topic_id : (null != this.currentOpenSucai ? ((0, 
                    c.fieldCountInc)({
                        sucai_id: this.currentOpenSucai.sucai_id,
                        inc_field: "share_count"
                    }).then(function(i) {
                        console.log(i);
                    }), t = "/templete/detail/detail-simple?sucai_id=" + this.currentOpenSucai.sucai_id + "&pid=" + this.userinfo.user_id + "&isInvite=" + this.share_invite) : t = "/sucaiTopic/topicSucai?sucai_topic_id=" + this.sucaiTopic.sucai_topic_id, 
                    1 == this.is_open_custom_share && (this.topic_custom_share_text = this.topic_custom_share_text.replace("[用户名]", this.userinfo.nickname), 
                    e = this.topic_custom_share_text + e)), {
                        title: e,
                        type: 0,
                        path: t,
                        summary: null != this.currentOpenSucai ? this.currentOpenSucai.sucai_content : this.sucaiTopic.sucai_topic_title,
                        imageUrl: null != this.currentOpenSucai ? this.shareImg : this.sucaiTopic.sucai_topic_cover
                    };
                },
                onShareTimeline: function(i) {
                    var t = this.sucaiTopic.sucai_topic_title, e = "sucai_topic_id=" + this.sucaiTopic.sucai_topic_id;
                    return void 0 === this.userinfo || "" == this.userinfo || "{}" == JSON.stringify(this.userinfo) || null == this.userinfo.user_id || null == this.userinfo.user_id || 1 == this.is_open_custom_share && (this.topic_custom_share_text = this.topic_custom_share_text.replace("[用户名]", this.userinfo.nickname), 
                    t = this.topic_custom_share_text + t), {
                        title: t,
                        type: 0,
                        query: e,
                        summary: this.sucaiTopic.sucai_topic_title,
                        imageUrl: this.sucaiTopic.sucai_topic_cover
                    };
                },
                onPageScroll: function(i) {
                    this.scrollTop = i.scrollTop;
                },
                onReachBottom: function() {
                    "loadmore" == this.status && this.getTopicSucaiList();
                },
                onHide: function() {
                    this.$refs.timeline.stopAudio();
                },
                onLoad: function(i) {
                    this.init(i);
                },
                methods: {
                    showLogin: function() {
                        return void 0 !== this.userinfo && "" != this.userinfo && "{}" != JSON.stringify(this.userinfo) && null != this.userinfo.user_id && null != this.userinfo.user_id || (this.showLoginModal = !0, 
                        !1);
                    },
                    openTopicPay: function() {
                        this.showLogin() && (this.showTopicPay = !0);
                    },
                    closeTopicPay: function() {
                        this.showTopicPay = !1;
                    },
                    openTopicHandle: function() {},
                    setMyStyle: function() {
                        var i = this;
                        (0, c.getMyStyle)().then(function(t) {
                            i.myStyle = JSON.parse(t.my_style_content), i.myStyle.my_top_backimg = i.handleImgUrl(i.myStyle.my_top_backimg), 
                            i.myStyle.my_vip_backimg = i.handleImgUrl(i.myStyle.my_vip_backimg), i.myStyle.top_backimg = i.handleImgUrl(i.myStyle.top_backimg), 
                            i.myStyle.sign_btn_background = i.handleImgUrl(i.myStyle.sign_btn_background), i.myStyle.sign_top_backimg = i.handleImgUrl(i.myStyle.sign_top_backimg), 
                            i.myStyle.sign_icon = i.handleImgUrl(i.myStyle.sign_icon), i.myStyle.ic_index_inactive = i.handleImgUrl(i.myStyle.ic_index_inactive), 
                            i.myStyle.ic_index_active = i.handleImgUrl(i.myStyle.ic_index_active), i.myStyle.ic_topic_inactive = i.handleImgUrl(i.myStyle.ic_topic_inactive), 
                            i.myStyle.ic_topic_active = i.handleImgUrl(i.myStyle.ic_topic_active), i.myStyle.ic_sign_inactive = i.handleImgUrl(i.myStyle.ic_sign_inactive), 
                            i.myStyle.ic_sign_active = i.handleImgUrl(i.myStyle.ic_sign_active), i.myStyle.ic_my_inactive = i.handleImgUrl(i.myStyle.ic_my_inactive), 
                            i.myStyle.ic_my_active = i.handleImgUrl(i.myStyle.ic_my_active), i.navList = [ {
                                iconPath: i.myStyle.ic_index_inactive,
                                selectedIconPath: i.myStyle.ic_index_active,
                                text: i.myStyle.txt_index_text,
                                customIcon: !1,
                                pagePath: "/pages/index/index"
                            }, {
                                iconPath: i.myStyle.ic_topic_inactive,
                                selectedIconPath: i.myStyle.ic_topic_active,
                                text: i.myStyle.txt_topic_text,
                                customIcon: !1,
                                pagePath: "/pages/index/topic"
                            }, {
                                iconPath: i.myStyle.ic_sign_inactive,
                                selectedIconPath: i.myStyle.ic_sign_active,
                                text: i.myStyle.txt_sign_text,
                                customIcon: !1,
                                pagePath: "/pages/my/sign"
                            }, {
                                iconPath: i.myStyle.ic_my_inactive,
                                selectedIconPath: i.myStyle.ic_my_active,
                                text: i.myStyle.txt_my_text,
                                customIcon: !1,
                                pagePath: "/pages/my/index"
                            } ];
                        });
                    },
                    setTopicUnlockTimeline: function() {
                        1 == this.isTopicUnlock && (this.isTopicUnlockTimeline = !0);
                    },
                    init: function(t) {
                        var e = this, n = this;
                        (0, c.addViewLog)({
                            view_page: "专题素材列表页"
                        }), this.setMyStyle(), this.userinfo = i.getStorageSync("userinfo"), this.platform = i.getSystemInfoSync().platform, 
                        this.avatarList = this.getRandomArrayElements(getApp().globalData.avatarList, 5), 
                        (0, c.getMiniprogramConfig)().then(function(i) {
                            e.miniprogramConfig = i.data, i.data.forEach(function(i) {
                                "pre_nickname" == i.name && (e.preNickname = i.data), "is_open_custom_share" == i.name && (e.is_open_custom_share = i.data), 
                                "topic_custom_share_text" == i.name && (e.topic_custom_share_text = i.data), "index_template" == i.name && (e.index_template = i.data), 
                                "poster_image" == i.name && (e.shareImg = i.data), "poster_recommend_text" == i.name && (e.shareText = i.data), 
                                "poster_desc" == i.name && (e.shareDesc = i.data), "is_verify_mode" == i.name && (e.is_verify_mode = i.data), 
                                "mini_type" == i.name && (e.mini_type = i.data), "mini_logo" == i.name && (n.mini_logo = i.data, 
                                n.loginContent = "<div style='text-align:center;'>\n\t\t\t\t\t\t\t\t<img src=\"" + i.data + "\" style=\"margin-top:2em;width: 50%;border-radius:50%;\"></img>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div style='text-align:center;padding:20px;'>\n\t\t\t\t\t\t\t\t<span style='font-size:30px;font-weight:900;color:#000000;'>您尚未登录</span>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div style='text-align:center;margin-bottom:50px;'>\n\t\t\t\t\t\t\t\t<span style='font-size:16px;color:#666666;'>（".concat(1 == n.share_invite ? "您的好友正在请求您的助力，是否帮他助力?" : "登录后享受更多精彩哦", "）</span>\n\t\t\t\t\t\t\t</div>"));
                            }), 1 != e.is_verify_mode && 2 != e.mini_type || (e.platform = "ios"), t.sucai_topic_id && (0, 
                            c.findTopic)({
                                sucai_topic_id: t.sucai_topic_id
                            }).then(function(i) {
                                e.sucaiTopic = i, e.sucaiTopic.vip_price = null, void 0 !== e.userinfo && "" != e.userinfo && "{}" != JSON.stringify(e.userinfo) && null != e.userinfo.user_id && null != e.userinfo.user_id && e.userinfo.vip && 0 != e.userinfo.vip.pay_rate && "0" != e.userinfo.vip.pay_rate && (e.sucaiTopic.vip_price = parseFloat(e.sucaiTopic.sucai_topic_price * e.userinfo.vip.pay_rate).toFixed(2)), 
                                e.sucaiTopic.sucai_topic_cover.indexOf("http") < 0 && (e.myBackground = e.siteinfo.base_url + e.sucaiTopic.sucai_topic_cover), 
                                e.getTopicSucaiList();
                            });
                        }), void 0 !== this.userinfo && "" != this.userinfo && "{}" != JSON.stringify(this.userinfo) && null != this.userinfo.user_id && null != this.userinfo.user_id && (0, 
                        c.getTopicOrder)({
                            sucai_topic_id: t.sucai_topic_id,
                            user_id: this.userinfo.user_id
                        }).then(function(i) {
                            i && (e.isTopicUnlock = i.pay_status, e.setTopicUnlockTimeline());
                        });
                    },
                    getTopicSucaiList: function() {
                        var i = this;
                        this.status = "loading";
                        var t = {
                            sucai_topic_id: this.sucaiTopic.sucai_topic_id,
                            limit: this.limit,
                            page: this.page
                        };
                        (0, c.findTopicSucaiList)(t).then(function(t) {
                            i.total = t.total, i.topicSucaiList.length < i.total ? (1 == i.page ? i.topicSucaiList = t.data : t.data.forEach(function(t) {
                                i.topicSucaiList.push(t);
                            }), i.topicSucaiList.length >= i.total ? i.status = "nomore" : (i.status = "loadmore", 
                            i.page++)) : i.status = "nomore", console.log(i.topicSucaiList);
                        });
                    },
                    scoreTopicOrder: function() {
                        var t = this;
                        parseInt(this.userinfo.user_score) >= this.sucaiTopic.sucai_topic_score ? (0, c.createTopicScoreOrder)({
                            user_id: this.userinfo.user_id,
                            sucai_topic_id: this.sucaiTopic.sucai_topic_id
                        }).then(function(i) {
                            t.isTopicUnlock = 1, t.setTopicUnlockTimeline(), t.$refs.uToast.show(a({}, t.unlockTip)), 
                            t.showTopicPay = !1;
                        }) : i.showToast({
                            title: "您的积分不足"
                        });
                    },
                    payTopicOrder: function() {
                        var t = this;
                        (0, c.createWechatTopicOrder)({
                            user_id: this.userinfo.user_id,
                            sucai_topic_id: this.sucaiTopic.sucai_topic_id
                        }).then(function(e) {
                            i.requestPayment({
                                provider: "wxpay",
                                timeStamp: e.timestamp,
                                nonceStr: e.nonceStr,
                                package: e.package,
                                signType: e.signType,
                                paySign: e.paySign,
                                success: function(i) {
                                    t.isTopicUnlock = 1, t.setTopicUnlockTimeline(), t.$refs.uToast.show(a({}, t.unlockTip)), 
                                    t.showTopicPay = !1;
                                },
                                fail: function(t) {
                                    console.log(t), -1 != t.errMsg.indexOf("requestPayment:fail cancel") ? i.showToast({
                                        title: "取消支付"
                                    }) : i.showToast({
                                        title: "支付错误"
                                    });
                                }
                            });
                        });
                    },
                    back2my: function() {
                        i.navigateBack();
                    },
                    gotoHome: function() {
                        i.reLaunch({
                            url: "/pages/index/index"
                        });
                    }
                }
            };
            t.default = u;
        }).call(this, e("543d").default);
    },
    c59d: function(i, t, e) {
        e.r(t);
        var n = e("9fb8"), o = e.n(n);
        for (var c in n) [ "default" ].indexOf(c) < 0 && function(i) {
            e.d(t, i, function() {
                return n[i];
            });
        }(c);
        t.default = o.a;
    },
    f11f: function(i, t, e) {
        e.r(t);
        var n = e("65fa"), o = e("c59d");
        for (var c in o) [ "default" ].indexOf(c) < 0 && function(i) {
            e.d(t, i, function() {
                return o[i];
            });
        }(c);
        e("7f2c");
        var s = e("f0c5"), a = Object(s.a)(o.default, n.b, n.c, !1, null, "3e85d7d3", null, !1, n.a, void 0);
        t.default = a.exports;
    }
}, [ [ "4db1", "common/runtime", "common/vendor" ] ] ]);