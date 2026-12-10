(global.webpackJsonp = global.webpackJsonp || []).push([ [ "components/download-file/download-file" ], {
    "317b": function(t, o, n) {
        n.r(o);
        var e = n("6918"), l = n.n(e);
        for (var i in e) [ "default" ].indexOf(i) < 0 && function(t) {
            n.d(o, t, function() {
                return e[t];
            });
        }(i);
        o.default = l.a;
    },
    "383c": function(t, o, n) {
        n.d(o, "b", function() {
            return l;
        }), n.d(o, "c", function() {
            return i;
        }), n.d(o, "a", function() {
            return e;
        });
        var e = {
            uLineProgress: function() {
                return Promise.all([ n.e("common/vendor"), n.e("uni_modules/uview-ui/components/u-line-progress/u-line-progress") ]).then(n.bind(null, "fe2d"));
            }
        }, l = function() {
            this.$createElement;
            this._self._c;
        }, i = [];
    },
    6918: function(t, o, n) {
        (function(t) {
            Object.defineProperty(o, "__esModule", {
                value: !0
            }), o.default = void 0;
            var e = n("b7d6"), l = {
                name: "downloadFile",
                props: {
                    downloadUrl: String,
                    showDownload: Boolean,
                    sucaiId: Number
                },
                data: function() {
                    return {
                        loadProgress: 0,
                        dltDownLvNew: "0",
                        dltDownLvAll: "100",
                        dltDownLvWc: "0%",
                        suffix: ""
                    };
                },
                watch: {
                    showDownload: function(t) {
                        this.initData(), t && this.clickDownload();
                    }
                },
                methods: {
                    initData: function() {
                        this.loadProgress = 0, this.dltDownLvNew = "0", this.dltDownLvAll = "100", this.dltDownLvWc = "0%";
                    },
                    clickDownload: function() {
                        var o = this, n = this, e = this.downloadUrl;
                        if (console.log(e), this.suffix = e.split(".")[e.split(".").length - 1], "MP4" == e.substring(e.length - 3) || "mp4" == e.substring(e.length - 3) || "jpg" == e.substring(e.length - 3) || "png" == e.substring(e.length - 3)) {
                            t.downloadFile({
                                url: e,
                                success: function(o) {
                                    200 === o.statusCode ? "mp4" == o.tempFilePath.substring(o.tempFilePath.length - 3) || "MP4" == o.tempFilePath.substring(o.tempFilePath.length - 3) ? t.saveVideoToPhotosAlbum({
                                        filePath: o.tempFilePath,
                                        success: function() {
                                            t.showToast({
                                                title: "保存成功",
                                                icon: "none",
                                                duration: 2e3,
                                                mask: !0
                                            }), n.incDownloadCount();
                                        },
                                        fail: function() {
                                            t.showToast({
                                                title: "保存失败",
                                                icon: "none"
                                            });
                                        }
                                    }) : t.saveImageToPhotosAlbum({
                                        filePath: o.tempFilePath,
                                        success: function() {
                                            t.showToast({
                                                title: "保存成功",
                                                icon: "none",
                                                duration: 2e3,
                                                mask: !0
                                            }), n.incDownloadCount();
                                        },
                                        fail: function() {
                                            t.showToast({
                                                title: "保存失败",
                                                icon: "none"
                                            });
                                        }
                                    }) : t.showToast({
                                        title: "下载失败",
                                        icon: "none"
                                    });
                                },
                                fail: function(o) {
                                    t.showToast({
                                        icon: "none",
                                        mask: !0,
                                        title: "下载失败"
                                    });
                                }
                            }).onProgressUpdate(function(t) {
                                o.loadProgress = t.progress, o.loadProgress, t.totalBytesExpectedToWrite < 10485760 ? (o.dltDownLvNew = Math.ceil(t.totalBytesWritten / 1024) + "KB", 
                                o.dltDownLvAll = Math.ceil(t.totalBytesExpectedToWrite / 1024) + "KB", o.dltDownLvWc = t.progress + "%") : (o.dltDownLvNew = Math.ceil(t.totalBytesWritten / 1048576) + "M", 
                                o.dltDownLvAll = Math.ceil(t.totalBytesExpectedToWrite / 1048576) + "M", o.dltDownLvWc = t.progress + "%");
                            });
                        } else {
                            var l = this;
                            t.downloadFile({
                                url: e,
                                success: function(o) {
                                    if (t.hideLoading(), 200 === o.statusCode) {
                                        o.tempFilePath;
                                        var n = l.downloadUrl.split("/")[l.downloadUrl.split("/").length - 1];
                                        wx.getFileSystemManager().saveFile({
                                            tempFilePath: o.tempFilePath,
                                            filePath: wx.env.USER_DATA_PATH + "/" + n,
                                            success: function(o) {
                                                "saveFile:ok" == o.errMsg ? "android" === t.getSystemInfoSync().platform ? (t.showModal({
                                                    title: "保存地址为",
                                                    content: "手机存储/Android/data/com.tencent.mm/MicroMsg/wxanewfiles"
                                                }), l.incDownloadCount()) : ("ios" != t.getSystemInfoSync().platform && t.showToast({
                                                    title: "请到移动端下载",
                                                    icon: "none"
                                                }), console.log("download finish"), l.incDownloadCount()) : t.showToast({
                                                    title: "下载失败",
                                                    icon: "none"
                                                });
                                            },
                                            fail: function() {
                                                t.showToast({
                                                    title: "下载失败",
                                                    icon: "none"
                                                });
                                            }
                                        });
                                    } else t.showToast({
                                        icon: "none",
                                        mask: !0,
                                        title: "下载失败"
                                    });
                                },
                                fail: function(o) {
                                    t.showToast({
                                        icon: "none",
                                        mask: !0,
                                        title: "下载失败"
                                    });
                                }
                            }).onProgressUpdate(function(t) {
                                o.loadProgress = t.progress, o.loadProgress, t.totalBytesExpectedToWrite < 10485760 ? (o.dltDownLvNew = Math.ceil(t.totalBytesWritten / 1024) + "KB", 
                                o.dltDownLvAll = Math.ceil(t.totalBytesExpectedToWrite / 1024) + "KB", o.dltDownLvWc = t.progress + "%") : (o.dltDownLvNew = Math.ceil(t.totalBytesWritten / 1048576) + "M", 
                                o.dltDownLvAll = Math.ceil(t.totalBytesExpectedToWrite / 1048576) + "M", o.dltDownLvWc = t.progress + "%");
                            });
                        }
                    },
                    fSetFileName: function(t, o) {
                        o = o.split("/")[o.split("/").length - 1], t.split("/").splice(0, t.split("/").length - 1);
                        var n = this.downloadUrl;
                        plus.downloader.createDownload(n, {
                            filename: "file://storage/emulated/0/SucaiDashi/" + o
                        }, function(t, o) {
                            200 == o ? plus.io.convertLocalFileSystemURL(t.filename) : plus.downloader.clear();
                        }).start();
                    },
                    incDownloadCount: function() {
                        (0, e.fieldCountInc)({
                            sucai_id: this.sucaiId,
                            inc_field: "download_count"
                        }).then(function(t) {
                            console.log(t);
                        });
                    }
                }
            };
            o.default = l;
        }).call(this, n("543d").default);
    },
    "842c": function(t, o, n) {
        var e = n("e96b");
        n.n(e).a;
    },
    "91e7": function(t, o, n) {
        n.r(o);
        var e = n("383c"), l = n("317b");
        for (var i in l) [ "default" ].indexOf(i) < 0 && function(t) {
            n.d(o, t, function() {
                return l[t];
            });
        }(i);
        n("842c");
        var s = n("f0c5"), a = Object(s.a)(l.default, e.b, e.c, !1, null, "19666bf7", null, !1, e.a, void 0);
        o.default = a.exports;
    },
    e96b: function(t, o, n) {}
} ]), (global.webpackJsonp = global.webpackJsonp || []).push([ "components/download-file/download-file-create-component", {
    "components/download-file/download-file-create-component": function(t, o, n) {
        n("543d").createComponent(n("91e7"));
    }
}, [ [ "components/download-file/download-file-create-component" ] ] ]);