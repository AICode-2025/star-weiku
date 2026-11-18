(global.webpackJsonp = global.webpackJsonp || []).push([
  ["components/timeline-list/timeline-list"], {
    "76df": function (i, e, n) {
      n.d(e, "b", function () {
        return s;
      }), n.d(e, "c", function () {
        return u;
      }), n.d(e, "a", function () {
        return t;
      });
      var t = {
          uIcon: function () {
            return Promise.all([n.e("common/vendor"), n.e("uni_modules/uview-ui/components/u-icon/u-icon")]).then(n.bind(null, "ad84"));
          },
          uScrollList: function () {
            return Promise.all([n.e("common/vendor"), n.e("uni_modules/uview-ui/components/u-scroll-list/u-scroll-list")]).then(n.bind(null, "538c"));
          },
          freeAudio: function () {
            return n.e("components/free-audio/free-audio").then(n.bind(null, "6987"));
          },
          uInput: function () {
            return Promise.all([n.e("common/vendor"), n.e("uni_modules/uview-ui/components/u-input/u-input")]).then(n.bind(null, "36be"));
          },
          "u-Text": function () {
            return Promise.all([n.e("common/vendor"), n.e("uni_modules/uview-ui/components/u--text/u--text")]).then(n.bind(null, "9c0c"));
          },
          uButton: function () {
            return Promise.all([n.e("common/vendor"), n.e("uni_modules/uview-ui/components/u-button/u-button")]).then(n.bind(null, "5f96"));
          },
          uPopup: function () {
            return Promise.all([n.e("common/vendor"), n.e("uni_modules/uview-ui/components/u-popup/u-popup")]).then(n.bind(null, "989f"));
          },
          uToast: function () {
            return n.e("uni_modules/uview-ui/components/u-toast/u-toast").then(n.bind(null, "b333"));
          },
          userlogin: function () {
            return n.e("components/userlogin/userlogin").then(n.bind(null, "6681"));
          },
          uModal: function () {
            return Promise.all([n.e("common/vendor"), n.e("uni_modules/uview-ui/components/u-modal/u-modal")]).then(n.bind(null, "95ac"));
          },
          downloadFile: function () {
            return n.e("components/download-file/download-file").then(n.bind(null, "91e7"));
          },
          sucaiVipTips: function () {
            return n.e("components/sucai-vip-tips/sucai-vip-tips").then(n.bind(null, "81a6"));
          }
        },
        s = function () {
          var i = this,
            e = (i.$createElement, i._self._c, i.__map(i.sucaiList, function (e, n) {
              return {
                $orig: i.__get_orig(e),
                f0: null != e.user ? i._f("subNickname")(e.user.nickname) : null,
                m0: null != e.user ? i.formatNumber(e.view_count) : null,
                m1: null != e.user ? i.formatNumber(e.share_count) : null,
                m2: null != e.user ? i.formatNumber(e.download_count) : null,
                m3: null != e.user && i.userinfo && e.user.user_id != i.userinfo.user_id ? i.isSubscribe(e.user.user_id) : null,
                m4: null != e.user && i.userinfo && e.user.user_id != i.userinfo.user_id && null != e.user ? i.isSubscribe(e.user.user_id) : null,
                m5: null != e.user && i.userinfo && e.user.user_id != i.userinfo.user_id && null != e.user ? i.isSubscribe(e.user.user_id) : null,
                m6: null != e.user && i.userinfo && e.user.user_id != i.userinfo.user_id && null != e.user ? i.isSubscribe(e.user.user_id) : null,
                m7: null != e.user && i.userinfo && e.user.user_id != i.userinfo.user_id && null != e.user ? i.isSubscribe(e.user.user_id) : null,
                m8: 4 == e.sucai_type_id ? i.getDocIcon(e.sucai_doc) : null,
                m9: 4 == e.sucai_type_id ? i.getDocIcon(e.sucai_doc) : null,
                m10: 4 == e.sucai_type_id ? i.getDocIcon(e.sucai_doc) : null,
                m11: 4 == e.sucai_type_id ? i.getDocIcon(e.sucai_doc) : null
              };
            })),
            n = "" != i.currentOpenSucai.sucai_price && 0 != i.currentOpenSucai.sucai_price && "ios" != i.platform && null != i.currentOpenSucai.vip_price ? i.moneyFormatter(i.currentOpenSucai.vip_price) : null,
            t = "" != i.currentOpenSucai.sucai_price && 0 != i.currentOpenSucai.sucai_price && "ios" != i.platform && null == i.currentOpenSucai.vip_price ? i.moneyFormatter(i.currentOpenSucai.sucai_price) : null;
          i._isMounted || (i.e0 = function (e) {
            i.showDownload = !1;
          }), i.$mp.data = Object.assign({}, {
            $root: {
              l0: e,
              m12: n,
              m13: t
            }
          });
        },
        u = [];
    },
    "9e9a": function (i, e, n) {
      (function (i) {
        var t = n("4ea4");
        Object.defineProperty(e, "__esModule", {
          value: !0
        }), e.default = void 0;
        var s = t(n("9523")),
          u = n("b7d6");

        function r(i, e) {
          var n = Object.keys(i);
          if (Object.getOwnPropertySymbols) {
            var t = Object.getOwnPropertySymbols(i);
            e && (t = t.filter(function (e) {
              return Object.getOwnPropertyDescriptor(i, e).enumerable;
            })), n.push.apply(n, t);
          }
          return n;
        }

        function c(i) {
          for (var e = 1; e < arguments.length; e++) {
            var n = null != arguments[e] ? arguments[e] : {};
            e % 2 ? r(Object(n), !0).forEach(function (e) {
              (0, s.default)(i, e, n[e]);
            }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(i, Object.getOwnPropertyDescriptors(n)) : r(Object(n)).forEach(function (e) {
              Object.defineProperty(i, e, Object.getOwnPropertyDescriptor(n, e));
            });
          }
          return i;
        }
        var o = {
          name: "timelineList",
          props: {
            sucaiList: {
              type: Array,
              default: []
            },
            myStyle: {
              type: Object,
              default: null
            },
            userinfo: {
              type: Object,
              default: {}
            },
            miniprogramConfig: {
              type: Object,
              default: null
            },
            share_user_id: {
              type: Number,
              default: null
            },
            share_sucai_id: {
              type: Number,
              default: null
            },
            share_invite: {
              type: Number,
              default: null
            },
            _currentOpenSucai: {
              type: Object,
              default: null
            },
            shareImg: {
              type: String,
              default: ""
            },
            shareDesc: {
              type: String,
              default: ""
            },
            platform: {
              type: String,
              default: "android"
            },
            isSafeArea: {
              type: Boolean,
              default: !0
            },
            isAllUnlock: {
              type: Boolean,
              default: !1
            }
          },
          filters: {
            subNickname: function (i) {
              return i.length > 8 ? i.substring(0, 8) : i;
            }
          },
          data: function () {
            return {
              sucaiVipContent: "",
              showSucaiVipTips: !1,
              showLoginTips: "您尚未登录，无法使用该功能，是否去登录？",
              showDownload: !1,
              loginContent: "",
              mini_logo: "",
              subscribeIds: [],
              subscribeUserIds: [],
              showLoginModal: !1,
              showPay: !1,
              videoImg: n("d3fd"),
              vipImg: n("296d"),
              scoreImg: n("79a0"),
              wechatpayImg: n("ecbc"),
              inviteImg: n("a0da"),
              currentOpenSucaiOrder: [],
              currentOpenSucai: {},
              currentTaskRecord: {},
              unlockTip: {
                type: "success",
                title: "提示",
                message: "解锁成功",
                iconUrl: n("50dc")
              },
              customStyleData: {
                backgroundColor: '#FFC200',
                color: '#000000',
                border: 'none',
                fontSize: '12px'
              },
              currentType: 1,
              vipAlreadyExchangeNum: 0,
              video_already_time: 0,
              day_video_limit: 5,
              index_custom_share_text: "",
              is_open_custom_share: 0,
              task_logic: 1,
              videoAd: null,
              videoAdId: null,
              videoContextList: null,
              sucai_cover: "",
              preNickname: "",
              detail_template: 1,
              doc_preview: 0
            };
          },
          watch: {
            sucaiList: function (e) {
              this.videoContextList = new Map();
              for (var n = 0; n < this.sucaiList.length; n++) {
                if (2 == this.sucaiList[n].sucai_type_id) {
                  var t = "mainVideo" + this.sucaiList[n].sucai_id,
                    s = i.createVideoContext(t, this);
                  this.videoContextList.set(t, s);
                }
                null != this.sucaiList[n].sucai_images && "" != this.sucaiList[n].sucai_images ? (0 == this.sucaiList[n].sucai_images.indexOf("[{") && (this.sucaiList[n].sucai_images = JSON.parse(this.sucaiList[n].sucai_images)),
                  "null" == this.sucaiList[n].sucai_images && (this.sucaiList[n].sucai_images = {
                    url: this.sucai_cover
                  })) : this.sucaiList[n].sucai_images = {
                  url: this.sucai_cover
                };
              }
            }
          },
          mounted: function () {
            this.userinfo = i.getStorageSync("userinfo"), this.getMiniConfig();
          },
          methods: {
            stopAudio: function () {
              console.log("stop Audio"), this.currentOpenSucai && this.$refs["audio".concat(this.currentOpenSucai.sucai_id)] && this.$refs["audio".concat(this.currentOpenSucai.sucai_id)][0].stopAudio(this.currentOpenSucai.sucai_id);
            },
            getMiniConfig: function () {
              var e = this;
              if (void 0 !== e.userinfo && "" != e.userinfo && "{}" != JSON.stringify(e.userinfo) && null != e.userinfo.user_id && null != e.userinfo.user_id && e.getSubscribe(),
                null != e.miniprogramConfig) {
                e.miniprogramConfig.forEach(function (i) {
                  "pre_nickname" == i.name && (e.preNickname = i.data), "day_video_limit" == i.name && (e.day_video_limit = i.data),
                    "is_open_custom_share" == i.name && (e.is_open_custom_share = i.data), "index_custom_share_text" == i.name && (e.index_custom_share_text = i.data),
                    "task_logic" == i.name && (e.task_logic = i.data), "video_ad_id" == i.name && (e.videoAdId = i.data),
                    "sucai_cover" == i.name && (e.shareImg = i.data, e.sucai_cover = i.data), "poster_desc" == i.name && (e.shareDesc = i.data),
                    "doc_preview" == i.name && (e.doc_preview = i.data), "mini_logo" == i.name && (e.mini_logo = i.data,
                      e.loginContent = "<div style='text-align:center;'>\n\t\t\t\t\t\t\t\t<img src=\"" + i.data + "\" style=\"margin-top:2em;width: 50%;border-radius:50%;\"></img>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div style='text-align:center;padding:20px;'>\n\t\t\t\t\t\t\t\t<span style='font-size:30px;font-weight:900;color:#000000;'>您尚未登录</span>\n\t\t\t\t\t\t\t</div>\n\t\t\t\t\t\t\t<div style='text-align:center;margin-bottom:50px;'>\n\t\t\t\t\t\t\t\t<span style='font-size:16px;color:#666666;'>（".concat(1 == e.share_invite ? "您的好友正在请求您的助力，是否帮他助力?" : "登录后享受更多精彩哦", "）</span>\n\t\t\t\t\t\t\t</div>")),
                    "help_msg_id" != i.name && "subscribe_msg_id" != i.name && "score_msg_id" != i.name || e.subscribeIds.push(i.data),
                    "detail_template" == i.name && (e.detail_template = i.data);
                }), this.videoContextList = new Map();
                for (var n = 0; n < e.sucaiList.length; n++) {
                  if (2 == e.sucaiList[n].sucai_type_id) {
                    var t = "mainVideo" + e.sucaiList[n].sucai_id,
                      s = i.createVideoContext(t, e);
                    e.videoContextList.set(t, s);
                  }
                  null != e.sucaiList[n].sucai_images && "" != e.sucaiList[n].sucai_images ? (0 == e.sucaiList[n].sucai_images.indexOf("[{") && (e.sucaiList[n].sucai_images = JSON.parse(e.sucaiList[n].sucai_images)),
                    "null" == e.sucaiList[n].sucai_images && (e.sucaiList[n].sucai_images = {
                      url: e.sucai_cover
                    })) : e.sucaiList[n].sucai_images = {
                    url: e.sucai_cover
                  };
                }
              }
            },
            closePay: function () {
              this.showPay = !1;
            },
            goSucai: function (e) {
              1 == this.detail_template ? i.navigateTo({
                url: "/templete/detail/detail-simple?sucai_id=" + e
              }) : i.navigateTo({
                url: "/templete/detail/detail-doc?sucai_id=" + e
              });
            },
            gotoUserpage: function (e) {
              i.navigateTo({
                url: "/pages/resource/userpage?user_id=" + e
              });
            },
            sendDoc: function (e) {
              var n = e.sucai_doc.substr(e.sucai_doc.lastIndexOf(".") + 1),
                t = e.sucai_doc_title;
              e.sucai_doc_title.indexOf(".") >= 0 && (t = e.sucai_doc_title.substr(0, e.sucai_doc_title.indexOf("."))),
                wx.showLoading({
                  title: "下载中.."
                }), i.downloadFile({
                  url: e.sucai_doc,
                  filePath: "".concat(wx.env.USER_DATA_PATH, "/").concat(t, ".").concat(n),
                  success: function (i) {
                    200 == i.statusCode && ((0, u.fieldCountInc)({
                      sucai_id: e.sucai_id,
                      inc_field: "download_count"
                    }).then(function (i) {
                      console.log(i);
                    }), wx.shareFileMessage({
                      filePath: i.filePath,
                      fileType: n,
                      success: function (i) {
                        console.log("转发成功！！！", i), wx.hideLoading();
                      },
                      fileName: t + "." + n,
                      fail: console.error
                    }));
                  },
                  fail: console.error
                });
            },
            vipUnlock: function () {
              var i = this,
                e = this;
              this.userinfo.vip.free_times > this.vipAlreadyExchangeNum ? (0, u.addVipUnlock)({
                user_id: this.userinfo.user_id,
                sucai_id: this.currentOpenSucai.sucai_id
              }).then(function (n) {
                n && i.$refs.uToast.show(c(c({}, i.unlockTip), {}, {
                  complete: function () {
                    e.currentOpenSucaiOrder.is_unlock = 1, e.handleAction();
                  }
                }));
              }) : this.$refs.uToast.show({
                title: "提示",
                type: "info",
                message: "今日会员免费解锁额度已使用完"
              });
            },
            showLogin: function () {
              return void 0 !== this.userinfo && "" != this.userinfo && "{}" != JSON.stringify(this.userinfo) && null != this.userinfo.user_id && null != this.userinfo.user_id || (this.showLoginModal = !0,
                !1);
            },
            scoreOrder: function () {
              var e = this;
              this.showLogin() && (parseInt(this.userinfo.user_score) >= this.currentOpenSucai.sucai_score ? (0,
                u.createScoreOrder)({
                user_id: this.userinfo.user_id,
                sucai_id: this.currentOpenSucai.sucai_id
              }).then(function (i) {
                e.currentOpenSucaiOrder.is_unlock = 1, e.$refs.uToast.show(c({}, e.unlockTip)),
                  e.handleAction();
              }) : i.showToast({
                title: "您的积分不足"
              }));
            },
            payOrder: function () {
              var e = this;
              this.showLogin() && (0, u.wechatPaySucai)({
                user_id: this.userinfo.user_id,
                sucai_id: this.currentOpenSucai.sucai_id
              }).then(function (n) {
                i.requestPayment({
                  provider: "wxpay",
                  timeStamp: n.timestamp,
                  nonceStr: n.nonceStr,
                  package: n.package,
                  signType: n.signType,
                  paySign: n.paySign,
                  success: function (i) {
                    e.currentOpenSucaiOrder.is_unlock = 1, e.$refs.uToast.show(c({}, e.unlockTip)),
                      e.handleAction();
                  },
                  fail: function (e) {
                    console.log(e), -1 != e.errMsg.indexOf("requestPayment:fail cancel") ? i.showToast({
                      title: "取消支付"
                    }) : i.showToast({
                      title: "支付错误"
                    });
                  }
                });
              });
            },
            openPay: function (e, n) {
              var t = this,
                s = this;
              this.currentOpenSucai = e, this.currentType = n, this.isAllUnlock && this.handleAction(),
                this.showLogin() && ((0, u.getDayVideoFinishCount)({
                  user_id: this.userinfo.user_id
                }).then(function (i) {
                  i && (t.video_already_time = i);
                }), (0, u.getTodayUnlock)({
                  user_id: this.userinfo.user_id
                }).then(function (i) {
                  t.vipAlreadyExchangeNum = i;
                }), (0, u.getTopicOrderStatus)({
                  sucai_id: e.sucai_id,
                  user_id: this.userinfo.user_id
                }).then(function (n) {
                  if (null != n) return t.currentOpenSucaiOrder.is_unlock = 1, void t.handleAction();
                  if (t.currentOpenSucai.vip_id) {
                    var r = t.currentOpenSucai.vip_id.split(","),
                      c = t.getVipListByIds(r),
                      o = "<div>该资源属于会员专属资源，仅支持以下类型会员免费获取：</div><div class='flex-center-start' style='margin:.5em 0em;'>";
                    return c.forEach(function (i) {
                      o = "".concat(o, ' <div class="flex-center" style="margin-right:.5em;background:#FFC200;color:#333;padding:0em 1em;font-size:12px;height:30px;border-radius:15px;">').concat(i.vip_name, "</div> ");
                    }), o += "</div>", t.sucaiVipContent = o, t.userinfo.vip_id && t.isInArray(t.userinfo.vip_id, r) ? (t.currentOpenSucaiOrder.is_unlock = 1,
                      void t.handleAction()) : void(t.showSucaiVipTips = !0);
                  }
                  return 0 != e.sucai_price && "" != e.sucai_price || null != e.is_open_invite && 0 != e.is_open_invite || null != e.is_open_video && 0 != e.is_open_video || 0 != e.sucai_score && null != e.sucai_score && "" != e.sucai_score ? e.user.user_id == t.userinfo.user_id ? (t.currentOpenSucaiOrder.is_unlock = 1,
                    void t.handleAction()) : void(0, u.getScoreOrder)({
                    user_id: t.userinfo.user_id,
                    sucai_id: e.sucai_id
                  }).then(function (n) {
                    if (200 == n.code) return t.currentOpenSucaiOrder.is_unlock = 1, void t.handleAction();
                    null != t.userinfo.vip_id && 0 != t.userinfo.vip_id && parseFloat(t.userinfo.vip.pay_rate) > 0 && (s.currentOpenSucai.vip_price = parseFloat(t.currentOpenSucai.sucai_price * t.userinfo.vip.pay_rate).toFixed(2)),
                      (0, u.getVipUnlock)({
                        user_id: t.userinfo.user_id,
                        sucai_id: e.sucai_id
                      }).then(function (n) {
                        n ? (t.currentOpenSucaiOrder.is_unlock = 1, t.handleAction()) : (0, u.getSucaiStatus)({
                          sucai_id: e.sucai_id,
                          user_id: t.userinfo.user_id
                        }).then(function (e) {
                          t.currentOpenSucaiOrder = e, 1 == t.currentOpenSucaiOrder.is_unlock ? t.handleAction() : (1 != t.currentOpenSucai.is_open_video && 1 != t.currentOpenSucai.is_open_invite || t.getTaskRecord(),
                            s.subscribeIds.length > 0 && i.requestSubscribeMessage({
                              tmplIds: s.subscribeIds,
                              success: function (i) {
                                console.log(i);
                              }
                            }), t.showPay = !0);
                        });
                      });
                  }) : (t.currentOpenSucaiOrder.is_unlock = 1, void t.handleAction());
                }));
            },
            handleAction: function () {
              var e = this;
              1 == this.currentType && (wx.setClipboardData({
                  data: this.currentOpenSucai.sucai_content,
                  success: function () {
                    (0, u.fieldCountInc)({
                      sucai_id: e.currentOpenSucai.sucai_id,
                      inc_field: "download_count"
                    }).then(function (i) {
                      console.log(i);
                    }), i.showToast({
                      title: "复制文案成功"
                    });
                  }
                }), "" != this.currentOpenSucai.sucai_images && null != this.currentOpenSucai.sucai_images && 1 == this.currentOpenSucai.sucai_type_id && this.downloadImages()),
                2 == this.currentType && (2 == this.currentOpenSucai.sucai_type_id && (this.showDownload = !0),
                  3 == this.currentOpenSucai.sucai_type_id && wx.setClipboardData({
                    data: this.currentOpenSucai.sucai_audio,
                    success: function () {
                      (0, u.fieldCountInc)({
                        sucai_id: e.currentOpenSucai.sucai_id,
                        inc_field: "download_count"
                      }).then(function (i) {
                        console.log(i);
                      }), i.showToast({
                        title: "复制音频链接成功，请到浏览器粘贴链接进行下载",
                        icon: "none"
                      });
                    }
                  }), 4 == this.currentOpenSucai.sucai_type_id && this.sendDoc(this.currentOpenSucai)),
                3 == this.currentType && ((0, u.fieldCountInc)({
                  sucai_id: e.currentOpenSucai.sucai_id,
                  inc_field: "download_count"
                }).then(function (i) {
                  console.log(i);
                }), wx.setClipboardData({
                  data: this.currentOpenSucai.sucai_pan
                })), 4 == this.currentType && wx.setClipboardData({
                  data: this.currentOpenSucai.sucai_pan_code
                }), 5 == this.currentType && this.$refs["audio".concat(this.currentOpenSucai.sucai_id)][0].start(this.currentOpenSucai.sucai_id),
                6 == this.currentType && (i.showLoading({
                  title: "加载中"
                }), wx.downloadFile({
                  url: this.currentOpenSucai.sucai_doc,
                  success: function (e) {
                    if (i.hideLoading(), console.log(e), 200 === e.statusCode) {
                      var n = e.tempFilePath;
                      wx.openDocument({
                        filePath: n,
                        success: function (i) {
                          console.log("打开文档成功");
                        }
                      });
                    }
                  },
                  fail: function (e) {
                    i.hideLoading(), console.log(e);
                  }
                })), 7 == this.currentType && this.downloadImages(), 8 == this.currentType && this.sendVideo(this.currentOpenSucai),
                this.showPay = !1;
            },
            trialDoc: function (e) {
              var n = e.trial_doc;
              1 == this.currentOpenSucaiOrder.is_unlock && (n = e.sucai_doc), "" == n || null == n ? (i.showToast({
                title: "该文档不支持试看",
                icon: "none"
              }), this.openPay(e, 6)) : (i.showLoading({
                title: "加载中"
              }), wx.downloadFile({
                url: n,
                success: function (e) {
                  if (i.hideLoading(), 200 === e.statusCode) {
                    var n = e.tempFilePath;
                    wx.openDocument({
                      filePath: n,
                      success: function (i) {
                        console.log("打开文档成功");
                      }
                    });
                  }
                },
                fail: function (e) {
                  i.hideLoading(), console.log(e);
                }
              }));
            },
            downloadImages: function () {
              this.downForque().then(function (i) {
                wx.hideLoading(), wx.showToast({
                  title: "下载完成",
                  icon: "none"
                });
              }).catch(function (i) {
                wx.hideLoading();
              });
            },
            downForque: function () {
              var i = this,
                e = Promise.resolve();
              return this.currentOpenSucai.sucai_images.forEach(function (n, t) {
                e = e.then(function () {
                  return i.download(n.url, t);
                });
              }), e;
            },
            download: function (i, e) {
              var n = this.currentOpenSucai.sucai_images.length;
              return new Promise(function (t, s) {
                wx.downloadFile({
                  url: i,
                  success: function (i) {
                    var u = i.tempFilePath;
                    wx.saveImageToPhotosAlbum({
                      filePath: u,
                      success: function (i) {
                        wx.showLoading({
                          title: "下载中(" + (e + 1) + "/" + n + ")"
                        }), t(i);
                      },
                      fail: function (e) {
                        s(i);
                      }
                    });
                  },
                  fail: function (i) {
                    s(i);
                  }
                });
              });
            },
            previewImage: function (e, n) {
              var t = this,
                s = this;
              if (this.showLogin()) {
                var r = n.sucai_images.map(function (i) {
                    return i.url;
                  }),
                  c = e.target.dataset.src;
                this.currentOpenSucai = n, (0, u.getTodayUnlock)({
                  user_id: this.userinfo.user_id
                }).then(function (i) {
                  t.vipAlreadyExchangeNum = i;
                }), 1 == this.currentOpenSucai.sucai_type_id ? (0, u.getTopicOrderStatus)({
                  sucai_id: n.sucai_id,
                  user_id: this.userinfo.user_id
                }).then(function (e) {
                  if (null != e) return t.currentOpenSucaiOrder.is_unlock = 1, void wx.previewImage({
                    current: c,
                    urls: r
                  });
                  if (t.currentOpenSucai.vip_id) {
                    var o = t.currentOpenSucai.vip_id.split(","),
                      a = t.getVipListByIds(o),
                      d = "<div>该资源属于会员专属资源，仅支持以下类型会员免费获取：</div><div class='flex-center-start' style='margin:.5em 0em;'>";
                    return a.forEach(function (i) {
                      d = "".concat(d, ' <div class="flex-center" style="margin-right:.5em;background:#FFC200;color:#333;padding:0em 1em;font-size:12px;height:30px;border-radius:15px;">').concat(i.vip_name, "</div> ");
                    }), d += "</div>", t.sucaiVipContent = d, t.userinfo.vip_id && t.isInArray(t.userinfo.vip_id, o) ? (t.currentOpenSucaiOrder.is_unlock = 1,
                      void wx.previewImage({
                        current: c,
                        urls: r
                      })) : void(t.showSucaiVipTips = !0);
                  }
                  n.user.user_id != t.userinfo.user_id && (0 != n.sucai_price && "" != n.sucai_price || 0 != n.is_open_invite || 0 != n.is_open_video || 0 != n.sucai_score && null != n.sucai_score && "" != n.sucai_score) ? (0,
                    u.getSucaiStatus)({
                    sucai_id: n.sucai_id,
                    user_id: t.userinfo.user_id
                  }).then(function (e) {
                    t.currentOpenSucaiOrder = e, 1 == t.currentOpenSucaiOrder.is_unlock ? wx.previewImage({
                      current: c,
                      urls: r
                    }) : (0, u.getScoreOrder)({
                      user_id: t.userinfo.user_id,
                      sucai_id: n.sucai_id
                    }).then(function (e) {
                      if (200 == e.code) return t.currentOpenSucaiOrder.is_unlock = 1, void wx.previewImage({
                        current: c,
                        urls: r
                      });
                      null != t.userinfo.vip_id && 0 != t.userinfo.vip_id && parseFloat(t.userinfo.vip.pay_rate) > 0 && (t.currentOpenSucai.vip_price = parseFloat(t.currentOpenSucai.sucai_price * t.userinfo.vip.pay_rate).toFixed(2)),
                        (0, u.getVipUnlock)({
                          user_id: t.userinfo.user_id,
                          sucai_id: n.sucai_id
                        }).then(function (e) {
                          e ? (t.currentOpenSucaiOrder.is_unlock = 1, wx.previewImage({
                            current: c,
                            urls: r
                          })) : (1 != t.currentOpenSucai.is_open_video && 1 != t.currentOpenSucai.is_open_invite || t.getTaskRecord(),
                            s.subscribeIds.length > 0 && i.requestSubscribeMessage({
                              tmplIds: s.subscribeIds,
                              success: function (i) {
                                console.log(i);
                              }
                            }), t.showPay = !0);
                        });
                    });
                  }) : wx.previewImage({
                    current: c,
                    urls: r
                  });
                }) : wx.previewImage({
                  current: c,
                  urls: r
                });
              }
            },
            getSubscribe: function () {
              var i = this;
              (0, u.getSubscribeIds)({
                subscribe_user_id: this.userinfo.user_id
              }).then(function (e) {
                i.subscribeUserIds = null != e ? e.split(",") : [];
              });
            },
            subscribe: function (i, e) {
              var n = this;
              this.showLogin() && (this.isSubscribe(e.user.user_id) ? (0, u.cancelSubscribe)({
                user_id: e.user.user_id,
                subscribe_user_id: this.userinfo.user_id
              }).then(function (i) {
                if (i)
                  for (var t = 0; t < n.subscribeUserIds.length; t++)
                    if (n.subscribeUserIds[t] == e.user.user_id) {
                      n.subscribeUserIds.splice(t, 1);
                      break;
                    }
              }) : (0, u.subscribeUser)({
                user_id: e.user.user_id,
                subscribe_user_id: this.userinfo.user_id,
                openid: this.userinfo.openid
              }).then(function (i) {
                i && n.subscribeUserIds.push(e.user.user_id);
              }));
            },
            isSubscribe: function (i) {
              for (var e = 0; e < this.subscribeUserIds.length; e++)
                if (this.subscribeUserIds[e] == i) return !0;
              return !1;
            },
            videoTimeUpdateHandler: function (e, n) {
              var t = this.videoContextList.get("mainVideo".concat(n.sucai_id));
              console.log(e.detail.currentTime), 0 == this.currentOpenSucaiOrder.is_unlock && (null != n.video_free_second && n.video_free_second > 0 ? e.detail.currentTime >= n.video_free_second && (console.log("试看结束了"),
                t.pause(), t.stop(), t.seek(0), i.showToast({
                  title: "试看结束"
                }), this.showPay = !0) : (t.pause(), t.seek(0), this.showPay = !0));
            },
            handlePlay: function (i, e) {
              var n = this,
                t = this.videoContextList.get("mainVideo".concat(e.sucai_id));
              this.currentOpenSucai = e, this.showLogin() ? ((0, u.getTodayUnlock)({
                user_id: this.userinfo.user_id
              }).then(function (i) {
                n.vipAlreadyExchangeNum = i;
              }), (0, u.getTopicOrderStatus)({
                sucai_id: e.sucai_id,
                user_id: this.userinfo.user_id
              }).then(function (i) {
                if (null != i) return n.currentOpenSucaiOrder.is_unlock = 1, void n.handleAction();
                if (n.currentOpenSucai.vip_id) {
                  var s = n.currentOpenSucai.vip_id.split(","),
                    r = n.getVipListByIds(s),
                    c = "<div>该资源属于会员专属资源，仅支持以下类型会员免费获取：</div><div class='flex-center-start' style='margin:.5em 0em;'>";
                  return r.forEach(function (i) {
                    c = "".concat(c, ' <div class="flex-center" style="margin-right:.5em;background:#FFC200;color:#333;padding:0em 1em;font-size:12px;height:30px;border-radius:15px;">').concat(i.vip_name, "</div> ");
                  }), c += "</div>", n.sucaiVipContent = c, n.userinfo.vip_id && n.isInArray(n.userinfo.vip_id, s) ? (n.currentOpenSucaiOrder.is_unlock = 1,
                    void n.handleAction()) : void(n.showSucaiVipTips = !0);
                }
                (0 != e.sucai_price && "" != e.sucai_price || 0 != e.is_open_invite || 0 != e.is_open_video || 0 != e.sucai_score && null != e.sucai_score && "" != e.sucai_score) && e.user.user_id != n.userinfo.user_id ? (0,
                  u.getScoreOrder)({
                  user_id: n.userinfo.user_id,
                  sucai_id: e.sucai_id
                }).then(function (i) {
                  200 == i.code ? n.currentOpenSucaiOrder.is_unlock = 1 : (null != n.userinfo.vip_id && 0 != n.userinfo.vip_id && parseFloat(n.userinfo.vip.pay_rate) > 0 && (n.currentOpenSucai.vip_price = parseFloat(n.currentOpenSucai.sucai_price * n.userinfo.vip.pay_rate).toFixed(2)),
                    (0, u.getVipUnlock)({
                      user_id: n.userinfo.user_id,
                      sucai_id: e.sucai_id
                    }).then(function (i) {
                      i ? n.currentOpenSucaiOrder.is_unlock = 1 : (0, u.getSucaiStatus)({
                        sucai_id: e.sucai_id,
                        user_id: n.userinfo.user_id
                      }).then(function (i) {
                        n.currentOpenSucaiOrder = i, 1 == n.currentOpenSucaiOrder.is_unlock || (1 != n.currentOpenSucai.is_open_video && 1 != n.currentOpenSucai.is_open_invite || n.getTaskRecord(),
                          null != n.currentOpenSucai.video_free_second && n.currentOpenSucai.video_free_second > 0 || (t.pause(),
                            t.seek(0), n.showPay = !0));
                      });
                    }));
                }) : n.currentOpenSucaiOrder.is_unlock = 1;
              })) : (t.pause(), t.seek(0));
            },
            getTaskRecord: function () {
              var i = this;
              (0, u.getTaskRecord)({
                sucai_id: this.currentOpenSucai.sucai_id,
                user_id: this.userinfo.user_id
              }).then(function (e) {
                e ? (i.currentTaskRecord = e, 1 == i.currentTaskRecord.is_finish && (i.currentOpenSucaiOrder.is_unlock = 1)) : (0,
                  u.createTaskRecord)({
                  sucai_id: i.currentOpenSucai.sucai_id,
                  user_id: i.userinfo.user_id
                }).then(function (e) {
                  e && (i.currentTaskRecord = e, 1 == i.currentTaskRecord.is_finish && (i.currentOpenSucaiOrder.is_unlock = 1));
                });
              });
            },
            showVideoAd: function () {
              1 == this.currentOpenSucai.is_open_video && 0 == this.currentTaskRecord.is_finish_video && this.showVideo();
            },
            showVideo: function () {
              var i = this;
              this.videoLoad(this.videoAdId), this.videoAd && this.videoAd.show().catch(function () {
                i.videoAd.load().then(function () {
                  i.videoAd.show();
                }).catch(function (i) {
                  console.log("激励视频 广告显示失败");
                });
              });
            },
            videoLoad: function (e) {
              var n = this;
              i.createRewardedVideoAd && (this.videoAd = i.createRewardedVideoAd({
                adUnitId: e
              }), this.videoAd.onLoad(function () {
                console.log("激励视频 广告加载成功");
              }), this.videoAd.onError(function (i) {
                console.log("onError event emit");
              }), this.videoAd.onClose(function (e) {
                console.log(e), e && e.isEnded ? (n.videoAd.offClose(), console.log("观看完毕"), (0,
                  u.finishVideoTask)({
                  task_record_id: n.currentTaskRecord.task_record_id,
                  sucai_id: n.currentTaskRecord.sucai_id
                }).then(function (e) {
                  if (n.currentTaskRecord.is_finish_video = 1, "finish" == e) return n.currentOpenSucaiOrder.is_unlock = 1,
                    n.currentTaskRecord.is_finish = 1, i.showToast({
                      title: "解锁成功",
                      duration: 2e3
                    }), void n.handleAction();
                  1 == n.currentTaskRecord.is_finish_invite || 0 == n.currentOpenSucai.is_open_invite ? (n.currentOpenSucaiOrder.is_unlock = 1,
                    n.currentTaskRecord.is_finish = 1, i.showToast({
                      title: "解锁成功",
                      duration: 2e3
                    }), n.handleAction()) : n.getTaskRecord();
                })) : console.log("未观看完毕");
              }));
            },
            gotoVip: function () {
              i.navigateTo({
                url: "/pages/vip/index"
              });
            },
            inviteUser: function () {
              this.share_invite = 1, "" != this.currentOpenSucai.sucai_images && null != this.currentOpenSucai.sucai_images && (Array.isArray(this.currentOpenSucai.sucai_images) ? this.shareImg = this.currentOpenSucai.sucai_images[0].url : this.shareImg = this.currentOpenSucai.sucai_images),
                this.$emit("update:_currentOpenSucai", this.currentOpenSucai), this.$emit("update:shareImg", this.shareImg),
                this.$emit("update:shareDesc", this.shareDesc), this.$emit("update:share_invite", this.share_invite),
                this.$emit("update:userinfo", this.userinfo);
            },
            shareSucai: function (i) {
              this.share_invite = 0, this.currentOpenSucai = i, console.log("shareSucai", this.currentOpenSucai),
                "" != this.currentOpenSucai.sucai_images && null != this.currentOpenSucai.sucai_images ? Array.isArray(this.currentOpenSucai.sucai_images) ? this.shareImg = this.currentOpenSucai.sucai_images[0].url : this.shareImg = this.currentOpenSucai.sucai_images : this.shareImg = this.sucai_cover,
                this.$emit("update:_currentOpenSucai", this.currentOpenSucai), this.$emit("update:shareImg", this.shareImg),
                this.$emit("update:shareDesc", this.shareDesc), this.$emit("update:share_invite", this.share_invite),
                this.$emit("update:userinfo", this.userinfo);
            }
          }
        };
        e.default = o;
      }).call(this, n("543d").default);
    },
    a1a4: function (i, e, n) {
      n.r(e);
      var t = n("76df"),
        s = n("c450");
      for (var u in s)["default"].indexOf(u) < 0 && function (i) {
        n.d(e, i, function () {
          return s[i];
        });
      }(u);
      n("f32e");
      var r = n("f0c5"),
        c = Object(r.a)(s.default, t.b, t.c, !1, null, "6231cfc6", null, !1, t.a, void 0);
      e.default = c.exports;
    },
    af1e: function (i, e, n) {},
    c450: function (i, e, n) {
      n.r(e);
      var t = n("9e9a"),
        s = n.n(t);
      for (var u in t)["default"].indexOf(u) < 0 && function (i) {
        n.d(e, i, function () {
          return t[i];
        });
      }(u);
      e.default = s.a;
    },
    f32e: function (i, e, n) {
      var t = n("af1e");
      n.n(t).a;
    }
  }
]), (global.webpackJsonp = global.webpackJsonp || []).push(["components/timeline-list/timeline-list-create-component", {
    "components/timeline-list/timeline-list-create-component": function (i, e, n) {
      n("543d").createComponent(n("a1a4"));
    }
  },
  [
    ["components/timeline-list/timeline-list-create-component"]
  ]
]);