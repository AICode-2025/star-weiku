(global.webpackJsonp = global.webpackJsonp || []).push([ [ "templete/detail/detail-simple" ], {
    "12e8": function(i, e, s) {
        (function(i) {
            var e = s("4ea4");
            s("f2e5"), e(s("66fd"));
            var n = e(s("5fd7"));
            wx.__webpack_require_UNI_MP_PLUGIN__ = s, i(n.default);
        }).call(this, s("543d").createPage);
    },
    "2a4a": function(i, e, s) {
        s.r(e);
        var n = s("6d09"), t = s.n(n);
        for (var u in n) [ "default" ].indexOf(u) < 0 && function(i) {
            s.d(e, i, function() {
                return n[i];
            });
        }(u);
        e.default = t.a;
    },
    "3b67": function(i, e, s) {},
    "5fd7": function(i, e, s) {
        s.r(e);
        var n = s("7bc0"), t = s("2a4a");
        for (var u in t) [ "default" ].indexOf(u) < 0 && function(i) {
            s.d(e, i, function() {
                return t[i];
            });
        }(u);
        s("aabf");
        var c = s("f0c5"), a = Object(c.a)(t.default, n.b, n.c, !1, null, "2a177971", null, !1, n.a, void 0);
        e.default = a.exports;
    },
    "6d09": function(i, e, s) {
        (function(i) {
            var n = s("4ea4");
            Object.defineProperty(e, "__esModule", {
                value: !0
            }), e.default = void 0;
            var t = n(s("9523")), u = s("b7d6");
            function c(i, e) {
                var s = Object.keys(i);
                if (Object.getOwnPropertySymbols) {
                    var n = Object.getOwnPropertySymbols(i);
                    e && (n = n.filter(function(e) {
                        return Object.getOwnPropertyDescriptor(i, e).enumerable;
                    })), s.push.apply(s, n);
                }
                return s;
            }
            function a(i) {
                for (var e = 1; e < arguments.length; e++) {
                    var s = null != arguments[e] ? arguments[e] : {};
                    e % 2 ? c(Object(s), !0).forEach(function(e) {
                        (0, t.default)(i, e, s[e]);
                    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(i, Object.getOwnPropertyDescriptors(s)) : c(Object(s)).forEach(function(e) {
                        Object.defineProperty(i, e, Object.getOwnPropertyDescriptor(s, e));
                    });
                }
                return i;
            }
            var o = {
                data: function() {
                    return {
                        showCardNo: !1,
                        vipCardNo: null,
                        vipList: [],
                        selectVip: {},
                        showVipPay: !1,
                        mgtop: "margin-top:88px;",
                        intoSwiperIndex: "",
                        path: "",
                        customStyleData:{color:'#333'},
                        poster_recommend_text: "为您推荐了一个素材",
                        poster_desc: "",
                        poster_image: null,
                        poster_qrcode: null,
                        showPoster: !1,
                        showSocialGroupQrcode: !1,
                        loadingSkeleton: !0,
                        currentSwiperIndex: 0,
                        currentDocIndex: 0,
                        reportModal: !1,
                        showReportModal: !1,
                        showDownload: !1,
                        showLoginModal: !1,
                        loginContent: "",
                        mini_logo: "",
                        showLoginTips: "您尚未登录，无法使用该功能，是否去登录？",
                        sucai_id: null,
                        sucai_cover: null,
                        sucai: null,
                        userinfo: null,
                        videoImg: s("d3fd"),
                        vipImg: s("296d"),
                        scoreImg: s("79a0"),
                        wechatpayImg: s("ecbc"),
                        inviteImg: s("a0da"),
                        share_sucai_id: null,
                        share_user_id: null,
                        share_invite: 0,
                        isSubscribed: !1,
                        currentOpenSucaiOrder: {
                            is_unlock: 0
                        },
                        currentOpenSucai: null,
                        showPay: !1,
                        currentTaskRecord: null,
                        videoId: null,
                        videoContext: null,
                        currentType: 1,
                        subscribeIds: [],
                        videoAdId: null,
                        shareImg: null,
                        shareText: null,
                        shareDesc: null,
                        is_open_vip: 1,
                        isInviteUser: 0,
                        detailContent: null,
                        platform: "android",
                        unlockTip: {
                            type: "success",
                            title: "提示",
                            message: "解锁成功",
                            iconUrl: s("50dc")
                        },
                        isFav: !1,
                        reportList: [],
                        currentReportType: null,
                        task_logic: 1,
                        day_video_limit: 5,
                        video_already_time: 0,
                        backIcon: "arrow-left",
                        homeIcon: "home",
                        is_open_custom_share: 0,
                        detail_custom_share_text: "",
                        disclaimers: null,
                        timer: null,
                        vipAlreadyExchangeNum: 0,
                        doc_preview: 0,
                        invite_need_video: 0,
                        doc_preview_images: [],
                        day_help_limit: 0,
                        user_day_help_count: 0,
                        is_verify_mode: 0,
                        mini_type: 1,
                        navList: null,
                        myStyle: null,
                        preNickname: "",
                        sucaiVipId: [],
                        miniprogramConfig: null,
                        is_from_share: 0,
                        isOpenBanner: 0,
                        bannerId: null
                    };
                },
                watch: {
                    "currentOpenSucaiOrder.is_unlock": {
                        handler: function(i, e) {
                            1 == i && (null != this.sucai.pay_content && "" != this.sucai.pay_content ? this.detailContent = this.replaceImg(this.sucai.pay_content) : null != this.sucai.free_content && "" != this.sucai.free_content && (this.detailContent = this.replaceImg(this.sucai.free_content)));
                        }
                    }
                },
                onShareAppMessage: function(i) {
                    (0, u.fieldCountInc)({
                        sucai_id: this.sucai.sucai_id,
                        inc_field: "share_count"
                    }).then(function(i) {
                        console.log(i);
                    });
                    var e = null != this.sucai ? this.sucai.sucai_content : "这里有一个神秘素材等你发现~~~", s = "/templete/detail/detail-simple?sucai_id=" + this.sucai.sucai_id + "&pid=" + this.userinfo.user_id + "&isInvite=" + this.isInviteUser + "&type=detail";
                    return void 0 === this.userinfo || "" == this.userinfo || "{}" == JSON.stringify(this.userinfo) || null == this.userinfo.user_id || null == this.userinfo.user_id ? s = null != this.sucai ? "/templete/detail/detail-simple?sucai_id=" + this.sucai.sucai_id + "&type=detail" : "/pages/index/index" : (s = null != this.sucai ? "/templete/detail/detail-simple?sucai_id=" + this.sucai.sucai_id + "&pid=" + this.userinfo.user_id + "&isInvite=" + this.isInviteUser + "&type=detail" : "/pages/index/index?pid=" + this.userinfo.user_id + "&isInvite=" + this.isInviteUser + "&type=detail", 
                    1 == this.is_open_custom_share && (this.detail_custom_share_text = this.detail_custom_share_text.replace("[用户名]", this.userinfo.nickname), 
                    e = this.detail_custom_share_text + e)), {
                        title: e,
                        type: 0,
                        path: s,
                        summary: this.shareDesc,
                        imageUrl: this.shareImg
                    };
                },
                onShareTimeline: function(i) {
                    var e = "", s = null != this.sucai ? this.sucai.sucai_content : "这里有一个神秘素材等你发现~~~";
                    return void 0 === this.userinfo || "" == this.userinfo || "{}" == JSON.stringify(this.userinfo) || null == this.userinfo.user_id || null == this.userinfo.user_id ? e = "sucai_id=" + this.sucai.sucai_id + "&type=detail" : (e = "sucai_id=" + this.sucai.sucai_id + "&pid=" + this.userinfo.user_id + "&type=detail", 
                    1 == this.is_open_custom_share && (this.detail_custom_share_text = this.detail_custom_share_text.replace("[用户名]", this.userinfo.nickname), 
                    s = this.detail_custom_share_text + s)), {
                        title: s,
                        query: e,
                        type: 0,
                        summary: this.shareDesc,
                        imageUrl: this.shareImg
                    };
                },
                onLoad: function(e) {
                    var s = this, n = this;
                    this.setMyStyle(), (0, u.addViewLog)({
                        view_page: "素材详情页"
                    }), this.vipList = this.globalVipList, this.userinfo = i.getStorageSync("userinfo"), 
                    this.platform = i.getSystemInfoSync().platform;
                    var t = wx.getSystemInfoSync().statusBarHeight;
                    if (this.mgtop = "margin-top:" + (t + 50) + "px;", e.type && (this.is_from_share = 1), 
                    (0, u.getSucaiReportType)().then(function(i) {
                        s.reportList = i.map(function(i) {
                            return {
                                name: i.sucai_report_type_name,
                                id: i.sucai_report_type_id
                            };
                        });
                    }), e.scene) {
                        var c = decodeURIComponent(e.scene);
                        c.indexOf("&") > 0 ? (this.is_from_share = 1, e.pid = c.split("&")[0], e.sucai_id = c.split("&")[1]) : e.sucai_id = c;
                    }
                    e.sucai_id && (this.share_sucai_id = e.sucai_id), e.pid && (i.setStorageSync("pid", e.pid), 
                    this.share_user_id = e.pid), e && (this.sucai_id = e.sucai_id, (0, u.getMiniprogramConfig)().then(function(t) {
                        s.miniprogramConfig = t.data, t.data.forEach(function(i) {
                            "is_open_banner" == i.name && (s.isOpenBanner = i.data), "banner_id" == i.name && (s.bannerId = i.data), 
                            "pre_nickname" == i.name && (s.preNickname = i.data), "is_open_custom_share" == i.name && (s.is_open_custom_share = i.data), 
                            "detail_custom_share_text" == i.name && (s.detail_custom_share_text = i.data), "task_logic" == i.name && (s.task_logic = i.data), 
                            "day_video_limit" == i.name && (s.day_video_limit = i.data), "mini_logo" == i.name && (s.mini_logo = i.data, 
                            n.loginContent = "<div style='text-align:center;'>\n\t\t\t\t\t\t\t\t<img src=\"" + i.data + "\" style=\"margin-top:2em;width: 50%;border-radius:50%;\"></img>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div style='text-align:center;padding:20px;'>\n\t\t\t\t\t\t\t\t<span style='font-size:30px;font-weight:900;color:#000000;'>您尚未登录</span>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div style='text-align:center;margin-bottom:50px;'>\n\t\t\t\t\t\t\t\t<span style='font-size:16px;color:#666666;'>（".concat(1 == e.isInvite ? "您的好友正在请求您的助力，是否帮他助力?" : "登录后享受更多精彩哦", "）</span>\n\t\t\t\t\t\t\t</div>")), 
                            "video_ad_id" == i.name && (s.videoAdId = i.data), "sucai_cover" == i.name && (s.shareImg = i.data, 
                            s.sucai_cover = i.data, s.poster_image = s.shareImg), "poster_recommend_text" == i.name && (s.shareText = i.data, 
                            s.poster_recommend_text = i.data), "poster_desc" == i.name && (s.shareDesc = i.data, 
                            s.poster_desc = i.data), "help_msg_id" != i.name && "subscribe_msg_id" != i.name && "score_msg_id" != i.name || (s.subscribeIds.push(i.data), 
                            console.log("subscribeIdes", s.subscribeIds)), "is_open_vip" == i.name && (s.is_open_vip = i.data), 
                            "disclaimers" == i.name && (s.disclaimers = s.replaceImg(i.data, 2)), "doc_preview" == i.name && (s.doc_preview = i.data), 
                            "invite_need_video" == i.name && (s.invite_need_video = i.data), "day_help_limit" == i.name && (s.day_help_limit = parseInt(i.data), 
                            console.log("day_help_limit", s.day_help_limit)), "is_verify_mode" == i.name && (s.is_verify_mode = i.data), 
                            "mini_type" == i.name && (s.mini_type = i.data);
                        }), 1 != s.is_verify_mode && 2 != s.mini_type || (s.platform = "ios"), 1 == e.isInvite && (s.share_invite = 1, 
                        s.showLogin() && ((0, u.getDayVideoFinishCount)({
                            user_id: s.userinfo.user_id,
                            sucai_id: s.share_sucai_id
                        }).then(function(i) {
                            i && (s.video_already_time = i);
                        }), s.showLogin() && (1 == s.invite_need_video ? s.videoInvite() : s.handleInvite()))), 
                        (0, u.getSucai)({
                            sucai_id: s.sucai_id
                        }).then(function(e) {
                            if (s.sucai = e, null != s.vipList && null != s.vipList && s.vipList.length > 0 && s.sucai.vip_id) {
                                s.sucaiVipId = s.sucai.vip_id.split(",");
                                for (var n = [], t = 0; t < s.vipList.length; t++) s.isInArray(s.vipList[t].vip_id, s.sucaiVipId) && n.push(s.vipList[t]);
                                s.vipList = n, s.selectVip = s.vipList[0];
                            }
                            if (s.sucai.user && s.sucai.user.nickname.length > 10 && (s.sucai.user.nickname = s.sucai.user.nickname.substring(0, 10)), 
                            s.poster_desc = s.sucai.sucai_content, s.userinfo && (0, u.getDetailMiniQrcode)({
                                user_id: s.userinfo.user_id,
                                openid: s.userinfo.openid,
                                sucai_id: s.sucai_id
                            }).then(function(i) {
                                s.poster_qrcode = i;
                            }), 4 == s.sucai.sucai_type_id && 1 == s.doc_preview) {
                                for (var c = s.sucai.sucai_doc.substr(0, s.sucai.sucai_doc.lastIndexOf(".")) + "/", a = 0; a < s.sucai.trial_doc_page; a++) "xls" == s.getFileExt(s.sucai.sucai_doc) || "xlsx" == s.getFileExt(s.sucai.sucai_doc) ? s.doc_preview_images.push(c + "1-" + (a + 1) + ".jpg") : s.doc_preview_images.push(c + (a + 1) + ".jpg");
                                s.doc_preview_images.length > 0 && (s.poster_image = s.doc_preview_images[0]);
                            }
                            return s.shareText = s.sucai.sucai_content.substr(0, 20) + "...", s.shareDesc = s.sucai.sucai_content, 
                            s.currentOpenSucai = s.sucai, null != s.sucai.sucai_images && "" != s.sucai.sucai_images && "null" != s.sucai.sucai_images ? (s.sucai.sucai_images = JSON.parse(s.sucai.sucai_images), 
                            s.sucai.sucai_images && s.sucai.sucai_images.length > 0 && (s.shareImg = s.sucai.sucai_images[0].url), 
                            s.doc_preview_images.length > 0 && (s.shareImg = s.doc_preview_images[0]), s.poster_image = s.shareImg) : (s.sucai.sucai_images = [], 
                            s.sucai.sucai_images.push({
                                url: s.sucai_cover
                            }), s.shareImg = s.sucai.sucai_images[0].url, s.doc_preview_images.length > 0 && (s.shareImg = s.doc_preview_images[0]), 
                            s.poster_image = s.shareImg), 2 == s.sucai.sucai_type_id && (s.videoId = "mainVideo" + s.sucai.sucai_id, 
                            s.videoContext = i.createVideoContext(s.videoId)), null != s.sucai.free_content && (s.detailContent = s.replaceImg(s.sucai.free_content)), 
                            s.showLogin() && ((0, u.getFav)({
                                user_id: s.userinfo.user_id,
                                sucai_id: s.sucai_id
                            }).then(function(i) {
                                i && (s.isFav = !0);
                            }), (0, u.isSubscribe)({
                                user_id: s.sucai.user ? s.sucai.user_id : 0,
                                subscribe_user_id: s.userinfo.user_id
                            }).then(function(i) {
                                i && (s.isSubscribed = !0);
                            })), 0 != s.sucaiVipId.length || 0 != s.sucai.sucai_price && "" != s.sucai.sucai_price || 0 != s.sucai.is_open_invite || 0 != s.sucai.is_open_video || 0 != s.sucai.sucai_score && null != s.sucai.sucai_score && "" != s.sucai.sucai_score ? s.sucai.user && s.sucai.user.user_id == s.userinfo.user_id ? (s.currentOpenSucaiOrder.is_unlock = 1, 
                            null != s.sucai.pay_content && "" != s.sucai.pay_content && (s.detailContent = s.replaceImg(s.sucai.pay_content)), 
                            void (s.loadingSkeleton = !1)) : (s.showLogin() && ((0, u.getTodayUnlock)({
                                user_id: s.userinfo.user_id
                            }).then(function(i) {
                                s.vipAlreadyExchangeNum = i;
                            }), (0, u.getDayVideoFinishCount)({
                                user_id: s.userinfo.user_id,
                                sucai_id: s.sucai_id
                            }).then(function(i) {
                                i && (s.video_already_time = i);
                            }), (0, u.getSucaiStatus)({
                                sucai_id: s.sucai.sucai_id,
                                user_id: s.userinfo.user_id
                            }).then(function(i) {
                                s.currentOpenSucaiOrder = i, 0 == s.currentOpenSucaiOrder.is_unlock && (0, u.getScoreOrder)({
                                    user_id: s.userinfo.user_id,
                                    sucai_id: s.sucai.sucai_id
                                }).then(function(i) {
                                    200 == i.code ? (s.currentOpenSucaiOrder.is_unlock = 1, null != s.sucai.pay_content && "" != s.sucai.pay_content && (s.detailContent = s.replaceImg(s.sucai.pay_content))) : (null != s.userinfo.vip_id && 0 != s.userinfo.vip_id && parseFloat(s.userinfo.vip.pay_rate) > 0 && (s.currentOpenSucai.vip_price = parseFloat(s.currentOpenSucai.sucai_price * s.userinfo.vip.pay_rate).toFixed(2)), 
                                    (0, u.getVipUnlock)({
                                        user_id: s.userinfo.user_id,
                                        sucai_id: s.sucai.sucai_id
                                    }).then(function(i) {
                                        i ? (s.currentOpenSucaiOrder.is_unlock = 1, null != s.sucai.pay_content && "" != s.sucai.pay_content && (s.detailContent = s.replaceImg(s.sucai.pay_content))) : 0 == s.currentOpenSucaiOrder.is_unlock && (1 != s.currentOpenSucai.is_open_video && 1 != s.currentOpenSucai.is_open_invite || s.getTaskRecord());
                                    }));
                                });
                            })), void (s.loadingSkeleton = !1)) : (s.currentOpenSucaiOrder.is_unlock = 1, null != s.sucai.pay_content && "" != s.sucai.pay_content && (s.detailContent = s.replaceImg(s.sucai.pay_content)), 
                            void (s.loadingSkeleton = !1));
                        });
                    }));
                },
                methods: {
                    setMyStyle: function() {
                        var i = this;
                        (0, u.getMyStyle)().then(function(e) {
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
                    vipChange: function(i) {
                        this.selectVip = i;
                    },
                    closeVipPay: function() {
                        this.showVipPay = !1;
                    },
                    closeGroupQrcode: function() {
                        this.showSocialGroupQrcode = !1;
                    },
                    joinSocialGroup: function() {
                        this.showLogin() && (1 == this.currentOpenSucaiOrder.is_unlock ? this.showSocialGroupQrcode = !0 : this.showPay = !0);
                    },
                    vipUnlock: function() {
                        var i = this, e = this;
                        this.userinfo.vip.free_times > this.vipAlreadyExchangeNum ? (0, u.addVipUnlock)({
                            user_id: this.userinfo.user_id,
                            sucai_id: this.currentOpenSucai.sucai_id
                        }).then(function(s) {
                            s && i.$refs.uToast.show(a(a({}, i.unlockTip), {}, {
                                complete: function() {
                                    e.currentOpenSucaiOrder.is_unlock = 1, e.showPay = !1;
                                }
                            }));
                        }) : this.$refs.uToast.show({
                            title: "提示",
                            type: "info",
                            message: "今日会员免费解锁额度已使用完"
                        });
                    },
                    setSucaiContent: function() {
                        1 == this.currentOpenSucaiOrder.is_unlock && null != this.sucai.pay_content && "" != this.sucai.pay_content ? this.detailContent = this.replaceImg(this.sucai.pay_content) : null != this.sucai.free_content && (this.detailContent = this.replaceImg(this.sucai.free_content));
                    },
                    report: function() {
                        var i = this;
                        this.reportModal = !1, (0, u.addSucaiReport)({
                            sucai_report_type_id: this.currentReportType.id,
                            sucai_id: this.sucai_id,
                            user_id: this.userinfo.user_id
                        }).then(function(e) {
                            e && i.$refs.uToast.show({
                                message: "举报成功",
                                type: "success"
                            });
                        });
                    },
                    showReportFunc: function() {
                        this.showReportModal = !0;
                    },
                    closeReport: function() {
                        this.reportModal = !1;
                    },
                    closeReportModal: function() {
                        this.showReportModal = !1;
                    },
                    selectClick: function(i) {
                        this.showLogin() && (this.currentReportType = i, this.reportModal = !0);
                    },
                    afterLogin: function(i) {
                        var e = this;
                        this.userinfo = i, 1 == this.share_invite && ((0, u.getDayVideoFinishCount)({
                            user_id: this.userinfo.user_id,
                            sucai_id: this.share_sucai_id
                        }).then(function(i) {
                            i && (e.video_already_time = i);
                        }), (0, u.getDetailMiniQrcode)({
                            user_id: this.userinfo.user_id,
                            openid: this.userinfo.openid,
                            sucai_id: this.sucai.sucai_id
                        }).then(function(i) {
                            e.poster_qrcode = i;
                        }), 1 == this.invite_need_video ? this.videoInvite() : this.handleInvite()), (0, 
                        u.getTodayUnlock)({
                            user_id: this.userinfo.user_id
                        }).then(function(i) {
                            e.vipAlreadyExchangeNum = i;
                        }), (0, u.getFav)({
                            user_id: this.userinfo.user_id,
                            sucai_id: this.sucai_id
                        }).then(function(i) {
                            i && (e.isFav = !0);
                        }), (0, u.getDayVideoFinishCount)({
                            user_id: this.userinfo.user_id,
                            sucai_id: this.sucai_id
                        }).then(function(i) {
                            i && (e.video_already_time = i);
                        }), (0, u.isSubscribe)({
                            user_id: this.sucai.user ? this.sucai.user_id : 0,
                            subscribe_user_id: this.userinfo.user_id
                        }).then(function(i) {
                            i && (e.isSubscribed = !0);
                        }), (0, u.getSucaiStatus)({
                            sucai_id: this.sucai.sucai_id,
                            user_id: this.userinfo.user_id
                        }).then(function(i) {
                            e.currentOpenSucaiOrder = i, 0 == e.currentOpenSucaiOrder.is_unlock ? (0, u.getScoreOrder)({
                                user_id: e.userinfo.user_id,
                                sucai_id: e.sucai.sucai_id
                            }).then(function(i) {
                                200 == i.code ? (e.currentOpenSucaiOrder.is_unlock = 1, null != e.sucai.pay_content && "" != e.sucai.pay_content && (e.detailContent = e.replaceImg(e.sucai.pay_content))) : (null != e.userinfo.vip_id && 0 != e.userinfo.vip_id && parseFloat(e.userinfo.vip.pay_rate) > 0 && (e.currentOpenSucai.vip_price = parseFloat(e.currentOpenSucai.sucai_price * e.userinfo.vip.pay_rate).toFixed(2)), 
                                (0, u.getVipUnlock)({
                                    user_id: e.userinfo.user_id,
                                    sucai_id: e.sucai.sucai_id
                                }).then(function(i) {
                                    i ? (e.currentOpenSucaiOrder.is_unlock = 1, null != e.sucai.pay_content && "" != e.sucai.pay_content && (e.detailContent = e.replaceImg(e.sucai.pay_content))) : 1 != e.currentOpenSucai.is_open_video && 1 != e.currentOpenSucai.is_open_invite || e.getTaskRecord();
                                }));
                            }) : null != e.sucai.pay_content && "" != e.sucai.pay_content && (e.detailContent = e.replaceImg(e.sucai.pay_content));
                        });
                    },
                    fav: function() {
                        var i = this;
                        if (this.isFav) this.delFav(); else {
                            if (this.timer) return void console.log("拦截");
                            this.timer = setTimeout(function() {
                                console.log("收藏"), i.addFav();
                            }, 500);
                        }
                    },
                    addFav: function() {
                        var i = this;
                        this.showLogin() && (0, u.addFav)({
                            sucai_id: this.sucai.sucai_id,
                            user_id: this.userinfo.user_id
                        }).then(function(e) {
                            e && (i.timer = null, i.isFav = !0);
                        });
                    },
                    delFav: function() {
                        var i = this;
                        this.showLogin() && (0, u.delFav)({
                            sucai_id: this.sucai_id,
                            user_id: this.userinfo.user_id
                        }).then(function(e) {
                            e && (i.isFav = !1);
                        });
                    },
                    inviteUser: function() {
                        this.isInviteUser = 1, "" != this.sucai.sucai_images && null != this.sucai.sucai_images && (Array.isArray(this.sucai.sucai_images) && this.sucai.sucai_images.length > 0 ? this.shareImg = this.currentOpenSucai.sucai_images[0].url : this.shareImg = this.currentOpenSucai.sucai_images, 
                        this.doc_preview_images.length > 0 && (this.shareImg = this.doc_preview_images[0]), 
                        this.poster_image = this.shareImg);
                    },
                    shareSucai: function(i) {
                        var e = this;
                        this.isInviteUser = 0, this.currentOpenSucai = i, "" != this.sucai.sucai_images && null != this.sucai.sucai_images ? Array.isArray(this.sucai.sucai_images) ? this.shareImg = this.currentOpenSucai.sucai_images[0].url : this.shareImg = this.currentOpenSucai.sucai_images : this.shareImg = this.sucai_cover, 
                        this.doc_preview_images.length > 0 && (this.shareImg = this.doc_preview_images[0]), 
                        this.poster_image = this.shareImg, this.$nextTick(function() {
                            e.showPoster = !0;
                        });
                    },
                    showLogin: function() {
                        return void 0 !== this.userinfo && "" != this.userinfo && "{}" != JSON.stringify(this.userinfo) && null != this.userinfo.user_id && null != this.userinfo.user_id || (this.showLoginModal = !0, 
                        !1);
                    },
                    subscribe: function(i) {
                        var e = this;
                        this.showLogin() && (this.isSubscribed ? (0, u.cancelSubscribe)({
                            user_id: i.user ? i.user.user_id : 0,
                            subscribe_user_id: this.userinfo.user_id
                        }).then(function(i) {
                            i && (e.isSubscribed = !1);
                        }) : (0, u.subscribeUser)({
                            user_id: i.user ? i.user.user_id : 0,
                            subscribe_user_id: this.userinfo.user_id,
                            openid: this.userinfo.openid
                        }).then(function(i) {
                            i && (e.isSubscribed = !0);
                        }));
                    },
                    previewSwiperImage: function(i) {
                        var e = this;
                        this.currentSwiperIndex = i;
                        var s = this.sucai.sucai_images.map(function(i) {
                            return i.url;
                        }), n = this.sucai.sucai_images[i].url;
                        this.showLogin() && (this.currentOpenSucai = this.sucai, 1 == this.currentOpenSucaiOrder.is_unlock ? wx.previewImage({
                            current: n,
                            urls: s
                        }) : 1 == this.currentOpenSucai.sucai_type_id ? (0, u.getTopicOrderStatus)({
                            sucai_id: this.sucai.sucai_id,
                            user_id: this.userinfo.user_id
                        }).then(function(i) {
                            if (null != i) return e.currentOpenSucaiOrder.is_unlock = 1, void wx.previewImage({
                                current: n,
                                urls: s
                            });
                            if (e.currentOpenSucai.vip_id) {
                                var t = e.currentOpenSucai.vip_id.split(",");
                                return e.userinfo.vip_id && e.isInArray(e.userinfo.vip_id, t) ? (e.currentOpenSucaiOrder.is_unlock = 1, 
                                void wx.previewImage({
                                    current: n,
                                    urls: s
                                })) : void (e.showVipPay = !0);
                            }
                            (0, u.getSucaiStatus)({
                                sucai_id: e.sucai.sucai_id,
                                user_id: e.userinfo.user_id
                            }).then(function(i) {
                                e.currentOpenSucaiOrder = i, 1 == e.currentOpenSucaiOrder.is_unlock ? wx.previewImage({
                                    current: n,
                                    urls: s
                                }) : (0, u.getScoreOrder)({
                                    user_id: e.userinfo.user_id,
                                    sucai_id: e.sucai.sucai_id
                                }).then(function(i) {
                                    if (200 == i.code) return e.currentOpenSucaiOrder.is_unlock = 1, void wx.previewImage({
                                        current: n,
                                        urls: s
                                    });
                                    null != e.userinfo.vip_id && 0 != e.userinfo.vip_id && parseFloat(e.userinfo.vip.pay_rate) > 0 && (e.currentOpenSucai.vip_price = parseFloat(e.currentOpenSucai.sucai_price * e.userinfo.vip.pay_rate).toFixed(2)), 
                                    (0, u.getVipUnlock)({
                                        user_id: e.userinfo.user_id,
                                        sucai_id: e.sucai.sucai_id
                                    }).then(function(i) {
                                        i ? (e.currentOpenSucaiOrder.is_unlock = 1, wx.previewImage({
                                            current: n,
                                            urls: s
                                        })) : (1 != e.currentOpenSucai.is_open_video && 1 != e.currentOpenSucai.is_open_invite || e.getTaskRecord(), 
                                        e.showPay = !0);
                                    });
                                });
                            });
                        }) : wx.previewImage({
                            current: n,
                            urls: s
                        }));
                    },
                    previewImage: function(i, e) {
                        var s = this;
                        console.log("图片预览", e);
                        var n = e.sucai_images.map(function(i) {
                            return i.url;
                        }), t = i.target.dataset.src;
                        this.showLogin() && (this.currentOpenSucai = e, 1 == this.currentOpenSucaiOrder.is_unlock ? wx.previewImage({
                            current: t,
                            urls: n
                        }) : 1 == this.currentOpenSucai.sucai_type_id ? (0, u.getTopicOrderStatus)({
                            sucai_id: e.sucai_id,
                            user_id: this.userinfo.user_id
                        }).then(function(i) {
                            if (null != i) return s.currentOpenSucaiOrder.is_unlock = 1, void wx.previewImage({
                                current: t,
                                urls: n
                            });
                            if (s.currentOpenSucai.vip_id) {
                                var c = s.currentOpenSucai.vip_id.split(",");
                                return s.userinfo.vip_id && s.isInArray(s.userinfo.vip_id, c) ? (s.currentOpenSucaiOrder.is_unlock = 1, 
                                void wx.previewImage({
                                    current: t,
                                    urls: n
                                })) : void (s.showVipPay = !0);
                            }
                            (0, u.getSucaiStatus)({
                                sucai_id: e.sucai_id,
                                user_id: s.userinfo.user_id
                            }).then(function(i) {
                                s.currentOpenSucaiOrder = i, 1 == s.currentOpenSucaiOrder.is_unlock ? wx.previewImage({
                                    current: t,
                                    urls: n
                                }) : (0, u.getScoreOrder)({
                                    user_id: s.userinfo.user_id,
                                    sucai_id: e.sucai_id
                                }).then(function(i) {
                                    if (200 == i.code) return s.currentOpenSucaiOrder.is_unlock = 1, void wx.previewImage({
                                        current: t,
                                        urls: n
                                    });
                                    null != s.userinfo.vip_id && 0 != s.userinfo.vip_id && parseFloat(s.userinfo.vip.pay_rate) > 0 && (s.currentOpenSucai.vip_price = parseFloat(s.currentOpenSucai.sucai_price * s.userinfo.vip.pay_rate).toFixed(2)), 
                                    (0, u.getVipUnlock)({
                                        user_id: s.userinfo.user_id,
                                        sucai_id: e.sucai_id
                                    }).then(function(i) {
                                        i ? (s.currentOpenSucaiOrder.is_unlock = 1, wx.previewImage({
                                            current: t,
                                            urls: n
                                        })) : (1 != s.currentOpenSucai.is_open_video && 1 != s.currentOpenSucai.is_open_invite || s.getTaskRecord(), 
                                        s.showPay = !0);
                                    });
                                });
                            });
                        }) : wx.previewImage({
                            current: t,
                            urls: n
                        }));
                    },
                    previewDocImage: function() {
                        var i = this.doc_preview_images, e = this.doc_preview_images[this.currentDocIndex];
                        wx.previewImage({
                            current: e,
                            urls: i
                        });
                    },
                    getTaskRecord: function() {
                        var i = this;
                        (0, u.getTaskRecord)({
                            sucai_id: this.currentOpenSucai.sucai_id,
                            user_id: this.userinfo.user_id
                        }).then(function(e) {
                            e ? (i.currentTaskRecord = e, 1 == i.currentTaskRecord.is_finish && (i.currentOpenSucaiOrder.is_unlock = 1)) : (0, 
                            u.createTaskRecord)({
                                sucai_id: i.currentOpenSucai.sucai_id,
                                user_id: i.userinfo.user_id
                            }).then(function(e) {
                                e && (i.currentTaskRecord = e, 1 == i.currentTaskRecord.is_finish && (i.currentOpenSucaiOrder.is_unlock = 1));
                            });
                        });
                    },
                    handlePlay: function(i, e) {
                        var s = this;
                        this.currentOpenSucai = e, this.showLogin() ? 0 == this.currentOpenSucaiOrder.is_unlock && (0, 
                        u.getTopicOrderStatus)({
                            sucai_id: e.sucai_id,
                            user_id: this.userinfo.user_id
                        }).then(function(i) {
                            if (null != i) return s.currentOpenSucaiOrder.is_unlock = 1, void s.handleAction();
                            if (s.currentOpenSucai.vip_id) {
                                var n = s.currentOpenSucai.vip_id.split(",");
                                return s.userinfo.vip_id && s.isInArray(s.userinfo.vip_id, n) ? (s.currentOpenSucaiOrder.is_unlock = 1, 
                                void s.handleAction()) : void (s.showVipPay = !0);
                            }
                            (0, u.getScoreOrder)({
                                user_id: s.userinfo.user_id,
                                sucai_id: e.sucai_id
                            }).then(function(i) {
                                200 == i.code ? s.currentOpenSucaiOrder.is_unlock = 1 : (null != s.userinfo.vip_id && 0 != s.userinfo.vip_id && parseFloat(s.userinfo.vip.pay_rate) > 0 && (s.currentOpenSucai.vip_price = parseFloat(s.currentOpenSucai.sucai_price * s.userinfo.vip.pay_rate).toFixed(2)), 
                                (0, u.getVipUnlock)({
                                    user_id: s.userinfo.user_id,
                                    sucai_id: e.sucai_id
                                }).then(function(i) {
                                    i ? s.currentOpenSucaiOrder.is_unlock = 1 : (0, u.getSucaiStatus)({
                                        sucai_id: s.sucai.sucai_id,
                                        user_id: s.userinfo.user_id
                                    }).then(function(i) {
                                        s.currentOpenSucaiOrder = i, 0 == s.currentOpenSucaiOrder.is_unlock && (1 != s.currentOpenSucai.is_open_video && 1 != s.currentOpenSucai.is_open_invite || s.getTaskRecord(), 
                                        null != s.currentOpenSucai.video_free_second && s.currentOpenSucai.video_free_second > 0 || (s.videoContext.pause(), 
                                        s.videoContext.seek(0), s.showPay = !0));
                                    });
                                }));
                            });
                        }) : (this.videoContext.pause(), this.videoContext.seek(0));
                    },
                    closePay: function() {
                        console.log("closePay"), this.showPay = !1;
                    },
                    openPay: function(e, s) {
                        var n = this, t = this;
                        this.showLogin() && (this.currentType = s, this.currentOpenSucai = e, (0, u.getTopicOrderStatus)({
                            sucai_id: e.sucai_id,
                            user_id: this.userinfo.user_id
                        }).then(function(s) {
                            if (null != s) return n.currentOpenSucaiOrder.is_unlock = 1, void n.handleAction();
                            if (n.userinfo.vip_id && n.isInArray(n.userinfo.vip_id, n.sucaiVipId)) return n.currentOpenSucaiOrder.is_unlock = 1, 
                            void n.handleAction();
                            if (n.currentOpenSucai.vip_id) {
                                var c = n.currentOpenSucai.vip_id.split(",");
                                return n.userinfo.vip_id && n.isInArray(n.userinfo.vip_id, c) ? (n.currentOpenSucaiOrder.is_unlock = 1, 
                                void n.handleAction()) : void (n.showVipPay = !0);
                            }
                            return 0 != n.sucaiVipId.length || 0 != e.sucai_price && "" != e.sucai_price || null != e.is_open_invite && 0 != e.is_open_invite || null != e.is_open_video && 0 != e.is_open_video || 0 != e.sucai_score && null != e.sucai_score && "" != e.sucai_score ? e.user && e.user.user_id == n.userinfo.user_id ? (n.currentOpenSucaiOrder.is_unlock = 1, 
                            void n.handleAction()) : void (1 != n.currentOpenSucaiOrder.is_unlock ? (0, u.getScoreOrder)({
                                user_id: n.userinfo.user_id,
                                sucai_id: e.sucai_id
                            }).then(function(s) {
                                if (200 == s.code) return n.currentOpenSucaiOrder.is_unlock = 1, void n.handleAction();
                                null != n.userinfo.vip_id && 0 != n.userinfo.vip_id && parseFloat(n.userinfo.vip.pay_rate) > 0 && (n.currentOpenSucai.vip_price = parseFloat(n.currentOpenSucai.sucai_price * n.userinfo.vip.pay_rate).toFixed(2)), 
                                (0, u.getVipUnlock)({
                                    user_id: n.userinfo.user_id,
                                    sucai_id: e.sucai_id
                                }).then(function(e) {
                                    e ? (n.currentOpenSucaiOrder.is_unlock = 1, n.handleAction()) : (0, u.getSucaiStatus)({
                                        sucai_id: n.sucai.sucai_id,
                                        user_id: n.userinfo.user_id
                                    }).then(function(e) {
                                        n.currentOpenSucaiOrder = e, 0 == n.currentOpenSucaiOrder.is_unlock ? (1 != n.currentOpenSucai.is_open_video && 1 != n.currentOpenSucai.is_open_invite || n.getTaskRecord(), 
                                        t.subscribeIds.length > 0 && (console.log("订阅消息"), i.requestSubscribeMessage({
                                            tmplIds: t.subscribeIds,
                                            success: function(i) {
                                                console.log(i);
                                            }
                                        })), n.showPay = !0) : n.handleAction();
                                    });
                                });
                            }) : n.handleAction()) : (n.currentOpenSucaiOrder.is_unlock = 1, void n.handleAction());
                        }));
                    },
                    scoreOrder: function() {
                        var e = this;
                        this.showLogin() && (parseInt(this.userinfo.user_score) >= this.currentOpenSucai.sucai_score ? (0, 
                        u.createScoreOrder)({
                            user_id: this.userinfo.user_id,
                            sucai_id: this.currentOpenSucai.sucai_id
                        }).then(function(i) {
                            e.currentOpenSucaiOrder.is_unlock = 1, e.$refs.uToast.show(a({}, e.unlockTip)), 
                            e.handleAction();
                        }) : i.showToast({
                            title: "您的积分不足"
                        }));
                    },
                    payOrder: function() {
                        var e = this;
                        this.showLogin() && (0, u.wechatPaySucai)({
                            user_id: this.userinfo.user_id,
                            sucai_id: this.currentOpenSucai.sucai_id
                        }).then(function(s) {
                            i.requestPayment({
                                provider: "wxpay",
                                timeStamp: s.timestamp,
                                nonceStr: s.nonceStr,
                                package: s.package,
                                signType: s.signType,
                                paySign: s.paySign,
                                success: function(i) {
                                    e.currentOpenSucaiOrder.is_unlock = 1, e.$refs.uToast.show(a({}, e.unlockTip)), 
                                    e.handleAction();
                                },
                                fail: function(e) {
                                    console.log(e), -1 != e.errMsg.indexOf("requestPayment:fail cancel") ? i.showToast({
                                        title: "取消支付"
                                    }) : i.showToast({
                                        title: "支付错误"
                                    });
                                }
                            });
                        });
                    },
                    handleAction: function() {
                        this.setSucaiContent(), this.showPay = !1;
                        var e = this;
                        1 == this.currentType && (wx.setClipboardData({
                            data: this.sucai.sucai_content,
                            success: function() {
                                (0, u.fieldCountInc)({
                                    sucai_id: e.currentOpenSucai.sucai_id,
                                    inc_field: "download_count"
                                }).then(function(i) {
                                    console.log(i);
                                }), i.showToast({
                                    title: "复制文案成功"
                                });
                            }
                        }), "" != this.sucai.sucai_images && null != this.sucai.sucai_images && 1 == this.sucai.sucai_type_id && this.downloadImages()), 
                        2 == this.currentType && (2 == this.sucai.sucai_type_id && (this.showDownload = !0), 
                        3 == this.sucai.sucai_type_id && wx.setClipboardData({
                            data: this.sucai.sucai_audio,
                            success: function() {
                                (0, u.fieldCountInc)({
                                    sucai_id: e.currentOpenSucai.sucai_id,
                                    inc_field: "download_count"
                                }).then(function(i) {
                                    console.log(i);
                                }), i.showToast({
                                    title: "复制音频链接成功，请到浏览器粘贴链接进行下载",
                                    icon: "none"
                                });
                            }
                        }), 4 == this.sucai.sucai_type_id && this.sendDoc(this.sucai)), 3 == this.currentType && ((0, 
                        u.fieldCountInc)({
                            sucai_id: e.currentOpenSucai.sucai_id,
                            inc_field: "download_count"
                        }).then(function(i) {
                            console.log(i);
                        }), wx.setClipboardData({
                            data: this.sucai.sucai_pan
                        })), 4 == this.currentType && wx.setClipboardData({
                            data: this.sucai.sucai_pan_code
                        }), 5 == this.currentType && this.$refs["audio".concat(this.sucai.sucai_id)].start(this.sucai.sucai_id), 
                        6 == this.currentType && (i.showLoading({
                            title: "加载中"
                        }), wx.downloadFile({
                            url: this.sucai.sucai_doc,
                            success: function(e) {
                                if (i.hideLoading(), console.log(e), 200 === e.statusCode) {
                                    var s = e.tempFilePath;
                                    wx.openDocument({
                                        filePath: s,
                                        success: function(i) {
                                            console.log("打开文档成功");
                                        }
                                    });
                                }
                            },
                            fail: function(e) {
                                i.hideLoading(), console.log(e);
                            }
                        })), 7 == this.currentType && this.downloadImages(), 8 == this.currentType && this.sendVideo(this.sucai), 
                        9 == this.currentType && ((0, u.fieldCountInc)({
                            sucai_id: e.currentOpenSucai.sucai_id,
                            inc_field: "download_count"
                        }).then(function(i) {
                            console.log(i);
                        }), wx.setClipboardData({
                            data: "网盘链接：" + this.sucai.sucai_pan + "  网盘密码：" + this.sucai.sucai_pan_code
                        }));
                    },
                    showVideoAd: function() {
                        1 == this.sucai.is_open_video && 0 == this.currentTaskRecord.is_finish_video && this.showVideo();
                    },
                    videoLoad: function(e) {
                        var s = this;
                        i.createRewardedVideoAd && (this.videoAd = i.createRewardedVideoAd({
                            adUnitId: e
                        }), this.videoAd.onLoad(function() {
                            console.log("激励视频 广告加载成功");
                        }), this.videoAd.onError(function(i) {
                            console.log("onError event emit");
                        }), this.videoAd.onClose(function(e) {
                            console.log(e), e && e.isEnded ? (s.videoAd.offClose(), console.log("观看完毕"), (0, 
                            u.finishVideoTask)({
                                task_record_id: s.currentTaskRecord.task_record_id,
                                sucai_id: s.currentTaskRecord.sucai_id
                            }).then(function(e) {
                                if (s.currentTaskRecord.is_finish_video = 1, "finish" == e) return s.currentOpenSucaiOrder.is_unlock = 1, 
                                s.currentTaskRecord.is_finish = 1, void i.showToast({
                                    title: "解锁成功",
                                    duration: 2e3
                                });
                                1 == s.currentTaskRecord.is_finish_invite || 0 == s.currentOpenSucai.is_open_invite ? (s.currentOpenSucaiOrder.is_unlock = 1, 
                                s.currentTaskRecord.is_finish = 1, i.showToast({
                                    title: "解锁成功",
                                    duration: 2e3
                                })) : s.getTaskRecord();
                            })) : console.log("未观看完毕");
                        }));
                    },
                    showPosterFunc: function() {
                        this.showLogin() && (this.showPoster = !0);
                    },
                    saveImage: function() {
                        var e = this;
                        i.getSetting({
                            complete: function(i) {
                                console.log(i);
                            }
                        }), i.saveImageToPhotosAlbum({
                            filePath: this.path,
                            success: function(i) {
                                e.showPoster = !1, e.$refs.uToast.show({
                                    message: "保存成功，请到相册分享",
                                    type: "success",
                                    duration: "2000"
                                });
                            },
                            fail: function(i) {
                                "saveImageToPhotosAlbum:fail:auth denied" !== i.errMsg && "saveImageToPhotosAlbum:fail auth deny" !== i.errMsg && "saveImageToPhotosAlbum:fail authorize no response" !== i.errMsg || wx.showModal({
                                    message: "提示",
                                    content: "需要您授权保存相册",
                                    showCancel: !1,
                                    success: function(i) {
                                        wx.openSetting({
                                            success: function(i) {
                                                i.authSetting["scope.writePhotosAlbum"] ? e.$refs.uToast.show({
                                                    message: "授权成功，请重新保存",
                                                    type: "success",
                                                    duration: "2000"
                                                }) : (e.showPoster = !1, e.$refs.uToast.show({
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
                    gotoVip: function() {
                        i.navigateTo({
                            url: "/pages/vip/index"
                        });
                    },
                    handleInvite: function() {
                        var e = this, s = {
                            sucai_id: this.sucai_id,
                            user_id: this.share_user_id,
                            help_user_id: this.userinfo.user_id
                        };
                        console.log("助力实现"), this.userinfo.user_id != this.share_user_id ? (0, u.getUserDayHelpCount)({
                            user_id: this.userinfo.user_id
                        }).then(function(n) {
                            e.user_day_help_count = n, console.log("user_day_help_count", e.user_day_help_count), 
                            0 != e.day_help_limit && e.user_day_help_count >= e.day_help_limit ? i.showToast({
                                title: "今日助力已达上限",
                                icon: "none"
                            }) : (0, u.createInviteRecord)(s).then(function(e) {
                                e ? i.showToast({
                                    title: "助力成功",
                                    duration: 2e3
                                }) : i.showToast({
                                    title: "您已助力过",
                                    duration: 2e3
                                });
                            });
                        }) : (console.log("不能给自己助力"), i.showToast({
                            title: "您不能给自己助力",
                            icon: "none"
                        }));
                    },
                    videoInvite: function() {
                        var e = this;
                        i.createRewardedVideoAd && (console.log("this.videoAdId", this.videoAdId), this.videoAd = i.createRewardedVideoAd({
                            adUnitId: this.videoAdId
                        }), this.videoAd.onLoad(function() {
                            console.log("激励视频 广告加载成功");
                        }), this.videoAd.onError(function(i) {
                            console.log("onError event emit");
                        }), this.videoAd.onClose(function(s) {
                            console.log(s), s && s.isEnded ? (e.videoAd.offClose(), console.log("观看完毕"), e.handleInvite()) : (console.log("未观看完毕"), 
                            i.showToast({
                                title: "助力失败",
                                icon: "none"
                            }));
                        }), this.videoAd && this.videoAd.show().catch(function() {
                            e.videoAd.load().then(function() {
                                e.videoAd.show();
                            }).catch(function(i) {
                                console.log("激励视频 广告显示失败");
                            });
                        })), console.log("bbb");
                    },
                    showVideo: function() {
                        var i = this;
                        this.videoAd || this.videoLoad(this.videoAdId), this.videoAd && this.videoAd.show().catch(function() {
                            i.videoAd.load().then(function() {
                                i.videoAd.show();
                            }).catch(function(i) {
                                console.log("激励视频 广告显示失败");
                            });
                        });
                    },
                    sendVideo: function(e) {
                        wx.showLoading({
                            title: "下载中.."
                        }), i.downloadFile({
                            url: e.sucai_video,
                            success: function(i) {
                                200 == i.statusCode && (console.log("res.statusCode", i), wx.shareVideoMessage({
                                    videoPath: i.tempFilePath,
                                    success: function(i) {
                                        console.log("转发成功！！！", i), wx.hideLoading();
                                    },
                                    fail: console.error
                                }));
                            },
                            fail: console.error
                        });
                    },
                    closeDownload: function() {
                        this.showDownload = !1;
                    },
                    sendDoc: function(e) {
                        var s = e.sucai_doc.substr(e.sucai_doc.lastIndexOf(".") + 1), n = e.sucai_doc_title;
                        e.sucai_doc_title.indexOf(".") >= 0 && (n = e.sucai_doc_title.substr(0, e.sucai_doc_title.indexOf("."))), 
                        wx.showLoading({
                            title: "下载中.."
                        }), console.log("sucai_doc_url", e.sucai_doc), i.downloadFile({
                            url: e.sucai_doc,
                            filePath: "".concat(wx.env.USER_DATA_PATH, "/").concat(n, ".").concat(s),
                            success: function(i) {
                                console.log("download res", i), 200 == i.statusCode && ((0, u.fieldCountInc)({
                                    sucai_id: e.sucai_id,
                                    inc_field: "download_count"
                                }).then(function(i) {
                                    console.log(i);
                                }), wx.shareFileMessage({
                                    filePath: i.filePath,
                                    fileType: s,
                                    success: function(i) {
                                        console.log("转发成功！！！", i), wx.hideLoading();
                                    },
                                    fileName: n + "." + s,
                                    fail: console.error
                                }));
                            },
                            fail: console.error
                        });
                    },
                    trialDoc: function(e) {
                        var s = e.trial_doc;
                        1 == this.currentOpenSucaiOrder.is_unlock && (s = e.sucai_doc), "" == s || null == s ? (i.showToast({
                            title: "该文档不支持试看",
                            icon: "none"
                        }), this.openPay(e, 6)) : (i.showLoading({
                            title: "加载中"
                        }), wx.downloadFile({
                            url: s,
                            success: function(e) {
                                if (i.hideLoading(), 200 === e.statusCode) {
                                    var s = e.tempFilePath;
                                    wx.openDocument({
                                        filePath: s,
                                        success: function(i) {
                                            console.log("打开文档成功");
                                        }
                                    });
                                }
                            },
                            fail: function(e) {
                                i.hideLoading(), console.log(e);
                            }
                        }));
                    },
                    downloadImages: function() {
                        this.downForque().then(function(i) {
                            wx.hideLoading(), wx.showToast({
                                title: "下载完成",
                                icon: "none"
                            });
                        }).catch(function(i) {
                            wx.hideLoading();
                        });
                    },
                    downForque: function() {
                        var i = this, e = Promise.resolve();
                        return this.currentOpenSucai.sucai_images.forEach(function(s, n) {
                            e = e.then(function() {
                                return i.download(s.url, n);
                            });
                        }), e;
                    },
                    download: function(i, e) {
                        var s = this.currentOpenSucai.sucai_images.length;
                        return new Promise(function(n, t) {
                            wx.downloadFile({
                                url: i,
                                success: function(i) {
                                    var u = i.tempFilePath;
                                    wx.saveImageToPhotosAlbum({
                                        filePath: u,
                                        success: function(i) {
                                            wx.showLoading({
                                                title: "下载中(" + (e + 1) + "/" + s + ")"
                                            }), n(i);
                                        },
                                        fail: function(e) {
                                            t(i);
                                        }
                                    });
                                },
                                fail: function(i) {
                                    t(i);
                                }
                            });
                        });
                    },
                    videoTimeUpdateHandler: function(e, s) {
                        0 == this.currentOpenSucaiOrder.is_unlock && (null != s.video_free_second && s.video_free_second > 0 ? e.detail.currentTime >= s.video_free_second && (this.videoContext.pause(), 
                        this.videoContext.seek(0), i.showToast({
                            title: "试看结束"
                        }), this.showPay = !0) : (this.videoContext.pause(), this.videoContext.seek(0), 
                        this.showPay = !0));
                    },
                    openPayHandle: function() {},
                    goBack: function() {
                        1 == this.is_from_share ? (console.log("goHome"), i.reLaunch({
                            url: "/pages/index/index"
                        })) : (console.log("goBack"), i.navigateBack());
                    },
                    goHome: function() {
                        console.log("goHome"), i.reLaunch({
                            url: "/pages/index/index"
                        });
                    },
                    gotoUserpage: function(e) {
                        i.navigateTo({
                            url: "/pages/resource/userpage?user_id=" + e
                        });
                    },
                    swiperLeft: function() {
                        this.currentSwiperIndex > 0 && (this.currentSwiperIndex = this.currentSwiperIndex - 1);
                    },
                    swiperRight: function() {
                        this.currentSwiperIndex < this.sucai.sucai_images.length - 1 && (this.currentSwiperIndex = this.currentSwiperIndex + 1);
                    },
                    docLeft: function() {
                        this.currentDocIndex > 0 && (this.currentDocIndex = this.currentDocIndex - 1);
                    },
                    docRight: function() {
                        this.currentDocIndex < this.doc_preview_images.length - 1 && (this.currentDocIndex = this.currentDocIndex + 1);
                    },
                    changeDocSwiper: function(i) {
                        this.currentDocIndex = i.current;
                    },
                    changeSwiper: function(i) {
                        this.currentSwiperIndex = i.current, this.intoSwiperIndex = "img" + this.currentSwiperIndex;
                    },
                    swiperScroll: function() {
                        this.intoSwiperIndex = "";
                    },
                    imgLeft: function() {
                        this.currentSwiperIndex > 0 && (this.currentSwiperIndex = this.currentSwiperIndex - 1, 
                        this.intoSwiperIndex = "img" + this.currentSwiperIndex);
                    },
                    imgRight: function() {
                        this.currentSwiperIndex < this.sucai.sucai_images.length - 1 && (this.currentSwiperIndex = this.currentSwiperIndex + 1, 
                        this.intoSwiperIndex = "img" + this.currentSwiperIndex);
                    },
                    closeShowCard: function() {
                        this.showCardNo = !1;
                    },
                    openShowCard: function() {
                        this.showVipPay = !1, this.showCardNo = !0;
                    },
                    exchangeVip: function() {
                        var e = this;
                        null != this.vipCardNo ? (0, u.exchangeByCard)({
                            user_id: this.userinfo.user_id,
                            vip_card_no: this.vipCardNo,
                            vip_id: this.selectVip.vip_id
                        }).then(function(s) {
                            switch (s.code) {
                              case 200:
                                i.showToast({
                                    title: s.msg,
                                    complete: function() {
                                        (0, u.refreshUserInfo)({
                                            user_id: e.userinfo.user_id
                                        }).then(function(s) {
                                            e.userinfo = s.data, i.setStorageSync("userinfo", e.userinfo), e.showCardNo = !1, 
                                            e.handleAction();
                                        });
                                    }
                                });
                                break;

                              case 201:
                              case 202:
                              case 203:
                              case 204:
                              case 205:
                                i.showToast({
                                    title: s.msg
                                });
                            }
                        }) : i.showToast({
                            title: "请输入卡密"
                        });
                    },
                    payVip: function() {
                        var e = this, s = this, n = {
                            user_id: this.userinfo.user_id,
                            vip_id: this.selectVip.vip_id
                        };
                        this.showVipPay = !1, (0, u.createVipOrder)(n).then(function(n) {
                            null != n.vip_order_no && (0, u.wechatPayVip)({
                                vip_order_no: n.vip_order_no,
                                openid: e.userinfo.openid
                            }).then(function(e) {
                                i.requestPayment({
                                    provider: "wxpay",
                                    timeStamp: e.timestamp,
                                    nonceStr: e.nonceStr,
                                    package: e.package,
                                    signType: e.signType,
                                    paySign: e.paySign,
                                    success: function(e) {
                                        i.showToast({
                                            title: "开通成功"
                                        }), (0, u.refreshUserInfo)({
                                            user_id: s.userinfo.user_id
                                        }).then(function(e) {
                                            s.userinfo = e.data, i.setStorageSync("userinfo", s.userinfo), s.handleAction();
                                        });
                                    },
                                    fail: function(e) {
                                        console.log(e), -1 != e.errMsg.indexOf("requestPayment:fail cancel") ? i.showToast({
                                            title: "取消支付"
                                        }) : i.showToast({
                                            title: "支付错误"
                                        });
                                    }
                                });
                            });
                        });
                    }
                }
            };
            e.default = o;
        }).call(this, s("543d").default);
    },
    "7bc0": function(i, e, s) {
        s.d(e, "b", function() {
            return t;
        }), s.d(e, "c", function() {
            return u;
        }), s.d(e, "a", function() {
            return n;
        });
        var n = {
            uNavbar: function() {
                return Promise.all([ s.e("common/vendor"), s.e("uni_modules/uview-ui/components/u-navbar/u-navbar") ]).then(s.bind(null, "a6f3"));
            },
            uIcon: function() {
                return Promise.all([ s.e("common/vendor"), s.e("uni_modules/uview-ui/components/u-icon/u-icon") ]).then(s.bind(null, "ad84"));
            },
            userlogin: function() {
                return s.e("components/userlogin/userlogin").then(s.bind(null, "6681"));
            },
            uSkeleton: function() {
                return Promise.all([ s.e("common/vendor"), s.e("uni_modules/uview-ui/components/u-skeleton/u-skeleton") ]).then(s.bind(null, "b80a"));
            },
            uSwiper: function() {
                return Promise.all([ s.e("common/vendor"), s.e("uni_modules/uview-ui/components/u-swiper/u-swiper") ]).then(s.bind(null, "75d3"));
            },
            freeAudio: function() {
                return s.e("components/free-audio/free-audio").then(s.bind(null, "6987"));
            },
            uInput: function() {
                return Promise.all([ s.e("common/vendor"), s.e("uni_modules/uview-ui/components/u-input/u-input") ]).then(s.bind(null, "36be"));
            },
            "u-Text": function() {
                return Promise.all([ s.e("common/vendor"), s.e("uni_modules/uview-ui/components/u--text/u--text") ]).then(s.bind(null, "9c0c"));
            },
            uButton: function() {
                return Promise.all([ s.e("common/vendor"), s.e("uni_modules/uview-ui/components/u-button/u-button") ]).then(s.bind(null, "5f96"));
            },
            uScrollList: function() {
                return Promise.all([ s.e("common/vendor"), s.e("uni_modules/uview-ui/components/u-scroll-list/u-scroll-list") ]).then(s.bind(null, "538c"));
            },
            uParse: function() {
                return Promise.all([ s.e("common/vendor"), s.e("uni_modules/uview-ui/components/u-parse/u-parse") ]).then(s.bind(null, "5378"));
            },
            uPopup: function() {
                return Promise.all([ s.e("common/vendor"), s.e("uni_modules/uview-ui/components/u-popup/u-popup") ]).then(s.bind(null, "989f"));
            },
            uTabs: function() {
                return Promise.all([ s.e("common/vendor"), s.e("uni_modules/uview-ui/components/u-tabs/u-tabs") ]).then(s.bind(null, "9421"));
            },
            uModal: function() {
                return Promise.all([ s.e("common/vendor"), s.e("uni_modules/uview-ui/components/u-modal/u-modal") ]).then(s.bind(null, "95ac"));
            },
            downloadFile: function() {
                return s.e("components/download-file/download-file").then(s.bind(null, "91e7"));
            },
            uOverlay: function() {
                return Promise.all([ s.e("common/vendor"), s.e("uni_modules/uview-ui/components/u-overlay/u-overlay") ]).then(s.bind(null, "1342"));
            },
            uActionSheet: function() {
                return Promise.all([ s.e("common/vendor"), s.e("uni_modules/uview-ui/components/u-action-sheet/u-action-sheet") ]).then(s.bind(null, "a146"));
            },
            "u-Input": function() {
                return Promise.all([ s.e("common/vendor"), s.e("uni_modules/uview-ui/components/u--input/u--input") ]).then(s.bind(null, "6db6"));
            },
            lPainter: function() {
                return Promise.all([ s.e("common/vendor"), s.e("uni_modules/lime-painter/components/l-painter/l-painter") ]).then(s.bind(null, "8856"));
            },
            lPainterImage: function() {
                return Promise.all([ s.e("common/vendor"), s.e("uni_modules/lime-painter/components/l-painter-image/l-painter-image") ]).then(s.bind(null, "974e"));
            },
            lPainterView: function() {
                return Promise.all([ s.e("common/vendor"), s.e("uni_modules/lime-painter/components/l-painter-view/l-painter-view") ]).then(s.bind(null, "7e62"));
            },
            lPainterText: function() {
                return Promise.all([ s.e("common/vendor"), s.e("uni_modules/lime-painter/components/l-painter-text/l-painter-text") ]).then(s.bind(null, "c3d2"));
            },
            customerService: function() {
                return s.e("components/customer-service/customer-service").then(s.bind(null, "7aee"));
            },
            uToast: function() {
                return s.e("uni_modules/uview-ui/components/u-toast/u-toast").then(s.bind(null, "b333"));
            }
        }, t = function() {
            var i = this, e = (i.$createElement, i._self._c, (null != i.sucai && 4 != i.sucai.sucai_type_id && 2 != i.sucai.sucai_type_id && 1 != i.sucai.sucai_type_id || null != i.sucai && 4 == i.sucai.sucai_type_id && 0 == i.doc_preview || null != i.sucai && 4 == i.sucai.sucai_type_id && 1 == i.doc_preview && 1 == i.sucai.is_from_excel || null != i.sucai && 4 == i.sucai.sucai_type_id && 1 == i.doc_preview && i.sucai.sucai_images.length > 0 && i.sucai.sucai_images[0].url != i.sucai_cover || null != i.sucai && 1 == i.sucai.sucai_type_id && i.sucai.sucai_images && i.sucai.sucai_images.length > 1) && 4 == i.sucai.sucai_type_id ? i.getDocIcon(i.sucai.sucai_doc) : null), s = (null != i.sucai && 4 != i.sucai.sucai_type_id && 2 != i.sucai.sucai_type_id && 1 != i.sucai.sucai_type_id || null != i.sucai && 4 == i.sucai.sucai_type_id && 0 == i.doc_preview || null != i.sucai && 4 == i.sucai.sucai_type_id && 1 == i.doc_preview && 1 == i.sucai.is_from_excel || null != i.sucai && 4 == i.sucai.sucai_type_id && 1 == i.doc_preview && i.sucai.sucai_images.length > 0 && i.sucai.sucai_images[0].url != i.sucai_cover || null != i.sucai && 1 == i.sucai.sucai_type_id && i.sucai.sucai_images && i.sucai.sucai_images.length > 1) && 4 == i.sucai.sucai_type_id ? i.getDocIcon(i.sucai.sucai_doc) : null, n = (null != i.sucai && 4 != i.sucai.sucai_type_id && 2 != i.sucai.sucai_type_id && 1 != i.sucai.sucai_type_id || null != i.sucai && 4 == i.sucai.sucai_type_id && 0 == i.doc_preview || null != i.sucai && 4 == i.sucai.sucai_type_id && 1 == i.doc_preview && 1 == i.sucai.is_from_excel || null != i.sucai && 4 == i.sucai.sucai_type_id && 1 == i.doc_preview && i.sucai.sucai_images.length > 0 && i.sucai.sucai_images[0].url != i.sucai_cover || null != i.sucai && 1 == i.sucai.sucai_type_id && i.sucai.sucai_images && i.sucai.sucai_images.length > 1) && 4 == i.sucai.sucai_type_id ? i.getDocIcon(i.sucai.sucai_doc) : null, t = (null != i.sucai && 4 != i.sucai.sucai_type_id && 2 != i.sucai.sucai_type_id && 1 != i.sucai.sucai_type_id || null != i.sucai && 4 == i.sucai.sucai_type_id && 0 == i.doc_preview || null != i.sucai && 4 == i.sucai.sucai_type_id && 1 == i.doc_preview && 1 == i.sucai.is_from_excel || null != i.sucai && 4 == i.sucai.sucai_type_id && 1 == i.doc_preview && i.sucai.sucai_images.length > 0 && i.sucai.sucai_images[0].url != i.sucai_cover || null != i.sucai && 1 == i.sucai.sucai_type_id && i.sucai.sucai_images && i.sucai.sucai_images.length > 1) && 4 == i.sucai.sucai_type_id ? i.getDocIcon(i.sucai.sucai_doc) : null, u = (null != i.sucai && 4 != i.sucai.sucai_type_id && 2 != i.sucai.sucai_type_id && 1 != i.sucai.sucai_type_id || null != i.sucai && 4 == i.sucai.sucai_type_id && 0 == i.doc_preview || null != i.sucai && 4 == i.sucai.sucai_type_id && 1 == i.doc_preview && 1 == i.sucai.is_from_excel || null != i.sucai && 4 == i.sucai.sucai_type_id && 1 == i.doc_preview && i.sucai.sucai_images.length > 0 && i.sucai.sucai_images[0].url != i.sucai_cover || null != i.sucai && 1 == i.sucai.sucai_type_id && i.sucai.sucai_images && i.sucai.sucai_images.length > 1) && 5 == i.sucai.sucai_type_id ? {
                backgroundColor: i.myStyle.c_pan_btn_background,
                color: i.myStyle.c_pan_btn_text,
                border: "none",
                fontSize: "12px"
            } : null, c = (null != i.sucai && 4 != i.sucai.sucai_type_id && 2 != i.sucai.sucai_type_id && 1 != i.sucai.sucai_type_id || null != i.sucai && 4 == i.sucai.sucai_type_id && 0 == i.doc_preview || null != i.sucai && 4 == i.sucai.sucai_type_id && 1 == i.doc_preview && 1 == i.sucai.is_from_excel || null != i.sucai && 4 == i.sucai.sucai_type_id && 1 == i.doc_preview && i.sucai.sucai_images.length > 0 && i.sucai.sucai_images[0].url != i.sucai_cover || null != i.sucai && 1 == i.sucai.sucai_type_id && i.sucai.sucai_images && i.sucai.sucai_images.length > 1) && 5 == i.sucai.sucai_type_id && null != i.sucai && null != i.sucai.sucai_pan_code && "" != i.sucai.sucai_pan_code ? {
                backgroundColor: i.myStyle.c_pan_btn_background,
                color: i.myStyle.c_pan_btn_text,
                border: "none",
                fontSize: "12px"
            } : null, a = (null != i.sucai && 0 == i.sucai.sucai_images.length && 4 == i.sucai.sucai_type_id && 1 == i.doc_preview && i.doc_preview_images.length > 0 && 0 == i.sucai.is_from_excel || null != i.sucai && 1 == i.sucai.sucai_images.length && i.sucai.sucai_images[0].url == i.sucai_cover && 4 == i.sucai.sucai_type_id && 1 == i.doc_preview && i.doc_preview_images.length > 0 && 0 == i.sucai.is_from_excel) && 4 == i.sucai.sucai_type_id ? i.getDocIcon(i.sucai.sucai_doc) : null, o = (null != i.sucai && 0 == i.sucai.sucai_images.length && 4 == i.sucai.sucai_type_id && 1 == i.doc_preview && i.doc_preview_images.length > 0 && 0 == i.sucai.is_from_excel || null != i.sucai && 1 == i.sucai.sucai_images.length && i.sucai.sucai_images[0].url == i.sucai_cover && 4 == i.sucai.sucai_type_id && 1 == i.doc_preview && i.doc_preview_images.length > 0 && 0 == i.sucai.is_from_excel) && 4 == i.sucai.sucai_type_id ? i.getDocIcon(i.sucai.sucai_doc) : null, r = (null != i.sucai && 0 == i.sucai.sucai_images.length && 4 == i.sucai.sucai_type_id && 1 == i.doc_preview && i.doc_preview_images.length > 0 && 0 == i.sucai.is_from_excel || null != i.sucai && 1 == i.sucai.sucai_images.length && i.sucai.sucai_images[0].url == i.sucai_cover && 4 == i.sucai.sucai_type_id && 1 == i.doc_preview && i.doc_preview_images.length > 0 && 0 == i.sucai.is_from_excel) && 4 == i.sucai.sucai_type_id ? i.getDocIcon(i.sucai.sucai_doc) : null, d = (null != i.sucai && 0 == i.sucai.sucai_images.length && 4 == i.sucai.sucai_type_id && 1 == i.doc_preview && i.doc_preview_images.length > 0 && 0 == i.sucai.is_from_excel || null != i.sucai && 1 == i.sucai.sucai_images.length && i.sucai.sucai_images[0].url == i.sucai_cover && 4 == i.sucai.sucai_type_id && 1 == i.doc_preview && i.doc_preview_images.length > 0 && 0 == i.sucai.is_from_excel) && 4 == i.sucai.sucai_type_id ? i.getDocIcon(i.sucai.sucai_doc) : null, _ = null != i.sucai && null != i.sucai.createtime ? i.$u.timeFormat(i.sucai.createtime, "yy-mm-dd h:M") : null, l = null != i.sucai ? i.formatNumber(i.sucai.view_count) : null, p = "ios" != i.platform && i.selectVip.pay_rate > 0 ? parseFloat(10 * i.selectVip.pay_rate).toFixed(1) : null;
            i._isMounted || (i.e0 = function(e) {
                i.showPoster = !1;
            }, i.e1 = function(e) {
                i.path = e;
            }), i.$mp.data = Object.assign({}, {
                $root: {
                    m0: e,
                    m1: s,
                    m2: n,
                    m3: t,
                    a0: u,
                    a1: c,
                    m4: a,
                    m5: o,
                    m6: r,
                    m7: d,
                    g0: _,
                    m8: l,
                    g1: p
                }
            });
        }, u = [];
    },
    aabf: function(i, e, s) {
        var n = s("3b67");
        s.n(n).a;
    }
}, [ [ "12e8", "common/runtime", "common/vendor" ] ] ]);