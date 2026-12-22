(function () {
  "use strict";

  // Copy the contact address.
  document.querySelectorAll("[data-copy]").forEach(function (button) {
    if (!navigator.clipboard) return;
    button.hidden = false;
    button.addEventListener("click", function () {
      navigator.clipboard.writeText(button.dataset.copy).then(
        function () { button.textContent = "Copied"; },
        function () { button.textContent = "Select the address to copy it"; }
      );
      setTimeout(function () { button.textContent = "Copy address"; }, 2500);
    });
  });

  // "Follow one customer": each event shows the profile as it was at that moment.
  var root = document.getElementById("course");
  if (!root) return;

  // Event: [source, time, what happened, score, next step, identifiers learned]
  var examples = {
    "Property": { name: "Elena Marsh", score: "Readiness to buy", ids: ["Cookie", "Email", "Phone"], events: [
      ["Website", "Mon 09:14", "Views three-bedroom floor plans", 18, "Show three-bedroom homes first on the next visit.", { Cookie: "7f3a-c1e9" }],
      ["Website, on a phone", "Wed 20:41", "Uses the mortgage calculator and leaves an email", 41, "Email a payment plan for the homes she viewed.", { Email: "e.marsh@example.com" }],
      ["Call centre", "Thu 11:05", "Asks about handover dates", 67, "Assign a sales manager and attach the call notes.", { Phone: "+44 20 7946 0142" }],
      ["Website", "Sat 16:22", "Third visit in one day", 88, "Alert the sales manager to call today, with the full history attached.", {}]
    ] },
    "Restaurants": { name: "Daniel Okafor", score: "Likely to return", ids: ["Phone", "Card", "App"], events: [
      ["Booking line", "Fri 18:02", "Reserves a table for two", 35, "Greet him by name when he arrives.", { Phone: "+44 20 7946 0177" }],
      ["Till", "Fri 21:48", "Pays with a loyalty card, orders the tasting menu", 72, "Add points and record the dishes he chose.", { Card: "LC 4471 0936" }],
      ["Guest app", "Tue 12:10", "Looks at weekday lunches", 81, "Show two lunch dishes close to his taste.", { App: "app-52d0" }],
      ["Till", "Five weeks later", "No visit since", 29, "Send a weekday lunch offer by push at 11:30.", {}]
    ] },
    "Retail": { name: "Lucia Bianchi", score: "Likely to buy again", ids: ["Cookie", "Email", "Card"], events: [
      ["Online shop", "Sun 19:30", "Adds a face cream, leaves the basket", 38, "Keep the basket and show it on the next visit.", { Cookie: "b20d-94aa" }],
      ["Email sign-up", "Sun 19:34", "Subscribes for a first-order code", 52, "Send the code with the item she chose.", { Email: "l.bianchi@example.com" }],
      ["Store till", "Wed 17:15", "Buys the cream in the shop with a loyalty card", 64, "Stop the basket reminder. She already bought it.", { Card: "LC 8820 1175" }],
      ["Prediction", "Day 45", "The jar is probably running out", 86, "Suggest a refill with the serum similar customers add.", {}]
    ] }
  };

  var tabs = root.querySelector(".tabs"), list = root.querySelector(".events"), profile = root.querySelector(".profile");
  var find = function (selector) { return profile.querySelector(selector); };
  var current = "Property";

  function make(tag, text, className) {
    var node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function show(index) {
    var example = examples[current], known = {}, records = index + 1;
    Array.prototype.forEach.call(list.children, function (item, i) {
      item.classList.toggle("joined", i < index);
      if (i === index) item.classList.add("joined");
      item.classList.toggle("last", i === index);
      item.firstElementChild.setAttribute("aria-pressed", String(i === index));
      if (i <= index) Object.assign(known, example.events[i][5]);
    });
    var named = Object.keys(known).some(function (key) { return key !== "Cookie"; });
    find(".who strong").textContent = named ? example.name : "Unknown visitor";
    find(".who span").textContent = records + (records === 1 ? " record" : " records") + ", 1 profile";
    find(".ids").replaceChildren.apply(find(".ids"), example.ids.map(function (key) {
      var row = make("div");
      row.append(make("dt", key), make("dd", known[key] || "Not known yet", known[key] ? "" : "none"));
      return row;
    }));
    find(".score-label").textContent = example.score;
    find(".score strong").textContent = example.events[index][3];
    find(".gauge i").style.left = example.events[index][3] + "%";
    find(".next").replaceChildren(make("span", "Next step"), " " + example.events[index][4]);
  }

  function open(name) {
    current = name;
    list.replaceChildren.apply(list, examples[name].events.map(function (event, i) {
      var item = make("li"), button = make("button");
      button.type = "button";
      button.append(make("b", event[0]), " ", make("time", event[1]), make("span", event[2]));
      button.addEventListener("click", function () { show(i); });
      item.append(button);
      return item;
    }));
    Array.prototype.forEach.call(tabs.children, function (tab) {
      tab.setAttribute("aria-pressed", String(tab.textContent === name));
    });
    show(examples[name].events.length - 1);
  }

  Object.keys(examples).forEach(function (name) {
    var tab = make("button", name);
    tab.type = "button";
    tab.addEventListener("click", function () { open(name); });
    tabs.append(tab);
  });
  tabs.hidden = false;
  open(current);
})();

// "Review one draft": a line without a source has to go before the draft can be approved.
(function () {
  "use strict";
  var desk = document.getElementById("desk");
  if (!desk) return;
  var approve = document.getElementById("desk-approve"), remove = document.getElementById("desk-remove");
  var reset = document.getElementById("desk-reset"), status = document.getElementById("desk-status");
  var claims = Array.prototype.slice.call(desk.querySelectorAll("[data-claim]"));
  var sources = Array.prototype.slice.call(desk.querySelectorAll("[data-source]"));
  var blocked = status.textContent;

  function select(number) {
    claims.forEach(function (claim) { claim.classList.toggle("active", claim.dataset.claim === number); });
    sources.forEach(function (source) { source.classList.toggle("active", source.dataset.source === number); });
  }
  function setRemoved(removed) {
    claims[2].hidden = removed;
    sources[2].hidden = removed;
    approve.disabled = !removed;
    reset.hidden = !removed;
    status.textContent = removed ? "Every line has a source. Ready for your decision." : blocked;
  }

  claims.forEach(function (claim) {
    claim.addEventListener("click", function (event) { event.preventDefault(); select(claim.dataset.claim); });
  });
  remove.addEventListener("click", function () { select(""); setRemoved(true); approve.focus(); });
  approve.addEventListener("click", function () {
    status.textContent = "Approved. The message goes out in your name.";
    reset.focus();
    approve.disabled = true;
  });
  reset.addEventListener("click", function () { setRemoved(false); select("3"); claims[2].focus(); });

  remove.hidden = false;
  desk.querySelector(".desk-actions").hidden = false;
  select("3");
})();
