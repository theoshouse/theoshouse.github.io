// Shows footnotes in the right margin, level with where they are cited,
// when the screen is wide enough. On narrow screens they stay at the bottom.
(function () {
  var article = document.querySelector("article.post");
  if (!article) return;
  var list = article.querySelector(".footnotes");
  if (!list) return;
  var WIDE = 1200, GAP = 12;
  var notes = [];

  article.querySelectorAll("sup a.footnote").forEach(function (ref) {
    var li = document.getElementById(decodeURIComponent(ref.getAttribute("href").slice(1)));
    if (!li) return;
    var note = document.createElement("aside");
    note.className = "sidenote";
    note.innerHTML = '<span class="sidenote-number">' + ref.textContent + "</span> " + li.innerHTML;
    note.querySelectorAll("a.reversefootnote").forEach(function (a) { a.remove(); });
    article.appendChild(note);
    notes.push({ ref: ref, note: note });
  });

  function layout() {
    var wide = window.innerWidth >= WIDE;
    article.classList.toggle("has-sidenotes", wide);
    if (!wide) return;
    var top0 = article.getBoundingClientRect().top;
    var lastBottom = -Infinity;
    notes.forEach(function (n) {
      var y = n.ref.getBoundingClientRect().top - top0;
      y = Math.max(y, lastBottom + GAP);
      n.note.style.top = y + "px";
      lastBottom = y + n.note.offsetHeight;
    });
  }

  layout();
  window.addEventListener("resize", layout);
  window.addEventListener("load", layout);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
  // Pictures load lazily as the reader scrolls, which pushes the text down
  // after the notes were placed. Place them again whenever that happens.
  article.querySelectorAll("img").forEach(function (img) {
    if (!img.complete) img.addEventListener("load", layout);
  });
  if (window.ResizeObserver) new ResizeObserver(layout).observe(article);
})();
