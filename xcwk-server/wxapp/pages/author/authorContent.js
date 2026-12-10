(global.webpackJsonp = global.webpackJsonp || []).push([
  ["pages/author/authorContent"], {
    "12b2": function (t, i, e) {
      (function (t) {
        var a = e("4ea4");
        Object.defineProperty(i, "__esModule", {
          value: !0
        }), i.default = void 0;
        var n = a(e("448a")),
          s = e("b7d6"),
          u = {
            data: function () {
              return {
                showSucaiVipTips: !1,
                sucaiVipContent: "",
                showDownload: !1,
                userinfo: {},
                mini_logo: "",
                filterType: "createtime",
                emptyDataImg: e("6ce7"),
                lineBg: e("1c34"),
                keyword: "",
                swiperList: [],
                sucaiCatList: [],
                limit: 8,
                page: 1,
                currentCatIndex: 0,
                showPay: !1,
                currentOpenSucai: {},
                shareImg: "",
                videoContextList: null,
                activeStyleData: {
                  color: '#303133',
                  fontWeight: 'bold',
                  transform: 'scale(1.2)'
                },
                inactiveStyleData: {
                  color: '#606266',
                  transform: 'scale(1)',
                  fontSize: '14px'
                },
                customStyleData: {
                  backgroundColor: '#FFC200',
                  color: '#000000',
                  border: 'none',
                  fontSize: '12px'
                }
              };
            },
            onShareAppMessage: function (t) {
              var i = "/pages/index/index?sucai_id=" + this.currentOpenSucai.sucai_id + "&pid=" + this.userinfo.user_id;
              return this.isInviteUser = 0, void 0 !== this.userinfo && "" != this.userinfo && "{}" != JSON.stringify(this.userinfo) && null != this.userinfo.user_id && null != this.userinfo.user_id || (i = "/pages/index/index?sucai_id=" + this.currentOpenSucai.sucai_id), {
                title: this.currentOpenSucai.sucai_content,
                type: 0,
                path: i,
                summary: "我发现了一个好素材，快来看看吧~",
                imageUrl: this.shareImg
              };
            },
            onShareTimeline: function (t) {
              var i = "/pages/index/index?sucai_id=" + this.currentOpenSucai.sucai_id + "&pid=" + this.userinfo.user_id;
              return void 0 !== this.userinfo && "" != this.userinfo && "{}" != JSON.stringify(this.userinfo) && null != this.userinfo.user_id && null != this.userinfo.user_id || (i = "/pages/index/index?sucai_id=" + this.currentOpenSucai.sucai_id), {
                title: this.currentOpenSucai.sucai_content,
                type: 0,
                path: i,
                summary: "我发现了一个好素材，快来看看吧~",
                imageUrl: this.shareImg
              };
            },
            onLoad: function (t) {
              this.init(t);
            },
            onShow: function () {
              this.userinfo = t.getStorageSync("userinfo");
            },
            onHide: function () {
              this.$refs.audioComp.stopAudio(this.currentOpenSucai.sucai_id);
            },
            onReachBottom: function () {
              this.loadMore();
            },
            methods: {
              init: function (i) {
                var e = this;
                (0, s.addViewLog)({
                  view_page: "内容管理页"
                }), this.userinfo = t.getStorageSync("userinfo"), this.videoContextList = new Map(),
                  void 0 !== this.userinfo && "" != this.userinfo && "{}" != JSON.stringify(this.userinfo) && null != this.userinfo.user_id && this.userinfo.user_id,
                  (0, s.getSucaiCatList)({
                    limit: 100,
                    sucai_cat_status: 1
                  }).then(function (i) {
                    e.sucaiCatList = i.data.map(function (t) {
                        return {
                          sucai_cat_id: t.sucai_cat_id,
                          name: t.sucai_cat_name,
                          page: 1,
                          status: "loadmore",
                          sucaiList: []
                        };
                      }), e.sucaiCatList = [{
                        sucai_cat_id: 0,
                        name: "全部",
                        page: 1,
                        status: "loadmore",
                        sucaiList: []
                      }].concat((0, n.default)(e.sucaiCatList)), e.sucaiCatList[e.currentCatIndex].page = 1,
                      (0, s.getAuthorSucaiList)({
                        page: e.sucaiCatList[e.currentCatIndex].page,
                        limit: e.limit,
                        sucai_cat_id: 0,
                        user_id: e.userinfo.user_id,
                        order: e.filterType + " desc"
                      }).then(function (i) {
                        console.log(i), e.sucaiCatList[e.currentCatIndex].sucaiList = i.data;
                        for (var a = 0; a < e.sucaiCatList[e.currentCatIndex].sucaiList.length; a++)
                          if (e.sucaiCatList[e.currentCatIndex].sucaiList[a].sucai_images && (e.sucaiCatList[e.currentCatIndex].sucaiList[a].sucai_images = JSON.parse(e.sucaiCatList[e.currentCatIndex].sucaiList[a].sucai_images)),
                            2 == e.sucaiCatList[e.currentCatIndex].sucaiList[a].sucai_type_id) {
                            var n = "mainVideo" + e.sucaiCatList[e.currentCatIndex].sucaiList[a].sucai_id,
                              s = t.createVideoContext(n);
                            e.videoContextList.set(n, s);
                          }
                        e.sucaiCatList[e.currentCatIndex].sucaiList.length >= i.total ? e.sucaiCatList[e.currentCatIndex].status = "nomore" : e.sucaiCatList[e.currentCatIndex].page++;
                      });
                  }), (0, s.getMiniprogramConfig)().then(function (t) {
                    t.data.forEach(function (t) {
                      "mini_logo" == t.name && (e.mini_logo = t.data, e.shareImg = t.data);
                    });
                  });
              },
              catClick: function (i) {
                var e = this;
                this.currentCatIndex = i.index, "loadmore" == i.status && (0 == this.sucaiCatList[i.index].page && this.sucaiCatList[i.index].page++,
                  (0, s.getAuthorSucaiList)({
                    page: this.sucaiCatList[i.index].page,
                    limit: this.limit,
                    user_id: this.userinfo.user_id,
                    sucai_cat_id: i.sucai_cat_id,
                    order: this.filterType + " desc"
                  }).then(function (a) {
                    e.sucaiCatList[i.index].sucaiList.length >= a.total ? e.sucaiCatList[i.index].status = "nomore" : (a.data.forEach(function (a) {
                      if (null != a.sucai_images && "" != a.sucai_images && (a.sucai_images = JSON.parse(a.sucai_images)),
                        2 == a.sucai_type_id) {
                        var n = "mainVideo" + a.sucai_id,
                          s = t.createVideoContext(n);
                        e.videoContextList.set(n, s);
                      }
                      e.sucaiCatList[i.index].sucaiList.push(a);
                    }), e.sucaiCatList[i.index].sucaiList.length >= a.total ? e.sucaiCatList[i.index].status = "nomore" : e.sucaiCatList[i.index].page++);
                  }));
              },
              sucaiSort: function (i, e) {
                var a = this;
                null == e && (e = ""), this.filterType = i, this.sucaiCatList[this.currentCatIndex].page = 1,
                  this.sucaiCatList[this.currentCatIndex].status = "loadmore", (0, s.getAuthorSucaiList)({
                    page: this.sucaiCatList[this.currentCatIndex].page,
                    limit: this.limit,
                    user_id: this.userinfo.user_id,
                    sucai_cat_id: this.sucaiCatList[this.currentCatIndex].sucai_cat_id,
                    order: this.filterType + " desc"
                  }).then(function (i) {
                    a.sucaiCatList[a.currentCatIndex].sucaiList = i.data;
                    for (var e = 0; e < a.sucaiCatList[a.currentCatIndex].sucaiList.length; e++)
                      if (null != a.sucaiCatList[a.currentCatIndex].sucaiList[e].sucai_images && "" != a.sucaiCatList[a.currentCatIndex].sucaiList[e].sucai_images && (a.sucaiCatList[a.currentCatIndex].sucaiList[e].sucai_images = JSON.parse(a.sucaiCatList[a.currentCatIndex].sucaiList[e].sucai_images)),
                        2 == a.sucaiCatList[a.currentCatIndex].sucaiList[e].sucai_type_id) {
                        var n = "mainVideo" + a.sucaiCatList[a.currentCatIndex].sucaiList[e].sucai_id,
                          s = t.createVideoContext(n);
                        a.videoContextList.set(n, s);
                      }
                    a.sucaiCatList[a.currentCatIndex].sucaiList.length >= i.total ? a.sucaiCatList[a.currentCatIndex].status = "nomore" : a.sucaiCatList[a.currentCatIndex].page++;
                  });
              },
              loadMore: function () {
                var i = this;
                "loadmore" == this.sucaiCatList[this.currentCatIndex].status && (this.sucaiCatList[this.currentCatIndex].status = "loading",
                  (0, s.getAuthorSucaiList)({
                    page: this.sucaiCatList[this.currentCatIndex].page,
                    limit: this.limit,
                    user_id: this.userinfo.user_id,
                    sucai_cat_id: this.sucaiCatList[this.currentCatIndex].sucai_cat_id,
                    order: this.filterType + " desc",
                    sucai_content: this.keyword
                  }).then(function (e) {
                    e.data.length > 0 && e.data.forEach(function (e) {
                      if (null != e.sucai_images && "" != e.sucai_images && (e.sucai_images = JSON.parse(e.sucai_images)),
                        2 == i.sucaiCatList[i.currentCatIndex].sucaiList.sucai_type_id) {
                        var a = "mainVideo" + i.sucaiCatList[i.currentCatIndex].sucaiList.sucai_id,
                          n = t.createVideoContext(a);
                        i.videoContextList.set(a, n);
                      }
                      i.sucaiCatList[i.currentCatIndex].sucaiList.push(e);
                    }), i.sucaiCatList[i.currentCatIndex].sucaiList.length >= e.total ? i.sucaiCatList[i.currentCatIndex].status = "nomore" : (i.sucaiCatList[i.currentCatIndex].status = "loadmore",
                      i.sucaiCatList[i.currentCatIndex].page++);
                  }));
              },
              searchSucai: function () {
                this.sucaiSort(this.filterType, this.keyword);
              },
              openPay: function (t, i) {
                this.currentOpenSucai = t, this.handleAction(t, i);
              },
              handleAction: function (t, i) {
                1 == i && wx.setClipboardData({
                    data: t.sucai_content
                  }), 2 == i && (2 != t.sucai_type_id && 3 != t.sucai_type_id && 4 != t.sucai_type_id || (this.showDownload = !0)),
                  3 == i && wx.setClipboardData({
                    data: t.sucai_pan
                  }), 4 == i && wx.setClipboardData({
                    data: t.sucai_pan_code
                  });
              },
              previewImage: function (t, i) {
                var e = t.target.dataset.src,
                  a = i.sucai_images.map(function (t) {
                    return t.url;
                  });
                wx.previewImage({
                  current: e,
                  urls: a
                });
              },
              shareSucai: function (t) {
                this.currentOpenSucai = t, console.log(this.currentOpenSucai.sucai_images), Array.isArray(this.currentOpenSucai.sucai_images) ? this.shareImg = this.currentOpenSucai.sucai_images[0].url : this.shareImg = this.currentOpenSucai.sucai_images;
              },
              handleAudioClick: function (t) {
                console.log(t);
              },
              videoTimeUpdateHandler: function (t, i) {},
              handlePlay: function (t, i) {
                this.videoContextList.get("mainVideo".concat(i.sucai_id));
              },
              editSucai: function (i) {
                var e = "图文";
                switch (i.sucai_type_id) {
                  case 1:
                    e = "图文";
                    break;

                  case 2:
                    e = "视频";
                    break;

                  case 3:
                    e = "音频";
                    break;

                  case 4:
                    e = "文档";
                    break;

                  case 5:
                    e = "网盘";
                }
                t.navigateTo({
                  url: "/pages/author/authorWrite?name=" + e + "&type=" + i.sucai_type_id + "&isSucai=1&sucai=" + encodeURIComponent(JSON.stringify(i))
                });
              }
            }
          };
        i.default = u;
      }).call(this, e("543d").default);
    },
    4268: function (t, i, e) {
      var a = e("e37d");
      e.n(a).a;
    },
    5262: function (t, i, e) {
      e.r(i);
      var a = e("e9bc"),
        n = e("59be");
      for (var s in n)["default"].indexOf(s) < 0 && function (t) {
        e.d(i, t, function () {
          return n[t];
        });
      }(s);
      e("4268");
      var u = e("f0c5"),
        c = Object(u.a)(n.default, a.b, a.c, !1, null, "3e7d1252", null, !1, a.a, void 0);
      i.default = c.exports;
    },
    "59be": function (t, i, e) {
      e.r(i);
      var a = e("12b2"),
        n = e.n(a);
      for (var s in a)["default"].indexOf(s) < 0 && function (t) {
        e.d(i, t, function () {
          return a[t];
        });
      }(s);
      i.default = n.a;
    },
    e37d: function (t, i, e) {},
    e9bc: function (t, i, e) {
      e.d(i, "b", function () {
        return n;
      }), e.d(i, "c", function () {
        return s;
      }), e.d(i, "a", function () {
        return a;
      });
      var a = {
          uSticky: function () {
            return Promise.all([e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-sticky/u-sticky")]).then(e.bind(null, "31b1"));
          },
          uTabs: function () {
            return Promise.all([e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-tabs/u-tabs")]).then(e.bind(null, "9421"));
          },
          uIcon: function () {
            return Promise.all([e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-icon/u-icon")]).then(e.bind(null, "ad84"));
          },
          uTag: function () {
            return Promise.all([e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-tag/u-tag")]).then(e.bind(null, "4510"));
          },
          uScrollList: function () {
            return Promise.all([e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-scroll-list/u-scroll-list")]).then(e.bind(null, "538c"));
          },
          freeAudio: function () {
            return e.e("components/free-audio/free-audio").then(e.bind(null, "6987"));
          },
          uInput: function () {
            return Promise.all([e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-input/u-input")]).then(e.bind(null, "36be"));
          },
          "u-Text": function () {
            return Promise.all([e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u--text/u--text")]).then(e.bind(null, "9c0c"));
          },
          uButton: function () {
            return Promise.all([e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-button/u-button")]).then(e.bind(null, "5f96"));
          },
          uLoadmore: function () {
            return Promise.all([e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-loadmore/u-loadmore")]).then(e.bind(null, "6665"));
          },
          uEmpty: function () {
            return Promise.all([e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-empty/u-empty")]).then(e.bind(null, "d701"));
          },
          uModal: function () {
            return Promise.all([e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-modal/u-modal")]).then(e.bind(null, "95ac"));
          },
          downloadFile: function () {
            return e.e("components/download-file/download-file").then(e.bind(null, "91e7"));
          },
          uToast: function () {
            return e.e("uni_modules/uview-ui/components/u-toast/u-toast").then(e.bind(null, "b333"));
          },
          sucaiVipTips: function () {
            return e.e("components/sucai-vip-tips/sucai-vip-tips").then(e.bind(null, "81a6"));
          }
        },
        n = function () {
          var t = this,
            i = (t.$createElement, t._self._c, t.sucaiCatList.length > 0 ? t.__map(t.sucaiCatList[t.currentCatIndex].sucaiList, function (i, e) {
              return {
                $orig: t.__get_orig(i),
                m0: null != t.sucaiCatList[t.currentCatIndex].sucaiList && null != t.sucaiCatList[t.currentCatIndex].sucaiList && t.sucaiCatList[t.currentCatIndex].sucaiList.length > 0 && null != i.user ? t.formatNumber(i.view_count) : null,
                m1: null != t.sucaiCatList[t.currentCatIndex].sucaiList && null != t.sucaiCatList[t.currentCatIndex].sucaiList && t.sucaiCatList[t.currentCatIndex].sucaiList.length > 0 && null != i.user ? t.formatNumber(i.share_count) : null,
                m2: null != t.sucaiCatList[t.currentCatIndex].sucaiList && null != t.sucaiCatList[t.currentCatIndex].sucaiList && t.sucaiCatList[t.currentCatIndex].sucaiList.length > 0 && null != i.user ? t.formatNumber(i.download_count) : null,
                m3: null != t.sucaiCatList[t.currentCatIndex].sucaiList && null != t.sucaiCatList[t.currentCatIndex].sucaiList && t.sucaiCatList[t.currentCatIndex].sucaiList.length > 0 && 4 == i.sucai_type_id ? t.getDocIcon(i.sucai_doc) : null,
                m4: null != t.sucaiCatList[t.currentCatIndex].sucaiList && null != t.sucaiCatList[t.currentCatIndex].sucaiList && t.sucaiCatList[t.currentCatIndex].sucaiList.length > 0 && 4 == i.sucai_type_id ? t.getDocIcon(i.sucai_doc) : null,
                m5: null != t.sucaiCatList[t.currentCatIndex].sucaiList && null != t.sucaiCatList[t.currentCatIndex].sucaiList && t.sucaiCatList[t.currentCatIndex].sucaiList.length > 0 && 4 == i.sucai_type_id ? t.getDocIcon(i.sucai_doc) : null,
                m6: null != t.sucaiCatList[t.currentCatIndex].sucaiList && null != t.sucaiCatList[t.currentCatIndex].sucaiList && t.sucaiCatList[t.currentCatIndex].sucaiList.length > 0 && 4 == i.sucai_type_id ? t.getDocIcon(i.sucai_doc) : null
              };
            }) : null);
          t._isMounted || (t.e0 = function (i) {
            t.showDownload = !1;
          }), t.$mp.data = Object.assign({}, {
            $root: {
              l0: i
            }
          });
        },
        s = [];
    },
    fa2f: function (t, i, e) {
      (function (t) {
        var i = e("4ea4");
        e("f2e5"), i(e("66fd"));
        var a = i(e("5262"));
        wx.__webpack_require_UNI_MP_PLUGIN__ = e, t(a.default);
      }).call(this, e("543d").createPage);
    }
  },
  [
    ["fa2f", "common/runtime", "common/vendor"]
  ]
]);