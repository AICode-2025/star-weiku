(global.webpackJsonp = global.webpackJsonp || []).push([ [ "components/customer-service/customer-service" ], {
    "0e0d": function(e, n, o) {
        (function(e) {
            Object.defineProperty(n, "__esModule", {
                value: !0
            }), n.default = void 0;
            var o = {
                name: "customer-service",
                props: {
                    miniprogramConfig: {
                        type: Object,
                        default: null
                    },
                    myStyle: {
                        type: Object,
                        default: null
                    }
                },
                data: function() {
                    return {
                        showServiceQrcode: !1,
                        service_qrcode: null,
                        service_type: 1,
                        service_mobilephone: null
                    };
                },
                created: function() {
                    this.getMiniConfig();
                },
                methods: {
                    phoneCall: function() {
                        console.log(this.service_mobilephone), this.service_mobilephone && e.makePhoneCall({
                            phoneNumber: this.service_mobilephone
                        });
                    },
                    getMiniConfig: function() {
                        var e = this;
                        null != e.miniprogramConfig && e.miniprogramConfig.forEach(function(n) {
                            "service_qrcode" == n.name && (e.service_qrcode = n.data), "service_type" == n.name && (e.service_type = n.data), 
                            "service_mobilephone" == n.name && (e.service_mobilephone = n.data);
                        });
                    }
                }
            };
            n.default = o;
        }).call(this, o("543d").default);
    },
    2144: function(e, n, o) {
        var c = o("b3ed");
        o.n(c).a;
    },
    7604: function(e, n, o) {
        o.d(n, "b", function() {
            return t;
        }), o.d(n, "c", function() {
            return i;
        }), o.d(n, "a", function() {
            return c;
        });
        var c = {
            uIcon: function() {
                return Promise.all([ o.e("common/vendor"), o.e("uni_modules/uview-ui/components/u-icon/u-icon") ]).then(o.bind(null, "ad84"));
            },
            uOverlay: function() {
                return Promise.all([ o.e("common/vendor"), o.e("uni_modules/uview-ui/components/u-overlay/u-overlay") ]).then(o.bind(null, "1342"));
            }
        }, t = function() {
            var e = this;
            e.$createElement;
            e._self._c, e._isMounted || (e.e0 = function(n) {
                e.showServiceQrcode = !0;
            }, e.e1 = function(n) {
                e.showServiceQrcode = !1;
            });
        }, i = [];
    },
    "7aee": function(e, n, o) {
        o.r(n);
        var c = o("7604"), t = o("953e");
        for (var i in t) [ "default" ].indexOf(i) < 0 && function(e) {
            o.d(n, e, function() {
                return t[e];
            });
        }(i);
        o("2144");
        var r = o("f0c5"), u = Object(r.a)(t.default, c.b, c.c, !1, null, "7ce2ad8b", null, !1, c.a, void 0);
        n.default = u.exports;
    },
    "953e": function(e, n, o) {
        o.r(n);
        var c = o("0e0d"), t = o.n(c);
        for (var i in c) [ "default" ].indexOf(i) < 0 && function(e) {
            o.d(n, e, function() {
                return c[e];
            });
        }(i);
        n.default = t.a;
    },
    b3ed: function(e, n, o) {}
} ]), (global.webpackJsonp = global.webpackJsonp || []).push([ "components/customer-service/customer-service-create-component", {
    "components/customer-service/customer-service-create-component": function(e, n, o) {
        o("543d").createComponent(o("7aee"));
    }
}, [ [ "components/customer-service/customer-service-create-component" ] ] ]);