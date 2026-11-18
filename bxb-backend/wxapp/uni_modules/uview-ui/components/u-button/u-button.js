(global.webpackJsonp = global.webpackJsonp || []).push([
  ["uni_modules/uview-ui/components/u-button/u-button"], {
    "0ec6": function (t, n, o) {},
    "5f96": function (t, n, o) {
      o.r(n);
      var i = o("82ab8"),
        e = o("b949");
      for (var u in e)["default"].indexOf(u) < 0 && function (t) {
        o.d(n, t, function () {
          return e[t];
        });
      }(u);
      o("a3ed");
      var r = o("f0c5"),
        c = Object(r.a)(e.default, i.b, i.c, !1, null, "ce395d1e", null, !1, i.a, void 0);
      n.default = c.exports;
    },
    "82ab8": function (t, n, o) {
      o.d(n, "b", function () {
        return e;
      }), o.d(n, "c", function () {
        return u;
      }), o.d(n, "a", function () {
        return i;
      });
      var i = {
          uLoadingIcon: function () {
            return Promise.all([o.e("common/vendor"), o.e("uni_modules/uview-ui/components/u-loading-icon/u-loading-icon")]).then(o.bind(null, "ed84"));
          },
          uIcon: function () {
            return Promise.all([o.e("common/vendor"), o.e("uni_modules/uview-ui/components/u-icon/u-icon")]).then(o.bind(null, "ad84"));
          }
        },
        e = function () {
          this.$createElement;
          var t = (this._self._c, this.__get_style([this.baseColor, this.$u.addStyle(this.customStyle)])),
            n = Number(this.hoverStartTime),
            o = Number(this.hoverStayTime);
          this.$mp.data = Object.assign({}, {
            $root: {
              s0: t,
              m0: n,
              m1: o
            }
          });
        },
        u = [];
    },
    a3ed: function (t, n, o) {
      var i = o("0ec6");
      o.n(i).a;
    },
    b949: function (t, n, o) {
      o.r(n);
      var i = o("dd7f"),
        e = o.n(i);
      for (var u in i)["default"].indexOf(u) < 0 && function (t) {
        o.d(n, t, function () {
          return i[t];
        });
      }(u);
      n.default = e.a;
    },
    dd7f: function (t, n, o) {
      (function (t) {
        var i = o("4ea4");
        Object.defineProperty(n, "__esModule", {
          value: !0
        }), n.default = void 0;
        var e = i(o("bd84")),
          u = i(o("0c79")),
          r = i(o("3acf")),
          c = {
            name: "u-button",
            mixins: [t.$u.mpMixin, t.$u.mixin, e.default, u.default, r.default],
            data: function () {
              return {
                customStyleData: {
                  marginRight: '2px'
                }
              };
            },
            computed: {
              bemClass: function () {
                return this.color ? this.bem("button", ["shape", "size"], ["disabled", "plain", "hairline"]) : this.bem("button", ["type", "shape", "size"], ["disabled", "plain", "hairline"]);
              },
              loadingColor: function () {
                return this.plain ? this.color ? this.color : t.$u.config.color["u-".concat(this.type)] : "info" === this.type ? "#c9c9c9" : "rgb(200, 200, 200)";
              },
              iconColorCom: function () {
                return this.iconColor ? this.iconColor : this.plain ? this.color ? this.color : this.type : "info" === this.type ? "#000000" : "#ffffff";
              },
              baseColor: function () {
                var t = {};
                return this.color && (t.color = this.plain ? this.color : "white", this.plain || (t["background-color"] = this.color),
                  -1 !== this.color.indexOf("gradient") ? (t.borderTopWidth = 0, t.borderRightWidth = 0,
                    t.borderBottomWidth = 0, t.borderLeftWidth = 0, this.plain || (t.backgroundImage = this.color)) : (t.borderColor = this.color,
                    t.borderWidth = "1px", t.borderStyle = "solid")), t;
              },
              nvueTextStyle: function () {
                var t = {};
                return "info" === this.type && (t.color = "#323233"), this.color && (t.color = this.plain ? this.color : "white"),
                  t.fontSize = this.textSize + "px", t;
              },
              textSize: function () {
                var t = 14,
                  n = this.size;
                return "large" === n && (t = 16), "normal" === n && (t = 14), "small" === n && (t = 12),
                  "mini" === n && (t = 10), t;
              }
            },
            methods: {
              clickHandler: function () {
                var n = this;
                this.disabled || this.loading || t.$u.throttle(function () {
                  n.$emit("click");
                }, this.throttleTime);
              },
              getphonenumber: function (t) {
                this.$emit("getphonenumber", t);
              },
              getuserinfo: function (t) {
                this.$emit("getuserinfo", t);
              },
              error: function (t) {
                this.$emit("error", t);
              },
              opensetting: function (t) {
                this.$emit("opensetting", t);
              },
              launchapp: function (t) {
                this.$emit("launchapp", t);
              }
            }
          };
        n.default = c;
      }).call(this, o("543d").default);
    }
  }
]), (global.webpackJsonp = global.webpackJsonp || []).push(["uni_modules/uview-ui/components/u-button/u-button-create-component", {
    "uni_modules/uview-ui/components/u-button/u-button-create-component": function (t, n, o) {
      o("543d").createComponent(o("5f96"));
    }
  },
  [
    ["uni_modules/uview-ui/components/u-button/u-button-create-component"]
  ]
]);