(global.webpackJsonp = global.webpackJsonp || []).push([ [ "uni_modules/uview-ui/components/u-upload/u-upload" ], {
    "03d9": function(e, t, i) {
        (function(e) {
            var n = i("4ea4");
            Object.defineProperty(t, "__esModule", {
                value: !0
            }), t.default = void 0;
            var a = i("093a"), u = n(i("2e96")), s = n(i("e198")), o = {
                name: "u-upload",
                mixins: [ e.$u.mpMixin, e.$u.mixin, u.default, s.default ],
                data: function() {
                    return {
                        lists: [],
                        isInCount: !0
                    };
                },
                watch: {
                    fileList: {
                        immediate: !0,
                        handler: function() {
                            this.formatFileList();
                        }
                    }
                },
                methods: {
                    formatFileList: function() {
                        var t = this, i = this.fileList, n = void 0 === i ? [] : i, a = this.maxCount, u = n.map(function(i) {
                            return Object.assign(Object.assign({}, i), {
                                isImage: "image" === t.accept || e.$u.test.image(i.url || i.thumb),
                                isVideo: "video" === t.accept || e.$u.test.video(i.url || i.thumb),
                                deletable: "boolean" == typeof i.deletable ? i.deletable : t.deletable
                            });
                        });
                        this.lists = u, this.isInCount = u.length < a;
                    },
                    chooseFile: function() {
                        var t = this, i = this.maxCount, n = this.multiple, u = this.lists;
                        if (!this.disabled) {
                            var s;
                            try {
                                s = e.$u.test.array(this.capture) ? this.capture : this.capture.split(",");
                            } catch (e) {
                                s = [];
                            }
                            (0, a.chooseFile)(Object.assign({
                                accept: this.accept,
                                multiple: this.multiple,
                                capture: s,
                                compressed: this.compressed,
                                maxDuration: this.maxDuration,
                                sizeType: this.sizeType,
                                camera: this.camera
                            }, {
                                maxCount: i - u.length
                            })).then(function(e) {
                                t.onBeforeRead(n ? e : e[0]);
                            }).catch(function(e) {
                                t.$emit("error", e);
                            });
                        }
                    },
                    onBeforeRead: function(t) {
                        var i = this, n = this.beforeRead, a = this.useBeforeRead, u = !0;
                        e.$u.test.func(n) && (u = n(t, this.getDetail())), a && (u = new Promise(function(e, n) {
                            i.$emit("beforeRead", Object.assign(Object.assign({
                                file: t
                            }, i.getDetail()), {
                                callback: function(t) {
                                    t ? e() : n();
                                }
                            }));
                        })), u && (e.$u.test.promise(u) ? u.then(function(e) {
                            return i.onAfterRead(e || t);
                        }) : this.onAfterRead(t));
                    },
                    getDetail: function(e) {
                        return {
                            name: this.name,
                            index: null == e ? this.fileList.length : e
                        };
                    },
                    onAfterRead: function(e) {
                        var t = this.maxSize, i = this.afterRead;
                        (Array.isArray(e) ? e.some(function(e) {
                            return e.size > t;
                        }) : e.size > t) ? this.$emit("oversize", Object.assign({
                            file: e
                        }, this.getDetail())) : ("function" == typeof i && i(e, this.getDetail()), this.$emit("afterRead", Object.assign({
                            file: e
                        }, this.getDetail())));
                    },
                    deleteItem: function(e) {
                        this.$emit("delete", Object.assign(Object.assign({}, this.getDetail(e)), {
                            file: this.fileList[e]
                        }));
                    },
                    onPreviewImage: function(t) {
                        var i = this;
                        t.isImage && this.previewFullImage && e.previewImage({
                            urls: this.lists.filter(function(t) {
                                return "image" === i.accept || e.$u.test.image(t.url || t.thumb);
                            }).map(function(e) {
                                return e.url || e.thumb;
                            }),
                            current: t.url || t.thumb,
                            fail: function() {
                                e.$u.toast("预览图片失败");
                            }
                        });
                    },
                    onPreviewVideo: function(t) {
                        if (this.data.previewFullImage) {
                            var i = t.currentTarget.dataset.index, n = this.data.lists;
                            wx.previewMedia({
                                sources: n.filter(function(e) {
                                    return isVideoFile(e);
                                }).map(function(e) {
                                    return Object.assign(Object.assign({}, e), {
                                        type: "video"
                                    });
                                }),
                                current: i,
                                fail: function() {
                                    e.$u.toast("预览视频失败");
                                }
                            });
                        }
                    },
                    onClickPreview: function(e) {
                        var t = e.currentTarget.dataset.index, i = this.data.lists[t];
                        this.$emit("clickPreview", Object.assign(Object.assign({}, i), this.getDetail(t)));
                    }
                }
            };
            t.default = o;
        }).call(this, i("543d").default);
    },
    "25c9": function(e, t, i) {
        var n = i("c3b9");
        i.n(n).a;
    },
    "2e21": function(e, t, i) {
        i.r(t);
        var n = i("03d9"), a = i.n(n);
        for (var u in n) [ "default" ].indexOf(u) < 0 && function(e) {
            i.d(t, e, function() {
                return n[e];
            });
        }(u);
        t.default = a.a;
    },
    "50a0": function(e, t, i) {
        i.d(t, "b", function() {
            return a;
        }), i.d(t, "c", function() {
            return u;
        }), i.d(t, "a", function() {
            return n;
        });
        var n = {
            uIcon: function() {
                return Promise.all([ i.e("common/vendor"), i.e("uni_modules/uview-ui/components/u-icon/u-icon") ]).then(i.bind(null, "ad84"));
            },
            uLoadingIcon: function() {
                return Promise.all([ i.e("common/vendor"), i.e("uni_modules/uview-ui/components/u-loading-icon/u-loading-icon") ]).then(i.bind(null, "ed84"));
            }
        }, a = function() {
            var e = this, t = (e.$createElement, e._self._c, e.__get_style([ e.$u.addStyle(e.customStyle) ])), i = e.previewImage ? e.__map(e.lists, function(t, i) {
                return {
                    $orig: e.__get_orig(t),
                    g0: t.isImage || t.type && "image" === t.type ? e.$u.addUnit(e.width) : null,
                    g1: t.isImage || t.type && "image" === t.type ? e.$u.addUnit(e.height) : null
                };
            }) : null, n = !e.isInCount || e.$slots.default || e.$slots.$default ? null : e.$u.addUnit(e.width), a = !e.isInCount || e.$slots.default || e.$slots.$default ? null : e.$u.addUnit(e.height);
            e.$mp.data = Object.assign({}, {
                $root: {
                    s0: t,
                    l0: i,
                    g2: n,
                    g3: a
                }
            });
        }, u = [];
    },
    7795: function(e, t, i) {
        i.r(t);
        var n = i("50a0"), a = i("2e21");
        for (var u in a) [ "default" ].indexOf(u) < 0 && function(e) {
            i.d(t, e, function() {
                return a[e];
            });
        }(u);
        i("25c9");
        var s = i("f0c5"), o = Object(s.a)(a.default, n.b, n.c, !1, null, "13af9513", null, !1, n.a, void 0);
        t.default = o.exports;
    },
    c3b9: function(e, t, i) {}
} ]), (global.webpackJsonp = global.webpackJsonp || []).push([ "uni_modules/uview-ui/components/u-upload/u-upload-create-component", {
    "uni_modules/uview-ui/components/u-upload/u-upload-create-component": function(e, t, i) {
        i("543d").createComponent(i("7795"));
    }
}, [ [ "uni_modules/uview-ui/components/u-upload/u-upload-create-component" ] ] ]);