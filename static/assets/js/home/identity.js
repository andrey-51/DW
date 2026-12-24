// "Identity resolution": switch between raw records and matched customers. The stylesheet moves the squares.
(function () {
  "use strict";
  var root = document.getElementById("matcher");
  if (!root) return;
  var buttons = Array.prototype.slice.call(root.querySelectorAll(".switch button"));
  var text = {
    raw: ["120 records in five systems", "Each bar is one record. Nothing shows yet which of them describe the same person."],
    matched: [root.querySelector(".count").textContent, root.querySelector(".key").textContent]
  };
  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      var view = button.dataset.view;
      buttons.forEach(function (other) { other.setAttribute("aria-pressed", String(other === button)); });
      root.classList.toggle("raw", view === "raw");
      root.querySelector(".count").textContent = text[view][0];
      root.querySelector(".key").textContent = text[view][1];
    });
  });
  root.querySelector(".switch").hidden = false;
})();
