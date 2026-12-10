(global.webpackJsonp = global.webpackJsonp || []).push([ [ "components/free-audio/free-audio" ], {
    "0fc6": function(t, i, e) {},
    "15ab": function(t, i, e) {
        (function(t) {
            Object.defineProperty(i, "__esModule", {
                value: !0
            }), i.default = void 0;
            var n = e("b7d6"), o = {
                name: "freeAudio",
                data: function() {
                    return {
                        context: null,
                        currentTime: 0,
                        duration: 100,
                        status: !1
                    };
                },
                props: {
                    isUnlock: {
                        type: Number,
                        default: 0
                    },
                    audioCover: String,
                    order: Object,
                    sucai: Object,
                    url: String,
                    activeColor: {
                        type: String,
                        default: "#FFC200"
                    },
                    audioTitle: String,
                    audioId: [ String, Number ],
                    mode: {
                        type: Number,
                        default: 1
                    },
                    isDocDetail: {
                        type: Boolean,
                        default: !1
                    }
                },
                watch: {
                    order: function(t) {
                        this.$emit("update:order", t);
                    }
                },
                onHide: function() {
                    this.context.pause(), this.context = null;
                },
                destroyed: function() {
                    this.context.pause(), this.context = null;
                },
                created: function() {
                    var i = this;
                    this.context = t.createInnerAudioContext(), this.context.src = this.url, this.onTimeUpdate(), 
                    this.onCanplay(), this.onEnded(), this.$parent.currentOpenSucai = this.sucai, t.$on("stop", function(t) {
                        t && t != i.audioId ? (i.context.stop(), i.status = !1) : t || (i.context.stop(), 
                        i.status = !1);
                    });
                },
                methods: {
                    stopAudio: function(i) {
                        t.$emit("stop", i), this.context.pause(), this.status = !1, console.log("stop audio");
                    },
                    start: function(i) {
                        this.status ? (this.context.pause(), this.status = !this.status) : (t.$emit("stop", i), 
                        this.context.play(), this.status = !this.status);
                    },
                    onCanplay: function() {
                        var t = this;
                        this.context.onCanplay(function() {
                            t.context.duration, setTimeout(function() {
                                t.duration = t.context.duration;
                            }, 1e3);
                        });
                    },
                    onTimeUpdate: function() {
                        var i = this;
                        this.context.onTimeUpdate(function() {
                            0 == i.isUnlock && i.sucai.audio_free_second <= i.context.currentTime && (i.context.stop(), 
                            i.status = !i.status, t.showToast({
                                title: "试听结束"
                            }), i.$emit("openPay")), Number.isFinite(i.context.duration) ? (i.duration = i.context.duration, 
                            i.currentTime = i.context.currentTime) : (i.duration = i.context.currentTime + 10, 
                            i.currentTime = i.context.currentTime);
                        });
                    },
                    onEnded: function() {
                        var t = this;
                        this.context.onEnded(function() {
                            t.status = !1, t.currentTime = 0;
                        });
                    },
                    changeAudio: function(t) {
                        var i = this.context.paused;
                        this.context.pause(), this.context.seek(t.detail.value), i || this.context.play();
                    },
                    getTime: function(t) {
                        var i = parseInt(t / 60), e = t % 60;
                        return this.towNum(i) + ":" + this.towNum(e);
                    },
                    towNum: function(t) {
                        return t >= 10 ? t : "0" + t;
                    },
                    getStatus: function() {
                        var i = this;
                        if (1 == this.isUnlock) this.start(this.audioId); else {
                            var e = t.getStorageSync("userinfo");
                            if (void 0 === e || "" == e || "{}" == JSON.stringify(e) || null == e.user_id || null == e.user_id) return this.$emit("showLogin"), 
                            !1;
                            if (!(0 != this.sucai.sucai_price && "" != this.sucai.sucai_price || null != this.sucai.is_open_invite && 0 != this.sucai.is_open_invite || null != this.sucai.is_open_video && 0 != this.sucai.is_open_video || 0 != this.sucai.sucai_score && null != this.sucai.sucai_score && "" != this.sucai.sucai_score)) return this.isUnlock = 1, 
                            void this.start(this.audioId);
                            if (this.sucai.user.user_id == e.user_id) return this.isUnlock = 1, void this.start(this.audioId);
                            this.sucai.audio_free_second > 0 && this.start(this.audioId), (0, n.getScoreOrder)({
                                user_id: e.user_id,
                                sucai_id: this.sucai.sucai_id
                            }).then(function(t) {
                                if (200 == t.code) return i.isUnlock = 1, void i.start(i.audioId);
                                null != e.vip_id && 0 != e.vip_id && null != e.vip_id && (i.order.vip_price = parseFloat(i.order.sucai_price * e.vip.pay_rate).toFixed(2)), 
                                (0, n.getVipUnlock)({
                                    user_id: e.user_id,
                                    sucai_id: i.sucai.sucai_id
                                }).then(function(t) {
                                    t ? (i.isUnlock = 1, i.status = !1, i.start(i.audioId)) : (0, n.getSucaiStatus)({
                                        sucai_id: i.sucai.sucai_id,
                                        user_id: e.user_id
                                    }).then(function(t) {
                                        i.order = t, 1 == i.order.is_unlock ? (i.isUnlock = 1, i.start(i.audioId)) : 1 == i.sucai.is_open_video || 1 == i.sucai.is_open_invite ? (0, 
                                        n.getTaskRecord)({
                                            sucai_id: i.sucai.sucai_id,
                                            user_id: e.user_id
                                        }).then(function(t) {
                                            t && 1 == t.is_finish ? (i.order.is_unlock = 1, i.isUnlock = 1, i.start(i.audioId)) : 0 == i.sucai.audio_free_second && i.$emit("openPay");
                                        }) : 0 == i.sucai.audio_free_second && i.$emit("openPay");
                                    });
                                });
                            });
                        }
                    }
                }
            };
            i.default = o;
        }).call(this, e("543d").default);
    },
    1960: function(t, i, e) {
        e.d(i, "b", function() {
            return o;
        }), e.d(i, "c", function() {
            return u;
        }), e.d(i, "a", function() {
            return n;
        });
        var n = {
            uIcon: function() {
                return Promise.all([ e.e("common/vendor"), e.e("uni_modules/uview-ui/components/u-icon/u-icon") ]).then(e.bind(null, "ad84"));
            }
        }, o = function() {
            var t = this, i = (t.$createElement, t._self._c, t.url && 1 == t.mode ? t.duration.toFixed(0) : null), e = t.url && 1 == t.mode ? t.currentTime.toFixed(0) : null, n = t.url && 1 == t.mode ? t.getTime(Math.round(t.currentTime)) : null, o = t.url && 2 == t.mode ? t.duration.toFixed(0) : null, u = t.url && 2 == t.mode ? t.currentTime.toFixed(0) : null, s = t.url && 2 == t.mode ? t.getTime(Math.round(t.currentTime)) : null, r = t.url && 3 == t.mode ? t.duration.toFixed(0) : null, a = t.url && 3 == t.mode ? t.currentTime.toFixed(0) : null, c = t.url && 3 == t.mode ? t.getTime(Math.round(t.currentTime)) : null;
            t.$mp.data = Object.assign({}, {
                $root: {
                    g0: i,
                    g1: e,
                    m0: n,
                    g2: o,
                    g3: u,
                    m1: s,
                    g4: r,
                    g5: a,
                    m2: c
                }
            });
        }, u = [];
    },
    6987: function(t, i, e) {
        e.r(i);
        var n = e("1960"), o = e("d731");
        for (var u in o) [ "default" ].indexOf(u) < 0 && function(t) {
            e.d(i, t, function() {
                return o[t];
            });
        }(u);
        e("888b");
        var s = e("f0c5"), r = Object(s.a)(o.default, n.b, n.c, !1, null, null, null, !1, n.a, void 0);
        i.default = r.exports;
    },
    "888b": function(t, i, e) {
        var n = e("0fc6");
        e.n(n).a;
    },
    d731: function(t, i, e) {
        e.r(i);
        var n = e("15ab"), o = e.n(n);
        for (var u in n) [ "default" ].indexOf(u) < 0 && function(t) {
            e.d(i, t, function() {
                return n[t];
            });
        }(u);
        i.default = o.a;
    }
} ]), (global.webpackJsonp = global.webpackJsonp || []).push([ "components/free-audio/free-audio-create-component", {
    "components/free-audio/free-audio-create-component": function(t, i, e) {
        e("543d").createComponent(e("6987"));
    }
}, [ [ "components/free-audio/free-audio-create-component" ] ] ]);