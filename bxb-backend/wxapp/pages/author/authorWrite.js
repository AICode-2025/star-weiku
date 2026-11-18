(global.webpackJsonp = global.webpackJsonp || []).push([ [ "pages/author/authorWrite" ], {
    "15f3": function(e, i, t) {
        var s = t("c9be");
        t.n(s).a;
    },
    "4eda": function(e, i, t) {
        t.r(i);
        var s = t("c48e"), a = t("56cf");
        for (var u in a) [ "default" ].indexOf(u) < 0 && function(e) {
            t.d(i, e, function() {
                return a[e];
            });
        }(u);
        t("15f3");
        var o = t("f0c5"), c = Object(o.a)(a.default, s.b, s.c, !1, null, "2f17a71d", null, !1, s.a, void 0);
        i.default = c.exports;
    },
    "56cf": function(e, i, t) {
        t.r(i);
        var s = t("6772"), a = t.n(s);
        for (var u in s) [ "default" ].indexOf(u) < 0 && function(e) {
            t.d(i, e, function() {
                return s[e];
            });
        }(u);
        i.default = a.a;
    },
    6772: function(e, i, t) {
        (function(e) {
            var s = t("4ea4");
            Object.defineProperty(i, "__esModule", {
                value: !0
            }), i.default = void 0;
            var a = s(t("2eee")), u = s(t("9523")), o = s(t("c973")), c = t("b7d6");
            function n(e, i) {
                var t = Object.keys(e);
                if (Object.getOwnPropertySymbols) {
                    var s = Object.getOwnPropertySymbols(e);
                    i && (s = s.filter(function(i) {
                        return Object.getOwnPropertyDescriptor(e, i).enumerable;
                    })), t.push.apply(t, s);
                }
                return t;
            }
            function l(e) {
                for (var i = 1; i < arguments.length; i++) {
                    var t = null != arguments[i] ? arguments[i] : {};
                    i % 2 ? n(Object(t), !0).forEach(function(i) {
                        (0, u.default)(e, i, t[i]);
                    }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(t)) : n(Object(t)).forEach(function(i) {
                        Object.defineProperty(e, i, Object.getOwnPropertyDescriptor(t, i));
                    });
                }
                return e;
            }
            var d = {
                data: function() {
                    return {
                        columns: [],
                        showAuthorProtocol: !1,
                        authorProtocolContent: "",
                        authorProtocol: [ "authorProtocol" ],
                        showDeleteVideo: !1,
                        showDeleteAudio: !1,
                        showCatPicker: !1,
                        showDeleteDoc: !1,
                        showDeleteTrialDoc: !1,
                        form: {
                            sucaiId: 0,
                            sucaiContent: "",
                            sucaiTypeId: 1,
                            sucaiPrice: null,
                            sucaiVideo: null,
                            sucaiAudio: null,
                            sucaiDoc: null,
                            trialDoc: null,
                            sucaiDocTitle: null,
                            sucaiPan: null,
                            sucaiPanCode: null,
                            video_download: "1",
                            audio_download: "1",
                            audio_free_second: 0,
                            video_free_second: 0
                        },
                        writeTitle: "开始创作图文素材",
                        sucaiImages: [],
                        sucaiVideo: [],
                        sucaiAudio: [],
                        sucaiDoc: [],
                        trialDoc: [],
                        userinfo: null,
                        token: null,
                        showDeleteImages: !1,
                        currentDeletePic: 0,
                        selectedSucaiCatId: 0,
                        selectedSucaiCatName: "",
                        selectedSucaiCat: null,
                        sucai: null,
                        sucaiTree: null,
                        isPublish: !1
                    };
                },
                onLoad: function(e) {
                    var i = this;
                    (0, c.addViewLog)({
                        view_page: "素材创作页"
                    }), 1 == e.isSucai && (this.sucai = JSON.parse(decodeURIComponent(e.sucai)), this.form = {
                        sucaiId: this.sucai.sucai_id,
                        sucaiContent: this.sucai.sucai_content,
                        sucaiTypeId: this.sucai.sucai_type_id,
                        sucaiPrice: this.sucai.sucai_price,
                        sucaiVideo: this.sucai.sucai_video,
                        sucaiAudio: this.sucai.sucai_audio,
                        sucaiDoc: this.sucai.sucai_doc,
                        trialDoc: this.sucai.trial_doc,
                        sucaiDocTitle: this.sucai.sucai_doc_title,
                        sucaiPan: this.sucai.sucai_pan,
                        sucaiPanCode: this.sucai.sucai_pan_code,
                        video_download: this.sucai.video_download,
                        video_free_second: this.sucai.video_free_second,
                        audio_download: this.sucai.audio_download,
                        audio_free_second: this.sucai.audio_download
                    }, this.sucai.sucai_images && (this.sucaiImages = this.sucai.sucai_images, this.sucaiImagesJson = this.sucai.sucai_images), 
                    this.sucai.sucai_video && this.sucaiVideo.push({
                        status: "success",
                        message: "",
                        url: this.sucai.sucai_video
                    }), this.sucai.sucai_audio && this.sucaiAudio.push({
                        status: "success",
                        message: "",
                        url: this.sucai.sucai_audio
                    }), this.sucai.sucai_doc && this.sucaiDoc.push({
                        status: "success",
                        message: "",
                        url: this.sucai.sucai_doc
                    }), this.sucai.trial_doc && this.trialDoc.push({
                        status: "success",
                        message: "",
                        url: this.sucai.trial_doc
                    }), this.selectedSucaiCatId = this.sucai.sucai_cat_id, (0, c.getSucaiCat)({
                        sucai_cat_id: this.selectedSucaiCatId
                    }).then(function(e) {
                        i.selectedSucaiCatName = e.sucai_cat_name;
                    })), this.form.sucaiTypeId = e.type, this.writeTitle = 1 == e.isSucai ? "编辑".concat(e.name, "素材") : "开始创作".concat(e.name, "素材"), 
                    this.init(e);
                },
                methods: {
                    changeHandler: function(e) {
                        var i = e.columnIndex, t = (e.value, e.values), s = e.index, a = e.picker, u = void 0 === a ? this.$refs.uPicker : a;
                        this.selectedSucaiCat = t[i][s], null != t[i][s] && t[i][s].child.length > 0 ? (0 == i && (u.removeColumnValues(3), 
                        u.removeColumnValues(2), u.setColumnValues(i + 1, t[i][s].child), this.selectedSucaiCat = t[i][s].child[0], 
                        null != t[i][s].child[0] && t[i][s].child[0].child.length > 0 && (this.selectedSucaiCat = t[i][s].child[0].child[0], 
                        u.setColumnValues(i + 2, t[i][s].child[0].child), null != t[i][s].child[0].child[0] && t[i][s].child[0].child[0].child.length > 0 && (this.selectedSucaiCat = t[i][s].child[0].child[0].child[0], 
                        u.setColumnValues(i + 3, t[i][s].child[0].child[0].child)))), 1 == i && (u.removeColumnValues(3), 
                        this.selectedSucaiCat = t[i][s].child[0], u.setColumnValues(i + 1, t[i][s].child), 
                        null != t[i][s].child[0] && t[i][s].child[0].child.length > 0 && (this.selectedSucaiCat = t[i][s].child[0].child[0], 
                        u.setColumnValues(i + 2, t[i][s].child[0].child))), 2 == i && (this.selectedSucaiCat = t[i][s].child[0], 
                        u.setColumnValues(i + 1, t[i][s].child))) : (0 == i && (u.removeColumnValues(3), 
                        u.removeColumnValues(2), u.removeColumnValues(1)), 1 == i && (u.removeColumnValues(3), 
                        u.removeColumnValues(2)), 2 == i && u.removeColumnValues(3), this.$nextTick(function() {})), 
                        console.log("Selected Cat", this.selectedSucaiCat);
                    },
                    init: function(i) {
                        var t = this;
                        this.userinfo = e.getStorageSync("userinfo"), this.token = e.getStorageSync("token"), 
                        (0, c.getSucaiCatTree)().then(function(e) {
                            t.columns = [ e.data ], 1 != i.isSucai && (t.selectedSucaiCatName = t.columns[0][0].sucai_cat_name, 
                            t.selectedSucaiCatId = t.columns[0][0].sucai_cat_id), t.selectedSucaiCat = t.columns[0][0], 
                            e.data[0].child.length > 0 && (t.columns = [ e.data, e.data[0].child ], 1 != i.isSucai && (t.selectedSucaiCatName = e.data[0].child[0].sucai_cat_name, 
                            t.selectedSucaiCatId = e.data[0].child[0].sucai_cat_id), t.selectedSucaiCat = e.data[0].child[0], 
                            e.data[0].child[0].child.length > 0 && (t.columns = [ e.data, e.data[0].child, e.data[0].child[0].child ], 
                            1 != i.isSucai && (t.selectedSucaiCatName = e.data[0].child[0].child[0].sucai_cat_name, 
                            t.selectedSucaiCatId = e.data[0].child[0].child[0].sucai_cat_id), t.selectedSucaiCat = e.data[0].child[0].child[0], 
                            e.data[0].child[0].child[0].child.length > 0 && (t.columns = [ e.data, e.data[0].child, e.data[0].child[0].child, e.data[0].child[0].child[0].child ], 
                            1 != i.isSucai && (t.selectedSucaiCatName = e.data[0].child[0].child[0].child[0].sucai_cat_name, 
                            t.selectedSucaiCatId = e.data[0].child[0].child[0].child[0].sucai_cat_id), t.selectedSucaiCat = e.data[0].child[0].child[0].child[0])));
                        }), (0, c.getMiniprogramConfig)().then(function(e) {
                            e.data.forEach(function(e) {
                                "author_protocol" == e.name && (t.authorProtocolContent = e.data);
                            });
                        });
                    },
                    deletePic: function(e) {
                        this.showDeleteImages = !0, this.currentDeletePic = e.index;
                    },
                    deletePicHandle: function() {
                        this.sucaiImages.splice(this.currentDeletePic, 1), this.showDeleteImages = !1;
                    },
                    afterRead: function(e) {
                        var i = this;
                        return (0, o.default)(a.default.mark(function t() {
                            var s, u, o, c, n;
                            return a.default.wrap(function(t) {
                                for (;;) switch (t.prev = t.next) {
                                  case 0:
                                    console.log(e), s = [].concat(e.file), u = i.sucaiImages.length, s.map(function(e) {
                                        i.sucaiImages.push(l(l({}, e), {}, {
                                            status: "uploading",
                                            message: "上传中"
                                        }));
                                    }), o = 0;

                                  case 5:
                                    if (!(o < s.length)) {
                                        t.next = 15;
                                        break;
                                    }
                                    return t.next = 8, i.uploadFilePromise(s[o].url);

                                  case 8:
                                    c = t.sent, n = i.sucaiImages[u], i.sucaiImages.splice(u, 1, Object.assign(n, {
                                        status: "success",
                                        message: "",
                                        url: c
                                    })), u++;

                                  case 12:
                                    o++, t.next = 5;
                                    break;

                                  case 15:
                                    console.log(i.sucaiImages);

                                  case 16:
                                  case "end":
                                    return t.stop();
                                }
                            }, t);
                        }))();
                    },
                    uploadFilePromise: function(i) {
                        var t = this;
                        return new Promise(function(s, a) {
                            console.log(i), e.uploadFile({
                                url: t.siteinfo.api_url + "/Upload/upload",
                                filePath: i,
                                name: "file",
                                header: {
                                    Authorization: "".concat(t.token)
                                },
                                formData: {
                                    user_id: t.userinfo.user_id,
                                    tenant_id: t.siteinfo.tenant_id
                                },
                                success: function(e) {
                                    var i = JSON.parse(e.data);
                                    1 == t.form.sucaiTypeId && s(i.data), 2 != t.form.sucaiTypeId && 3 != t.form.sucaiTypeId && 4 != t.form.sucaiTypeId && 5 != t.form.sucaiTypeId || s(i);
                                }
                            });
                        });
                    },
                    afterReadVideo: function(e) {
                        var i = this;
                        return (0, o.default)(a.default.mark(function t() {
                            var s;
                            return a.default.wrap(function(t) {
                                for (;;) switch (t.prev = t.next) {
                                  case 0:
                                    return i.sucaiVideo.push(l(l({}, e.file), {}, {
                                        status: "uploading",
                                        message: "上传中"
                                    })), t.next = 3, i.uploadFilePromise(e.file.url);

                                  case 3:
                                    200 == (s = t.sent).status && (Object.assign(i.sucaiVideo[0], {
                                        status: "success",
                                        message: "",
                                        url: s.data
                                    }), i.form.sucaiVideo = s.data);

                                  case 5:
                                  case "end":
                                    return t.stop();
                                }
                            }, t);
                        }))();
                    },
                    deleteVideo: function() {
                        this.showDeleteVideo = !0;
                    },
                    deleteVideoHandle: function() {
                        this.showDeleteVideo = !1, this.sucaiVideo = [], this.form.sucaiVideo = null;
                    },
                    afterReadAudio: function(e) {
                        var i = this;
                        return (0, o.default)(a.default.mark(function t() {
                            var s;
                            return a.default.wrap(function(t) {
                                for (;;) switch (t.prev = t.next) {
                                  case 0:
                                    return i.sucaiAudio.push(l(l({}, e.file), {}, {
                                        status: "uploading",
                                        message: "上传中"
                                    })), t.next = 3, i.uploadFilePromise(e.file.url);

                                  case 3:
                                    200 == (s = t.sent).status && (Object.assign(i.sucaiAudio[0], {
                                        status: "success",
                                        message: "",
                                        url: s.data
                                    }), i.form.sucaiAudio = s.data);

                                  case 5:
                                  case "end":
                                    return t.stop();
                                }
                            }, t);
                        }))();
                    },
                    deleteAudio: function() {
                        this.showDeleteAudio = !0;
                    },
                    deleteAudioHandle: function() {
                        this.showDeleteAudio = !1, this.sucaiAudio = [], this.form.sucaiAudio = null;
                    },
                    afterReadDoc: function(e) {
                        var i = this;
                        return (0, o.default)(a.default.mark(function t() {
                            var s;
                            return a.default.wrap(function(t) {
                                for (;;) switch (t.prev = t.next) {
                                  case 0:
                                    return console.log(e), i.sucaiDoc.push(l(l({}, e.file), {}, {
                                        status: "uploading",
                                        message: "上传中"
                                    })), t.next = 4, i.uploadFilePromise(e.file.url);

                                  case 4:
                                    200 == (s = t.sent).status && (Object.assign(i.sucaiDoc[0], {
                                        status: "success",
                                        message: "",
                                        url: s.data
                                    }), i.form.sucaiDocTitle = e.file.name, i.form.sucaiDoc = s.data);

                                  case 6:
                                  case "end":
                                    return t.stop();
                                }
                            }, t);
                        }))();
                    },
                    deleteDoc: function() {
                        this.showDeleteDoc = !0;
                    },
                    deleteDocHandle: function() {
                        this.showDeleteDoc = !1, this.sucaiDoc = [], this.form.sucaiDoc = null;
                    },
                    afterReadTrialDoc: function(e) {
                        var i = this;
                        return (0, o.default)(a.default.mark(function t() {
                            var s;
                            return a.default.wrap(function(t) {
                                for (;;) switch (t.prev = t.next) {
                                  case 0:
                                    return console.log(e), i.trialDoc.push(l(l({}, e.file), {}, {
                                        status: "uploading",
                                        message: "上传中"
                                    })), t.next = 4, i.uploadFilePromise(e.file.url);

                                  case 4:
                                    200 == (s = t.sent).status && (Object.assign(i.trialDoc[0], {
                                        status: "success",
                                        message: "",
                                        url: s.data
                                    }), i.form.trialDoc = s.data);

                                  case 6:
                                  case "end":
                                    return t.stop();
                                }
                            }, t);
                        }))();
                    },
                    deleteTrialDoc: function() {
                        this.showDeleteTrialDoc = !0;
                    },
                    deleteTrialDocHandle: function() {
                        this.showDeleteTrialDoc = !1, this.trialDoc = [], this.form.trialDoc = null;
                    },
                    publish: function() {
                        var i = this, t = this;
                        if (this.isPublish && this.$refs.uToast.show({
                            type: "info",
                            message: "发布中，请勿重复发布"
                        }), this.isPublish = !0, "" != this.form.sucaiContent) if (0 != this.selectedSucaiCatId) if (this.form.sucaiContent.length > 300) this.$refs.uToast.show({
                            type: "info",
                            message: "素材文字内容需少于300字"
                        }); else if ("" != this.form.sucaiPrice && null != this.form.sucaiPrice) {
                            if (!/^(\-)?\d+(\.\d{1,2})?$/.test(this.form.sucaiPrice)) return this.$refs.uToast.show({
                                type: "info",
                                message: "请填写正确的素材价格,整数或者保留两位小数"
                            }), !1;
                            if (4 == this.form.sucaiTypeId) {
                                if ("" == this.form.sucaiDocTitle || null == this.form.sucaiDocTitle) return void this.$refs.uToast.show({
                                    type: "info",
                                    message: "请填写文档标题"
                                });
                                if ("" == this.form.sucaiDoc || null == this.form.sucaiDoc) return void this.$refs.uToast.show({
                                    type: "info",
                                    message: "请上传文档"
                                });
                            }
                            if (2 != this.form.sucaiTypeId || "" != this.form.sucaiVideo && null != this.form.sucaiVideo) if (3 != this.form.sucaiTypeId || "" != this.form.sucaiAudio && null != this.form.sucaiAudio) if (5 != this.form.sucaiTypeId || "" != this.form.sucaiPan && null != this.form.sucaiPan) if (0 != this.authorProtocol.length) {
                                null == this.form.video_free_second && (this.form.video_free_second = 0), null == this.form.audio_free_second && (this.form.audio_free_second = 0), 
                                this.sucaiImages.length > 0 && (this.sucaiImagesJson = this.sucaiImages.map(function(e) {
                                    return {
                                        url: null != e.url.data ? e.url.data : e.url,
                                        name: null != e.url.data ? e.url.data.substr(e.url.data.lastIndexOf("/") + 1) : e.url.substr(e.url.lastIndexOf("/") + 1)
                                    };
                                }));
                                var s = {
                                    sucai_id: this.form.sucaiId,
                                    user_id: this.userinfo.user_id,
                                    sucai_content: this.form.sucaiContent,
                                    sucai_type_id: this.form.sucaiTypeId,
                                    sucai_cat_id: this.selectedSucaiCatId,
                                    sucai_price: this.form.sucaiPrice,
                                    sucai_images: JSON.stringify(this.sucaiImagesJson),
                                    sucai_video: this.form.sucaiVideo,
                                    sucai_audio: this.form.sucaiAudio,
                                    sucai_doc: this.form.sucaiDoc,
                                    trial_doc: this.form.trialDoc,
                                    sucai_doc_title: this.form.sucaiDocTitle,
                                    sucai_pan: this.form.sucaiPan,
                                    sucai_pan_code: this.form.sucaiPanCode,
                                    video_download: this.form.video_download,
                                    audio_download: this.form.audio_download,
                                    video_free_second: this.form.video_free_second,
                                    audio_free_second: this.form.audio_free_second
                                };
                                e.showLoading({
                                    title: "发布中"
                                }), (0, c.publishSucai)(s).then(function(s) {
                                    e.hideLoading(), i.isPublish = !1, s && i.$refs.uToast.show({
                                        type: "success",
                                        message: 1 == t.userinfo.is_author_verify ? "发布成功" : "发布成功，等待审核",
                                        complete: function() {
                                            e.navigateBack();
                                        }
                                    });
                                });
                            } else this.$refs.uToast.show({
                                type: "info",
                                message: "请勾选创作者协议"
                            }); else this.$refs.uToast.show({
                                type: "info",
                                message: "请完善网盘链接"
                            }); else this.$refs.uToast.show({
                                type: "info",
                                message: "请上传音频"
                            }); else this.$refs.uToast.show({
                                type: "info",
                                message: "请上传视频"
                            });
                        } else this.$refs.uToast.show({
                            type: "info",
                            message: "请填写素材价格"
                        }); else this.$refs.uToast.show({
                            type: "info",
                            message: "请选择素材分类"
                        }); else this.$refs.uToast.show({
                            type: "info",
                            message: "请输入素材文字内容"
                        });
                    },
                    confirmCat: function(e) {
                        this.showCatPicker = !1, this.selectedSucaiCatId = this.selectedSucaiCat.sucai_cat_id, 
                        this.selectedSucaiCatName = this.selectedSucaiCat.sucai_cat_name;
                    },
                    checkboxChange: function(e) {
                        this.authorProtocol = e;
                    },
                    openProtocol: function() {
                        console.log("openProtocol"), this.showAuthorProtocol = !0;
                    },
                    videoDownloadChange: function(e) {},
                    audioDownloadChange: function(e) {}
                }
            };
            i.default = d;
        }).call(this, t("543d").default);
    },
    c48e: function(e, i, t) {
        t.d(i, "b", function() {
            return a;
        }), t.d(i, "c", function() {
            return u;
        }), t.d(i, "a", function() {
            return s;
        });
        var s = {
            "u-Textarea": function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u--textarea/u--textarea") ]).then(t.bind(null, "f5f2"));
            },
            "u-Input": function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u--input/u--input") ]).then(t.bind(null, "6db6"));
            },
            uUpload: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-upload/u-upload") ]).then(t.bind(null, "7795"));
            },
            uSwitch: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-switch/u-switch") ]).then(t.bind(null, "9264"));
            },
            uCheckboxGroup: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-checkbox-group/u-checkbox-group") ]).then(t.bind(null, "36d7"));
            },
            uCheckbox: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-checkbox/u-checkbox") ]).then(t.bind(null, "1ff9"));
            },
            uModal: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-modal/u-modal") ]).then(t.bind(null, "95ac"));
            },
            uParse: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-parse/u-parse") ]).then(t.bind(null, "5378"));
            },
            uPicker: function() {
                return Promise.all([ t.e("common/vendor"), t.e("uni_modules/uview-ui/components/u-picker/u-picker") ]).then(t.bind(null, "8739"));
            },
            uToast: function() {
                return t.e("uni_modules/uview-ui/components/u-toast/u-toast").then(t.bind(null, "b333"));
            }
        }, a = function() {
            var e = this;
            e.$createElement;
            e._self._c, e._isMounted || (e.e0 = function(i) {
                e.showCatPicker = !0;
            }, e.e1 = function(i) {
                return e.$u.throttle(e.publish, 2e3);
            }, e.e2 = function(i) {
                e.showAuthorProtocol = !1;
            }, e.e3 = function(i) {
                e.showDeleteImages = !1;
            }, e.e4 = function(i) {
                e.showDeleteVideo = !1;
            }, e.e5 = function(i) {
                e.showDeleteAudio = !1;
            }, e.e6 = function(i) {
                e.showDeleteDoc = !1;
            }, e.e7 = function(i) {
                e.showDeleteTrialDoc = !1;
            }, e.e8 = function(i) {
                e.showCatPicker = !1;
            });
        }, u = [];
    },
    c9be: function(e, i, t) {},
    db88: function(e, i, t) {
        (function(e) {
            var i = t("4ea4");
            t("f2e5"), i(t("66fd"));
            var s = i(t("4eda"));
            wx.__webpack_require_UNI_MP_PLUGIN__ = t, e(s.default);
        }).call(this, t("543d").createPage);
    }
}, [ [ "db88", "common/runtime", "common/vendor" ] ] ]);