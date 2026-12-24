// "Operator console": pick a lead to see what built the score. Points add up to the score in the list.
(function () {
  "use strict";
  var root = document.getElementById("queue");
  if (!root) return;
  var leads = [
    { known: "Three-bedroom homes, decision stage", next: "Call today. The full history is attached.", points: [["Viewed three-bedroom floor plans", 18], ["Used the mortgage calculator, left an email", 23], ["Asked the call centre about handover dates", 26], ["Third visit in one day", 21]] },
    { known: "Two-bedroom homes, comparison stage", next: "Send the price list with two matching plans.", points: [["Viewed two developments", 16], ["Asked for a price list", 27], ["Opened the last two emails", 18]] },
    { known: "Parking and storage, earlier buyer", next: "Show parking offers on the next visit.", points: [["Bought a home last year", 24], ["Returned after a month", 17], ["Viewed parking spaces", 11]] },
    { known: "City centre homes, early stage", next: "Keep in the monthly update. No call yet.", points: [["Subscribed to updates", 12], ["Opened an email", 9], ["Viewed one floor plan", 13]] },
    { known: "One cookie, no contact details", next: "Show popular homes first.", points: [["First page view", 12]] }
  ];
  var buttons = Array.prototype.slice.call(root.querySelectorAll("button")), card = root.querySelector(".lead-card");
  var set = function (selector, text) { card.querySelector(selector).textContent = text; };

  buttons.forEach(function (button, i) {
    button.addEventListener("click", function () {
      buttons.forEach(function (other) { other.setAttribute("aria-pressed", String(other === button)); });
      set(".lead-who h2", button.querySelector("b").textContent);
      set(".lead-who strong", button.querySelector("strong").textContent);
      set(".lead-who p", leads[i].known);
      set(".lead-next span", leads[i].next);
      card.querySelector("dl").replaceChildren.apply(card.querySelector("dl"), leads[i].points.map(function (point) {
        var row = document.createElement("div"), what = document.createElement("dt"), points = document.createElement("dd");
        what.textContent = point[0];
        points.textContent = "+" + point[1];
        row.append(what, points);
        return row;
      }));
    });
  });
})();
