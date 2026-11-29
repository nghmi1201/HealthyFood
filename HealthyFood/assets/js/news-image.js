/* =========================================
   NEWS-IMAGE.JS - Tạo thẻ <img> cho ảnh tin tức
   - Trong News.json, mỗi bài có "image": "news00", "news01", ...
   - Ảnh đặt tại: assets/images/news/news00.png (hoặc .jpg / .jpeg / .webp)
   - Tự thử lần lượt các đuôi file, nên không cần sửa JSON khi đổi đuôi ảnh.
========================================= */
(function () {
    var EXTS = ["png", "jpg", "jpeg", "webp"];
    var IMAGE_DIR = "assets/images/news/";
    var okExt = null; // đuôi file đã tìm thấy -> các ảnh sau thử đuôi này trước

    // basePath: "" (trang chủ) hoặc "../" (các trang trong /pages)
    window.newsImage = function (n, basePath) {
        var $img = $("<img>").attr({ alt: n.title || "", loading: "lazy" });
        if (!n.image) return $img.hide();

        var order = okExt ? [okExt].concat(EXTS.filter(function (e) { return e !== okExt; })) : EXTS;
        var i = 0;

        $img.on("load", function () { okExt = order[i]; });
        $img.on("error", function () {
            i++;
            if (i < order.length) {
                this.src = (basePath || "") + IMAGE_DIR + n.image + "." + order[i];
            } else {
                $(this).off("error load").hide(); // chưa có ảnh -> chỉ còn nền gradient
            }
        });
        return $img.attr("src", (basePath || "") + IMAGE_DIR + n.image + "." + order[0]);
    };
})();