(global.webpackJsonp = global.webpackJsonp || []).push([ [ "pages/common/webview" ], {
    "2a8b": function(n, t, e) {
        var a = e("3657");
        e.n(a).a;
    },
    3657: function(n, t, e) {},
    "85ca": function(n, t, e) {
        e.r(t);
        var a = e("ec19"), u = e.n(a);
        for (var c in a) [ "default" ].indexOf(c) < 0 && function(n) {
            e.d(t, n, function() {
                return a[n];
            });
        }(c);
        t.default = u.a;
    },
    a52c: function(n, t, e) {
        e.d(t, "b", function() {
            return a;
        }), e.d(t, "c", function() {
            return u;
        }), e.d(t, "a", function() {});
        var a = function() {
            this.$createElement;
            this._self._c;
        }, u = [];
    },
    b4c6: function(n, t, e) {
        e.r(t);
        var a = e("a52c"), u = e("85ca");
        for (var c in u) [ "default" ].indexOf(c) < 0 && function(n) {
            e.d(t, n, function() {
                return u[n];
            });
        }(c);
        e("2a8b");
        var i = e("f0c5"), o = Object(i.a)(u.default, a.b, a.c, !1, null, null, null, !1, a.a, void 0);
        t.default = o.exports;
    },
    ec19: function(n, t, e) {
        (function(n) {
            Object.defineProperty(t, "__esModule", {
                value: !0
            }), t.default = void 0;
            var e = {
                data: function() {
                    return {
                        url: ""
                    };
                },
                onLoad: function(t) {
                    this.url = decodeURIComponent(t.url), -1 == this.url.indexOf("http") && (this.url = "http://" + this.url), 
                    n.setNavigationBarTitle({
                        title: t.title
                    });
                }
            };
            t.default = e;
        }).call(this, e("543d").default);
    },
    f6cb: function(n, t, e) {
        (function(n) {
            var t = e("4ea4");
            e("f2e5"), t(e("66fd"));
            var a = t(e("b4c6"));
            wx.__webpack_require_UNI_MP_PLUGIN__ = e, n(a.default);
        }).call(this, e("543d").createPage);
    }
}, [ [ "f6cb", "common/runtime", "common/vendor" ] ] ]);