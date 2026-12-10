(global.webpackJsonp = global.webpackJsonp || []).push([ [ "userPage/myFav" ], {
    "13d1": function(e, i, t) {
        t.r(i);
        var n = t("43b8"), s = t("bd6f");
        for (var c in s) [ "default" ].indexOf(c) < 0 && function(e) {
            t.d(i, e, function() {
                return s[e];
            });
        }(c);
        t("5a48");
        var o = t("f0c5"), u = Object(o.a)(s.default, n.b, n.c, !1, null, "27ccf9b2", null, !1, n.a, void 0);
        i.default = u.exports;
    },
    "354a": function(e, i, t) {},
    4090: function(e, i, t) {
        (function(e) {
            var i = t("4ea4");
            t("f2e5"), i(t("66fd"));
            var n = i(t("13d1"));
            wx.__webpack_require_UNI_MP_PLUGIN__ = t, e(n.default);
        }).call(this, t("543d").createPage);
    },
    "43b8": function(e, i, t) {
        t.d(i, "b", function() {
            return s;
        }), t.d(i, "c", function() {
            return c;
        }), t.d(i, "a", function() {
            return n;
        });
        var n = {
            uAlert: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-alert/u-alert") ]).then(t.bind(null, "c265"));
            },
            uEmpty: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-empty/u-empty") ]).then(t.bind(null, "d701"));
            },
            uIcon: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-icon/u-icon") ]).then(t.bind(null, "ad84"));
            },
            uLoadmore: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-loadmore/u-loadmore") ]).then(t.bind(null, "6665"));
            },
            uPopup: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-popup/u-popup") ]).then(t.bind(null, "989f"));
            },
            uModal: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-modal/u-modal") ]).then(t.bind(null, "95ac"));
            },
            downloadFile: function() {
                return t.e("components/download-file/download-file").then(t.bind(null, "91e7"));
            },
            uBackTop: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-back-top/u-back-top") ]).then(t.bind(null, "6679"));
            },
            userlogin: function() {
                return t.e("components/userlogin/userlogin").then(t.bind(null, "6681"));
            },
            uToast: function() {
                return t.e("uni_modules/uview-ui/components/u-toast/u-toast").then(t.bind(null, "b333"));
            },
            uActionSheet: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-action-sheet/u-action-sheet") ]).then(t.bind(null, "a146"));
            },
            sucaiVipTips: function() {
                return t.e("components/sucai-vip-tips/sucai-vip-tips").then(t.bind(null, "81a6"));
            }
        }, s = function() {
            var e = this, i = (e.$createElement, e._self._c, e.favSucaiList.length > 0 && null != e.favSucaiList && null != e.favSucaiList && e.favSucaiList.length > 0 ? e.__map(e.favSucaiList, function(i, t) {
                return {
                    $orig: e.__get_orig(i),
                    m0: e.formatNumber(i.view_count),
                    f0: e._f("subNickname")(i.user.nickname)
                };
            }) : null), t = {
                backgroundColor: e.myStyle.c_back2top_background
            }, n = {
                fontSize: "32rpx",
                color: e.myStyle.c_back2top_text
            };
            e._isMounted || (e.e0 = function(i) {
                e.showDownload = !1;
            }, e.e1 = function(i) {
                e.showDeleteModal = !1;
            }), e.$mp.data = Object.assign({}, {
                $root: {
                    l0: i,
                    a0: t,
                    a1: n
                }
            });
        }, c = [];
    },
    "5a48": function(e, i, t) {
        var n = t("354a");
        t.n(n).a;
    },
    "6b96": function(e, i, t) {
        (function(e) {
            var n = t("4ea4");
            Object.defineProperty(i, "__esModule", {
                value: !0
            }), i.default = void 0;
            var s = n(t("9523")), c = t("b7d6");
            function o(e, i) {
                var t = Object.keys(e);
                if (Object.getOwnPropertySymbols) {
                    var n = Object.getOwnPropertySymbols(e);
                    i && (n = n.filter(function(i) {
                        return Object.getOwnPropertyDescriptor(e, i).enumerable;
                    })), t.push.apply(t, n);
                }
                return t;
            }
            function u(e) {
                for (var i = 1; i < arguments.length; i++) {
                    var t = null != arguments[i] ? arguments[i] : {};
                    i % 2 ? o(Object(t), !0).forEach(function(i) {
                        (0, s.default)(e, i, t[i]);
                    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : o(Object(t)).forEach(function(i) {
                        Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(t, i));
                    });
                }
                return e;
            }
            var a = {
                filters: {
                    subNickname: function(e) {
                        return e.length > 8 ? e.substring(0, 8) : e;
                    }
                },
                data: function() {
                    return {
                        showSucaiVipTips: !1,
                        sucaiVipContent: "",
                        title: "操作",
                        list: [ {
                            name: "删除",
                            subname: "删除该收藏",
                            color: "#ffaa7f",
                            fontSize: "20"
                        } ],
                        is_open_vip: 1,
                        mini_logo: "",
                        showLoginModal: !1,
                        loginContent: "",
                        showLoginTips: "您尚未登录，无法使用该功能，是否去登录？",
                        scrollTop: 0,
                        mode: "circle",
                        showDownload: !1,
                        favSucaiList: [],
                        page: 1,
                        limit: 10,
                        status: "loadmore",
                        total: 0,
                        myBackground: null,
                        videoImg: t("d3fd"),
                        vipImg: t("296d"),
                        scoreImg: t("79a0"),
                        wechatpayImg: t("ecbc"),
                        inviteImg: t("a0da"),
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
                        shareSucaiItem: null,
                        subscribeIds: [],
                        platform: "android",
                        index_template: 1,
                        sucai_cover: null,
                        showDeleteAciton: !1,
                        showDeleteModal: !1,
                        currentSucaiIndex: 0,
                        vipAlreadyExchangeNum: 0,
                        task_logic: 1,
                        day_video_limit: 5,
                        video_already_time: 0,
                        is_show_price: 1,
                        myStyle: null,
                        navList: null,
                        preNickname: ""
                    };
                },
                onShareAppMessage: function(e) {
                    var i = (this.currentOpenSucai.sucai_id, this.userinfo.user_id, this.isInviteUser);
                    return i = void 0 === this.userinfo || "" == this.userinfo || "{}" == JSON.stringify(this.userinfo) || null == this.userinfo.user_id || null == this.userinfo.user_id ? null != this.currentOpenSucai ? "/templete/detail/detail-simple?sucai_id=" + this.currentOpenSucai.sucai_id : "/pages/index/index" : null != this.currentOpenSucai ? "/templete/detail/detail-simple?sucai_id=" + this.currentOpenSucai.sucai_id + "&pid=" + this.userinfo.user_id + "&isInvite=" + this.isInviteUser : "/pages/index/index?pid=" + this.userinfo.user_id + "&isInvite=" + this.isInviteUser, 
                    {
                        title: null != this.currentOpenSucai ? this.currentOpenSucai.sucai_content : "一个神秘素材正在等你发现",
                        type: 0,
                        path: i,
                        summary: this.shareDesc,
                        imageUrl: this.shareImg
                    };
                },
                onPageScroll: function(e) {
                    this.scrollTop = e.scrollTop;
                },
                onReachBottom: function() {
                    "loadmore" == this.status && this.getFavSucaiList();
                },
                onHide: function() {
                    this.$refs["audio".concat(this.currentOpenSucai.sucai_id)][0].stopAudio(this.currentOpenSucai.sucai_id);
                },
                onLoad: function(e) {
                    this.init(e);
                },
                methods: {
                    vipUnlock: function() {
                        var e = this, i = this;
                        this.userinfo.vip.free_times > this.vipAlreadyExchangeNum ? (0, c.addVipUnlock)({
                            user_id: this.userinfo.user_id,
                            sucai_id: this.currentOpenSucai.sucai_id
                        }).then(function(t) {
                            t && e.$refs.uToast.show(u(u({}, e.unlockTip), {}, {
                                complete: function() {
                                    i.currentOpenSucaiOrder.is_unlock = 1, i.handleAction();
                                }
                            }));
                        }) : this.$refs.uToast.show({
                            title: "提示",
                            type: "info",
                            message: "今日会员免费解锁额度已使用完"
                        });
                    },
                    closeDelete: function() {
                        this.showDeleteAciton = !1;
                    },
                    showDelete: function(e) {
                        this.showDeleteAciton = !0, this.currentSucaiIndex = e;
                    },
                    selectClick: function(e) {
                        this.showDeleteAciton = !1, this.showDeleteModal = !0;
                    },
                    deleteHandle: function() {
                        var e = this;
                        this.showDeleteModal = !1, (0, c.delFav)({
                            user_id: this.userinfo.user_id,
                            sucai_id: this.favSucaiList[this.currentSucaiIndex].sucai_id
                        }).then(function(i) {
                            i && (e.$refs.uToast.show({
                                message: "删除成功",
                                type: "success"
                            }), e.favSucaiList.splice(e.currentSucaiIndex, 1));
                        });
                    },
                    setMyStyle: function() {
                        var e = this;
                        (0, c.getMyStyle)().then(function(i) {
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
                    init: function(i) {
                        var t = this, n = this;
                        (0, c.addViewLog)({
                            view_page: "用户收藏页"
                        }), this.setMyStyle(), this.userinfo = e.getStorageSync("userinfo"), this.platform = e.getSystemInfoSync().platform, 
                        void 0 !== this.userinfo && "" != this.userinfo && "{}" != JSON.stringify(this.userinfo) && null != this.userinfo.user_id && null != this.userinfo.user_id && (0, 
                        c.getTodayUnlock)({
                            user_id: this.userinfo.user_id
                        }).then(function(e) {
                            t.vipAlreadyExchangeNum = e;
                        }), (0, c.getMiniprogramConfig)().then(function(e) {
                            e.data.forEach(function(e) {
                                "pre_nickname" == e.name && (t.preNickname = e.data), "day_video_limit" == e.name && (t.day_video_limit = e.data), 
                                "task_logic" == e.name && (t.task_logic = e.data), "index_template" == e.name && (t.index_template = e.data), 
                                "sucai_cover" == e.name && (t.sucai_cover = e.data), "is_open_vip" == e.name && (t.is_open_vip = e.data), 
                                "mini_logo" == e.name && (t.mini_logo = e.data, n.loginContent = "<div style='text-align:center;'>\n\t\t\t\t\t\t\t\t<img src=\"" + e.data + "\" style=\"margin-top:2em;width: 50%;border-radius:50%;\"></img>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div style='text-align:center;padding:20px;'>\n\t\t\t\t\t\t\t\t<span style='font-size:30px;font-weight:900;color:#000000;'>您尚未登录</span>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div style='text-align:center;margin-bottom:50px;'>\n\t\t\t\t\t\t\t\t<span style='font-size:16px;color:#666666;'>（".concat(1 == i.isInvite ? "您的好友正在请求您的助力，是否帮他助力?" : "登录后享受更多精彩哦", "）</span>\n\t\t\t\t\t\t\t</div>")), 
                                "video_ad_id" == e.name && (t.videoAdId = e.data), "poster_image" == e.name && (t.shareImg = e.data), 
                                "poster_recommend_text" == e.name && (t.shareText = e.data), "poster_desc" == e.name && (t.shareDesc = e.data), 
                                "help_msg_id" != e.name && "subscribe_msg_id" != e.name && "score_msg_id" != e.name || t.subscribeIds.push(e.data), 
                                "is_show_price" == e.name && (t.is_show_price = e.data);
                            });
                        }), this.videoContextList = new Map(), this.getFavSucaiList();
                    },
                    showLogin: function() {
                        return void 0 !== this.userinfo && "" != this.userinfo && "{}" != JSON.stringify(this.userinfo) && null != this.userinfo.user_id && null != this.userinfo.user_id || (this.showLoginModal = !0, 
                        !1);
                    },
                    getFavSucaiList: function() {
                        var i = this;
                        this.status = "loading";
                        var t = {
                            user_id: this.userinfo.user_id,
                            limit: this.limit,
                            page: this.page
                        };
                        (0, c.getFavList)(t).then(function(t) {
                            i.total = t.total, i.favSucaiList.length < i.total ? (t.data.forEach(function(t) {
                                if (null != t.sucai_images && "" != t.sucai_images && (t.sucai_images = JSON.parse(t.sucai_images)), 
                                2 == t.sucai_type_id) {
                                    var n = "mainVideo" + t.sucai_id, s = e.createVideoContext(n);
                                    i.videoContextList.set(n, s);
                                }
                                i.favSucaiList.push(t);
                            }), i.favSucaiList.length >= i.total ? i.status = "nomore" : (i.status = "loadmore", 
                            i.page++)) : i.status = "nomore", console.log(i.favSucaiList);
                        });
                    },
                    closePay: function() {
                        this.showPay = !1;
                    },
                    openPay: function(i, t) {
                        var n = this, s = this;
                        if (this.currentType = t, this.currentOpenSucai = i, (0, c.getDayVideoFinishCount)({
                            user_id: this.userinfo.user_id
                        }).then(function(e) {
                            e && (n.video_already_time = e);
                        }), !(0 != i.sucai_price && "" != i.sucai_price || null != i.is_open_invite && 0 != i.is_open_invite || null != i.is_open_video && 0 != i.is_open_video || 0 != i.sucai_score && null != i.sucai_score && "" != i.sucai_score)) return this.currentOpenSucaiOrder.is_unlock = 1, 
                        void this.handleAction();
                        if (i.user.user_id == this.userinfo.user_id) return this.currentOpenSucaiOrder.is_unlock = 1, 
                        void this.handleAction();
                        if (this.currentOpenSucai.vip_id) {
                            var o = this.currentOpenSucai.vip_id.split(","), u = this.getVipListByIds(o), a = "该资源属于会员专属资源，仅支持 ";
                            return u.forEach(function(e) {
                                a = "".concat(a, " 【").concat(e.vip_name, "】 ");
                            }), a += "免费获取。", this.sucaiVipContent = a, this.userinfo.vip_id && this.isInArray(this.userinfo.vip_id, o) ? (this.currentOpenSucaiOrder.is_unlock = 1, 
                            void this.handleAction()) : void (this.showSucaiVipTips = !0);
                        }
                        (0, c.getScoreOrder)({
                            user_id: this.userinfo.user_id,
                            sucai_id: i.sucai_id
                        }).then(function(t) {
                            if (200 == t.code) return n.currentOpenSucaiOrder.is_unlock = 1, void n.handleAction();
                            null != n.userinfo.vip_id && 0 != n.userinfo.vip_id && parseFloat(n.userinfo.vip.pay_rate) > 0 && (n.currentOpenSucai.vip_price = parseFloat(n.currentOpenSucai.sucai_price * n.userinfo.vip.pay_rate).toFixed(2)), 
                            (0, c.getVipUnlock)({
                                user_id: n.userinfo.user_id,
                                sucai_id: i.sucai_id
                            }).then(function(t) {
                                t ? (n.currentOpenSucaiOrder.is_unlock = 1, n.handleAction()) : (0, c.getSucaiStatus)({
                                    sucai_id: i.sucai_id,
                                    user_id: n.userinfo.user_id
                                }).then(function(i) {
                                    n.currentOpenSucaiOrder = i, 1 == n.currentOpenSucaiOrder.is_unlock ? n.handleAction() : (1 != n.currentOpenSucai.is_open_video && 1 != n.currentOpenSucai.is_open_invite || n.getTaskRecord(), 
                                    s.subscribeIds.length > 0 && e.requestSubscribeMessage({
                                        tmplIds: s.subscribeIds,
                                        success: function(e) {
                                            console.log(e);
                                        }
                                    }), n.showPay = !0);
                                });
                            });
                        });
                    },
                    openPayHandle: function() {},
                    scoreOrder: function() {
                        var i = this;
                        parseInt(this.userinfo.user_score) >= this.currentOpenSucai.sucai_score ? (0, c.createScoreOrder)({
                            user_id: this.userinfo.user_id,
                            sucai_id: this.currentOpenSucai.sucai_id
                        }).then(function(e) {
                            i.currentOpenSucaiOrder.is_unlock = 1, i.$refs.uToast.show(u({}, i.unlockTip)), 
                            i.handleAction();
                        }) : e.showToast({
                            title: "您的积分不足"
                        });
                    },
                    payOrder: function() {
                        var i = this;
                        (0, c.wechatPaySucai)({
                            user_id: this.userinfo.user_id,
                            sucai_id: this.currentOpenSucai.sucai_id
                        }).then(function(t) {
                            e.requestPayment({
                                provider: "wxpay",
                                timeStamp: t.timestamp,
                                nonceStr: t.nonceStr,
                                package: t.package,
                                signType: t.signType,
                                paySign: t.paySign,
                                success: function(e) {
                                    i.currentOpenSucaiOrder.is_unlock = 1, i.$refs.uToast.show(u({}, i.unlockTip)), 
                                    i.handleAction();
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
                    },
                    handleAction: function() {
                        1 == this.currentType && (wx.setClipboardData({
                            data: this.currentOpenSucai.sucai_content,
                            success: function() {
                                e.showToast({
                                    title: "复制文案成功"
                                });
                            }
                        }), "" != this.currentOpenSucai.sucai_images && null != this.currentOpenSucai.sucai_images && 1 == this.currentOpenSucai.sucai_type_id && this.downloadImages()), 
                        2 == this.currentType && (2 == this.currentOpenSucai.sucai_type_id && (this.showDownload = !0), 
                        3 == this.currentOpenSucai.sucai_type_id && wx.setClipboardData({
                            data: this.currentOpenSucai.sucai_audio,
                            success: function() {
                                e.showToast({
                                    title: "复制音频链接成功，请到浏览器粘贴链接进行下载",
                                    icon: "none"
                                });
                            }
                        }), 4 == this.currentOpenSucai.sucai_type_id && this.sendDoc(this.currentOpenSucai)), 
                        3 == this.currentType && wx.setClipboardData({
                            data: this.currentOpenSucai.sucai_pan
                        }), 4 == this.currentType && wx.setClipboardData({
                            data: this.currentOpenSucai.sucai_pan_code
                        }), 5 == this.currentType && this.$refs["audio".concat(this.currentOpenSucai.sucai_id)][0].start(this.currentOpenSucai.sucai_id), 
                        6 == this.currentType && (e.showLoading({
                            title: "加载中"
                        }), wx.downloadFile({
                            url: this.currentOpenSucai.sucai_doc,
                            success: function(i) {
                                if (e.hideLoading(), console.log(i), 200 === i.statusCode) {
                                    var t = i.tempFilePath;
                                    wx.openDocument({
                                        filePath: t,
                                        success: function(e) {
                                            console.log("打开文档成功");
                                        }
                                    });
                                }
                            },
                            fail: function(i) {
                                e.hideLoading(), console.log(i);
                            }
                        })), 7 == this.currentType && this.downloadImages(), 8 == this.currentType && this.sendVideo(this.currentOpenSucai), 
                        this.showPay = !1;
                    },
                    downloadImages: function() {
                        this.downForque().then(function(e) {
                            wx.hideLoading(), wx.showToast({
                                title: "下载完成",
                                icon: "none"
                            });
                        }).catch(function(e) {
                            wx.hideLoading();
                        });
                    },
                    downForque: function() {
                        var e = this, i = Promise.resolve();
                        return this.currentOpenSucai.sucai_images.forEach(function(t, n) {
                            i = i.then(function() {
                                return e.download(t.url, n);
                            });
                        }), i;
                    },
                    download: function(e, i) {
                        var t = this.currentOpenSucai.sucai_images.length;
                        return new Promise(function(n, s) {
                            wx.downloadFile({
                                url: e,
                                success: function(e) {
                                    var c = e.tempFilePath;
                                    wx.saveImageToPhotosAlbum({
                                        filePath: c,
                                        success: function(e) {
                                            wx.showLoading({
                                                title: "下载中(" + (i + 1) + "/" + t + ")"
                                            }), n(e);
                                        },
                                        fail: function(i) {
                                            s(e);
                                        }
                                    });
                                },
                                fail: function(e) {
                                    s(e);
                                }
                            });
                        });
                    },
                    previewImage: function(e, i) {
                        var t = this, n = i.sucai_images.map(function(e) {
                            return e.url;
                        }), s = e.target.dataset.src;
                        i.user.user_id != this.userinfo.user_id && (0 != i.sucai_price && "" != i.sucai_price || 0 != i.is_open_invite || 0 != i.is_open_video || 0 != i.sucai_score && null != i.sucai_score && "" != i.sucai_score) ? (this.currentOpenSucai = i, 
                        1 == this.currentOpenSucai.sucai_type_id ? (0, c.getSucaiStatus)({
                            sucai_id: i.sucai_id,
                            user_id: this.userinfo.user_id
                        }).then(function(e) {
                            t.currentOpenSucaiOrder = e, 1 == t.currentOpenSucaiOrder.is_unlock ? wx.previewImage({
                                current: s,
                                urls: n
                            }) : (0, c.getScoreOrder)({
                                user_id: t.userinfo.user_id,
                                sucai_id: i.sucai_id
                            }).then(function(e) {
                                if (200 == e.code) return t.currentOpenSucaiOrder.is_unlock = 1, void wx.previewImage({
                                    current: s,
                                    urls: n
                                });
                                null != t.userinfo.vip_id && 0 != t.userinfo.vip_id && parseFloat(t.userinfo.vip.pay_rate) > 0 && (t.currentOpenSucai.vip_price = parseFloat(t.currentOpenSucai.sucai_price * t.userinfo.vip.pay_rate).toFixed(2)), 
                                (0, c.getVipUnlock)({
                                    user_id: t.userinfo.user_id,
                                    sucai_id: i.sucai_id
                                }).then(function(e) {
                                    e ? (t.currentOpenSucaiOrder.is_unlock = 1, wx.previewImage({
                                        current: s,
                                        urls: n
                                    })) : (1 != t.currentOpenSucai.is_open_video && 1 != t.currentOpenSucai.is_open_invite || t.getTaskRecord(), 
                                    t.showPay = !0);
                                });
                            });
                        }) : wx.previewImage({
                            current: s,
                            urls: n
                        })) : wx.previewImage({
                            current: s,
                            urls: n
                        });
                    },
                    shareSucai: function(e) {
                        this.isInviteUser = 0, this.currentOpenSucai = e, "" != this.currentOpenSucai.sucai_images && null != this.currentOpenSucai.sucai_images && (Array.isArray(this.currentOpenSucai.sucai_images) ? this.shareImg = this.currentOpenSucai.sucai_images[0].url : this.shareImg = this.currentOpenSucai.sucai_images);
                    },
                    handleAudioClick: function(e) {
                        console.log(e);
                    },
                    videoTimeUpdateHandler: function(i, t) {
                        var n = this.videoContextList.get("mainVideo".concat(t.sucai_id));
                        0 == this.currentOpenSucaiOrder.is_unlock && (null != t.video_free_second && t.video_free_second > 0 ? i.detail.currentTime >= t.video_free_second && (n.pause(), 
                        n.seek(0), e.showToast({
                            title: "试看结束"
                        }), this.showPay = !0) : (n.pause(), n.seek(0), this.showPay = !0));
                    },
                    handlePlay: function(e, i) {
                        var t = this, n = this.videoContextList.get("mainVideo".concat(i.sucai_id));
                        this.currentOpenSucai = i, (0 != i.sucai_price && "" != i.sucai_price || 0 != i.is_open_invite || 0 != i.is_open_video || 0 != i.sucai_score && null != i.sucai_score && "" != i.sucai_score) && i.user.user_id != this.userinfo.user_id ? (0, 
                        c.getScoreOrder)({
                            user_id: this.userinfo.user_id,
                            sucai_id: i.sucai_id
                        }).then(function(e) {
                            200 == e.code ? t.currentOpenSucaiOrder.is_unlock = 1 : (null != t.userinfo.vip_id && 0 != t.userinfo.vip_id && parseFloat(t.userinfo.vip.pay_rate) > 0 && (t.currentOpenSucai.vip_price = parseFloat(t.currentOpenSucai.sucai_price * t.userinfo.vip.pay_rate).toFixed(2)), 
                            (0, c.getVipUnlock)({
                                user_id: t.userinfo.user_id,
                                sucai_id: i.sucai_id
                            }).then(function(e) {
                                e ? t.currentOpenSucaiOrder.is_unlock = 1 : (0, c.getSucaiStatus)({
                                    sucai_id: i.sucai_id,
                                    user_id: t.userinfo.user_id
                                }).then(function(e) {
                                    t.currentOpenSucaiOrder = e, 1 == t.currentOpenSucaiOrder.is_unlock || (1 != t.currentOpenSucai.is_open_video && 1 != t.currentOpenSucai.is_open_invite || t.getTaskRecord(), 
                                    null != t.currentOpenSucai.video_free_second && t.currentOpenSucai.video_free_second > 0 || (n.pause(), 
                                    n.seek(0), t.showPay = !0));
                                });
                            }));
                        }) : this.currentOpenSucaiOrder.is_unlock = 1;
                    },
                    trialDoc: function(i) {
                        var t = i.trial_doc;
                        1 == this.currentOpenSucaiOrder.is_unlock && (t = i.sucai_doc), "" == t || null == t ? (e.showToast({
                            title: "该文档不支持试看",
                            icon: "none"
                        }), this.openPay(i, 6)) : (e.showLoading({
                            title: "加载中"
                        }), wx.downloadFile({
                            url: t,
                            success: function(i) {
                                if (e.hideLoading(), 200 === i.statusCode) {
                                    var t = i.tempFilePath;
                                    wx.openDocument({
                                        filePath: t,
                                        success: function(e) {
                                            console.log("打开文档成功");
                                        }
                                    });
                                }
                            },
                            fail: function(i) {
                                e.hideLoading(), console.log(i);
                            }
                        }));
                    },
                    getTaskRecord: function() {
                        var e = this;
                        (0, c.getTaskRecord)({
                            sucai_id: this.currentOpenSucai.sucai_id,
                            user_id: this.userinfo.user_id
                        }).then(function(i) {
                            i ? (e.currentTaskRecord = i, 1 == e.currentTaskRecord.is_finish && (e.currentOpenSucaiOrder.is_unlock = 1)) : (0, 
                            c.createTaskRecord)({
                                sucai_id: e.currentOpenSucai.sucai_id,
                                user_id: e.userinfo.user_id
                            }).then(function(i) {
                                i && (e.currentTaskRecord = i, 1 == e.currentTaskRecord.is_finish && (e.currentOpenSucaiOrder.is_unlock = 1));
                            });
                        });
                    },
                    inviteUser: function() {
                        this.isInviteUser = 1, "" != this.currentOpenSucai.sucai_images && null != this.currentOpenSucai.sucai_images && (Array.isArray(this.currentOpenSucai.sucai_images) ? this.shareImg = this.currentOpenSucai.sucai_images[0].url : this.shareImg = this.currentOpenSucai.sucai_images);
                    },
                    sendVideo: function(i) {
                        wx.showLoading({
                            title: "下载中.."
                        }), e.downloadFile({
                            url: i.sucai_video,
                            success: function(e) {
                                200 == e.statusCode && (console.log("res.statusCode", e), wx.shareVideoMessage({
                                    videoPath: e.tempFilePath,
                                    success: function(e) {
                                        console.log("转发成功！！！", e), wx.hideLoading();
                                    },
                                    fail: console.error
                                }));
                            },
                            fail: console.error
                        });
                    },
                    sendDoc: function(i) {
                        var t = i.sucai_doc.substr(i.sucai_doc.lastIndexOf(".") + 1), n = i.sucai_doc_title;
                        i.sucai_doc_title.indexOf(".") >= 0 && (n = i.sucai_doc_title.substr(0, i.sucai_doc_title.indexOf("."))), 
                        wx.showLoading({
                            title: "下载中.."
                        }), e.downloadFile({
                            url: i.sucai_doc,
                            filePath: "".concat(wx.env.USER_DATA_PATH, "/").concat(n, ".").concat(t),
                            success: function(e) {
                                200 == e.statusCode && (console.log("res.statusCode", e), wx.shareFileMessage({
                                    filePath: e.filePath,
                                    fileType: t,
                                    success: function(e) {
                                        console.log("转发成功！！！", e), wx.hideLoading();
                                    },
                                    fileName: n + "." + t,
                                    fail: console.error
                                }));
                            },
                            fail: console.error
                        });
                    },
                    showVideoAd: function() {
                        1 == this.currentOpenSucai.is_open_video && 0 == this.currentTaskRecord.is_finish_video && this.showVideo();
                    },
                    videoLoad: function(i) {
                        var t = this;
                        e.createRewardedVideoAd && (this.videoAd = e.createRewardedVideoAd({
                            adUnitId: i
                        }), this.videoAd.onLoad(function() {
                            console.log("激励视频 广告加载成功");
                        }), this.videoAd.onError(function(e) {
                            console.log("onError event emit");
                        }), this.videoAd.onClose(function(i) {
                            i && i.isEnded ? (t.videoAd.offClose(), console.log("观看完毕"), (0, c.finishVideoTask)({
                                task_record_id: t.currentTaskRecord.task_record_id,
                                sucai_id: t.currentTaskRecord.sucai_id
                            }).then(function(i) {
                                if (t.currentTaskRecord.is_finish_video = 1, "finish" == i) return t.currentOpenSucaiOrder.is_unlock = 1, 
                                t.currentTaskRecord.is_finish = 1, e.showToast({
                                    title: "解锁成功",
                                    duration: 2e3
                                }), void t.handleAction();
                                1 == t.currentTaskRecord.is_finish_invite || 0 == t.currentOpenSucai.is_open_invite ? (t.currentOpenSucaiOrder.is_unlock = 1, 
                                t.currentTaskRecord.is_finish = 1, e.showToast({
                                    title: "解锁成功",
                                    duration: 2e3
                                }), t.handleAction()) : t.getTaskRecord();
                            })) : console.log("未观看完毕");
                        }));
                    },
                    showVideo: function() {
                        var e = this;
                        this.videoLoad(this.videoAdId), this.videoAd && this.videoAd.show().catch(function() {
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
                    },
                    back2my: function() {
                        e.navigateBack();
                    },
                    gotoHome: function() {
                        e.reLaunch({
                            url: "/pages/index/index"
                        });
                    },
                    goSucai: function(i) {
                        e.navigateTo({
                            url: "/templete/detail/detail-simple?sucai_id=" + i
                        });
                    }
                }
            };
            i.default = a;
        }).call(this, t("543d").default);
    },
    bd6f: function(e, i, t) {
        t.r(i);
        var n = t("6b96"), s = t.n(n);
        for (var c in n) [ "default" ].indexOf(c) < 0 && function(e) {
            t.d(i, e, function() {
                return n[e];
            });
        }(c);
        i.default = s.a;
    }
}, [ [ "4090", "common/runtime", "common/vendor" ] ] ]);