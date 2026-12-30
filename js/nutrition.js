// Works out the macros of a meal from its ingredients.
// Energy per gram, as in the Indian food tables: protein 4, carbs 4, fat 9, fibre 2.
function macrosOf(meal) {
  const t = { protein: 0, carbs: 0, fat: 0, fibre: 0 };
  for (const [key, grams] of Object.entries(meal.ingredients)) {
    const [, protein, carbs, fat, fibre] = FOODS[key];
    t.protein += (protein * grams) / 100;
    t.carbs += (carbs * grams) / 100;
    t.fat += (fat * grams) / 100;
    t.fibre += (fibre * grams) / 100;
  }
  t.calories = t.protein * 4 + t.carbs * 4 + t.fat * 9 + t.fibre * 2;
  for (const k in t) t[k] = Math.round(t[k]);
  return t;
}
