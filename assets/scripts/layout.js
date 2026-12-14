// Loads the shared header/footer and highlights the current page's nav button.
$(function () {
    $("#header").load("/header.html", function () {
        var page = document.body.dataset.page;
        $('.navLinks a[data-page="' + page + '"]').addClass("active");
    });
    $("#footer").load("/footer.html");
});
