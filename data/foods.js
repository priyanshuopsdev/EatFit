// Nutrition of every ingredient used in the menu.
// Per 100 g, raw and edible: [name, protein g, carbs g, fat g, fibre g]. Carbs do not include fibre.
// Source: Indian Food Composition Tables 2017 (National Institute of Nutrition).
// Marked * = not in those tables or unusual there, so taken from USDA figures or typical Indian packs.
const FOODS = {
  rice: ["Rice", 7.94, 78.24, 0.52, 2.81],
  poha: ["Poha (rice flakes)", 7.44, 76.75, 1.14, 3.46],
  atta: ["Whole wheat atta", 10.57, 64.17, 1.53, 11.36],
  suji: ["Suji (rava)", 11.38, 68.43, 0.74, 9.72],
  dalia: ["Dalia (broken wheat)", 10.84, 69.06, 1.45, 8.81],
  bajra: ["Bajra flour", 10.96, 61.78, 5.43, 11.49],
  jowar: ["Jowar flour", 9.97, 67.68, 1.73, 10.22],
  ragi: ["Ragi flour", 7.16, 66.82, 1.92, 11.18],
  bread: ["Whole wheat bread", 12.45, 36.7, 3.5, 6], // *
  besan: ["Besan", 21.55, 46.72, 5.31, 15.15],
  chanadal: ["Chana dal", 21.55, 46.72, 5.31, 15.15],
  kalachana: ["Kala chana, dry", 18.77, 39.56, 5.11, 25.22],
  urad: ["Urad dal", 23.06, 51, 1.69, 11.93],
  uradwhole: ["Whole black urad", 21.97, 43.99, 1.58, 20.41],
  moongdal: ["Moong dal", 23.88, 52.59, 1.35, 9.37],
  kabuli: ["Chickpeas, dry", 20.47, 50.75, 6.04, 12.2], // *
  orange: ["Orange juice", 0.7, 7.92, 0.13, 1.29],
  moong: ["Whole moong, dry", 22.53, 46.13, 1.14, 17.04],
  masoor: ["Masoor dal", 24.35, 52.53, 0.75, 10.43],
  toor: ["Toor dal", 21.7, 55.23, 1.56, 9.06],
  rajma: ["Rajma, dry", 19.91, 48.61, 1.77, 16.57],
  soya: ["Soya chunks, dry", 52, 20, 0.5, 13], // *
  peas: ["Green peas", 7.25, 11.88, 0.13, 6.32],
  palak: ["Palak (spinach)", 2.14, 2.05, 0.64, 2.38],
  methi: ["Methi leaves", 3.68, 2.17, 0.83, 4.9],
  gobi: ["Cauliflower", 2.15, 2.03, 0.44, 3.71],
  cabbage: ["Cabbage", 1.36, 3.25, 0.12, 2.76],
  bhindi: ["Bhindi", 2.08, 3.62, 0.22, 4.08],
  lauki: ["Lauki", 0.53, 1.68, 0.13, 2.12],
  baingan: ["Baingan", 1.48, 3.52, 0.32, 3.98],
  beans: ["French beans", 2.12, 2.63, 0.19, 4.18],
  drumstick: ["Drumstick", 2.62, 3.76, 0.12, 6.83],
  capsicum: ["Capsicum", 1.11, 1.84, 0.34, 2.06],
  carrot: ["Carrot", 0.95, 5.55, 0.47, 4.18],
  potato: ["Potato", 1.54, 14.89, 0.23, 1.71],
  onion: ["Onion", 1.5, 9.56, 0.24, 2.45],
  tomato: ["Tomato", 0.76, 3.2, 0.25, 1.58],
  cucumber: ["Cucumber", 0.83, 2.82, 0.18, 2.13],
  banana: ["Banana", 1.23, 23.63, 0.33, 1.94],
  coconut: ["Fresh coconut", 3.84, 6.3, 41.38, 10.42],
  peanut: ["Peanuts", 23.65, 17.27, 39.63, 10.38],
  cashew: ["Cashews", 18.78, 25.46, 45.2, 3.86],
  curd: ["Curd", 3.5, 4.5, 3.5, 0], // *
  milk: ["Cow milk", 3.26, 4.94, 4.48, 0],
  paneer: ["Paneer", 18.86, 12.41, 14.78, 0],
  oil: ["Cooking oil", 0, 0, 100, 0],
  ghee: ["Ghee", 0, 0, 100, 0],
  egg: ["Eggs", 13.28, 0, 9.15, 0],
  eggwhite: ["Egg whites", 10.84, 0, 0.06, 0],
  breast: ["Chicken breast, boneless", 22.5, 0, 2.6, 0], // *
  chicken: ["Chicken, skinless (weight without bone)", 21.39, 0, 3.08, 0], // *
  mutton: ["Mutton (weight without bone)", 22.07, 0, 7.94, 0],
  rohu: ["Rohu fish", 19.71, 0, 2.39, 0],
  bangda: ["Bangda (mackerel)", 21.51, 0, 1.53, 0],
  pomfret: ["Pomfret", 19.02, 0, 5.12, 0],
  prawns: ["Prawns, cleaned", 19.24, 0, 0.52, 0],
};
