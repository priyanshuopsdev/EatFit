// The login, sign-up and details forms.
const Forms = (() => {
  const $ = (id) => document.getElementById(id);
  const go = (view) => { location.hash = view; };

  // Shows each problem under its field and moves to the first one. True when there are none.
  const report = (problems) => {
    let first = null;
    for (const [errorId, field, message] of problems) {
      $(errorId).textContent = message || "";
      if (field.type !== "radio") message ? field.setAttribute("aria-invalid", "true") : field.removeAttribute("aria-invalid");
      if (message && !first) first = field;
    }
    first?.focus();
    return !first;
  };
  // A problem disappears as soon as its field is changed.
  document.addEventListener("input", (e) => {
    const box = e.target.closest("fieldset") || e.target;
    e.target.removeAttribute("aria-invalid");
    const error = box === e.target ? $(e.target.getAttribute("aria-describedby")) : box.querySelector(".error");
    if (error) error.textContent = "";
  });
  // Runs a slow step with its button switched off, and shows what went wrong if it fails.
  const run = async (form, errorId, step) => {
    const button = form.querySelector("[type=submit]");
    if (button.disabled) return;
    const words = button.textContent;
    button.disabled = true;
    button.textContent = "Please wait";
    $(errorId).textContent = "";
    try { await step(); } catch (e) { $(errorId).textContent = e.message; } finally { button.disabled = false; button.textContent = words; }
  };
  const number = (id) => { const v = $(id).value.trim().replace(",", "."); return /^\d+(\.\d+)?$/.test(v) ? Number(v) : NaN; };
  const picked = (name) => document.querySelector(`input[name=${name}]:checked`)?.value;
  const ticked = (name) => [...document.querySelectorAll(`input[name=${name}]:checked`)].map((c) => c.value);
  const within = (n, low, high) => n >= low && n <= high;

  // Login page
  const showTab = (isNew) => {
    $("signup-form").hidden = !isNew;
    $("signin-form").hidden = isNew;
    $("to-login").hidden = !isNew;
    $("to-signup").hidden = isNew;
    $("login-title").textContent = isNew ? "Create your account" : "Welcome back";
  };
  for (const b of document.querySelectorAll("[data-shows]")) b.addEventListener("click", () => {
    const field = $(b.dataset.shows);
    const show = field.type === "password";
    field.type = show ? "text" : "password";
    b.textContent = show ? "Hide" : "Show";
  });

  $("signup-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const phone = $("phone").value.replace(/\D/g, "").replace(/^(0|91)(?=\d{10}$)/, "");
    const email = $("email").value.trim().toLowerCase();
    const password = $("new-password").value;
    const ok = report([
      ["phone-error", $("phone"), /^[6-9]\d{9}$/.test(phone) ? "" : "Enter a 10-digit WhatsApp number"],
      ["email-error", $("email"), /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? "" : "Enter a valid email, like you@example.com"],
      ["new-password-error", $("new-password"), password.length >= 8 ? "" : "Use at least 8 characters"],
    ]);
    if (ok) run(e.target, "signup-error", async () => {
      await Accounts.create({ phone, email, password });
      e.target.reset();
      go("details");
    });
  });

  $("signin-form").addEventListener("submit", (e) => {
    e.preventDefault();
    run(e.target, "signin-error", async () => {
      if (!$("who").value.trim() || !$("password").value) throw new Error("Enter your email or number, and your password.");
      await Accounts.login($("who").value, $("password").value);
      e.target.reset();
      go(Accounts.current()?.details ? "welcome" : "details");
    });
  });

  // Details page
  const showUnit = () => {
    const feet = $("height-unit").value === "ft";
    $("height-ft").hidden = !feet;
    $("height-cm").hidden = feet;
  };
  $("height-unit").addEventListener("change", showUnit);
  for (const r of document.querySelectorAll("input[name=food]")) r.addEventListener("change", () => { document.body.dataset.category = r.value; });

  // A target weight only makes sense for gaining or losing.
  const showTarget = () => { $("target-box").hidden = !["gain", "lose"].includes(picked("goal")); };
  for (const r of document.querySelectorAll("input[name=goal]")) r.addEventListener("change", showTarget);
  // The pregnancy choice isn't shown to men.
  const showPregnant = () => {
    const male = picked("sex") === "male";
    if (male) $("health-pregnant").checked = false;
    $("health-pregnant").closest("label").hidden = male;
  };
  for (const r of document.querySelectorAll("input[name=sex]")) r.addEventListener("change", showPregnant);
  const targetProblem = (d) => {
    if (d.targetKg === null) return "";
    if (!within(d.targetKg, 25, 300)) return "Enter a weight in kg, or leave it empty";
    if (d.goal === "gain" && d.targetKg <= d.weightKg) return "To gain, this should be more than your weight now";
    if (d.goal === "lose" && d.targetKg >= d.weightKg) return "To lose, this should be less than your weight now";
    if (d.goal === "lose" && d.targetKg < 18.5 * (d.heightCm / 100) ** 2) return "That's below the healthy range for your height. Try a higher weight";
    return "";
  };

  const heightCm = () => {
    if ($("height-unit").value === "cm") return number("cm");
    const inches = $("inches").value.trim() ? number("inches") : 0;
    return inches < 12 ? Math.round((number("feet") * 12 + inches) * 2.54) : NaN;
  };

  $("details-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const d = {
      name: $("name").value.trim(), age: number("age"), sex: picked("sex"), weightKg: number("weight"), heightCm: heightCm(),
      food: picked("food"), goal: picked("goal"), sleep: $("sleep").value, wake: $("wake").value, profession: $("job").value.trim(),
      targetKg: $("target-box").hidden || !$("target").value.trim() ? null : number("target"),
      activity: picked("activity"), allergies: ticked("allergy"), health: ticked("health"),
    };
    const ok = report([
      ["name-error", $("name"), d.name ? "" : "Enter your name"],
      ["sex-error", $("sex-male"), d.sex ? "" : "Choose one"],
      ["age-error", $("age"), Number.isInteger(d.age) && within(d.age, 18, 100) ? "" : d.age < 18 ? "EatFit is for people aged 18 and above" : "Enter your age, like 28"],
      ["weight-error", $("weight"), within(d.weightKg, 25, 300) ? "" : "Enter your weight in kg, like 65"],
      ["height-error", $("height-unit").value === "cm" ? $("cm") : $("feet"), within(d.heightCm, 100, 250) ? "" : $("height-unit").value === "cm" ? "Enter your height in cm, like 170" : "Enter feet and inches, like 5 and 7"],
      ["goal-error", $("goal-gain"), d.goal ? "" : "Choose your goal"],
      ["target-error", $("target"), targetProblem(d)],
      ["times-error", d.sleep ? $("wake") : $("sleep"), !d.sleep || !d.wake ? "Enter both times" : d.sleep === d.wake ? "These two times can't be the same" : ""],
      ["job-error", $("job"), d.profession ? "" : "Enter your profession"],
      ["activity-error", $("activity-low"), d.activity ? "" : "Choose one"],
      ["food-error", $("food-veg"), d.food ? "" : "Choose veg or non-veg"],
    ]);
    if (ok) run(e.target, "details-error", async () => {
      const isNew = !Accounts.current().details;
      Accounts.saveDetails(d);
      draftOf = null;
      go(isNew ? "welcome" : "account");
    });
  });

  let draftOf = null; // whose unsaved details are in the form
  const clear = () => {
    $("details-form").reset();
    for (const e of document.querySelectorAll("#details-form .error")) e.textContent = "";
    for (const e of document.querySelectorAll("#details-form [aria-invalid]")) e.removeAttribute("aria-invalid");
    showUnit(); showTarget(); showPregnant();
  };
  // Puts saved details back in the form for editing.
  const fill = (d) => {
    for (const [id, v] of Object.entries({ name: d.name, age: d.age, target: d.targetKg ?? "", weight: d.weightKg, cm: d.heightCm, sleep: d.sleep, wake: d.wake, job: d.profession })) $(id).value = v ?? "";
    $("height-unit").value = "cm";
    showUnit();
    const chosen = [`sex-${d.sex}`, `food-${d.food}`, `goal-${d.goal}`, `activity-${d.activity}`, ...(d.allergies || []).map((a) => `allergy-${a}`), ...(d.health || []).map((h) => `health-${h}`)];
    for (const box of document.querySelectorAll("#details-form [type=radio], #details-form [type=checkbox]")) box.checked = chosen.includes(box.id);
    showTarget();
    showPregnant();
  };

  return {
    showTab,
    food: () => picked("food"),
    // Opens the details form. Anything this person typed before going back is still there.
    open({ email, details }) {
      if (draftOf === email) return;
      clear();
      if (details) fill(details);
      draftOf = email;
    },
    clear() { clear(); draftOf = null; },
  };
})();
