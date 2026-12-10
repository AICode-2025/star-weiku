(global.webpackJsonp = global.webpackJsonp || []).push([ [ "pages/index/index" ], {
    1170: function(t, i, e) {
        (function(t) {
            var s = e("4ea4");
            Object.defineProperty(i, "__esModule", {
                value: !0
            }), i.default = void 0;
            var a = s(e("9523")), n = s(e("448a")), r = s(e("263b")), c = e("b7d6");
            function u(t, i) {
                var e = Object.keys(t);
                if (Object.getOwnPropertySymbols) {
                    var s = Object.getOwnPropertySymbols(t);
                    i && (s = s.filter(function(i) {
                        return Object.getOwnPropertyDescriptor(t, i).enumerable;
                    })), e.push.apply(e, s);
                }
                return e;
            }
            function o(t) {
                for (var i = 1; i < arguments.length; i++) {
                    var e = null != arguments[i] ? arguments[i] : {};
                    i % 2 ? u(Object(e), !0).forEach(function(i) {
                        (0, a.default)(t, i, e[i]);
                    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(t, Object.getOwnPropertyDescriptors(e)) : u(Object(e)).forEach(function(i) {
                        Object.defineProperty(t, i, Object.getOwnPropertyDescriptor(e, i));
                    });
                }
                return t;
            }
            var h = {
                filters: {
                    subNickname: function(t) {
                        return t.length > 8 ? t.substring(0, 8) : t;
                    }
                },
                data: function() {
                    return {
                        showLoginModal: !1,
                        loginContent: "",
                        showLoginTips: "您尚未登录，无法使用该功能，是否去登录？",
                        navList: null,
                        myStyle: null,
                        statusBarHeight: "44px",
                        firstCatIndex: 0,
                        secondCatIndex: -1,
                        secondCatList: [],
                        thirdCatIndex: -1,
                        thirdCatList: [],
                        fourthCatIndex: -1,
                        fourthCatList: [],
                        currentLevel: 1,
                        platform: "android",
                        scrollTop: 0,
                        mode: "circle",
                        userinfo: {},
                        filterType: "createtime",
                        emptyDataImg: e("6ce7"),
                        navIndex: 0,
                        keyword: "",
                        swiperList: [],
                        sucaiCatList: [ {
                            sucai_cat_id: 0,
                            sucai_cat_name: "全部",
                            page: 0,
                            status: "loadmore",
                            sucaiList: []
                        } ],
                        limit: 8,
                        page: 1,
                        currentCatIndex: 0,
                        currentOpenSucai: null,
                        shareImg: "",
                        shareText: "",
                        shareDesc: "",
                        share_user_id: null,
                        share_sucai_id: null,
                        share_invite: 0,
                        shareSucaiItem: null,
                        isOpenScreen: 0,
                        screenId: "",
                        index_template: 0,
                        index_custom_share_text: "",
                        is_open_custom_share: 0,
                        is_verify_mode: 0,
                        mini_type: 1,
                        miniprogramConfig: null,
                        preNickname: "",
                        service_type: 1,
                        service_mobilephone: null,
                        is_open_index_suggest: 0
                    };
                },
                onShareAppMessage: function(t) {
                    var i = "/pages/index/index", e = null != this.currentOpenSucai ? this.currentOpenSucai.sucai_content : "";
                    return void 0 === this.userinfo || "" == this.userinfo || "{}" == JSON.stringify(this.userinfo) || null == this.userinfo.user_id || null == this.userinfo.user_id ? null != this.currentOpenSucai ? ((0, 
                    c.fieldCountInc)({
                        sucai_id: this.currentOpenSucai.sucai_id,
                        inc_field: "share_count"
                    }).then(function(t) {}), i = "/templete/detail/detail-simple?sucai_id=" + this.currentOpenSucai.sucai_id) : i = "/pages/index/index" : (null != this.currentOpenSucai ? ((0, 
                    c.fieldCountInc)({
                        sucai_id: this.currentOpenSucai.sucai_id,
                        inc_field: "share_count"
                    }).then(function(t) {}), i = "/templete/detail/detail-simple?sucai_id=" + this.currentOpenSucai.sucai_id + "&pid=" + this.userinfo.user_id + "&isInvite=" + this.share_invite) : i = "/pages/index/index?pid=" + this.userinfo.user_id + "&isInvite=" + this.share_invite, 
                    1 == this.is_open_custom_share && (this.index_custom_share_text = this.index_custom_share_text.replace("[用户名]", this.userinfo.nickname), 
                    e = this.index_custom_share_text + e)), {
                        title: e,
                        type: 0,
                        path: i,
                        summary: this.shareDesc,
                        imageUrl: this.shareImg
                    };
                },
                onShareTimeline: function(t) {
                    var i = "", e = null != this.currentOpenSucai ? this.currentOpenSucai.sucai_content : "";
                    return void 0 === this.userinfo || "" == this.userinfo || "{}" == JSON.stringify(this.userinfo) || null == this.userinfo.user_id || null == this.userinfo.user_id ? null != this.currentOpenSucai && (i = "sucai_id=" + this.currentOpenSucai.sucai_id) : (i = null != this.currentOpenSucai ? "sucai_id=" + this.currentOpenSucai.sucai_id + "&pid=" + this.userinfo.user_id : "pid=" + this.userinfo.user_id, 
                    1 == this.is_open_custom_share && (this.index_custom_share_text = this.index_custom_share_text.replace("[用户名]", this.userinfo.nickname), 
                    e = this.index_custom_share_text + e)), {
                        title: e,
                        type: 0,
                        query: i,
                        summary: this.shareDesc,
                        imageUrl: this.shareImg
                    };
                },
                onPullDownRefresh: function() {
                    this.refreshSucai();
                },
                onPageScroll: function(t) {
                    this.scrollTop = t.scrollTop;
                },
                onLoad: function(i) {
                    this.setMyStyle(), t.hideTabBar(), this.init(i);
                },
                onShow: function() {
                    var i = this;
                    this.navIndex = 0, this.userinfo = t.getStorageSync("userinfo"), void 0 === this.userinfo || "" == this.userinfo || "{}" == JSON.stringify(this.userinfo) || null == this.userinfo.user_id || null == this.userinfo.user_id || (0, 
                    c.refreshUserInfo)({
                        user_id: this.userinfo.user_id
                    }).then(function(e) {
                        i.userinfo = e.data, t.setStorageSync("token", e.token), t.setStorageSync("userinfo", i.userinfo);
                    });
                },
                onHide: function() {
                    this.$refs.timeline1.stopAudio(), this.$refs.timeline2.stopAudio(), this.$refs.timeline3.stopAudio(), 
                    this.$refs.timeline4.stopAudio();
                },
                onReachBottom: function() {
                    this.loadMore();
                },
                methods: {
                    setMyStyle: function() {
                        var t = this;
                        (0, c.getMyStyle)().then(function(i) {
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
                    refreshSucai: function() {
                        switch (4 == this.index_template && (1 == this.currentLevel && this.sucaiCatList.length > 0 && this.$refs.waterfall1 && this.$refs.waterfall1.refresh(), 
                        2 == this.currentLevel && this.secondCatList.length > 0 && (0 == this.secondCatIndex ? (this.$refs.waterfall1 && this.$refs.waterfall1.refresh(), 
                        this.$refs.waterfall2 && this.$refs.waterfall2.refresh()) : this.$refs.waterfall2 && this.$refs.waterfall2.refresh()), 
                        3 == this.currentLevel && this.thirdCatList.length > 0 && (0 == this.thirdCatIndex ? (this.$refs.waterfall2 && this.$refs.waterfall2.refresh(), 
                        this.$refs.waterfall3 && this.$refs.waterfall3.refresh()) : this.$refs.waterfall3 && this.$refs.waterfall3.refresh()), 
                        4 == this.currentLevel && this.fourthCatList.length > 0 && (0 == this.thirdCatIndex ? (this.$refs.waterfall3 && this.$refs.waterfall3.refresh(), 
                        this.$refs.waterfall4 && this.$refs.waterfall4.refresh()) : this.$refs.waterfall4 && this.$refs.waterfall4.refresh())), 
                        this.currentLevel) {
                          case 1:
                            this.sucaiCatList[this.currentCatIndex].page = 1, this.sucaiCatList[this.currentCatIndex].sucaiList = [], 
                            this.sucaiCatList[this.currentCatIndex].status = "loadmore";
                            break;

                          case 2:
                            this.secondCatList[this.secondCatIndex].page = 1, this.secondCatList[this.secondCatIndex].sucaiList = [], 
                            this.secondCatList[this.secondCatIndex].status = "loadmore";
                            break;

                          case 3:
                            this.thirdCatList[this.thirdCatIndex].page = 1, this.thirdCatList[this.thirdCatIndex].sucaiList = [], 
                            this.thirdCatList[this.thirdCatIndex].status = "loadmore";
                            break;

                          case 4:
                            this.fourthCatList[this.fourthCatIndex].page = 1, this.fourthCatList[this.fourthCatIndex].sucaiList = [], 
                            this.fourthCatList[this.fourthCatIndex].status = "loadmore";
                        }
                        this.loadMore();
                    },
                    init: function(i) {
                        var e = this, s = this;
                        if ((0, c.addViewLog)({
                            view_page: "首页"
                        }), this.statusBarHeight = getApp().globalData.height + "px", this.userinfo = t.getStorageSync("userinfo"), 
                        this.platform = t.getSystemInfoSync().platform, i.scene) {
                            var a = decodeURIComponent(i.scene);
                            i.pid = a.split("&")[0];
                        }
                        i.sucai_id && (this.share_sucai_id = i.sucai_id, (0, c.getSucai)({
                            sucai_id: this.share_sucai_id
                        }).then(function(t) {
                            e.shareSucaiItem = t;
                        })), i.pid && (t.setStorageSync("pid", i.pid), this.share_user_id = i.pid), 1 == i.isInvite && (this.share_invite = 1), 
                        (0, c.getSucaiCatTree)({}).then(function(t) {
                            e.sucaiCatList = t.data.map(function(t) {
                                return {
                                    sucai_cat_id: t.sucai_cat_id,
                                    sucai_cat_name: t.sucai_cat_name,
                                    page: 0,
                                    status: "loadmore",
                                    child: t.child,
                                    pid: t.pid,
                                    sucaiList: []
                                };
                            }), e.sucaiCatList = [ {
                                sucai_cat_id: 0,
                                sucai_cat_name: "全部",
                                page: 0,
                                status: "loadmore",
                                sucaiList: [],
                                pid: 0,
                                child: []
                            } ].concat((0, n.default)(e.sucaiCatList)), e.sucaiCatList.forEach(function(t) {
                                t.child.length > 0 && (t.child.forEach(function(t) {
                                    t = o(o({}, t), {}, {
                                        page: 0,
                                        status: "loadmore",
                                        sucaiList: []
                                    }), e.secondCatList.push(t), t.child.length > 0 && (t.child.forEach(function(t) {
                                        t = o(o({}, t), {}, {
                                            page: 0,
                                            status: "loadmore",
                                            sucaiList: []
                                        }), e.thirdCatList.push(t), t.child.length > 0 && (t.child.forEach(function(t) {
                                            t = o(o({}, t), {}, {
                                                page: 0,
                                                status: "loadmore",
                                                sucaiList: []
                                            }), e.fourthCatList.push(t);
                                        }), e.fourthCatIndex = 0);
                                    }), e.thirdCatIndex = 0);
                                }), e.secondCatIndex = 0);
                            }), e.secondCatList.length > 0 && (e.secondCatList = [ {
                                sucai_cat_id: -1,
                                sucai_cat_name: "全部",
                                page: 0,
                                status: "loadmore",
                                sucaiList: [],
                                pid: 0,
                                child: []
                            } ].concat((0, n.default)(e.secondCatList))), e.thirdCatList.length > 0 && (e.thirdCatList = [ {
                                sucai_cat_id: -1,
                                sucai_cat_name: "全部",
                                page: 0,
                                status: "loadmore",
                                sucaiList: [],
                                pid: 0,
                                child: []
                            } ].concat((0, n.default)(e.thirdCatList))), e.fourthCatList.length > 0 && (e.fourthCatList = [ {
                                sucai_cat_id: -1,
                                sucai_cat_name: "全部",
                                page: 0,
                                status: "loadmore",
                                sucaiList: [],
                                pid: 0,
                                child: []
                            } ].concat((0, n.default)(e.fourthCatList))), e.sucaiCatList[0].page = 1, (0, c.getSucaiList)({
                                page: e.sucaiCatList[0].page,
                                limit: e.limit,
                                sucai_cat_id: 0,
                                order: e.filterType + " desc"
                            }).then(function(t) {
                                e.sucaiCatList[0].sucaiList = t.data, null != e.shareSucaiItem && e.sucaiCatList[0].sucaiList.unshift(e.shareSucaiItem), 
                                e.sucaiCatList[0].sucaiList.length >= t.total ? e.sucaiCatList[0].status = "nomore" : e.sucaiCatList[0].page++;
                            });
                        }), (0, c.getSwiperList)({
                            swiper_status: 1
                        }).then(function(t) {
                            e.swiperList = t.data;
                        }), (0, c.getMiniprogramConfig)().then(function(t) {
                            e.miniprogramConfig = t.data, t.data.forEach(function(t) {
                                "is_open_index_suggest" == t.name && (e.is_open_index_suggest = t.data), "service_type" == t.name && (e.service_type = t.data), 
                                "service_mobilephone" == t.name && (e.service_mobilephone = t.data), "pre_nickname" == t.name && (e.preNickname = t.data), 
                                "is_open_custom_share" == t.name && (e.is_open_custom_share = t.data), "index_custom_share_text" == t.name && (e.index_custom_share_text = t.data), 
                                "index_template" == t.name && (e.index_template = t.data), "sucai_cover" == t.name && (e.shareImg = t.data), 
                                "poster_desc" == t.name && (e.shareDesc = t.data), "is_open_screen" == t.name && (e.isOpenScreen = t.data), 
                                "screen_id" == t.name && (e.screenId = t.data), "is_verify_mode" == t.name && (e.is_verify_mode = t.data), 
                                "mini_type" == t.name && (e.mini_type = t.data), "mini_logo" == t.name && (s.mini_logo = t.data, 
                                s.loginContent = "<div style='text-align:center;'>\n\t\t\t\t\t\t\t\t<img src=\"" + t.data + "\" style=\"margin-top:2em;width: 50%;border-radius:50%;\"></img>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div style='text-align:center;padding:20px;'>\n\t\t\t\t\t\t\t\t<span style='font-size:30px;font-weight:900;color:#000000;'>您尚未登录</span>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div style='text-align:center;margin-bottom:50px;'>\n\t\t\t\t\t\t\t\t<span style='font-size:16px;color:#666666;'>（".concat(1 == i.share_invite ? "您的好友正在请求您的助力，是否帮他助力?" : "登录后享受更多精彩哦", "）</span>\n\t\t\t\t\t\t\t</div>"));
                            }), 1 != e.is_verify_mode && 2 != e.mini_type || (e.platform = "ios"), 1 == e.isOpenScreen && e.screenId && (r.default.interstitial.load(e.screenId), 
                            r.default.interstitial.show());
                        });
                    },
                    showLogin: function() {
                        return void 0 !== this.userinfo && "" != this.userinfo && "{}" != JSON.stringify(this.userinfo) && null != this.userinfo.user_id && null != this.userinfo.user_id || (this.showLoginModal = !0, 
                        !1);
                    },
                    switchPage: function(i) {
                        2 != i || this.showLogin() ? t.switchTab({
                            url: this.navList[i].pagePath
                        }) : t.showToast({
                            title: "请先登录"
                        });
                    },
                    catClick: function(t, i, e) {
                        var s = this;
                        console.log("index", i), console.log("level", e), this.currentLevel = e;
                        var a = t.sucai_cat_id;
                        switch (e) {
                          case 1:
                            this.currentCatIndex = i, this.secondCatIndex = 0, this.thirdCatIndex = 0, this.fourthCatIndex = 0;
                            break;

                          case 2:
                            this.secondCatIndex = i, this.thirdCatIndex = 0, this.fourthCatIndex = 0;
                            break;

                          case 3:
                            this.thirdCatIndex = i, this.fourthCatIndex = 0;
                            break;

                          case 4:
                            this.fourthCatIndex = i;
                        }
                        if (4 == this.index_template && (1 == this.currentLevel && this.sucaiCatList.length > 0 && this.$refs.waterfall1 && this.$refs.waterfall1.refresh(), 
                        2 == this.currentLevel && this.secondCatList.length > 0 && (0 == this.secondCatIndex ? (this.$refs.waterfall1 && this.$refs.waterfall1.refresh(), 
                        this.$refs.waterfall2 && this.$refs.waterfall2.refresh()) : this.$refs.waterfall2 && this.$refs.waterfall2.refresh()), 
                        3 == this.currentLevel && this.thirdCatList.length > 0 && (0 == this.thirdCatIndex ? (this.$refs.waterfall2 && this.$refs.waterfall2.refresh(), 
                        this.$refs.waterfall3 && this.$refs.waterfall3.refresh()) : this.$refs.waterfall3 && this.$refs.waterfall3.refresh()), 
                        4 == this.currentLevel && this.fourthCatList.length > 0 && (0 == this.thirdCatIndex ? (this.$refs.waterfall3 && this.$refs.waterfall3.refresh(), 
                        this.$refs.waterfall4 && this.$refs.waterfall4.refresh()) : this.$refs.waterfall4 && this.$refs.waterfall4.refresh())), 
                        e > 1 && 0 == i && -1 == a && (t.status = "loadmore"), "loadmore" == t.status) switch (e) {
                          case 1:
                            0 == this.sucaiCatList[i].page && this.sucaiCatList[i].page++, (0, c.getSucaiList)({
                                page: this.sucaiCatList[i].page,
                                limit: this.limit,
                                sucai_cat_id: a,
                                order: this.filterType + " desc"
                            }).then(function(t) {
                                s.sucaiCatList[i].sucaiList.length >= t.total ? s.sucaiCatList[i].status = "nomore" : (t.data.forEach(function(t) {
                                    s.sucaiCatList[i].sucaiList.push(t);
                                }), s.sucaiCatList[i].sucaiList.length >= t.total ? s.sucaiCatList[i].status = "nomore" : s.sucaiCatList[i].page++);
                            });
                            break;

                          case 2:
                            0 == this.secondCatList[i].page && this.secondCatList[i].page++, -1 == a && (a = this.sucaiCatList[this.currentCatIndex].sucai_cat_id, 
                            this.secondCatList[i].page = 1, this.secondCatList[i].sucaiList = []), (0, c.getSucaiList)({
                                page: this.secondCatList[i].page,
                                limit: this.limit,
                                sucai_cat_id: a,
                                order: this.filterType + " desc"
                            }).then(function(t) {
                                s.secondCatList[i].sucaiList.length >= t.total ? s.secondCatList[i].status = "nomore" : (t.data.forEach(function(t) {
                                    s.secondCatList[i].sucaiList.push(t);
                                }), s.secondCatList[i].sucaiList.length >= t.total ? s.secondCatList[i].status = "nomore" : s.secondCatList[i].page++);
                            });
                            break;

                          case 3:
                            0 == this.thirdCatList[i].page && this.thirdCatList[i].page++, -1 == a && (a = this.secondCatList[this.secondCatIndex].sucai_cat_id, 
                            this.thirdCatList[i].page = 1, this.thirdCatList[i].sucaiList = []), (0, c.getSucaiList)({
                                page: this.thirdCatList[i].page,
                                limit: this.limit,
                                sucai_cat_id: a,
                                order: this.filterType + " desc"
                            }).then(function(t) {
                                s.thirdCatList[i].sucaiList.length >= t.total ? s.thirdCatList[i].status = "nomore" : (t.data.forEach(function(t) {
                                    s.thirdCatList[i].sucaiList.push(t);
                                }), s.thirdCatList[i].sucaiList.length >= t.total ? s.thirdCatList[i].status = "nomore" : s.thirdCatList[i].page++);
                            });
                            break;

                          case 4:
                            0 == this.fourthCatList[i].page && this.fourthCatList[i].page++, -1 == a && (a = this.thirdCatList[this.thirdCatIndex].sucai_cat_id, 
                            this.fourthCatList[i].page = 1, this.fourthCatList[i].sucaiList = []), (0, c.getSucaiList)({
                                page: this.fourthCatList[i].page,
                                limit: this.limit,
                                sucai_cat_id: a,
                                order: this.filterType + " desc"
                            }).then(function(t) {
                                s.fourthCatList[i].sucaiList.length >= t.total ? s.fourthCatList[i].status = "nomore" : (t.data.forEach(function(t) {
                                    s.fourthCatList[i].sucaiList.push(t);
                                }), s.fourthCatList[i].sucaiList.length >= t.total ? s.fourthCatList[i].status = "nomore" : s.fourthCatList[i].page++);
                            });
                        } else {
                            var n = [];
                            switch (e) {
                              case 1:
                                n = this.sucaiCatList[i].sucaiList, this.sucaiCatList[i].sucaiList = [], this.$nextTick(function() {
                                    s.sucaiCatList[i].sucaiList = n;
                                });
                                break;

                              case 2:
                                n = this.secondCatList[i].sucaiList, this.secondCatList[i].sucaiList = [], this.$nextTick(function() {
                                    s.secondCatList[i].sucaiList = n;
                                });
                                break;

                              case 3:
                                n = this.thirdCatList[i].sucaiList, this.thirdCatList[i].sucaiList = [], this.$nextTick(function() {
                                    s.thirdCatList[i].sucaiList = n;
                                });
                                break;

                              case 4:
                                n = this.fourthCatList[i].sucaiList, this.fourthCatList[i].sucaiList = [], this.$nextTick(function() {
                                    s.fourthCatList[i].sucaiList = n;
                                });
                            }
                        }
                    },
                    sucaiSort: function(t, i) {
                        var e = this;
                        null == i && (i = ""), "" != i && (0, c.updateHotKeyword)({
                            hot_keyword_name: i
                        }), this.filterType = t;
                        var s = 0;
                        switch (4 == this.index_template && (1 == this.currentLevel && this.sucaiCatList.length > 0 && this.$refs.waterfall1.refresh(), 
                        2 == this.currentLevel && this.secondCatList.length > 0 && (0 == this.secondCatIndex ? (this.$refs.waterfall1 && this.$refs.waterfall1.refresh(), 
                        this.$refs.waterfall2 && this.$refs.waterfall2.refresh()) : this.$refs.waterfall2 && this.$refs.waterfall2.refresh()), 
                        3 == this.currentLevel && this.thirdCatList.length > 0 && (0 == this.thirdCatIndex ? (this.$refs.waterfall2 && this.$refs.waterfall2.refresh(), 
                        this.$refs.waterfall3 && this.$refs.waterfall3.refresh()) : this.$refs.waterfall3 && this.$refs.waterfall3.refresh()), 
                        4 == this.currentLevel && this.fourthCatList.length > 0 && (0 == this.thirdCatIndex ? (this.$refs.waterfall3 && this.$refs.waterfall3.refresh(), 
                        this.$refs.waterfall4 && this.$refs.waterfall4.refresh()) : this.$refs.waterfall4 && this.$refs.waterfall4.refresh())), 
                        this.currentLevel) {
                          case 1:
                            this.sucaiCatList[this.currentCatIndex].status = "loadmore", this.sucaiCatList[this.currentCatIndex].page = 1;
                            var a = {
                                page: this.sucaiCatList[this.currentCatIndex].page,
                                limit: this.limit,
                                sucai_cat_id: this.sucaiCatList[this.currentCatIndex].sucai_cat_id,
                                order: this.filterType + " desc",
                                sucai_content: i
                            };
                            i || (a = {
                                page: this.sucaiCatList[this.currentCatIndex].page,
                                limit: this.limit,
                                sucai_cat_id: this.sucaiCatList[this.currentCatIndex].sucai_cat_id,
                                order: this.filterType + " desc"
                            }), (0, c.getSucaiList)(a).then(function(t) {
                                e.sucaiCatList[e.currentCatIndex].sucaiList = [], e.$nextTick(function() {
                                    e.sucaiCatList[e.currentCatIndex].sucaiList = t.data;
                                }), e.sucaiCatList[e.currentCatIndex].sucaiList.length >= t.total ? e.sucaiCatList[e.currentCatIndex].status = "nomore" : e.sucaiCatList[e.currentCatIndex].page++;
                            });
                            break;

                          case 2:
                            -1 == (s = this.secondCatList[this.secondCatIndex].sucai_cat_id) && (s = this.sucaiCatList[this.currentCatIndex].sucai_cat_id), 
                            this.secondCatList[this.secondCatIndex].page = 1, this.secondCatList[this.secondCatIndex].status = "loadmore", 
                            a = {
                                page: this.secondCatList[this.secondCatIndex].page,
                                limit: this.limit,
                                sucai_cat_id: s,
                                order: this.filterType + " desc",
                                sucai_content: i
                            }, i || (a = {
                                page: this.secondCatList[this.secondCatIndex].page,
                                limit: this.limit,
                                sucai_cat_id: s,
                                order: this.filterType + " desc"
                            }), (0, c.getSucaiList)(a).then(function(t) {
                                e.secondCatList[e.secondCatIndex].sucaiList = [], e.$nextTick(function() {
                                    e.secondCatList[e.secondCatIndex].sucaiList = t.data;
                                }), e.secondCatList[e.secondCatIndex].sucaiList.length >= t.total ? e.secondCatList[e.secondCatIndex].status = "nomore" : e.secondCatList[e.secondCatIndex].page++;
                            });
                            break;

                          case 3:
                            -1 == (s = this.thirdCatList[this.thirdCatIndex].sucai_cat_id) && (s = this.secondCatList[this.secondCatIndex].sucai_cat_id), 
                            this.thirdCatList[this.thirdCatIndex].status = "loadmore", this.thirdCatList[this.thirdCatIndex].page = 1, 
                            a = {
                                page: this.thirdCatList[this.thirdCatIndex].page,
                                limit: this.limit,
                                sucai_cat_id: s,
                                order: this.filterType + " desc",
                                sucai_content: i
                            }, i || (a = {
                                page: this.thirdCatList[this.thirdCatIndex].page,
                                limit: this.limit,
                                sucai_cat_id: s,
                                order: this.filterType + " desc"
                            }), (0, c.getSucaiList)(a).then(function(t) {
                                e.thirdCatList[e.thirdCatIndex].sucaiList = [], e.$nextTick(function() {
                                    e.thirdCatList[e.thirdCatIndex].sucaiList = t.data;
                                }), e.thirdCatList[e.thirdCatIndex].sucaiList.length >= t.total ? e.thirdCatList[e.thirdCatIndex].status = "nomore" : e.thirdCatList[e.thirdCatIndex].page++;
                            });
                            break;

                          case 4:
                            -1 == (s = this.fourthCatList[this.fourthCatIndex].sucai_cat_id) && (s = this.thirdCatList[this.thirdCatIndex].sucai_cat_id), 
                            this.fourthCatList[this.fourthCatIndex].status = "loadmore", this.fourthCatList[this.fourthCatIndex].page = 1, 
                            a = {
                                page: this.fourthCatList[this.fourthCatIndex].page,
                                limit: this.limit,
                                sucai_cat_id: s,
                                order: this.filterType + " desc",
                                sucai_content: i
                            }, i || (a = {
                                page: this.fourthCatList[this.fourthCatIndex].page,
                                limit: this.limit,
                                sucai_cat_id: s,
                                order: this.filterType + " desc"
                            }), (0, c.getSucaiList)({
                                page: this.fourthCatList[this.fourthCatIndex].page,
                                limit: this.limit,
                                sucai_cat_id: s,
                                order: this.filterType + " desc",
                                sucai_content: i
                            }).then(function(t) {
                                e.fourthCatList[e.fourthCatIndex].sucaiList = [], e.$nextTick(function() {
                                    e.fourthCatList[e.fourthCatIndex].sucaiList = t.data;
                                }), e.fourthCatList[e.fourthCatIndex].sucaiList.length >= t.total ? e.fourthCatList[e.fourthCatIndex].status = "nomore" : e.fourthCatList[e.fourthCatIndex].page++;
                            });
                        }
                    },
                    loadMore: function() {
                        var i = this, e = 0;
                        switch (this.currentLevel) {
                          case 1:
                            "loadmore" == this.sucaiCatList[this.currentCatIndex].status && (this.sucaiCatList[this.currentCatIndex].status = "loading", 
                            (0, c.getSucaiList)({
                                page: this.sucaiCatList[this.currentCatIndex].page,
                                limit: this.limit,
                                sucai_cat_id: this.sucaiCatList[this.currentCatIndex].sucai_cat_id,
                                order: this.filterType + " desc",
                                sucai_content: this.keyword
                            }).then(function(e) {
                                t.stopPullDownRefresh(), e.data.length > 0 && e.data.forEach(function(t) {
                                    null != i.shareSucaiItem ? t.sucai_id != i.shareSucaiItem.sucai_id && i.sucaiCatList[i.currentCatIndex].sucaiList.push(t) : i.sucaiCatList[i.currentCatIndex].sucaiList.push(t);
                                }), i.sucaiCatList[i.currentCatIndex].sucaiList.length >= e.total ? i.sucaiCatList[i.currentCatIndex].status = "nomore" : (i.sucaiCatList[i.currentCatIndex].status = "loadmore", 
                                i.sucaiCatList[i.currentCatIndex].page++);
                            }));
                            break;

                          case 2:
                            "loadmore" == this.secondCatList[this.secondCatIndex].status && (e = this.secondCatList[this.secondCatIndex].sucai_cat_id, 
                            console.log("level 2 sucai_cat_id", e), -1 == e && (e = this.sucaiCatList[this.currentCatIndex].sucai_cat_id), 
                            console.log("level 2 sucai_cat_id", e), this.secondCatList[this.secondCatIndex].status = "loading", 
                            (0, c.getSucaiList)({
                                page: this.secondCatList[this.secondCatIndex].page,
                                limit: this.limit,
                                sucai_cat_id: e,
                                order: this.filterType + " desc",
                                sucai_content: this.keyword
                            }).then(function(e) {
                                t.stopPullDownRefresh(), e.data.length > 0 && e.data.forEach(function(t) {
                                    null != i.shareSucaiItem ? t.sucai_id != i.shareSucaiItem.sucai_id && i.secondCatList[i.secondCatIndex].sucaiList.push(t) : i.secondCatList[i.secondCatIndex].sucaiList.push(t);
                                }), i.secondCatList[i.secondCatIndex].sucaiList.length >= e.total ? i.secondCatList[i.secondCatIndex].status = "nomore" : (i.secondCatList[i.secondCatIndex].status = "loadmore", 
                                i.secondCatList[i.secondCatIndex].page++);
                            }));
                            break;

                          case 3:
                            "loadmore" == this.thirdCatList[this.thirdCatIndex].status && (-1 == (e = this.thirdCatList[this.thirdCatIndex].sucai_cat_id) && (e = this.secondCatList[this.secondCatIndex].sucai_cat_id), 
                            this.thirdCatList[this.thirdCatIndex].status = "loading", (0, c.getSucaiList)({
                                page: this.thirdCatList[this.thirdCatIndex].page,
                                limit: this.limit,
                                sucai_cat_id: e,
                                order: this.filterType + " desc",
                                sucai_content: this.keyword
                            }).then(function(e) {
                                t.stopPullDownRefresh(), e.data.length > 0 && e.data.forEach(function(t) {
                                    null != i.shareSucaiItem ? t.sucai_id != i.shareSucaiItem.sucai_id && i.thirdCatList[i.thirdCatIndex].sucaiList.push(t) : i.thirdCatList[i.thirdCatIndex].sucaiList.push(t);
                                }), i.thirdCatList[i.thirdCatIndex].sucaiList.length >= e.total ? i.thirdCatList[i.thirdCatIndex].status = "nomore" : (i.thirdCatList[i.thirdCatIndex].status = "loadmore", 
                                i.thirdCatList[i.thirdCatIndex].page++);
                            }));
                            break;

                          case 4:
                            "loadmore" == this.fourthCatList[this.fourthCatIndex].status && (-1 == (e = this.fourthCatList[this.fourthCatIndex].sucai_cat_id) && (e = this.thirdCatList[this.thirdCatIndex].sucai_cat_id), 
                            this.fourthCatList[this.fourthCatIndex].status = "loading", (0, c.getSucaiList)({
                                page: this.fourthCatList[this.fourthCatIndex].page,
                                limit: this.limit,
                                sucai_cat_id: e,
                                order: this.filterType + " desc",
                                sucai_content: this.keyword
                            }).then(function(e) {
                                t.stopPullDownRefresh(), e.data.length > 0 && e.data.forEach(function(t) {
                                    null != i.shareSucaiItem ? t.sucai_id != i.shareSucaiItem.sucai_id && i.fourthCatList[i.fourthCatIndex].sucaiList.push(t) : i.fourthCatList[i.fourthCatIndex].sucaiList.push(t);
                                }), i.fourthCatList[i.fourthCatIndex].sucaiList.length >= e.total ? i.fourthCatList[i.fourthCatIndex].status = "nomore" : (i.fourthCatList[i.fourthCatIndex].status = "loadmore", 
                                i.fourthCatList[i.fourthCatIndex].page++);
                            }));
                        }
                    },
                    searchSucai: function() {
                        this.sucaiSort(this.filterType, this.keyword);
                    },
                    gotoUserpage: function(i) {
                        t.navigateTo({
                            url: "/pages/resource/userpage?user_id=" + i
                        });
                    },
                    gotoVip: function() {
                        t.navigateTo({
                            url: "/pages/vip/index"
                        });
                    },
                    swiperClickHandle: function(i) {
                        var e = this.swiperList[i];
                        if (console.log(e), 1 == e.swiper_type) if ("/pages/index/index" == e.swiper_url || "/pages/my/index" == e.swiper_url || "/pages/my/sign" == e.swiper_url || "/pages/index/topic" == e.swiper_url) if ("/pages/my/sign" == e.swiper_url) {
                            if (!this.showLogin()) return void t.showToast({
                                title: "请先登录"
                            });
                            t.switchTab({
                                url: e.swiper_url
                            });
                        } else t.switchTab({
                            url: e.swiper_url
                        }); else t.navigateTo({
                            url: e.swiper_url
                        });
                        2 == e.swiper_type && t.navigateTo({
                            url: "/pages/common/webview?url=" + encodeURIComponent(e.swiper_url)
                        }), 3 == e.swiper_type && t.navigateToMiniProgram({
                            appId: e.swiper_appid,
                            path: e.swiper_url,
                            success: function(t) {}
                        });
                    },
                    goSucai: function(i) {
                        t.navigateTo({
                            url: "/templete/detail/detail-simple?sucai_id=" + i
                        });
                    }
                }
            };
            i.default = h;
        }).call(this, e("543d").default);
    },
    2279: function(t, i, e) {
        e.r(i);
        var s = e("1170"), a = e.n(s);
        for (var n in s) [ "default" ].indexOf(n) < 0 && function(t) {
            e.d(i, t, function() {
                return s[t];
            });
        }(n);
        i.default = a.a;
    },
    "2a0a": function(t, i, e) {
        (function(t) {
            var i = e("4ea4");
            e("f2e5"), i(e("66fd"));
            var s = i(e("43e8"));
            wx.__webpack_require_UNI_MP_PLUGIN__ = e, t(s.default);
        }).call(this, e("543d").createPage);
    },
    "43e8": function(t, i, e) {
        e.r(i);
        var s = e("c311"), a = e("2279");
        for (var n in a) [ "default" ].indexOf(n) < 0 && function(t) {
            e.d(i, t, function() {
                return a[t];
            });
        }(n);
        e("e690");
        var r = e("f0c5"), c = Object(r.a)(a.default, s.b, s.c, !1, null, "55eeca1c", null, !1, s.a, void 0);
        i.default = c.exports;
    },
    "8fb8": function(t, i, e) {},
    c311: function(t, i, e) {
        e.d(i, "b", function() {
            return a;
        }), e.d(i, "c", function() {
            return n;
        }), e.d(i, "a", function() {
            return s;
        });
        var s = {
            uAvatar: function() {
                return Promise.all([ e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-avatar/u-avatar") ]).then(e.bind(null, "a035"));
            },
            uSearch: function() {
                return Promise.all([ e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-search/u-search") ]).then(e.bind(null, "8df5"));
            },
            uSwiper: function() {
                return Promise.all([ e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-swiper/u-swiper") ]).then(e.bind(null, "75d3"));
            },
            uScrollList: function() {
                return Promise.all([ e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-scroll-list/u-scroll-list") ]).then(e.bind(null, "538c"));
            },
            suggestSucaiThree: function() {
                return e.e("components/suggest-sucai-three/suggest-sucai-three").then(e.bind(null, "dcec"));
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
            uEmpty: function() {
                return Promise.all([ e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-empty/u-empty") ]).then(e.bind(null, "d701"));
            },
            uToast: function() {
                return e.e("uni_modules/uview-ui/components/u-toast/u-toast").then(e.bind(null, "b333"));
            },
            uTabbar: function() {
                return Promise.all([ e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-tabbar/u-tabbar") ]).then(e.bind(null, "db00"));
            },
            uTabbarItem: function() {
                return Promise.all([ e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-tabbar-item/u-tabbar-item") ]).then(e.bind(null, "4649"));
            },
            uBackTop: function() {
                return Promise.all([ e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-back-top/u-back-top") ]).then(e.bind(null, "6679"));
            },
            customerService: function() {
                return e.e("components/customer-service/customer-service").then(e.bind(null, "7aee"));
            },
            userlogin: function() {
                return e.e("components/userlogin/userlogin").then(e.bind(null, "6681"));
            }
        }, a = function() {
            this.$createElement;
            var t = (this._self._c, {
                backgroundColor: this.myStyle.c_back2top_background
            }), i = {
                fontSize: "32rpx",
                color: this.myStyle.c_back2top_text
            };
            this.$mp.data = Object.assign({}, {
                $root: {
                    a0: t,
                    a1: i
                }
            });
        }, n = [];
    },
    e690: function(t, i, e) {
        var s = e("8fb8");
        e.n(s).a;
    }
}, [ [ "2a0a", "common/runtime", "common/vendor" ] ] ]);