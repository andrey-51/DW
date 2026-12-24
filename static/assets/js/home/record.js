// "Live record": each event shows the record as it stood at that moment.
(function () {
  "use strict";
  var root = document.getElementById("stream");
  if (!root) return;
  // One value per event. null means not known yet.
  var record = {
    id: ['"cust_48201"', '"cust_48201"', '"cust_48201"', '"cust_48201"'],
    name: [null, '"Elena Marsh"', '"Elena Marsh"', '"Elena Marsh"'],
    cookie: ['"7f3a-c1e9"', '"7f3a-c1e9"', '"7f3a-c1e9"', '"7f3a-c1e9"'],
    email: [null, '"e.marsh@example.com"', '"e.marsh@example.com"', '"e.marsh@example.com"'],
    phone: [null, null, '"+44 20 7946 0142"', '"+44 20 7946 0142"'],
    last_event: ['"floor_plan_view"', '"calculator_lead"', '"inbound_call"', '"third_visit_today"'],
    readiness: ["18", "41", "67", "88"],
    next_step: ['"show_three_bedroom"', '"email_payment_plan"', '"assign_sales_manager"', '"alert_sales_manager"']
  };
  var buttons = Array.prototype.slice.call(root.querySelectorAll("button"));

  function show(step) {
    buttons.forEach(function (button, i) { button.setAttribute("aria-pressed", String(i === step)); });
    root.querySelectorAll("[data-field]").forEach(function (line) {
      var values = record[line.dataset.field], value = values[step], cell = line.querySelector("span");
      cell.textContent = value === null ? "null" : value;
      cell.classList.toggle("unknown", value === null);
      line.classList.toggle("new", value !== null && (step === 0 || value !== values[step - 1]));
    });
  }
  buttons.forEach(function (button, i) { button.addEventListener("click", function () { show(i); }); });
})();
