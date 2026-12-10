(global.webpackJsonp = global.webpackJsonp || []).push([ [ "pages/index/topic" ], {
    "0162": function(t, i, e) {
        (function(t) {
            Object.defineProperty(i, "__esModule", {
                value: !0
            }), i.default = void 0;
            var n = e("b7d6"), o = {
                data: function() {
                    return {
                        navIndex: 1,
                        emptyDataImg: e("6ce7"),
                        showLoginModal: !1,
                        showLoginTips: "您尚未登录，无法使用该功能，是否去登录？",
                        loginContent: "",
                        userinfo: null,
                        topicList: [],
                        page: 1,
                        limit: 10,
                        status: "loadmore",
                        total: 0,
                        is_open_custom_share: 0,
                        topic_custom_share_text: "",
                        myStyle: null,
                        navList: null,
                        preNickname: "",
                        miniprogramConfig: null
                    };
                },
                onShareAppMessage: function(t) {
                    var i = "快来看看这些精彩的专题吧~~~";
                    return void 0 === this.userinfo || "" == this.userinfo || "{}" == JSON.stringify(this.userinfo) || null == this.userinfo.user_id || null == this.userinfo.user_id ? 1 == this.is_open_custom_share && (this.topic_custom_share_text = this.topic_custom_share_text.replace("[用户名]", ""), 
                    i = this.topic_custom_share_text) : 1 == this.is_open_custom_share && (this.topic_custom_share_text = this.topic_custom_share_text.replace("[用户名]", this.userinfo.nickname), 
                    i = this.topic_custom_share_text), {
                        title: i,
                        type: 0,
                        path: "/pages/index/topic",
                        summary: null != this.currentOpenSucai ? this.currentOpenSucai.sucai_content : this.sucaiTopic.sucai_topic_title,
                        imageUrl: null != this.currentOpenSucai ? this.shareImg : this.sucaiTopic.sucai_topic_cover
                    };
                },
                onShareTimeline: function(t) {
                    var i = "快来看看这些精彩的专题吧~~~";
                    return void 0 === this.userinfo || "" == this.userinfo || "{}" == JSON.stringify(this.userinfo) || null == this.userinfo.user_id || null == this.userinfo.user_id ? 1 == this.is_open_custom_share && (this.topic_custom_share_text = this.topic_custom_share_text.replace("[用户名]", ""), 
                    i = this.topic_custom_share_text) : 1 == this.is_open_custom_share && (this.topic_custom_share_text = this.topic_custom_share_text.replace("[用户名]", this.userinfo.nickname), 
                    i = this.topic_custom_share_text), {
                        title: i,
                        type: 0,
                        path: "/pages/index/topic",
                        summary: null != this.currentOpenSucai ? this.currentOpenSucai.sucai_content : this.sucaiTopic.sucai_topic_title,
                        imageUrl: null != this.currentOpenSucai ? this.shareImg : this.sucaiTopic.sucai_topic_cover
                    };
                },
                onLoad: function() {
                    this.init();
                },
                onShow: function() {
                    this.navIndex = 1;
                },
                onReachBottom: function() {
                    "loadmore" == this.status && this.getTopicList();
                },
                methods: {
                    init: function() {
                        var i = this;
                        this.userinfo = t.getStorageSync("userinfo"), (0, n.addViewLog)({
                            view_page: "专题页"
                        }), this.setMyStyle(), (0, n.getMiniprogramConfig)().then(function(t) {
                            i.miniprogramConfig = t.data, t.data.forEach(function(t) {
                                "pre_nickname" == t.name && (i.preNickname = t.data), "is_open_custom_share" == t.name && (i.is_open_custom_share = t.data), 
                                "topic_custom_share_text" == t.name && (i.topic_custom_share_text = t.data), "mini_logo" == t.name && (i.mini_logo = t.data, 
                                i.loginContent = "<div style='text-align:center;'>\n\t\t\t\t\t\t\t\t<img src=\"" + t.data + "\" style=\"margin-top:2em;width: 50%;border-radius:50%;\"></img>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div style='text-align:center;padding:20px;'>\n\t\t\t\t\t\t\t\t<span style='font-size:30px;font-weight:900;color:#000000;'>您尚未登录</span>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div style='text-align:center;margin-bottom:50px;'>\n\t\t\t\t\t\t\t\t<span style='font-size:16px;color:#666666;'>（登录后享受更多精彩哦）</span>\n\t\t\t\t\t\t\t</div>");
                            });
                        }), this.getTopicList();
                    },
                    setMyStyle: function() {
                        var t = this;
                        (0, n.getMyStyle)().then(function(i) {
                            t.myStyle = JSON.parse(i.my_style_content), t.myStyle.my_top_backimg = t.handleImgUrl(t.myStyle.my_top_backimg), 
                            t.myStyle.my_vip_backimg = t.handleImgUrl(t.myStyle.my_vip_backimg), t.myStyle.top_backimg = t.handleImgUrl(t.myStyle.top_backimg), 
                            t.myStyle.sign_btn_background = t.handleImgUrl(t.myStyle.sign_btn_background), t.myStyle.sign_top_backimg = t.handleImgUrl(t.myStyle.sign_top_backimg), 
                            t.myStyle.sign_icon = t.handleImgUrl(t.myStyle.sign_icon), t.myStyle.ic_index_inactive = t.handleImgUrl(t.myStyle.ic_index_inactive), 
                            t.myStyle.ic_index_active = t.handleImgUrl(t.myStyle.ic_index_active), t.myStyle.ic_topic_inactive = t.handleImgUrl(t.myStyle.ic_topic_inactive), 
                            t.myStyle.ic_topic_active = t.handleImgUrl(t.myStyle.ic_topic_active), t.myStyle.ic_sign_inactive = t.handleImgUrl(t.myStyle.ic_sign_inactive), 
                            t.myStyle.ic_sign_active = t.handleImgUrl(t.myStyle.ic_sign_active), t.myStyle.ic_my_inactive = t.handleImgUrl(t.myStyle.ic_my_inactive), 
                            t.myStyle.ic_my_active = t.handleImgUrl(t.myStyle.ic_my_active), t.navList = [ {
                                iconPath: t.myStyle.ic_index_inactive,
                                selectedIconPath: t.myStyle.ic_index_active,
                                text: t.myStyle.txt_index_text,
                                customIcon: !1,
                                pagePath: "/pages/index/index"
                            }, {
                                iconPath: t.myStyle.ic_topic_inactive,
                                selectedIconPath: t.myStyle.ic_topic_active,
                                text: t.myStyle.txt_topic_text,
                                customIcon: !1,
                                pagePath: "/pages/index/topic"
                            }, {
                                iconPath: t.myStyle.ic_sign_inactive,
                                selectedIconPath: t.myStyle.ic_sign_active,
                                text: t.myStyle.txt_sign_text,
                                customIcon: !1,
                                pagePath: "/pages/my/sign"
                            }, {
                                iconPath: t.myStyle.ic_my_inactive,
                                selectedIconPath: t.myStyle.ic_my_active,
                                text: t.myStyle.txt_my_text,
                                customIcon: !1,
                                pagePath: "/pages/my/index"
                            } ];
                        });
                    },
                    getTopicList: function() {
                        var t = this;
                        this.status = "loading", (0, n.getTopicList)({
                            limit: this.limit,
                            page: this.page,
                            sucai_topic_status: 1
                        }).then(function(i) {
                            t.total = i.total, i.data.length > 0 ? (i.data.forEach(function(i) {
                                i.avatar = t.getRandomArrayElements(getApp().globalData.avatarList, 5), t.topicList.push(i);
                            }), t.topicList.length >= t.total ? t.status = "nomore" : (t.status = "loadmore", 
                            t.page++)) : t.status = "nomore";
                        });
                    },
                    switchPage: function(i) {
                        2 != i || this.showLogin() ? t.switchTab({
                            url: this.navList[i].pagePath
                        }) : t.showToast({
                            title: "请先登录"
                        });
                    },
                    showLogin: function() {
                        return void 0 !== this.userinfo && "" != this.userinfo && "{}" != JSON.stringify(this.userinfo) && null != this.userinfo.user_id && null != this.userinfo.user_id || (this.showLoginModal = !0, 
                        !1);
                    },
                    afterLogin: function(t) {
                        this.userinfo = t;
                    },
                    gotoSucaiList: function(i) {
                        t.navigateTo({
                            url: "/sucaiTopic/topicSucai?sucai_topic_id=" + i.sucai_topic_id
                        });
                    }
                }
            };
            i.default = o;
        }).call(this, e("543d").default);
    },
    "10e1": function(t, i, e) {
        var n = e("6e23");
        e.n(n).a;
    },
    "19df": function(t, i, e) {
        e.r(i);
        var n = e("0162"), o = e.n(n);
        for (var a in n) [ "default" ].indexOf(a) < 0 && function(t) {
            e.d(i, t, function() {
                return n[t];
            });
        }(a);
        i.default = o.a;
    },
    "6e23": function(t, i, e) {},
    "883b": function(t, i, e) {
        (function(t) {
            var i = e("4ea4");
            e("f2e5"), i(e("66fd"));
            var n = i(e("cda8"));
            wx.__webpack_require_UNI_MP_PLUGIN__ = e, t(n.default);
        }).call(this, e("543d").createPage);
    },
    cda8: function(t, i, e) {
        e.r(i);
        var n = e("f98a"), o = e("19df");
        for (var a in o) [ "default" ].indexOf(a) < 0 && function(t) {
            e.d(i, t, function() {
                return o[t];
            });
        }(a);
        e("10e1");
        var s = e("f0c5"), c = Object(s.a)(o.default, n.b, n.c, !1, null, "c01527d4", null, !1, n.a, void 0);
        i.default = c.exports;
    },
    f98a: function(t, i, e) {
        e.d(i, "b", function() {
            return o;
        }), e.d(i, "c", function() {
            return a;
        }), e.d(i, "a", function() {
            return n;
        });
        var n = {
            uLoadmore: function() {
                return Promise.all([ e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-loadmore/u-loadmore") ]).then(e.bind(null, "6665"));
            },
            uEmpty: function() {
                return Promise.all([ e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-empty/u-empty") ]).then(e.bind(null, "d701"));
            },
            customerService: function() {
                return e.e("components/customer-service/customer-service").then(e.bind(null, "7aee"));
            },
            userlogin: function() {
                return e.e("components/userlogin/userlogin").then(e.bind(null, "6681"));
            },
            uTabbar: function() {
                return Promise.all([ e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-tabbar/u-tabbar") ]).then(e.bind(null, "db00"));
            },
            uTabbarItem: function() {
                return Promise.all([ e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-tabbar-item/u-tabbar-item") ]).then(e.bind(null, "4649"));
            }
        }, o = function() {
            this.$createElement;
            this._self._c;
        }, a = [];
    }
}, [ [ "883b", "common/runtime", "common/vendor" ] ] ]);