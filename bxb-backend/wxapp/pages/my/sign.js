(global.webpackJsonp = global.webpackJsonp || []).push([ [ "pages/my/sign" ], {
    "01ae": function(e, t, i) {
        var n = i("e605");
        i.n(n).a;
    },
    "36ca": function(e, t, i) {
        (function(e) {
            var t = i("4ea4");
            i("f2e5"), t(i("66fd"));
            var n = t(i("a5b4"));
            wx.__webpack_require_UNI_MP_PLUGIN__ = i, e(n.default);
        }).call(this, i("543d").createPage);
    },
    "7f22": function(e, t, i) {
        i.d(t, "b", function() {
            return o;
        }), i.d(t, "c", function() {
            return s;
        }), i.d(t, "a", function() {
            return n;
        });
        var n = {
            uLoadmore: function() {
                return Promise.all([ i.e("common/vendor"), i.e("uni_modules/uview-ui/components/u-loadmore/u-loadmore") ]).then(i.bind(null, "6665"));
            },
            uEmpty: function() {
                return Promise.all([ i.e("common/vendor"), i.e("uni_modules/uview-ui/components/u-empty/u-empty") ]).then(i.bind(null, "d701"));
            },
            customerService: function() {
                return i.e("components/customer-service/customer-service").then(i.bind(null, "7aee"));
            },
            uModal: function() {
                return Promise.all([ i.e("common/vendor"), i.e("uni_modules/uview-ui/components/u-modal/u-modal") ]).then(i.bind(null, "95ac"));
            },
            uTabbar: function() {
                return Promise.all([ i.e("common/vendor"), i.e("uni_modules/uview-ui/components/u-tabbar/u-tabbar") ]).then(i.bind(null, "db00"));
            },
            uTabbarItem: function() {
                return Promise.all([ i.e("common/vendor"), i.e("uni_modules/uview-ui/components/u-tabbar-item/u-tabbar-item") ]).then(i.bind(null, "4649"));
            }
        }, o = function() {
            var e = this, t = (e.$createElement, e._self._c, 2 == e.showType ? e.__map(e.scoreRecordList, function(t, i) {
                return {
                    $orig: e.__get_orig(t),
                    f0: 2 == t.score_record_type ? e._f("substr")(t.sucai.sucai_content) : null,
                    g0: e.$u.timeFormat(t.createtime, "yyyy-mm-dd h:M")
                };
            }) : null);
            e._isMounted || (e.e0 = function(t) {
                e.showType = 2;
            }, e.e1 = function(t) {
                e.showType = 1;
            }, e.e2 = function(t) {
                e.showVideoModal = !1;
            }), e.$mp.data = Object.assign({}, {
                $root: {
                    l0: t
                }
            });
        }, s = [];
    },
    "88bf": function(e, t, i) {
        (function(e) {
            Object.defineProperty(t, "__esModule", {
                value: !0
            }), t.default = void 0;
            var n = i("b7d6"), o = {
                filters: {
                    substr: function(e) {
                        return e.length > 10 ? e.substr(0, 10) + "..." : e;
                    }
                },
                data: function() {
                    return {
                        showVideoModal: !1,
                        isOpenBanner: 0,
                        bannerId: "",
                        emptyDataImg: i("6ce7"),
                        showType: 1,
                        navIndex: 2,
                        userinfo: null,
                        todayScore: 0,
                        todayUnlockSucaiCount: 0,
                        isTodaySign: 0,
                        userScore: {
                            signScore: 0,
                            vipScore: 0,
                            inviteScore: 0,
                            sucaiScore: 0,
                            sucaiLimit: 10
                        },
                        shareImg: "",
                        shareText: "",
                        shareDesc: "",
                        scoreRecordList: [],
                        page: 1,
                        limit: 10,
                        total: 0,
                        status: "loadmore",
                        videoAd: null,
                        videoAdId: null,
                        isSignVideo: 0,
                        isOpenAuthorScore: 0,
                        authorScore: 0,
                        isOpenVip: 0,
                        is_open_custom_share: 0,
                        sign_custom_share_text: "",
                        myStyle: null,
                        navList: null,
                        miniprogramConfig: null
                    };
                },
                onShow: function() {
                    this.navIndex = 2, this.scoreRecordList = [], this.page = 1, this.init();
                },
                onLoad: function(t) {
                    this.setMyStyle(), t.pid && e.setStorageSync("pid", t.pid), this.getMiniConfig();
                },
                onReachBottom: function() {
                    this.getScoreRecordList();
                },
                onShareAppMessage: function(e) {
                    var t = this.shareText, i = "/pages/my/sign";
                    return void 0 === this.userinfo || "" == this.userinfo || "{}" == JSON.stringify(this.userinfo) || null == this.userinfo.user_id || null == this.userinfo.user_id || (1 == this.is_open_custom_share && (this.sign_custom_share_text = this.sign_custom_share_text.replace("[用户名]", this.userinfo.nickname), 
                    t = this.sign_custom_share_text), i = "/pages/my/sign?pid=" + this.userinfo.user_id), 
                    this.isInviteUser = 0, {
                        title: t,
                        type: 0,
                        path: i,
                        summary: this.shareDesc,
                        imageUrl: this.shareImg
                    };
                },
                onShareTimeline: function(e) {
                    var t = this.shareText, i = "";
                    return void 0 === this.userinfo || "" == this.userinfo || "{}" == JSON.stringify(this.userinfo) || null == this.userinfo.user_id || null == this.userinfo.user_id || (1 == this.is_open_custom_share && (this.sign_custom_share_text = this.sign_custom_share_text.replace("[用户名]", this.userinfo.nickname), 
                    t = this.sign_custom_share_text), i = "pid=" + this.userinfo.user_id), this.isInviteUser = 0, 
                    {
                        title: t,
                        type: 0,
                        query: i,
                        summary: this.shareDesc,
                        imageUrl: this.shareImg
                    };
                },
                methods: {
                    setMyStyle: function() {
                        var e = this;
                        (0, n.getMyStyle)().then(function(t) {
                            e.myStyle = JSON.parse(t.my_style_content), e.myStyle.my_top_backimg = e.handleImgUrl(e.myStyle.my_top_backimg), 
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
                        var t = this;
                        (0, n.addViewLog)({
                            view_page: "签到页"
                        }), this.userinfo = e.getStorageSync("userinfo"), (0, n.getTodayScore)({
                            user_id: this.userinfo.user_id
                        }).then(function(e) {
                            t.todayScore = e.todayScore, t.todayUnlockSucaiCount = e.todayUnlockSucaiRecord, 
                            t.isTodaySign = e.todaySign;
                        }), this.getScoreRecordList(), (0, n.refreshUserInfo)({
                            user_id: this.userinfo.user_id
                        }).then(function(i) {
                            t.userinfo = i.data, e.setStorageSync("token", i.token), e.setStorageSync("userinfo", t.userinfo);
                        });
                    },
                    getMiniConfig: function() {
                        var e = this;
                        (0, n.getMiniprogramConfig)().then(function(t) {
                            e.miniprogramConfig = t.data, t.data.forEach(function(t) {
                                "is_open_custom_share" == t.name && (e.is_open_custom_share = t.data), "sign_custom_share_text" == t.name && (e.sign_custom_share_text = t.data), 
                                "sign_score" == t.name && (e.userScore.signScore = t.data), "vip_score" == t.name && (e.userScore.vipScore = t.data), 
                                "invite_score" == t.name && (e.userScore.inviteScore = t.data), "sucai_score" == t.name && (e.userScore.sucaiScore = t.data), 
                                "sucai_score_limit" == t.name && (e.userScore.sucaiLimit = t.data), "poster_image" == t.name && (e.shareImg = t.data), 
                                "poster_recommend_text" == t.name && (e.shareText = t.data), "poster_desc" == t.name && (e.shareDesc = t.data), 
                                "is_open_banner" == t.name && (e.isOpenBanner = t.data), "banner_id" == t.name && (e.bannerId = t.data), 
                                "is_sign_video" == t.name && (e.isSignVideo = t.data), "video_ad_id" == t.name && (e.videoAdId = t.data), 
                                "is_open_author_score" == t.name && (e.isOpenAuthorScore = t.data), "author_publish_score" == t.name && (e.authorScore = t.data), 
                                "is_open_vip" == t.name && (e.isOpenVip = t.data);
                            }), 1 == e.isSignVideo && e.videoLoad(e.videoAdId);
                        });
                    },
                    videoLoad: function(t) {
                        var i = this, o = this;
                        e.createRewardedVideoAd && (this.videoAd = e.createRewardedVideoAd({
                            adUnitId: t
                        }), this.videoAd.onLoad(function() {
                            console.log("激励视频 广告加载成功");
                        }), this.videoAd.onError(function(e) {
                            console.log("onError event emit");
                        }), this.videoAd.onClose(function(t) {
                            t && t.isEnded ? (i.videoAd.offClose(), (0, n.sign)({
                                user_id: i.userinfo.user_id
                            }).then(function(t) {
                                200 == t.code ? e.showToast({
                                    title: "签到成功",
                                    complete: function() {
                                        o.isTodaySign = 1, o.todayScore = parseInt(parseInt(o.todayScore) + parseInt(o.userScore.signScore)), 
                                        (0, n.refreshUserInfo)({
                                            user_id: o.userinfo.user_id
                                        }).then(function(t) {
                                            o.userinfo = t.data, e.setStorageSync("token", t.token), e.setStorageSync("userinfo", o.userinfo);
                                        });
                                    }
                                }) : e.showToast({
                                    title: "签到失败"
                                });
                            })) : console.log("未观看完毕");
                        }));
                    },
                    getScoreRecordList: function() {
                        var e = this;
                        this.status = "loading";
                        var t = {
                            user_id: this.userinfo.user_id,
                            page: this.page,
                            limit: this.limit
                        };
                        (0, n.getScoreRecordList)(t).then(function(t) {
                            e.total = t.total, e.scoreRecordList.length < e.total ? (t.data.forEach(function(t) {
                                e.scoreRecordList.push(t);
                            }), e.scoreRecordList.length >= e.total ? e.status = "nomore" : (e.status = "loamore", 
                            e.page++)) : e.status = "nomore";
                        });
                    },
                    changeNav: function(e) {
                        this.navIndex = e;
                    },
                    switchPage: function(t) {
                        e.switchTab({
                            url: this.navList[t].pagePath
                        });
                    },
                    sign: function() {
                        var t = this;
                        1 == this.isSignVideo ? this.showVideoModal = !0 : (0, n.sign)({
                            user_id: this.userinfo.user_id
                        }).then(function(i) {
                            200 == i.code ? e.showToast({
                                title: "签到成功",
                                complete: function() {
                                    t.isTodaySign = 1, t.todayScore = parseInt(parseInt(t.todayScore) + parseInt(t.userScore.signScore)), 
                                    (0, n.refreshUserInfo)({
                                        user_id: t.userinfo.user_id
                                    }).then(function(i) {
                                        t.userinfo = i.data, e.setStorageSync("token", i.token), e.setStorageSync("userinfo", t.userinfo);
                                    });
                                }
                            }) : e.showToast({
                                title: "签到失败"
                            });
                        });
                    },
                    showVideo: function() {
                        var e = this;
                        this.showVideoModal = !1, this.videoAd && this.videoAd.show().catch(function() {
                            e.videoAd.load().then(function() {
                                e.videoAd.show();
                            }).catch(function(e) {
                                console.log("激励视频 广告显示失败");
                            });
                        });
                    },
                    gotoVip: function() {
                        e.navigateTo({
                            url: "/pages/vip/index"
                        });
                    }
                }
            };
            t.default = o;
        }).call(this, i("543d").default);
    },
    a5b4: function(e, t, i) {
        i.r(t);
        var n = i("7f22"), o = i("c79f");
        for (var s in o) [ "default" ].indexOf(s) < 0 && function(e) {
            i.d(t, e, function() {
                return o[e];
            });
        }(s);
        i("01ae");
        var a = i("f0c5"), r = Object(a.a)(o.default, n.b, n.c, !1, null, "287b22e6", null, !1, n.a, void 0);
        t.default = r.exports;
    },
    c79f: function(e, t, i) {
        i.r(t);
        var n = i("88bf"), o = i.n(n);
        for (var s in n) [ "default" ].indexOf(s) < 0 && function(e) {
            i.d(t, e, function() {
                return n[e];
            });
        }(s);
        t.default = o.a;
    },
    e605: function(e, t, i) {}
}, [ [ "36ca", "common/runtime", "common/vendor" ] ] ]);