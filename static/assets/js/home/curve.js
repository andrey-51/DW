// "Readiness curve": the slider runs from Monday 00:00 (0) to Saturday 24:00 (600), 100 per day.
(function () {
  "use strict";
  var root = document.getElementById("curve");
  if (!root) return;
  // Position, score, name, next step
  var steps = [
    [0, 0, "Not seen yet", "None"],
    [38.5, 18, "Unknown visitor", "Show similar homes"],
    [286.2, 41, "Elena Marsh", "Email a payment plan"],
    [346.2, 67, "Elena Marsh", "Assign a sales manager"],
    [568.2, 88, "Elena Marsh", "Call today"]
  ];
  var days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], slider = document.getElementById("when");
  var out = function (name) { return root.querySelector('[data-out="' + name + '"]'); };
  var two = function (number) { return String(number).padStart(2, "0"); };

  function show() {
    var at = Number(slider.value), minutes = Math.min(Math.round(at * 14.4), 6 * 1440 - 1);
    var now = steps.filter(function (step) { return step[0] <= at; }).pop();
    var time = days[Math.floor(minutes / 1440)] + " " + two(Math.floor(minutes % 1440 / 60)) + ":" + two(minutes % 60);
    root.style.setProperty("--at", at / 6 + "%");
    out("time").textContent = time;
    out("score").textContent = now[1] + " of 100";
    out("score").classList.toggle("ready", now[1] >= 80);
    out("name").textContent = now[2];
    out("next").textContent = now[3];
    slider.setAttribute("aria-valuetext", time + ", score " + now[1]);
  }
  slider.hidden = false;
  slider.addEventListener("input", show);
  show();
})();
