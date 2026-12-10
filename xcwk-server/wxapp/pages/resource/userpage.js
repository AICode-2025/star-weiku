(global.webpackJsonp = global.webpackJsonp || []).push([ [ "pages/resource/userpage" ], {
    "059d": function(i, e, t) {
        (function(i) {
            Object.defineProperty(e, "__esModule", {
                value: !0
            }), e.default = void 0;
            var n = t("b7d6"), a = {
                data: function() {
                    return {
                        mini_logo: "",
                        showLoginModal: !1,
                        scrollTop: 0,
                        mode: "circle",
                        friendSucaiList: [],
                        page: 1,
                        limit: 8,
                        status: "loadmore",
                        total: 0,
                        myBackground: null,
                        emptyDataImg: t("6ce7"),
                        userinfo: null,
                        currentOpenSucai: {},
                        currentOpenSucaiOrder: [],
                        currentTaskRecord: {},
                        shareImg: "",
                        shareText: "",
                        shareDesc: "",
                        share_user_id: null,
                        share_sucai_id: null,
                        share_invite: 0,
                        friend: null,
                        shareSucaiItem: null,
                        platform: "android",
                        is_verify_mode: 0,
                        mini_type: 1,
                        myStyle: null,
                        navList: null,
                        miniprogramConfig: {}
                    };
                },
                onPullDownRefresh: function() {
                    this.page = 1, this.friendSucaiList = [], this.getfriendSucaiList();
                },
                onShareAppMessage: function(i) {
                    var e = "/templete/detail/detail-simple?sucai_id=" + this.currentOpenSucai.sucai_id + "&pid=" + this.userinfo.user_id + "&isInvite=" + this.share_invite;
                    return void 0 === this.userinfo || "" == this.userinfo || "{}" == JSON.stringify(this.userinfo) || null == this.userinfo.user_id || null == this.userinfo.user_id ? null != this.currentOpenSucai ? ((0, 
                    n.fieldCountInc)({
                        sucai_id: this.currentOpenSucai.sucai_id,
                        inc_field: "share_count"
                    }).then(function(i) {
                        console.log(i);
                    }), e = "/templete/detail/detail-simple?user_id=" + this.friend.user_id + "&sucai_id=" + this.currentOpenSucai.sucai_id) : e = "/pages/resource/userpage?user_id=" + this.friend.user_id : null != this.currentOpenSucai ? ((0, 
                    n.fieldCountInc)({
                        sucai_id: this.currentOpenSucai.sucai_id,
                        inc_field: "share_count"
                    }).then(function(i) {
                        console.log(i);
                    }), e = "/templete/detail/detail-simple?user_id=" + this.friend.user_id + "&sucai_id=" + this.currentOpenSucai.sucai_id + "&pid=" + this.userinfo.user_id + "&isInvite=" + this.share_invite) : e = "/pages/resource/userpage?user_id=" + this.friend.user_id + "&pid=" + this.userinfo.user_id + "&isInvite=" + this.share_invite, 
                    {
                        title: null != this.currentOpenSucai ? this.currentOpenSucai.sucai_content : "一个神秘素材正在等你发现",
                        type: 0,
                        path: e,
                        summary: this.shareDesc,
                        imageUrl: this.shareImg
                    };
                },
                onShareTimeline: function(i) {
                    var e;
                    return e = void 0 === this.userinfo || "" == this.userinfo || "{}" == JSON.stringify(this.userinfo) || null == this.userinfo.user_id || null == this.userinfo.user_id ? null != this.currentOpenSucai ? "user_id=" + this.friend.user_id + "&sucai_id=" + this.currentOpenSucai.sucai_id : "user_id=" + this.friend.user_id : null != this.currentOpenSucai ? "user_id=" + this.friend.user_id + "&sucai_id=" + this.currentOpenSucai.sucai_id + "&pid=" + this.userinfo.user_id : "user_id=" + this.friend.user_id + "&pid=" + this.userinfo.user_id, 
                    {
                        title: null != this.currentOpenSucai ? this.currentOpenSucai.sucai_content : "一个神秘素材正在等你发现",
                        type: 0,
                        query: e,
                        summary: this.shareDesc,
                        imageUrl: this.shareImg
                    };
                },
                onPageScroll: function(i) {
                    this.scrollTop = i.scrollTop;
                },
                onReachBottom: function() {
                    this.getfriendSucaiList();
                },
                onHide: function() {
                    this.$refs.timeline.stopAudio();
                },
                onLoad: function(i) {
                    this.init(i);
                },
                methods: {
                    setMyStyle: function() {
                        var i = this;
                        (0, n.getMyStyle)().then(function(e) {
                            i.myStyle = JSON.parse(e.my_style_content), i.myStyle.my_top_backimg = i.handleImgUrl(i.myStyle.my_top_backimg), 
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
                    init: function(e) {
                        var t = this;
                        (0, n.addViewLog)({
                            view_page: "用户首页"
                        }), (0, n.getMiniprogramConfig)().then(function(i) {
                            t.miniprogramConfig = i.data, i.data.forEach(function(i) {
                                "mini_logo" == i.name && (t.mini_logo = i.data, t.shareImg = i.data);
                            });
                        }), this.setMyStyle(), this.userinfo = i.getStorageSync("userinfo"), this.platform = i.getSystemInfoSync().platform, 
                        (0, n.getUser)({
                            user_id: e.user_id
                        }).then(function(a) {
                            t.friend = a, null == t.friend.user_sign && (t.friend.user_sign = "该用户很懒，没有签名。"), 
                            e.sucai_id && (t.share_sucai_id = e.sucai_id, (0, n.getSucai)({
                                sucai_id: t.share_sucai_id
                            }).then(function(i) {
                                t.shareSucaiItem = i;
                            })), e.pid && (i.setStorageSync("pid", e.pid), t.share_user_id = e.pid), (0, n.getMiniprogramConfig)().then(function(i) {
                                t.miniprogramConfig = i.data, i.data.forEach(function(i) {
                                    "subscribe_background" == i.name && (null == t.friend.user_background || null == t.friend.user_background ? t.myBackground = i.data : t.myBackground = t.friend.user_background), 
                                    "poster_image" == i.name && (t.shareImg = i.data), "poster_recommend_text" == i.name && (t.shareText = i.data), 
                                    "poster_desc" == i.name && (t.shareDesc = i.data), "is_verify_mode" == i.name && (t.is_verify_mode = i.data), 
                                    "mini_type" == i.name && (t.mini_type = i.data);
                                }), 1 != t.is_verify_mode && 2 != t.mini_type || (t.platform = "ios");
                            }), t.getfriendSucaiList();
                        });
                    },
                    getfriendSucaiList: function() {
                        var e = this;
                        this.status = "loading";
                        var t = {
                            user_id: this.friend.user_id,
                            limit: this.limit,
                            page: this.page
                        };
                        (0, n.getSucaiList)(t).then(function(t) {
                            i.stopPullDownRefresh(), e.total = t.total, e.friendSucaiList.length < e.total ? (t.data.forEach(function(i) {
                                e.friendSucaiList.push(i);
                            }), e.friendSucaiList.length >= e.total ? e.status = "nomore" : (e.status = "loamore", 
                            e.page++)) : e.status = "nomore";
                        });
                    },
                    back2my: function() {
                        i.navigateBack();
                    }
                }
            };
            e.default = a;
        }).call(this, t("543d").default);
    },
    "1a82": function(i, e, t) {
        t.r(e);
        var n = t("db10"), a = t("eaa0");
        for (var s in a) [ "default" ].indexOf(s) < 0 && function(i) {
            t.d(e, i, function() {
                return a[i];
            });
        }(s);
        t("a901");
        var r = t("f0c5"), c = Object(r.a)(a.default, n.b, n.c, !1, null, "1c651ca2", null, !1, n.a, void 0);
        e.default = c.exports;
    },
    "1bcd": function(i, e, t) {},
    a901: function(i, e, t) {
        var n = t("1bcd");
        t.n(n).a;
    },
    beec: function(i, e, t) {
        (function(i) {
            var e = t("4ea4");
            t("f2e5"), e(t("66fd"));
            var n = e(t("1a82"));
            wx.__webpack_require_UNI_MP_PLUGIN__ = t, i(n.default);
        }).call(this, t("543d").createPage);
    },
    db10: function(i, e, t) {
        t.d(e, "b", function() {
            return a;
        }), t.d(e, "c", function() {
            return s;
        }), t.d(e, "a", function() {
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
            }
        }, a = function() {
            this.$createElement;
            var i = (this._self._c, {
                backgroundColor: this.myStyle.c_back2top_background
            }), e = {
                fontSize: "32rpx",
                color: this.myStyle.c_back2top_text
            };
            this.$mp.data = Object.assign({}, {
                $root: {
                    a0: i,
                    a1: e
                }
            });
        }, s = [];
    },
    eaa0: function(i, e, t) {
        t.r(e);
        var n = t("059d"), a = t.n(n);
        for (var s in n) [ "default" ].indexOf(s) < 0 && function(i) {
            t.d(e, i, function() {
                return n[i];
            });
        }(s);
        e.default = a.a;
    }
}, [ [ "beec", "common/runtime", "common/vendor" ] ] ]);