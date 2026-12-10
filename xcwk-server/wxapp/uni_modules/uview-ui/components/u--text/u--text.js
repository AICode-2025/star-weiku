(global.webpackJsonp = global.webpackJsonp || []).push([ [ "uni_modules/uview-ui/components/u--text/u--text" ], {
    "9c0c": function(e, n, t) {
        t.r(n);
        var u = t("de5d"), o = t("b413");
        for (var c in o) [ "default" ].indexOf(c) < 0 && function(e) {
            t.d(n, e, function() {
                return o[e];
            });
        }(c);
        var i = t("f0c5"), a = Object(i.a)(o.default, u.b, u.c, !1, null, null, null, !1, u.a, void 0);
        n.default = a.exports;
    },
    a879: function(e, n, t) {
        (function(e) {
            var u = t("4ea4");
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0;
            var o = u(t("80c2")), c = {
                name: "u--text",
                mixins: [ e.$u.mpMixin, o.default, e.$u.mixin ],
                components: {
                    uvText: function() {
                        Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-text/u-text") ]).then(function() {
                            return resolve(t("c7bb"));
                        }.bind(null, t)).catch(t.oe);
                    }
                }
            };
            n.default = c;
        }).call(this, t("543d").default);
    },
    b413: function(e, n, t) {
        t.r(n);
        var u = t("a879"), o = t.n(u);
        for (var c in u) [ "default" ].indexOf(c) < 0 && function(e) {
            t.d(n, e, function() {
                return u[e];
            });
        }(c);
        n.default = o.a;
    },
    de5d: function(e, n, t) {
        t.d(n, "b", function() {
            return u;
        }), t.d(n, "c", function() {
            return o;
        }), t.d(n, "a", function() {});
        var u = function() {
            this.$createElement;
            this._self._c;
        }, o = [];
    }
} ]), (global.webpackJsonp = global.webpackJsonp || []).push([ "uni_modules/uview-ui/components/u--text/u--text-create-component", {
    "uni_modules/uview-ui/components/u--text/u--text-create-component": function(e, n, t) {
        t("543d").createComponent(t("9c0c"));
    }
}, [ [ "uni_modules/uview-ui/components/u--text/u--text-create-component" ] ] ]);