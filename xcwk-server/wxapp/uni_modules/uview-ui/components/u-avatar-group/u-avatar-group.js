(global.webpackJsonp = global.webpackJsonp || []).push([ [ "uni_modules/uview-ui/components/u-avatar-group/u-avatar-group" ], {
    "0da1": function(n, u, e) {
        e.d(u, "b", function() {
            return a;
        }), e.d(u, "c", function() {
            return o;
        }), e.d(u, "a", function() {
            return t;
        });
        var t = {
            uAvatar: function() {
                return Promise.all([ e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-avatar/u-avatar") ]).then(e.bind(null, "a035"));
            },
            "u-Text": function() {
                return Promise.all([ e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u--text/u--text") ]).then(e.bind(null, "9c0c"));
            }
        }, a = function() {
            var n = this, u = (n.$createElement, n._self._c, n.__map(n.showUrl, function(u, e) {
                return {
                    $orig: n.__get_orig(u),
                    g0: 0 !== e ? n.$u.addUnit(-n.size * n.gap) : null,
                    g1: n.$u.test.object(u)
                };
            }));
            n.$mp.data = Object.assign({}, {
                $root: {
                    l0: u
                }
            });
        }, o = [];
    },
    "2a3c": function(n, u, e) {
        e.r(u);
        var t = e("567b"), a = e.n(t);
        for (var o in t) [ "default" ].indexOf(o) < 0 && function(n) {
            e.d(u, n, function() {
                return t[n];
            });
        }(o);
        u.default = a.a;
    },
    "4d25": function(n, u, e) {},
    "567b": function(n, u, e) {
        (function(n) {
            var t = e("4ea4");
            Object.defineProperty(u, "__esModule", {
                value: !0
            }), u.default = void 0;
            var a = t(e("c5e1")), o = {
                name: "u-avatar-group",
                mixins: [ n.$u.mpMixin, n.$u.mixin, a.default ],
                data: function() {
                    return {};
                },
                computed: {
                    showUrl: function() {
                        return this.urls.slice(0, this.maxCount);
                    }
                },
                methods: {
                    clickHandler: function() {
                        this.$emit("showMore");
                    }
                }
            };
            u.default = o;
        }).call(this, e("543d").default);
    },
    "6fa9": function(n, u, e) {
        e.r(u);
        var t = e("0da1"), a = e("2a3c");
        for (var o in a) [ "default" ].indexOf(o) < 0 && function(n) {
            e.d(u, n, function() {
                return a[n];
            });
        }(o);
        e("ca8e");
        var r = e("f0c5"), i = Object(r.a)(a.default, t.b, t.c, !1, null, "4d33de1a", null, !1, t.a, void 0);
        u.default = i.exports;
    },
    ca8e: function(n, u, e) {
        var t = e("4d25");
        e.n(t).a;
    }
} ]), (global.webpackJsonp = global.webpackJsonp || []).push([ "uni_modules/uview-ui/components/u-avatar-group/u-avatar-group-create-component", {
    "uni_modules/uview-ui/components/u-avatar-group/u-avatar-group-create-component": function(n, u, e) {
        e("543d").createComponent(e("6fa9"));
    }
}, [ [ "uni_modules/uview-ui/components/u-avatar-group/u-avatar-group-create-component" ] ] ]);