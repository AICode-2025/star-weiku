(global.webpackJsonp = global.webpackJsonp || []).push([
  ["pages/author/authorCenter"], {
    3787: function (t, e, n) {
      var o = n("67ae");
      n.n(o).a;
    },
    "437f": function (t, e, n) {
      n.r(e);
      var o = n("7d7f"),
        i = n("8c05");
      for (var u in i)["default"].indexOf(u) < 0 && function (t) {
        n.d(e, t, function () {
          return i[t];
        });
      }(u);
      n("3787");
      var a = n("f0c5"),
        c = Object(a.a)(i.default, o.b, o.c, !1, null, "0ec548d7", null, !1, o.a, void 0);
      e.default = c.exports;
    },
    "67ae": function (t, e, n) {},
    "68c3": function (t, e, n) {
      (function (t) {
        var e = n("4ea4");
        n("f2e5"), e(n("66fd"));
        var o = e(n("437f"));
        wx.__webpack_require_UNI_MP_PLUGIN__ = n, t(o.default);
      }).call(this, n("543d").createPage);
    },
    "7d7f": function (t, e, n) {
      n.d(e, "b", function () {
        return i;
      }), n.d(e, "c", function () {
        return u;
      }), n.d(e, "a", function () {
        return o;
      });
      var o = {
          uIcon: function () {
            return Promise.all([n.e("common/vendor"), n.e("uni_modules/uview-ui/components/u-icon/u-icon")]).then(n.bind(null, "ad84"));
          },
          uTag: function () {
            return Promise.all([n.e("common/vendor"), n.e("uni_modules/uview-ui/components/u-tag/u-tag")]).then(n.bind(null, "4510"));
          },
          uButton: function () {
            return Promise.all([n.e("common/vendor"), n.e("uni_modules/uview-ui/components/u-button/u-button")]).then(n.bind(null, "5f96"));
          },
          uActionSheet: function () {
            return Promise.all([n.e("common/vendor"), n.e("uni_modules/uview-ui/components/u-action-sheet/u-action-sheet")]).then(n.bind(null, "a146"));
          },
          uCellGroup: function () {
            return Promise.all([n.e("common/vendor"), n.e("uni_modules/uview-ui/components/u-cell-group/u-cell-group")]).then(n.bind(null, "5523"));
          },
          uCell: function () {
            return Promise.all([n.e("common/vendor"), n.e("uni_modules/uview-ui/components/u-cell/u-cell")]).then(n.bind(null, "d673"));
          },
          uEmpty: function () {
            return Promise.all([n.e("common/vendor"), n.e("uni_modules/uview-ui/components/u-empty/u-empty")]).then(n.bind(null, "d701"));
          },
          uLoadmore: function () {
            return Promise.all([n.e("common/vendor"), n.e("uni_modules/uview-ui/components/u-loadmore/u-loadmore")]).then(n.bind(null, "6665"));
          },
          uModal: function () {
            return Promise.all([n.e("common/vendor"), n.e("uni_modules/uview-ui/components/u-modal/u-modal")]).then(n.bind(null, "95ac"));
          },
          uParse: function () {
            return Promise.all([n.e("common/vendor"), n.e("uni_modules/uview-ui/components/u-parse/u-parse")]).then(n.bind(null, "5378"));
          }
        },
        i = function () {
          var t = this,
            e = (t.$createElement, t._self._c, t.userinfo && 1 == t.userinfo.is_author ? parseFloat(t.authorIncome).toFixed(2) : null),
            n = t.__map(t.authorIncomeList, function (e, n) {
              return {
                $orig: t.__get_orig(e),
                f0: t._f("substr")(e.rebate_item),
                g1: t.$u.timeFormat(e.rebate_time, "yyyy-mm-dd h:M")
              };
            });
          t._isMounted || (t.e0 = function (e) {
            t.showIncomeIntro = !0;
          }, t.e1 = function (e) {
            t.showWriteType = !0;
          }, t.e2 = function (e) {
            t.showWriteType = !1;
          }, t.e3 = function (e) {
            t.showIncomeIntro = !1;
          }), t.$mp.data = Object.assign({}, {
            $root: {
              g0: e,
              a0: {
                fontSize: "12px"
              },
              l0: n
            }
          });
        },
        u = [];
    },
    "8c05": function (t, e, n) {
      n.r(e);
      var o = n("c22e"),
        i = n.n(o);
      for (var u in o)["default"].indexOf(u) < 0 && function (t) {
        n.d(e, t, function () {
          return o[t];
        });
      }(u);
      e.default = i.a;
    },
    c22e: function (t, e, n) {
      (function (t) {
        Object.defineProperty(e, "__esModule", {
          value: !0
        }), e.default = void 0;
        var o = n("b7d6"),
          i = {
            filters: {
              substr: function (t) {
                return t.length > 10 ? t.substr(0, 10) + "..." : t;
              }
            },
            data: function () {
              return {
                showIncomeIntro: !1,
                showWriteType: !1,
                actionList: [{
                  name: "图文",
                  subname: "创作图文类型的素材",
                  color: "#ff723f",
                  fontSize: "20",
                  type: 1
                }, {
                  name: "视频",
                  subname: "创作视频类型的素材",
                  color: "#ff723f",
                  fontSize: "20",
                  type: 2
                }, {
                  name: "音频",
                  subname: "创作音频类型的素材",
                  color: "#ff723f",
                  fontSize: "20",
                  type: 3
                }, {
                  name: "文档",
                  subname: "创作文档类型的素材",
                  color: "#ff723f",
                  fontSize: "20",
                  type: 4
                }, {
                  name: "网盘",
                  subname: "创作网盘类型的素材",
                  color: "#ff723f",
                  fontSize: "20",
                  type: 5
                }],
                customStyleData: {
                  marginLeft: '.5em'
                },
                userinfo: null,
                emptyDataImg: n("6ce7"),
                authorOrderCount: 0,
                authorSucaiCount: 0,
                authorIncome: 0,
                share_button: {
                  color: "#242528",
                  border: "none"
                },
                page: 1,
                limit: 5,
                status: "loadmore",
                total: 0,
                authorIncomeList: [],
                authorIncomeIntro: "",
                myStyle: null,
                navList: null
              };
            },
            onShow: function () {
              this.getAuthorOrderCount(), this.getAuthorSucaiCount();
            },
            onLoad: function () {
              this.init();
            },
            onReachBottom: function () {
              this.getAuthorIncomeList();
            },
            methods: {
              setMyStyle: function () {
                var t = this;
                (0, o.getMyStyle)().then(function (e) {
                  t.myStyle = JSON.parse(e.my_style_content), t.myStyle.my_top_backimg = t.handleImgUrl(t.myStyle.my_top_backimg),
                    t.myStyle.my_vip_backimg = t.handleImgUrl(t.myStyle.my_vip_backimg), t.myStyle.top_backimg = t.handleImgUrl(t.myStyle.top_backimg),
                    t.myStyle.sign_btn_background = t.handleImgUrl(t.myStyle.sign_btn_background), t.myStyle.sign_top_backimg = t.handleImgUrl(t.myStyle.sign_top_backimg),
                    t.myStyle.sign_icon = t.handleImgUrl(t.myStyle.sign_icon), t.myStyle.ic_index_inactive = t.handleImgUrl(t.myStyle.ic_index_inactive),
                    t.myStyle.ic_index_active = t.handleImgUrl(t.myStyle.ic_index_active), t.myStyle.ic_topic_inactive = t.handleImgUrl(t.myStyle.ic_topic_inactive),
                    t.myStyle.ic_topic_active = t.handleImgUrl(t.myStyle.ic_topic_active), t.myStyle.ic_sign_inactive = t.handleImgUrl(t.myStyle.ic_sign_inactive),
                    t.myStyle.ic_sign_active = t.handleImgUrl(t.myStyle.ic_sign_active), t.myStyle.ic_my_inactive = t.handleImgUrl(t.myStyle.ic_my_inactive),
                    t.myStyle.ic_my_active = t.handleImgUrl(t.myStyle.ic_my_active), t.navList = [{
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
                    }];
                });
              },
              init: function () {
                var e = this;
                (0, o.addViewLog)({
                  view_page: "创作中心页"
                }), this.userinfo = t.getStorageSync("userinfo"), this.setMyStyle(), this.getAuthorOrderCount(),
                  this.getAuthorSucaiCount(), this.getAuthorIncomeList(), (0, o.getMiniprogramConfig)().then(function (t) {
                    t.data.forEach(function (t) {
                      if ("author_income_intro" == t.name && (e.authorIncomeIntro = t.data), "author_write_type" == t.name) {
                        for (var n = t.data.split(","), o = [], i = 0; i < e.actionList.length; i++)
                          for (var u = 0; u < n.length; u++) n[u] == e.actionList[i].type && o.push(e.actionList[i]);
                        e.actionList = o;
                      }
                    });
                  });
              },
              getAuthorOrderCount: function () {
                var t = this;
                (0, o.getAuthorOrderCount)({
                  user_id: this.userinfo.user_id
                }).then(function (e) {
                  t.authorOrderCount = e;
                });
              },
              getAuthorSucaiCount: function () {
                var t = this;
                (0, o.getAuthorSucaiCount)({
                  user_id: this.userinfo.user_id
                }).then(function (e) {
                  t.authorSucaiCount = e;
                });
              },
              gotoPath: function (e) {
                t.navigateTo({
                  url: e
                });
              },
              gotoWithdraw: function () {
                t.navigateTo({
                  url: "/pages/my/withdrawRecord"
                });
              },
              selectWriteType: function (e) {
                t.navigateTo({
                  url: "/pages/author/authorWrite?type=" + e.type + "&name=" + e.name
                });
              },
              getAuthorIncomeList: function () {
                var t = this,
                  e = {
                    user_id: this.userinfo.user_id,
                    rebate_type: 5,
                    page: this.page,
                    limit: this.limit
                  };
                (0, o.findRebateRecordList)(e).then(function (e) {
                  t.status = "loading", t.total = e.total, t.authorIncome = e.totalMoney, 0 != t.total && t.authorIncomeList.length < t.total ? (e.data.forEach(function (e) {
                    t.authorIncomeList.push(e);
                  }), t.authorIncomeList.length < t.total ? (t.page++, t.status = "loadmore") : t.status = "nomore") : t.status = "nomore";
                });
              }
            }
          };
        e.default = i;
      }).call(this, n("543d").default);
    }
  },
  [
    ["68c3", "common/runtime", "common/vendor"]
  ]
]);