// Shows one page at a time, chosen by the address: such as #login, #plans or #weekly.
{
  const $ = (id) => document.getElementById(id);
  const GOALS = { gain: "Gain weight, build muscle", lose: "Lose weight, keep muscle", maintain: "Maintain weight" };
  const ACTIVITY = { low: "Mostly sitting", light: "Lightly active", medium: "Active", high: "Very active" };
  // The words shown beside the ticked boxes on the form.
  const labels = (name, values) => values.map((v) => $(`${name}-${v}`).closest("label").textContent.trim()).join(", ") || "None";
  const clock = (t) => { const [h, m] = t.split(":"); return `${h % 12 || 12}:${m} ${h < 12 ? "am" : "pm"}`; };
  let last = null;

  const showAccount = ({ phone, email, details: d }) => {
    $("hello").textContent = `You're all set, ${d.name}`;
    const rows = [
      ["WhatsApp", `+91 ${phone}`], ["Email", email], ["Age", d.age], ["Male or female", d.sex === "male" ? "Male" : "Female"],
      ["Weight", `${d.weightKg} kg`], ["Height", `${d.heightCm} cm`],
      ["Goal", GOALS[d.goal]], ...(d.targetKg ? [["Target weight", `${d.targetKg} kg`]] : []), ["Sleep", `${clock(d.sleep)} to ${clock(d.wake)}`], ["Profession", d.profession], ["Activity", ACTIVITY[d.activity]],
      ["Food", d.food === "veg" ? "Veg" : "Non-veg"], ["Allergies", labels("allergy", d.allergies)], ["Health", labels("health", d.health)],
    ];
    $("summary").replaceChildren(...rows.map(([k, v]) => {
      const row = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd");
      dt.textContent = k; dd.textContent = v; row.append(dt, dd);
      return row;
    }));
  };

  const INSIDE = ["welcome", "plans", "daily", "weekly", "account", "details"];

  const show = () => {
    const hash = location.hash.slice(1);
    const user = Accounts.current();
    let view;
    if (!user) {
      view = ["signup", "login"].includes(hash) || INSIDE.includes(hash) || hash.startsWith("pick-") ? "login" : "home";
      Forms.showTab(hash === "signup");
    } else if (!user.details) view = "details";
    else if (Planner.parse(hash)) view = "pick";
    else view = INSIDE.includes(hash) ? hash : "plans";

    document.body.dataset.category = user?.details?.food || "veg";
    const day = user?.details && Planner.show(view, hash, user);
    if (view === "welcome") $("thanks").textContent = `Thank you for choosing us, ${user.details.name}!`;
    if (view === "account") showAccount(user);
    if (view === "details") {
      if (last !== "details") Forms.open(user);
      document.body.dataset.category = Forms.food() || "veg";
      $("details-back").href = user.details ? "#account" : "#home";
    }

    for (const s of document.querySelectorAll("[data-view]")) s.hidden = s.dataset.view !== view;
    document.body.dataset.page = view;
    $("backdrop").hidden = !["home", "login", "welcome", "plans"].includes(view);
    $("bar").hidden = !user?.details || view === "welcome";
    $("foot").hidden = !["daily", "weekly", "pick"].includes(view);
    if (last !== null && last !== view) {
      scrollTo(0, 0);
      document.querySelector(`[data-view=${view}] h1[tabindex]`)?.focus({ preventScroll: true }); // so screen readers announce the new page
      if (day) $(day)?.scrollIntoView();
    }
    last = view;
  };

  for (const b of document.querySelectorAll("[data-logout]")) b.addEventListener("click", () => { Accounts.logout(); Forms.clear(); Planner.forget(); location.hash = "home"; });
  // Before the details are finished there is no page behind this one, so Back returns to the first page.
  // The account is kept, and logging in again carries on from here.
  $("details-back").addEventListener("click", () => { if (!Accounts.current()?.details) Accounts.logout(); });
  addEventListener("hashchange", show);
  // Another tab may have changed the plan, or a new day may have started, while this page was in the background.
  document.addEventListener("visibilitychange", () => { if (!document.hidden && last !== "details" && last !== "login") show(); });
  show();
}
