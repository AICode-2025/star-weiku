(global.webpackJsonp = global.webpackJsonp || []).push([ [ "pages/my/subscribe" ], {
    2205: function(e, i, t) {
        t.d(i, "b", function() {
            return s;
        }), t.d(i, "c", function() {
            return a;
        }), t.d(i, "a", function() {
            return n;
        });
        var n = {
            uIcon: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-icon/u-icon") ]).then(t.bind(null, "ad84"));
            },
            uEmpty: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-empty/u-empty") ]).then(t.bind(null, "d701"));
            },
            timelineList: function() {
                return Promise.all([ t.e("common/vendor"), t.e("components/timeline-list/timeline-list") ]).then(t.bind(null, "a1a4"));
            },
            uLoadmore: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-loadmore/u-loadmore") ]).then(t.bind(null, "6665"));
            },
            uBackTop: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-back-top/u-back-top") ]).then(t.bind(null, "6679"));
            },
            uToast: function() {
                return t.e("uni_modules/uview-ui/components/u-toast/u-toast").then(t.bind(null, "b333"));
            },
            sucaiVipTips: function() {
                return t.e("components/sucai-vip-tips/sucai-vip-tips").then(t.bind(null, "81a6"));
            }
        }, s = function() {
            this.$createElement;
            var e = (this._self._c, {
                backgroundColor: this.myStyle.c_back2top_background
            }), i = {
                fontSize: "32rpx",
                color: this.myStyle.c_back2top_text
            };
            this.$mp.data = Object.assign({}, {
                $root: {
                    a0: e,
                    a1: i
                }
            });
        }, a = [];
    },
    "4e97": function(e, i, t) {
        t.r(i);
        var n = t("fe0e"), s = t.n(n);
        for (var a in n) [ "default" ].indexOf(a) < 0 && function(e) {
            t.d(i, e, function() {
                return n[e];
            });
        }(a);
        i.default = s.a;
    },
    "8c54": function(e, i, t) {},
    "9e2a": function(e, i, t) {
        t.r(i);
        var n = t("2205"), s = t("4e97");
        for (var a in s) [ "default" ].indexOf(a) < 0 && function(e) {
            t.d(i, e, function() {
                return s[e];
            });
        }(a);
        t("f654");
        var c = t("f0c5"), u = Object(c.a)(s.default, n.b, n.c, !1, null, "2e5faf95", null, !1, n.a, void 0);
        i.default = u.exports;
    },
    c132: function(e, i, t) {
        (function(e) {
            var i = t("4ea4");
            t("f2e5"), i(t("66fd"));
            var n = i(t("9e2a"));
            wx.__webpack_require_UNI_MP_PLUGIN__ = t, e(n.default);
        }).call(this, t("543d").createPage);
    },
    f654: function(e, i, t) {
        var n = t("8c54");
        t.n(n).a;
    },
    fe0e: function(e, i, t) {
        (function(e) {
            Object.defineProperty(i, "__esModule", {
                value: !0
            }), i.default = void 0;
            var n = t("b7d6"), s = {
                data: function() {
                    return {
                        showSucaiVipTips: !1,
                        sucaiVipContent: "",
                        is_open_vip: 1,
                        scrollTop: 0,
                        mode: "circle",
                        showDownload: !1,
                        subscribeSucaiList: [],
                        page: 1,
                        limit: 8,
                        status: "loadmore",
                        total: 0,
                        myBackground: "",
                        emptyDataImg: t("6ce7"),
                        unlockTip: {
                            type: "success",
                            title: "提示",
                            message: "解锁成功",
                            iconUrl: t("50dc")
                        },
                        userinfo: null,
                        showPay: !1,
                        currentOpenSucai: {},
                        currentOpenSucaiOrder: [],
                        currentTaskRecord: {},
                        currentType: 1,
                        shareImg: "",
                        shareText: "",
                        shareDesc: "",
                        share_user_id: null,
                        share_sucai_id: null,
                        share_invite: 0,
                        subscribeUserIds: [],
                        videoContextList: null,
                        isInviteUser: 0,
                        videoAd: null,
                        videoAdId: null,
                        subscribeIds: [],
                        platform: "android",
                        task_logic: 1,
                        day_video_limit: 5,
                        video_already_time: 0,
                        vipAlreadyExchangeNum: 0,
                        is_verify_mode: 0,
                        mini_type: 1,
                        myStyle: null,
                        navList: null,
                        miniprogramConfig: {}
                    };
                },
                onPullDownRefresh: function() {
                    this.page = 1, this.subscribeSucaiList = [], this.videoContextList = new Map(), 
                    this.getSubscribe(), this.getSubscribeSucaiList();
                },
                onShareAppMessage: function(e) {
                    var i = "/templete/detail/detail-simple?sucai_id=" + this.currentOpenSucai.sucai_id + "&pid=" + this.userinfo.user_id + "&isInvite=" + this.share_invite;
                    return void 0 === this.userinfo || "" == this.userinfo || "{}" == JSON.stringify(this.userinfo) || null == this.userinfo.user_id || null == this.userinfo.user_id ? null != this.currentOpenSucai ? ((0, 
                    n.fieldCountInc)({
                        sucai_id: this.currentOpenSucai.sucai_id,
                        inc_field: "share_count"
                    }).then(function(e) {
                        console.log(e);
                    }), i = "/templete/detail/detail-simple?sucai_id=" + this.currentOpenSucai.sucai_id) : i = "/pages/index/index" : null != this.currentOpenSucai ? ((0, 
                    n.fieldCountInc)({
                        sucai_id: this.currentOpenSucai.sucai_id,
                        inc_field: "share_count"
                    }).then(function(e) {
                        console.log(e);
                    }), i = "/templete/detail/detail-simple?sucai_id=" + this.currentOpenSucai.sucai_id + "&pid=" + this.userinfo.user_id + "&isInvite=" + this.share_invite) : i = "/pages/index/index?pid=" + this.userinfo.user_id + "&isInvite=" + this.share_invite, 
                    {
                        title: null != this.currentOpenSucai ? this.currentOpenSucai.sucai_content : "一个神秘素材正在等你发现",
                        type: 0,
                        path: i,
                        summary: this.shareDesc,
                        imageUrl: this.shareImg
                    };
                },
                onShareTimeline: function(e) {
                    var i = "";
                    return void 0 === this.userinfo || "" == this.userinfo || "{}" == JSON.stringify(this.userinfo) || null == this.userinfo.user_id || null == this.userinfo.user_id ? null != this.currentOpenSucai && (i = "sucai_id=" + this.currentOpenSucai.sucai_id) : i = null != this.currentOpenSucai ? "sucai_id=" + this.currentOpenSucai.sucai_id + "&pid=" + this.userinfo.user_id : "pid=" + this.userinfo.user_id, 
                    {
                        title: null != this.currentOpenSucai ? this.currentOpenSucai.sucai_content : "一个神秘素材正在等你发现",
                        type: 0,
                        query: i,
                        summary: this.shareDesc,
                        imageUrl: this.shareImg
                    };
                },
                onPageScroll: function(e) {
                    this.scrollTop = e.scrollTop;
                },
                onReachBottom: function() {
                    this.getSubscribeSucaiList();
                },
                onHide: function() {
                    this.$refs.timeline.stopAudio();
                },
                onLoad: function() {
                    this.init();
                },
                methods: {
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
                    init: function() {
                        var i = this;
                        (0, n.addViewLog)({
                            view_page: "关注页"
                        }), this.userinfo = e.getStorageSync("userinfo"), this.platform = e.getSystemInfoSync().platform, 
                        this.setMyStyle(), (0, n.getMiniprogramConfig)().then(function(e) {
                            i.miniprogramConfig = e.data, e.data.forEach(function(e) {
                                "subscribe_background" == e.name && (null == i.userinfo.user_background || null == i.userinfo.user_background ? i.myBackground = e.data : i.myBackground = i.userinfo.user_background), 
                                "poster_image" == e.name && (i.shareImg = e.data), "poster_recommend_text" == e.name && (i.shareText = e.data), 
                                "poster_desc" == e.name && (i.shareDesc = e.data), "help_msg_id" != e.name && "subscribe_msg_id" != e.name && "score_msg_id" != e.name || i.subscribeIds.push(e.data), 
                                "is_verify_mode" == e.name && (i.is_verify_mode = e.data), "mini_type" == e.name && (i.mini_type = e.data);
                            }), 1 != i.is_verify_mode && 2 != i.mini_type || (i.platform = "ios");
                        }), this.getSubscribeSucaiList();
                    },
                    getSubscribeSucaiList: function() {
                        var i = this;
                        this.status = "loading";
                        var t = {
                            user_id: this.userinfo.user_id,
                            limit: this.limit,
                            page: this.page
                        };
                        (0, n.getSubscribeSucaiList)(t).then(function(t) {
                            e.stopPullDownRefresh(), i.total = t.total, i.subscribeSucaiList.length < i.total ? (t.data.forEach(function(e) {
                                i.subscribeSucaiList.push(e);
                            }), i.subscribeSucaiList.length >= i.total ? i.status = "nomore" : (i.status = "loamore", 
                            i.page++)) : i.status = "nomore";
                        });
                    },
                    back2my: function() {
                        e.navigateBack();
                    }
                }
            };
            i.default = s;
        }).call(this, t("543d").default);
    }
}, [ [ "c132", "common/runtime", "common/vendor" ] ] ]);