// Daily planning, weekly planning and choosing a meal.
// Both kinds of planning save to the same dates, so today's meals also show in the week.
const Planner = (() => {
  const $ = (id) => document.getElementById(id);
  const TIMES = ["breakfast", "lunch", "dinner"];
  // Which ingredients matter for each allergy on the details form.
  const ALLERGENS = {
    milk: ["milk", ["curd", "milk", "paneer", "ghee"]],
    wheat: ["wheat", ["atta", "suji", "dalia", "bread"]],
    peanut: ["peanuts", ["peanut"]],
    nuts: ["cashews", ["cashew"]],
    soya: ["soya", ["soya"]],
    egg: ["eggs", ["egg", "eggwhite"]],
    fish: ["fish", ["rohu", "bangda", "pomfret"]],
    prawns: ["prawns", ["prawns"]],
  };
  let user = null;
  let week = 0; // 0 is this week, 1 is next week
  let category = null; // the tab open while choosing
  let picking = null; // { date, time }
  let from = null; // the page to go back to after choosing
  let previous = null; // the page shown just before this one

  // Dates are kept as "2026-12-30", in the visitor's own time zone.
  const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const fromKey = (k) => { const [y, m, d] = k.split("-").map(Number); return new Date(y, m - 1, d); };
  const words = (d) => d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
  const sunday = (n) => { const now = new Date(); return addDays(now, n * 7 - now.getDay()); };

  const mealOf = (date, time) => MEALS.find((m) => m.id === user.plans?.[date]?.[time]);
  const allergens = (meal) => user.details.allergies.filter((a) => ALLERGENS[a][1].some((k) => meal.ingredients[k])).map((a) => ALLERGENS[a][0]);
  // Why a meal doesn't suit this person, or "" if it does.
  const problem = (meal) => {
    const found = allergens(meal);
    if (found.length) return `Contains ${found.join(" and ")}, which you're allergic to`;
    return user.details.food === "veg" && meal.category === "nonveg" ? "This is a non-veg meal" : "";
  };

  const icon = (time) => `<svg class="icon" aria-hidden="true"><use href="#i-${time}"/></svg>`;
  // The veg and non-veg marks that Indian food packets carry.
  const mark = (meal) => `<i class="food ${meal.category}" role="img" aria-label="${meal.category === "veg" ? "Veg" : "Non-veg"}"></i>`;
  const slot = (date, time, past) => {
    const meal = mealOf(date, time);
    const at = `data-date="${date}" data-time="${time}"`;
    if (!meal) return `<div class="slot"><h3>${icon(time)}${time}</h3>${past ? "<p>Nothing chosen</p>" : `<div class="empty">${icon(time)}</div><a class="button plain" href="#pick-${date}-${time}">Choose ${time}</a>`}</div>`;
    const bad = past ? "" : problem(meal);
    return `<div class="slot">
      <h3>${icon(time)}${time}</h3>
      <img src="${meal.image}" alt="" width="1000" height="750" loading="lazy">
      <p>${mark(meal)}<strong>${meal.name}</strong></p>
      <p>${macrosOf(meal).calories} kcal, ${macrosOf(meal).protein}g protein</p>
      ${bad ? `<p class="warning">${bad}. Please change it.</p>` : ""}
      ${past ? "" : `<p class="links"><a href="#pick-${date}-${time}" aria-label="Change ${time}">Change</a><button type="button" ${at} aria-label="Remove ${time}">Remove</button></p>`}
    </div>`;
  };
  const total = (date) => {
    const meals = TIMES.map((t) => mealOf(date, t)).filter(Boolean);
    if (!meals.length) return "";
    const sum = (what) => meals.reduce((n, m) => n + macrosOf(m)[what], 0);
    return `<p class="total">${meals.length} of 3 meals chosen: ${sum("calories").toLocaleString("en-IN")} kcal, ${sum("protein")}g protein, ${sum("carbs")}g carbs, ${sum("fat")}g fat</p>`;
  };
  const slots = (date, past) => `<div class="slots">${TIMES.map((t) => slot(date, t, past)).join("")}</div>${total(date)}`;

  const drawDay = () => {
    from = "daily";
    const now = new Date();
    $("today").textContent = words(now);
    $("day").innerHTML = slots(key(now), false);
  };

  const drawWeek = () => {
    from = "weekly";
    const today = key(new Date());
    const days = [0, 1, 2, 3, 4, 5, 6].map((n) => addDays(sunday(week), n));
    for (const b of document.querySelectorAll("#weeks button")) b.setAttribute("aria-pressed", Number(b.dataset.week) === week);
    const chosen = days.reduce((n, d) => n + TIMES.filter((t) => mealOf(key(d), t)).length, 0);
    $("week-status").textContent = `${chosen} of 21 meals chosen. Your choices save by themselves.`;
    $("week").innerHTML = days.map((d) => {
      const date = key(d), past = date < today;
      return `<section class="day${past ? " past" : date === today ? " today" : ""}" id="day-${date}"><h2>${words(d)}${date === today ? " (today)" : past ? " (over)" : ""}</h2>${past && !TIMES.some((t) => mealOf(date, t)) ? "<p>Nothing chosen</p>" : slots(date, past)}</section>`;
    }).join("");
  };

  const card = (meal) => {
    const m = macrosOf(meal);
    const bad = problem(meal);
    const chosen = mealOf(picking.date, picking.time) === meal;
    const figures = [["kcal", m.calories], ["Protein", m.protein + "g"], ["Carbs", m.carbs + "g"], ["Fat", m.fat + "g"], ["Fibre", m.fibre + "g"]];
    const inside = Object.keys(meal.ingredients).map((k) => FOODS[k][0].split(/,| \(/)[0].toLowerCase()).join(", ");
    return `<li>
      <img src="${meal.image}" alt="" width="1000" height="750" loading="lazy">
      <div class="info">
        <h3>${mark(meal)}${meal.name}</h3>
        <p>${meal.description}</p>
        <p class="serving">${meal.serving}</p>
        <dl>${figures.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl>
        <details><summary>What's inside</summary><p>Made with ${inside}.</p></details>
        ${bad ? `<p class="warning">${bad}</p>` : `<button class="button" type="button" data-meal="${meal.id}" aria-label="${chosen ? "Keep" : "Choose"} ${meal.name}">${chosen ? "Chosen" : "Choose"}</button>`}
      </div>
    </li>`;
  };
  const drawPick = () => {
    const { date, time } = picking;
    document.body.dataset.category = category;
    $("pick-title").textContent = `Choose your ${time}`;
    $("pick-date").textContent = words(fromKey(date));
    $("pick-back").href = `#${from}`;
    $("categories").hidden = user.details.food === "veg";
    for (const b of document.querySelectorAll("#categories button")) b.setAttribute("aria-pressed", b.dataset.category === category);
    // Meals that don't suit the person go last.
    const meals = MEALS.filter((m) => m.category === category && m.mealtime === time);
    $("none").hidden = meals.some((m) => !problem(m));
    $("meals").innerHTML = [...meals.filter((m) => !problem(m)), ...meals.filter(problem)].map(card).join("");
  };

  // Saves a choice, and says so if the browser won't allow it.
  const save = (date, time, mealId) => {
    try { Accounts.saveMeal(date, time, mealId); user = Accounts.current(); return true; }
    catch (e) { $("notice").textContent = e.message; return false; }
  };
  const remove = (e) => {
    const { date, time } = e.target.dataset;
    if (!date || !save(date, time, null)) return;
    from === "daily" ? drawDay() : drawWeek();
    document.querySelector(`[href="#pick-${date}-${time}"]`)?.focus();
  };
  $("day").addEventListener("click", remove);
  $("week").addEventListener("click", remove);
  $("weeks").addEventListener("click", (e) => { if (e.target.dataset.week) { week = Number(e.target.dataset.week); drawWeek(); } });
  $("categories").addEventListener("click", (e) => { if (e.target.dataset.category) { category = e.target.dataset.category; drawPick(); } });
  $("meals").addEventListener("click", (e) => {
    if (e.target.dataset.meal && save(picking.date, picking.time, e.target.dataset.meal)) previous === from ? history.back() : location.replace(`#${from}`);
  });

  // "pick-2026-12-30-lunch" chooses lunch for that date, from today to the end of next week.
  const parse = (hash) => {
    const [, date, time] = hash.match(/^pick-(\d{4}-\d\d-\d\d)-(breakfast|lunch|dinner)$/) || [];
    return date && key(fromKey(date)) === date && date >= key(new Date()) && date <= key(addDays(sunday(1), 6)) ? { date, time } : null;
  };

  return {
    parse,
    show(view, hash, account) {
      user = account;
      $("notice").textContent = "";
      if (view !== "pick") previous = view;
      if (view === "daily") drawDay();
      if (view === "weekly") {
        const last = picking && from === "weekly" ? picking.date : null;
        if (last) week = last > key(addDays(sunday(0), 6)) ? 1 : 0;
        drawWeek();
        picking = null;
        return last && `day-${last}`; // the day to scroll back to
      }
      if (view !== "pick") picking = null;
      else {
        const now = parse(hash);
        if (picking?.date === now.date && picking.time === now.time) return drawPick(); // same page, so keep the open tab
        picking = now;
        from ??= picking.date === key(new Date()) ? "daily" : "weekly";
        category = mealOf(picking.date, picking.time)?.category || user.details.food;
        if (user.details.food === "veg") category = "veg";
        drawPick();
      }
    },
    forget() { week = 0; picking = null; from = null; previous = null; },
  };
})();
