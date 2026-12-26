// Layout-check fixture. Taste words and pairing lines are layout samples written for the check. Meals and numbers come from the owner's Gemini file (docs/foundation): [S] CURATED_MEALS
// "pahadi-paneer", [P] MEALS_DB "ind-3" and "exp-1", [S] DELIVERY_DISHES "andhra-biryani". Item grams are placeholders
// for the layout check only (the Gemini files do not give them); the read line says so on screen. Never served to clients.
const z = { deltaKcal: 0, deltaProtein: 0, deltaCarbs: 0, deltaFats: 0, deltaFiber: 0 };
exports.meals = {
  status: "ok",
  refer_reason: "none",
  read: "Layout sample from your Gemini file, not AI output. Item grams are placeholders.",
  meals: [
    { title: "Charred Pahadi Paneer Tikka & Foxtail Millet Khichdi", subtitle: "With jakhiya seeds, sauteed palak and a walnut-mint chutney", cuisine: "North Indian mountain", prepMinutes: 18,
      items: [{ food: "Charred paneer tikka", grams: 150, group: "protein", contains: ["dairy"] }, { food: "Foxtail millet khichdi", grams: 200, group: "carbs", contains: ["grain"] },
              { food: "Sauteed palak with garlic", grams: 120, group: "greens", contains: ["onion_garlic"] }, { food: "Walnut-mint chutney", grams: 30, group: "fats", contains: ["nuts"] }],
      contains: ["dairy", "grain", "onion_garlic", "nuts"],
      grain: { food: "Foxtail millet khichdi", made_of: "foxtail millet", grams: 200 },
      kcal: 560, protein: 38, carbs: 44, fats: 23, fiber: 14,
      why: [{ pair: "Palak + a squeeze of lemon", effect: "The lemon helps the body take up the iron in the palak." },
            { pair: "Turmeric + black pepper", effect: "Pepper helps the body take up the turmeric in the marinade." },
            { pair: "Tea or coffee, an hour later", effect: "Taken with the meal, they hold back the iron." }],
      taste: ["smoky", "garlicky", "fresh"],
      swaps: { protein: [{ food: "Malai paneer tikka", grams: 150, contains: ["dairy"], ...z }, { food: "Tandoori chicken tikka", grams: 160, contains: ["meat", "dairy"], ...z, deltaKcal: -35, deltaProtein: 12 },
                         { food: "Sprouted moong and tofu bhurji", grams: 180, contains: ["soya", "onion_garlic"], ...z, deltaKcal: -60, deltaProtein: -4 }],
               base: [{ food: "Foxtail millet khichdi", made_of: "foxtail millet", grams: 200, contains: ["grain"], ...z }, { food: "Hand-pounded brown basmati", made_of: "brown rice", grams: 180, contains: ["grain"], ...z, deltaFiber: -4 }, { food: "Mashed cauliflower and green peas", made_of: "cauliflower", grams: 200, contains: ["plain"], ...z, deltaFiber: 1 }] },
      alchemy: {
        protein: { titleSuffix: "+ Hung-curd and hemp-seed crust", note: "Paneer marinated in thick hung curd, with 2 tablespoons of hemp seeds.", minutes: 18, grain_grams_after: 200, add_item: "Hung curd", add_grams: 60, contains: ["dairy"], deltaKcal: 80, deltaProtein: 15, deltaCarbs: 1, deltaFats: 2, deltaFiber: 2 },
        glucose: { titleSuffix: "(Sprouted moong and millet)", note: "More sprouted green moong in the khichdi, less millet, so the starch drops.", minutes: 20, grain_grams_after: 160, add_item: "Sprouted green moong", add_grams: 50, contains: ["plain"], deltaKcal: -45, deltaProtein: 4, deltaCarbs: -16, deltaFats: 0, deltaFiber: 6 },
        express: { titleSuffix: "(10-minute air-fryer bowl)", note: "Air-fried paneer cubes over quick pressure-cooked millet.", minutes: 10, grain_grams_after: 200, add_item: "", add_grams: 0, cut_item: "Walnut-mint chutney", cut_grams_after: 0, contains: ["plain"], deltaKcal: -30, deltaProtein: 0, deltaCarbs: 0, deltaFats: -3, deltaFiber: 0 },
        gut: { titleSuffix: "(Soft chhena, ginger and ajwain)", note: "Fresh soft chhena with roasted ajwain and grated ginger, milder on spice.", minutes: 18, grain_grams_after: 200, add_item: "Fresh chhena", add_grams: 50, cut_item: "Sauteed palak with garlic", cut_grams_after: 60, contains: ["dairy"], deltaKcal: -25, deltaProtein: 0, deltaCarbs: -3, deltaFats: -2, deltaFiber: 2 } } },
    { title: "Smoky Kala Chana & Sweet Potato Chaat Bowl", subtitle: "Hung-curd drizzle, pomegranate and pumpkin seeds", cuisine: "Street-style Indian", prepMinutes: 12,
      items: [{ food: "Sprouted black chickpeas", grams: 150, group: "protein", contains: ["plain"] }, { food: "Roasted sweet potato", grams: 150, group: "carbs", contains: ["root_veg"] },
              { food: "Hung curd drizzle", grams: 60, group: "protein", contains: ["dairy"] }, { food: "Cucumber and pomegranate with onion", grams: 100, group: "greens", contains: ["onion_garlic"] }, { food: "Pumpkin seeds", grams: 10, group: "fats", contains: ["plain"] }],
      contains: ["root_veg", "dairy", "onion_garlic"],
      grain: { food: "", made_of: "", grams: 0 },
      kcal: 490, protein: 28, carbs: 56, fats: 14, fiber: 16,
      why: [{ pair: "Kala chana + pomegranate and lemon", effect: "Both help the body take up the iron in the chana." }], taste: ["tangy", "crunchy", "sweet"],
      swaps: { protein: [], base: [] }, alchemy: {} },
    { title: "10-Min Miso Glazed Tofu & Buckwheat Soba", subtitle: "Sesame, bok choy and a little chilli crisp", cuisine: "High-protein express", prepMinutes: 10,
      items: [{ food: "Miso glazed tofu", grams: 150, group: "protein", contains: ["soya"] }, { food: "Buckwheat soba", grams: 160, group: "carbs", contains: ["grain", "wheat"] }, { food: "Bok choy and edamame", grams: 120, group: "greens", contains: ["soya"] }],
      contains: ["soya", "grain", "wheat", "onion_garlic"],
      grain: { food: "Buckwheat soba", made_of: "buckwheat", grams: 160 },
      kcal: 510, protein: 38, carbs: 51, fats: 16, fiber: 14, why: [], taste: ["savoury", "nutty", "light"], swaps: { protein: [], base: [] }, alchemy: {} },
  ],
};
exports.rescue = {
  status: "ok",
  refer_reason: "none",
  dish: { name: "Hyderabadi veg biryani", portion: "1 handi, about 650 g", kcal: 1120, protein: 32, carbs: 128, fats: 52, fiber: 8, contains: ["grain", "dairy", "onion_garlic", "root_veg", "nuts"],
    warning: "Heavy on rice and ghee", breakdown: "Layout sample from your Gemini file, not AI output. Polished rice and rendered fat make this a heavy plate." },
  hacks: [
    { title: "Eat 150 g cucumber-pudina raita first", kind: "sequence", contains: ["dairy"], deltaKcal: 65, deltaProtein: 6, deltaCarbs: 4, deltaFats: 2, deltaFiber: 3 },
    { title: "Set aside a third of the rice, keep all the mutton", kind: "portion", contains: ["grain", "meat"], deltaKcal: -310, deltaProtein: 0, deltaCarbs: -46, deltaFats: -11, deltaFiber: 0 },
    { title: "Pre-meal 5 g psyllium husk in lemon water", kind: "sequence", contains: ["supplement"], deltaKcal: 15, deltaProtein: 0, deltaCarbs: 1, deltaFats: 0, deltaFiber: 5 },
    { title: "A brisk 15-minute walk after the meal", kind: "move", contains: [], deltaKcal: 0, deltaProtein: 0, deltaCarbs: 0, deltaFats: 0, deltaFiber: 0 },
  ],
};
exports.log = { status: "ok", refer_reason: "none", title: "Aloo paratha with curd", items: [{ food: "Aloo paratha", grams: 240, group: "carbs" }, { food: "Curd", grams: 100, group: "protein" }],
  kcal: 640, protein: 17, carbs: 84, fats: 26, fiber: 8, assumed: "Layout sample, not AI output: 2 medium parathas and 100 g of curd." };
