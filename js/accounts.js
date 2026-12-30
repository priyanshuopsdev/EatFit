// Accounts, kept in this browser only. When EatFit gets a server, only this file has to change.
// Passwords are never stored: just a salted PBKDF2 hash of them.
const Accounts = (() => {
  const KEY = "eatfit.accounts";
  const SESSION = "eatfit.session";
  const read = () => { try { const list = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(list) ? list : []; } catch { return []; } };
  const write = (list) => {
    try { localStorage.setItem(KEY, JSON.stringify(list)); }
    catch { throw new Error("This browser isn't letting us save. Turn off private browsing and try again."); }
  };
  const session = (email) => {
    try { email ? localStorage.setItem(SESSION, email) : localStorage.removeItem(SESSION); } catch {}
  };
  const hex = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  const hash = async (password, salt) => {
    if (!globalThis.crypto?.subtle) throw new Error("Passwords need a secure (https) page. Open EatFit from its web link.");
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(salt), iterations: 600000 }, key, 256);
    return hex(new Uint8Array(bits));
  };

  return {
    current() {
      try { const email = localStorage.getItem(SESSION); return read().find((a) => a.email === email) || null; } catch { return null; }
    },
    async create({ phone, email, password }) {
      if (read().some((a) => a.email === email || a.phone === phone)) throw new Error("You already have an account with this email or number. Please log in instead.");
      const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
      const account = { phone, email, salt, hash: await hash(password, salt), details: null };
      write([...read(), account]);
      session(email);
    },
    async login(who, password) {
      const digits = who.replace(/\D/g, "").slice(-10);
      const account = read().find((a) => a.email === who.trim().toLowerCase() || (digits.length === 10 && !who.includes("@") && a.phone === digits));
      if (!account || (await hash(password, account.salt)) !== account.hash) throw new Error("That email or number and password don't match an account in this browser.");
      session(account.email);
    },
    saveDetails(details) {
      const email = this.current()?.email;
      write(read().map((a) => (a.email === email ? { ...a, details } : a)));
    },
    // Remembers a meal for one date and mealtime. An empty mealId removes it.
    saveMeal(date, time, mealId) {
      const { email, plans = {} } = this.current();
      const day = { ...plans[date], [time]: mealId };
      if (!mealId) delete day[time];
      write(read().map((a) => (a.email === email ? { ...a, plans: { ...plans, [date]: day } } : a)));
    },
    logout() { session(null); },
  };
})();
