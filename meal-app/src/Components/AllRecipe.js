const MEAL_SERVING_DATA = {
  Breakfast: {
    "Tapsilog": 300,
    "Tocilog": 300,
    "Longsilog": 300,
    "Corned Beef Silog": 300,
    "Hotdog Silog": 300,
    "Tortang Talong": 180,
    "Pandesal with Egg": 150,
    "Arroz Caldo": 350,
    "Champorado": 300,
    "Pancakes": 200,
    "Lugaw": 300,
    "Egg Sandwich": 160,
    "Garlic Fried Rice with Egg": 250,
    "Puto and Boiled Egg": 180,
    "Banana Cue": 120,
    "Pandesal with Peanut Butter": 130,
    "Ginisang Sardinas with Rice": 300,
    "Omelette with Tomato": 180,
    "Sweet Potato and Egg": 250,
    "Pancit Canton with Egg": 300
  },

  Lunch: {
    "Chicken Adobo": 350,
    "Pork Adobo": 350,
    "Sinigang na Baboy": 400,
    "Tinolang Manok": 400,
    "Pork Menudo": 350,
    "Chicken Afritada": 350,
    "Pork Sinigang": 400,
    "Ginisang Monggo": 300,
    "Pork Giniling": 350,
    "Bicol Express": 300,
    "Pork Sisig": 300,
    "Paksiw na Isda": 300,
    "Fried Fish with Rice": 300,
    "Chicken Curry": 350,
    "Pork Nilaga": 400,
    "Chopsuey": 250,
    "Pinakbet": 250,
    "Pork BBQ with Rice": 300,
    "Beef Mechado": 350,
    "Tortang Giniling": 250
  },

  Snack: {
    "Banana Cue": 120,
    "Turon": 100,
    "Maruya": 120,
    "Pancit Canton Snack": 250,
    "Puto": 120,
    "Kutsinta": 100,
    "Palitaw": 120,
    "Kamote Cue": 150,
    "Ginataang Bilo-Bilo": 300,
    "Mais con Yelo": 250,
    "Halo-Halo": 300,
    "Fish Balls": 120,
    "Kwek-Kwek": 150,
    "Lumpiang Gulay": 120,
    "Camote Fries": 150,
    "Banana Fritters": 120,
    "Boiled Corn": 150,
    "Pandesal Pizza": 150,
    "Cheese Sandwich": 150,
    "Fruit Salad": 250
  },

  Dinner: {
    "Fried Chicken": 250,
    "Chicken Tinola": 400,
    "Pork Sinigang": 400,
    "Ginisang Sayote": 230,
    "Pork Paksiw": 300,
    "Beef Nilaga": 400,
    "Tortang Talong": 180,
    "Ginisang Pechay": 200,
    "Pork BBQ": 200,
    "Chicken Afritada": 300,
    "Ginisang Togue": 250,
    "Sardinas with Misua": 300,
    "Pork Giniling": 300,
    "Grilled Fish": 200,
    "Ginisang Ampalaya": 230,
    "Pork Menudo": 350,
    "Chicken Curry": 300,
    "Pinakbet": 250,
    "Pancit Bihon": 250,
    "Tofu and Vegetable Stir Fry": 250
  }
};

export function getMealServingWeight(mealName, mealType) {
  const categoryWeights = MEAL_SERVING_DATA[mealType];
  if (!categoryWeights) return 0;

  if (Object.prototype.hasOwnProperty.call(categoryWeights, mealName)) {
    return categoryWeights[mealName];
  }

  const matchingName = Object.keys(categoryWeights).find(
    name => name.toLowerCase() === String(mealName || "").toLowerCase()
  );
  return matchingName ? categoryWeights[matchingName] : 0;
}

const CALORIE_ESTIMATES_BY_MEAL = {
  Breakfast: {
    "Tapsilog": 650,
    "Tocilog": 620,
    "Longsilog": 680,
    "Corned Beef Silog": 600,
    "Hotdog Silog": 620,
    "Tortang Talong": 220,
    "Pandesal with Egg": 300,
    "Arroz Caldo": 280,
    "Champorado": 320,
    "Pancakes": 400,
    "Lugaw": 200,
    "Egg Sandwich": 320,
    "Garlic Fried Rice with Egg": 430,
    "Puto and Boiled Egg": 300,
    "Banana Cue": 250,
    "Pandesal with Peanut Butter": 350,
    "Ginisang Sardinas with Rice": 400,
    "Omelette with Tomato": 250,
    "Sweet Potato and Egg": 280,
    "Pancit Canton with Egg": 450
  },

  Lunch: {
    "Chicken Adobo": 500,
    "Pork Adobo": 550,
    "Sinigang na Baboy": 400,
    "Tinolang Manok": 250,
    "Pork Menudo": 400,
    "Chicken Afritada": 400,
    "Pork Sinigang": 400,
    "Ginisang Monggo": 300,
    "Pork Giniling": 400,
    "Bicol Express": 550,
    "Pork Sisig": 600,
    "Paksiw na Isda": 250,
    "Fried Fish with Rice": 450,
    "Chicken Curry": 500,
    "Pork Nilaga": 350,
    "Chopsuey": 180,
    "Pinakbet": 220,
    "Pork BBQ with Rice": 500,
    "Beef Mechado": 450,
    "Tortang Giniling": 350
  },

  Snack: {
    "Banana Cue": 250,
    "Turon": 200,
    "Maruya": 250,
    "Pancit Canton Snack": 400,
    "Puto": 180,
    "Kutsinta": 150,
    "Palitaw": 200,
    "Kamote Cue": 250,
    "Ginataang Bilo-Bilo": 350,
    "Mais con Yelo": 250,
    "Halo-Halo": 350,
    "Fish Balls": 200,
    "Kwek-Kwek": 250,
    "Lumpiang Gulay": 180,
    "Camote Fries": 250,
    "Banana Fritters": 220,
    "Boiled Corn": 150,
    "Pandesal Pizza": 300,
    "Cheese Sandwich": 350,
    "Fruit Salad": 350
  },

  Dinner: {
    "Fried Chicken": 550,
    "Chicken Tinola": 250,
    "Pork Sinigang": 400,
    "Ginisang Sayote": 150,
    "Pork Paksiw": 450,
    "Beef Nilaga": 350,
    "Tortang Talong": 220,
    "Ginisang Pechay": 100,
    "Pork BBQ": 400,
    "Chicken Afritada": 400,
    "Ginisang Togue": 180,
    "Sardinas with Misua": 300,
    "Pork Giniling": 400,
    "Grilled Fish": 280,
    "Ginisang Ampalaya": 180,
    "Pork Menudo": 400,
    "Chicken Curry": 450,
    "Pinakbet": 220,
    "Pancit Bihon": 350,
    "Tofu and Vegetable Stir Fry": 300
  }
};


const RECIPES_BY_CATEGORY = {
  Breakfast: [
    ["Tapsilog", 85, ["Beef tapa", "Rice", "Egg", "Garlic", "Cooking oil"], ["Marinate the beef with soy sauce, garlic, and calamansi.", "Pan-fry the beef until cooked and prepare the egg.", "Serve with garlic fried rice."]],
    ["Tocilog", 65, ["Pork tocino", "Rice", "Egg", "Cooking oil"], ["Place the tocino in a pan with a little water.", "Cook until the water evaporates and the tocino is caramelized.", "Serve with fried rice and egg."]],
    ["Longsilog", 60, ["Longganisa", "Rice", "Egg", "Garlic", "Cooking oil"], ["Cook the longganisa in a pan with a little water.", "Allow the water to evaporate, then cook until browned.", "Serve with garlic rice and fried egg."]],
    ["Corned Beef Silog", 55, ["Corned beef", "Rice", "Egg", "Onion", "Garlic"], ["Sauté garlic and onion in a little oil.", "Add corned beef and cook until heated through.", "Serve with fried rice and egg."]],
    ["Hotdog Silog", 45, ["Hotdog", "Rice", "Egg", "Cooking oil"], ["Slice the hotdog if desired.", "Pan-fry until heated through and lightly browned.", "Serve with rice and fried egg."]],
    ["Tortang Talong", 45, ["Eggplant", "Egg", "Garlic", "Salt", "Cooking oil"], ["Grill or boil the eggplant until tender, peel, and flatten.", "Dip in beaten egg seasoned with salt.", "Pan-fry both sides until golden."]],
    ["Pandesal with Egg", 35, ["Pandesal", "Egg", "Cooking oil", "Salt"], ["Heat a pan with a little oil.", "Fry and lightly season the egg.", "Serve inside warm pandesal."]],
    ["Arroz Caldo", 55, ["Rice", "Chicken", "Ginger", "Garlic", "Onion", "Fish sauce"], ["Sauté garlic, onion, and ginger, then add chicken.", "Add rice and water and simmer until thick.", "Season with fish sauce and serve hot."]],
    ["Champorado", 40, ["Glutinous rice", "Tablea chocolate", "Sugar", "Water", "Evaporated milk"], ["Boil glutinous rice in water until soft.", "Add tablea and sugar, stirring until dissolved.", "Serve warm with milk."]],
    ["Pancakes", 45, ["Flour", "Egg", "Milk", "Sugar", "Baking powder"], ["Mix the ingredients into a smooth batter.", "Pour batter into a lightly oiled pan.", "Flip when bubbles appear and cook the other side."]],
    ["Lugaw", 30, ["Rice", "Garlic", "Ginger", "Onion", "Fish sauce"], ["Sauté garlic, onion, and ginger.", "Add rice and water, then simmer until soft.", "Season with fish sauce and serve warm."]],
    ["Egg Sandwich", 35, ["Bread", "Egg", "Mayonnaise", "Salt", "Pepper"], ["Boil the egg until cooked, then peel and mash.", "Mix with mayonnaise, salt, and pepper.", "Spread the mixture on bread."]],
    ["Garlic Fried Rice with Egg", 35, ["Rice", "Egg", "Garlic", "Cooking oil", "Salt"], ["Sauté minced garlic in oil until fragrant.", "Add rice and stir-fry until heated through.", "Serve with a fried egg."]],
    ["Puto and Boiled Egg", 35, ["Puto", "Egg", "Water"], ["Boil eggs until fully cooked.", "Prepare or steam the puto until warm.", "Serve together."]],
    ["Banana Cue", 30, ["Saba banana", "Brown sugar", "Cooking oil"], ["Heat oil in a pan.", "Fry saba bananas until lightly browned, then add brown sugar.", "Turn until coated and caramelized."]],
    ["Pandesal with Peanut Butter", 25, ["Pandesal", "Peanut butter"], ["Warm the pandesal if desired.", "Slice each pandesal open.", "Spread with peanut butter and serve."]],
    ["Ginisang Sardinas with Rice", 40, ["Canned sardines", "Tomato", "Onion", "Garlic", "Rice"], ["Sauté garlic, onion, and tomato.", "Add sardines and simmer for several minutes.", "Serve hot with rice."]],
    ["Omelette with Tomato", 40, ["Egg", "Tomato", "Onion", "Salt", "Cooking oil"], ["Beat eggs with chopped tomato, onion, and salt.", "Pour into a lightly oiled pan.", "Cook until set, fold, and serve."]],
    ["Sweet Potato and Egg", 35, ["Sweet potato", "Egg", "Salt", "Cooking oil"], ["Wash, peel, and slice the sweet potato.", "Boil or pan-cook until tender and prepare a fried egg.", "Serve together."]],
    ["Pancit Canton with Egg", 45, ["Pancit canton noodles", "Egg", "Cabbage", "Carrot", "Garlic"], ["Sauté garlic and vegetables.", "Add noodles and water and cook until tender.", "Top with a cooked egg and serve."]]
  ],
  Lunch: [
    ["Chicken Adobo", 85, ["Chicken", "Soy sauce", "Vinegar", "Garlic", "Bay leaves", "Rice"], ["Combine chicken, soy sauce, vinegar, garlic, and bay leaves.", "Bring to a boil, then simmer until chicken is fully cooked.", "Adjust the sauce and serve with rice."]],
    ["Pork Adobo", 90, ["Pork", "Soy sauce", "Vinegar", "Garlic", "Bay leaves", "Rice"], ["Combine pork, soy sauce, vinegar, garlic, and bay leaves.", "Simmer until pork is tender and fully cooked.", "Reduce the sauce and serve with rice."]],
    ["Sinigang na Baboy", 100, ["Pork", "Sinigang mix", "Kangkong", "Radish", "Tomato", "Rice"], ["Boil pork in water until tender.", "Add tomato, radish, and sinigang mix.", "Add kangkong near the end and serve with rice."]],
    ["Tinolang Manok", 85, ["Chicken", "Papaya", "Malunggay", "Ginger", "Onion", "Rice"], ["Sauté ginger and onion, then add chicken.", "Add water and simmer until chicken is cooked.", "Add papaya and malunggay, cook until tender, and serve."]],
    ["Pork Menudo", 95, ["Pork", "Liver", "Potato", "Carrot", "Tomato sauce", "Rice"], ["Sauté garlic and onion, then cook pork and liver.", "Add tomato sauce, water, potato, and carrot.", "Simmer until tender and fully cooked."]],
    ["Chicken Afritada", 90, ["Chicken", "Tomato sauce", "Potato", "Carrot", "Bell pepper", "Rice"], ["Sauté garlic and onion, then brown the chicken.", "Add tomato sauce, water, potatoes, and carrots.", "Simmer until cooked, add bell pepper, and serve."]],
    ["Pork Sinigang", 100, ["Pork", "Sinigang mix", "Tomato", "Radish", "Kangkong", "Rice"], ["Boil pork with tomato until tender.", "Add sinigang mix and radish, then simmer.", "Add kangkong before turning off the heat."]],
    ["Ginisang Monggo", 55, ["Mung beans", "Malunggay", "Tomato", "Garlic", "Onion", "Rice"], ["Boil mung beans until tender.", "Sauté garlic, onion, and tomato, then add the beans.", "Add malunggay, simmer, and serve with rice."]],
    ["Pork Giniling", 80, ["Ground pork", "Potato", "Carrot", "Tomato sauce", "Garlic", "Rice"], ["Sauté garlic and onion, then add ground pork.", "Add tomato sauce, potato, carrot, and water.", "Simmer until pork and vegetables are cooked."]],
    ["Bicol Express", 90, ["Pork", "Coconut milk", "Chili", "Shrimp paste", "Garlic", "Rice"], ["Sauté garlic and pork until browned.", "Add coconut milk, chili, and shrimp paste.", "Simmer until pork is tender and serve with rice."]],
    ["Pork Sisig", 90, ["Pork", "Onion", "Calamansi", "Chili", "Egg", "Rice"], ["Cook the pork until tender, then chop.", "Sauté with onion, calamansi, and chili.", "Serve hot, optionally topped with egg."]],
    ["Paksiw na Isda", 75, ["Fish", "Vinegar", "Ginger", "Garlic", "Eggplant"], ["Arrange fish with vinegar, ginger, garlic, and water in a pot.", "Bring to a boil, then simmer until the fish is cooked.", "Add eggplant and cook until tender."]],
    ["Fried Fish with Rice", 75, ["Fish", "Rice", "Salt", "Pepper", "Cooking oil"], ["Clean and season the fish with salt and pepper.", "Pan-fry until golden and cooked through.", "Serve with rice."]],
    ["Chicken Curry", 95, ["Chicken", "Coconut milk", "Curry powder", "Potato", "Carrot", "Rice"], ["Sauté garlic and onion, then add chicken and curry powder.", "Add coconut milk, potato, and carrot.", "Simmer until chicken is cooked and vegetables are tender."]],
    ["Pork Nilaga", 95, ["Pork", "Potato", "Cabbage", "Pechay", "Onion", "Peppercorn"], ["Boil pork with onion and peppercorn until tender.", "Add potato and cook until nearly tender.", "Add cabbage and pechay, then simmer until cooked."]],
    ["Chopsuey", 75, ["Cabbage", "Carrot", "Cauliflower", "Sayote", "Garlic", "Oyster sauce"], ["Wash and cut vegetables into bite-sized pieces.", "Sauté garlic and add the firm vegetables first.", "Add remaining vegetables and oyster sauce, then cook until tender-crisp."]],
    ["Pinakbet", 65, ["Squash", "Eggplant", "Okra", "Sitaw", "Tomato", "Shrimp paste"], ["Sauté garlic, onion, and tomato.", "Add squash and a little water, then cook until partly tender.", "Add remaining vegetables and shrimp paste, then simmer."]],
    ["Pork BBQ with Rice", 85, ["Pork", "Soy sauce", "Calamansi", "Garlic", "Brown sugar", "Rice"], ["Marinate pork in soy sauce, calamansi, garlic, and brown sugar.", "Thread onto skewers and grill until fully cooked.", "Serve with rice."]],
    ["Beef Mechado", 120, ["Beef", "Tomato sauce", "Potato", "Carrot", "Garlic", "Rice"], ["Sauté garlic and onion, then brown the beef.", "Add tomato sauce and water, then simmer until tender.", "Add potato and carrot and cook until soft."]],
    ["Tortang Giniling", 65, ["Ground pork", "Egg", "Carrot", "Onion", "Garlic", "Rice"], ["Sauté ground pork with garlic, onion, and carrot until cooked.", "Mix the cooled filling with beaten eggs.", "Pan-fry portions until firm and cooked through."]]
  ],
  Snack: [
    ["Banana Cue", 25, ["Saba banana", "Brown sugar", "Cooking oil"], ["Heat oil in a pan.", "Fry saba bananas until lightly browned, then add brown sugar.", "Turn until coated and caramelized."]],
    ["Turon", 25, ["Saba banana", "Lumpia wrapper", "Brown sugar", "Cooking oil"], ["Slice saba bananas and coat lightly with brown sugar.", "Wrap in lumpia wrappers and seal the edges.", "Fry until golden and crispy."]],
    ["Maruya", 25, ["Saba banana", "Flour", "Egg", "Sugar", "Cooking oil"], ["Slice bananas and mix with flour, egg, and a little water.", "Spoon the mixture into a lightly oiled pan.", "Cook both sides until golden."]],
    ["Pancit Canton Snack", 30, ["Pancit canton noodles", "Cabbage", "Carrot", "Garlic"], ["Sauté garlic and vegetables.", "Add noodles and water according to package directions.", "Cook until tender and serve."]],
    ["Puto", 20, ["Rice flour", "Sugar", "Milk", "Baking powder"], ["Mix rice flour, sugar, milk, and baking powder.", "Pour batter into small molds.", "Steam until firm and cooked through."]],
    ["Kutsinta", 20, ["Rice flour", "All-purpose flour", "Brown sugar", "Lye water"], ["Mix flours, sugar, water, and a small amount of lye water.", "Pour into lightly greased molds.", "Steam until firm and serve with grated coconut."]],
    ["Palitaw", 25, ["Glutinous rice flour", "Water", "Grated coconut", "Sugar", "Sesame seeds"], ["Mix glutinous rice flour with water to form a soft dough.", "Shape into flat pieces and boil until they float.", "Coat with coconut, sugar, and sesame seeds."]],
    ["Kamote Cue", 25, ["Sweet potato", "Brown sugar", "Cooking oil"], ["Peel and slice the sweet potatoes.", "Fry until tender, then add brown sugar.", "Turn until coated and serve."]],
    ["Ginataang Bilo-Bilo", 45, ["Glutinous rice balls", "Coconut milk", "Saba banana", "Sweet potato", "Tapioca pearls", "Sugar"], ["Boil sweet potato and tapioca pearls until partly cooked.", "Add coconut milk, rice balls, and sliced banana.", "Simmer until rice balls are cooked and the mixture thickens."]],
    ["Mais con Yelo", 30, ["Sweet corn", "Crushed ice", "Evaporated milk", "Sugar"], ["Prepare sweet corn and let it cool.", "Place crushed ice and corn in a glass.", "Add milk and sugar, then mix before serving."]],
    ["Halo-Halo", 55, ["Shaved ice", "Evaporated milk", "Sweet beans", "Banana", "Nata de coco", "Ube"], ["Place sweet beans, banana, and nata de coco in a glass.", "Fill with shaved ice and pour evaporated milk over it.", "Add ube and mix before eating."]],
    ["Fish Balls", 25, ["Fish balls", "Cooking oil", "Sweet sauce", "Vinegar", "Onion"], ["Heat oil in a pan.", "Fry fish balls until heated through and golden.", "Serve with sweet sauce or vinegar dip."]],
    ["Kwek-Kwek", 30, ["Quail eggs", "Flour", "Cornstarch", "Annatto powder", "Cooking oil"], ["Boil and peel the quail eggs.", "Prepare a batter with flour, cornstarch, water, and annatto.", "Coat the eggs and fry until crisp and cooked."]],
    ["Lumpiang Gulay", 30, ["Lumpia wrapper", "Cabbage", "Carrot", "Bean sprouts", "Garlic"], ["Sauté garlic and vegetables until just tender.", "Place filling in wrappers and roll tightly.", "Fry until golden and serve with dipping sauce."]],
    ["Camote Fries", 25, ["Sweet potato", "Cornstarch", "Salt", "Cooking oil"], ["Peel and cut sweet potato into strips.", "Coat lightly with cornstarch and salt.", "Fry until golden and tender."]],
    ["Banana Fritters", 25, ["Saba banana", "Flour", "Sugar", "Water", "Cooking oil"], ["Mix flour, sugar, and water to make a batter.", "Dip banana slices in the batter.", "Fry until golden and cooked through."]],
    ["Boiled Corn", 20, ["Sweet corn", "Water", "Salt"], ["Remove the husk and wash the corn.", "Boil in water until the kernels are tender.", "Drain and serve with a little salt."]],
    ["Pandesal Pizza", 35, ["Pandesal", "Tomato sauce", "Cheese", "Hotdog", "Onion"], ["Slice pandesal and spread tomato sauce on top.", "Add chopped hotdog, onion, and cheese.", "Bake or toast until the cheese melts."]],
    ["Cheese Sandwich", 30, ["Bread", "Cheese", "Butter"], ["Spread butter on the bread.", "Place cheese between two slices.", "Toast in a pan until golden and the cheese melts."]],
    ["Fruit Salad", 45, ["Fruit cocktail", "All-purpose cream", "Condensed milk", "Nata de coco"], ["Drain the fruit cocktail and nata de coco.", "Mix with cream and condensed milk.", "Chill before serving."]]
  ],
  Dinner: [
    ["Fried Chicken", 85, ["Chicken", "Flour", "Garlic powder", "Salt", "Pepper", "Cooking oil"], ["Season chicken and coat with seasoned flour.", "Fry until golden and fully cooked.", "Drain excess oil and serve."]],
    ["Chicken Tinola", 85, ["Chicken", "Ginger", "Sayote", "Malunggay", "Garlic", "Onion"], ["Sauté garlic, onion, and ginger, then add chicken.", "Add water and simmer until chicken is fully cooked.", "Add sayote and malunggay, then cook until tender."]],
    ["Pork Sinigang", 100, ["Pork", "Sinigang mix", "Kangkong", "Radish", "Tomato"], ["Boil pork with tomato until tender.", "Add radish and sinigang mix, then simmer.", "Add kangkong near the end and serve."]],
    ["Ginisang Sayote", 45, ["Sayote", "Garlic", "Onion", "Tomato", "Ground pork"], ["Peel and slice the sayote.", "Sauté garlic, onion, tomato, and ground pork until cooked.", "Add sayote and a little water, then cook until tender."]],
    ["Pork Paksiw", 85, ["Pork", "Vinegar", "Garlic", "Peppercorn", "Bay leaves", "Banana"], ["Place pork, vinegar, garlic, peppercorn, and bay leaves in a pot.", "Simmer until pork is tender and fully cooked.", "Add banana and cook until soft."]],
    ["Beef Nilaga", 120, ["Beef", "Potato", "Cabbage", "Pechay", "Onion", "Peppercorn"], ["Boil beef with onion and peppercorn until tender.", "Add potatoes and cook until nearly soft.", "Add cabbage and pechay, then simmer until cooked."]],
    ["Tortang Talong", 45, ["Eggplant", "Egg", "Salt", "Pepper", "Cooking oil"], ["Grill or boil eggplant until tender, then peel and flatten.", "Dip in beaten egg seasoned with salt and pepper.", "Pan-fry both sides until golden."]],
    ["Ginisang Pechay", 40, ["Pechay", "Garlic", "Onion", "Tomato", "Oyster sauce"], ["Wash and cut the pechay.", "Sauté garlic, onion, and tomato.", "Add pechay and oyster sauce, then cook until tender."]],
    ["Pork BBQ", 85, ["Pork", "Soy sauce", "Calamansi", "Garlic", "Brown sugar"], ["Marinate pork with soy sauce, calamansi, garlic, and brown sugar.", "Thread onto skewers.", "Grill while turning until fully cooked."]],
    ["Chicken Afritada", 90, ["Chicken", "Tomato sauce", "Potato", "Carrot", "Bell pepper"], ["Sauté garlic and onion, then brown the chicken.", "Add tomato sauce, water, potato, and carrot.", "Simmer until fully cooked and add bell pepper."]],
    ["Ginisang Togue", 40, ["Bean sprouts", "Carrot", "Tofu", "Garlic", "Onion"], ["Wash bean sprouts and slice the vegetables.", "Sauté garlic and onion, then add tofu and carrot.", "Add bean sprouts and cook briefly until tender-crisp."]],
    ["Sardinas with Misua", 45, ["Canned sardines", "Misua", "Garlic", "Onion", "Patola"], ["Sauté garlic and onion.", "Add sardines, water, and sliced patola, then simmer.", "Add misua and cook until soft."]],
    ["Pork Giniling", 80, ["Ground pork", "Potato", "Carrot", "Tomato sauce", "Garlic", "Onion"], ["Sauté garlic and onion, then add ground pork.", "Add tomato sauce, potato, carrot, and water.", "Simmer until pork and vegetables are fully cooked."]],
    ["Grilled Fish", 75, ["Fish", "Calamansi", "Salt", "Pepper", "Cooking oil"], ["Clean fish and season with calamansi, salt, and pepper.", "Grill, turning carefully, until fully cooked.", "Serve with a dipping sauce."]],
    ["Ginisang Ampalaya", 45, ["Ampalaya", "Egg", "Tomato", "Onion", "Garlic"], ["Slice ampalaya, soak briefly in salted water, then drain.", "Sauté garlic, onion, and tomato, then add ampalaya.", "Add beaten egg and cook until set."]],
    ["Pork Menudo", 95, ["Pork", "Potato", "Carrot", "Tomato sauce", "Garlic", "Onion"], ["Sauté garlic and onion, then cook pork until browned.", "Add tomato sauce, water, potato, and carrot.", "Simmer until pork is tender and vegetables are cooked."]],
    ["Chicken Curry", 95, ["Chicken", "Coconut milk", "Curry powder", "Potato", "Carrot"], ["Sauté garlic and onion, then add chicken and curry powder.", "Pour in coconut milk and add potato and carrot.", "Simmer until chicken is fully cooked and vegetables are tender."]],
    ["Pinakbet", 65, ["Squash", "Eggplant", "Okra", "Sitaw", "Shrimp paste"], ["Sauté garlic, onion, and tomato.", "Add squash and a little water, then cook until partly tender.", "Add remaining vegetables and shrimp paste, then simmer."]],
    ["Pancit Bihon", 65, ["Bihon noodles", "Chicken", "Cabbage", "Carrot", "Soy sauce", "Garlic"], ["Sauté garlic and onion, then add chicken and cook thoroughly.", "Add vegetables, soy sauce, and water or broth.", "Add bihon and cook until noodles absorb the liquid."]],
    ["Tofu and Vegetable Stir Fry", 55, ["Tofu", "Cabbage", "Carrot", "Garlic", "Soy sauce"], ["Cut tofu into cubes and brown in a lightly oiled pan.", "Sauté garlic and vegetables until tender-crisp.", "Return tofu, add soy sauce, toss, and serve."]]
  ]
};

const ALL_RECIPES = Object.fromEntries(
  Object.entries(RECIPES_BY_CATEGORY).flatMap(([type, recipes]) =>
    recipes.map(([name, price, ingredients, process]) => [
      `${type}:${name}`,
      { name, type, price, ingredients, process }
    ])
  )
);

export const MAIN_INGREDIENT_CATEGORIES = [
  "Chicken",
  "Beef",
  "Pork",
  "Fish",
  "Vegetable"
];

const MAIN_INGREDIENT_MATCHERS = [
  {
    category: "Chicken",
    pattern: /\b(chicken|manok)\b/
  },
  {
    category: "Beef",
    pattern: /\b(beef|baka)\b/
  },
  {
    category: "Pork",
    pattern: /\b(pork|baboy|ham|bacon|longganisa|tocino)\b/
  },
  {
    category: "Fish",
    pattern: /\b(fish|bangus|tilapia|tuna|sardines?|salmon|dilis|galunggong|shrimp|seafood)\b/
  }
];

const VEGETABLE_PATTERN = /\b(vegetable|gulay|kangkong|pechay|sayote|kalabasa|squash|talong|eggplant|ampalaya|repolyo|cabbage|carrot|potato|sitaw|malunggay|mongo|munggo|okra|upo|patola|radish|tomato|tofu|bean sprouts|sweet potato)\b/;

export const RECIPE_IMAGE_OVERRIDES = {
  "Breakfast:Tapsilog": require("./meal_images/tapsilog.jpeg"),
  "Breakfast:Tocilog": require("./meal_images/Tocilog.jpg"),
  "Breakfast:Longsilog": require("./meal_images/Longsilog.jpeg"),
  "Breakfast:Corned Beef Silog": require("./meal_images/Corned Beef Silog.jpeg"),
  "Breakfast:Hotdog Silog": require("./meal_images/Hotdog Silog.jpeg"),
  "Breakfast:Tortang Talong": require("./meal_images/Tortang Talong.jpg"),
  "Breakfast:Pandesal with Egg": require("./meal_images/Pandesal with Egg.jpeg"),
  "Breakfast:Arroz Caldo": require("./meal_images/Arroz Caldo.jpg"),
  "Breakfast:Champorado": require("./meal_images/Champorado.jpeg"),
  "Breakfast:Pancakes": require("./meal_images/Pancakes.jpeg"),
  "Breakfast:Lugaw": require("./meal_images/Lugaw.jpg"),
  "Breakfast:Egg Sandwich": require("./meal_images/Egg Sandwich.jpeg"),
  "Breakfast:Garlic Fried Rice with Egg": require("./meal_images/Garlic Fried Rice with Egg.jpeg"),
  "Breakfast:Puto and Boiled Egg": require("./meal_images/Puto and Boiled Egg.jpeg"),
  "Breakfast:Banana Cue": require("./meal_images/Banana Cue.jpeg"),
  "Breakfast:Pandesal with Peanut Butter": require("./meal_images/Pandesal with Peanut Butter.jpeg"),
  "Breakfast:Ginisang Sardinas with Rice": require("./meal_images/Ginisang Sardinas with Rice.jpeg"),
  "Breakfast:Omelette with Tomato": require("./meal_images/Omelette with Tomato.jpeg"),
  "Breakfast:Sweet Potato and Egg": "https://images.unsplash.com/photo-1528207776546-365bb710ee93?w=600",
  "Breakfast:Pancit Canton with Egg": "https://images.unsplash.com/photo-1525351484163-7529414344d8?w=600",
  "Lunch:Chicken Adobo": require("./meal_images/Chicken Adobo.jpg"),
  "Lunch:Pork Adobo": require("./meal_images/Pork Adobo.jpeg"),
  "Lunch:Sinigang na Baboy": require("./meal_images/Sinigang na Baboy.jpeg"),
  "Lunch:Tinolang Manok": require("./meal_images/Tinolang Manok.jpeg"),
  "Lunch:Pork Menudo": require("./meal_images/Pork Menudo.jpeg"),
  "Lunch:Chicken Afritada": require("./meal_images/Chicken Afritada.jpeg"),
  "Lunch:Pork Sinigang": require("./meal_images/Pork Sinigang.jpeg"),
  "Lunch:Ginisang Monggo": require("./meal_images/Ginisang Monggo.jpeg"),
  "Lunch:Pork Giniling": require("./meal_images/Pork Giniling.jpeg"),
  "Lunch:Bicol Express": require("./meal_images/Bicol Express.jpeg"),
  "Lunch:Pork Sisig": require("./meal_images/Pork Sisig.jpg"),
  "Lunch:Paksiw na Isda": require("./meal_images/Paksiw na Isda.jpg"),
  "Lunch:Fried Fish with Rice": require("./meal_images/Fried Fish with Rice.jpeg"),
  "Lunch:Chicken Curry": require("./meal_images/Chicken Curry.jpeg"),
  "Lunch:Pork Nilaga": require("./meal_images/Pork Nilaga.jpg"),
  "Lunch:Chopsuey": require("./meal_images/Chopsuey.jpeg"),
  "Lunch:Pinakbet": require("./meal_images/Pinakbet.jpeg"),
  "Lunch:Pork BBQ with Rice": require("./meal_images/Pork BBQ with Rice.jpg"),
  "Lunch:Beef Mechado": require("./meal_images/Beef Mechado.jpeg"),
  "Lunch:Tortang Giniling": require("./meal_images/Tortang Giniling.jpeg"),
  "Snack:Banana Cue": require("./meal_images/Banana Cue.jpeg"),
  "Snack:Turon": require("./meal_images/Turon.jpg"),
  "Snack:Maruya": require("./meal_images/Maruya.jpeg"),
  "Snack:Pancit Canton Snack": require("./meal_images/Pancit Canton Snack.jpg"),
  "Snack:Puto": require("./meal_images/Puto.jpeg"),
  "Snack:Kutsinta": require("./meal_images/Kutsinta.jpg"),
  "Snack:Palitaw": require("./meal_images/Palitaw.jpeg"),
  "Snack:Kamote Cue": require("./meal_images/Kamote Cue.jpg"),
  "Snack:Ginataang Bilo-Bilo": require("./meal_images/Ginataang Bilo-Bilo.jpg"),
  "Snack:Mais con Yelo": require("./meal_images/Mais con Yelo.jpg"),
  "Snack:Halo-Halo": require("./meal_images/Halo-Halo.jpg"),
  "Snack:Fish Balls": require("./meal_images/Fish Balls.jpeg"),
  "Snack:Kwek-Kwek": require("./meal_images/Kwek-Kwek.jpeg"),
  "Snack:Lumpiang Gulay": require("./meal_images/Lumpiang Gulay.jpeg"),
  "Snack:Camote Fries": require("./meal_images/Camote Fries.jpeg"),
  "Snack:Banana Fritters": require("./meal_images/Banana Fritters.jpeg"),
  "Snack:Boiled Corn": require("./meal_images/Boiled Corn.jpeg"),
  "Snack:Pandesal Pizza": require("./meal_images/Pandesal Pizza.jpeg"),
  "Snack:Cheese Sandwich": require("./meal_images/Cheese Sandwich.jpeg"),
  "Snack:Fruit Salad": require("./meal_images/Fruit Salad.jpeg"),
  "Dinner:Fried Chicken": require("./meal_images/Fried Chicken.jpg"),
  "Dinner:Chicken Tinola": require("./meal_images/Tinolang Manok.jpeg"),
  "Dinner:Pork Sinigang": require("./meal_images/Pork Sinigang.jpeg"),
  "Dinner:Ginisang Sayote": require("./meal_images/Ginisang Sayote.jpeg"),
  "Dinner:Pork Paksiw": require("./meal_images/Pork Paksiw.jpeg"),
  "Dinner:Beef Nilaga": require("./meal_images/Beef Nilaga.jpeg"),
  "Dinner:Tortang Talong": require("./meal_images/Tortang Talong.jpg"),
  "Dinner:Ginisang Pechay": require("./meal_images/Ginisang Pechay.jpg"),
  "Dinner:Pork BBQ": require("./meal_images/Pork BBQ.jpeg"),
  "Dinner:Chicken Afritada": require("./meal_images/Chicken Afritada.jpeg"),
  "Dinner:Ginisang Togue": require("./meal_images/Ginisang Togue.jpeg"),
  "Dinner:Sardinas with Misua": require("./meal_images/Sardinas with Misua.jpeg"),
  "Dinner:Pork Giniling": require("./meal_images/Pork Giniling.jpeg"),
  "Dinner:Grilled Fish": require("./meal_images/Grilled Fish.jpeg"),
  "Dinner:Ginisang Ampalaya": require("./meal_images/Ginisang Ampalaya.jpeg"),
  "Dinner:Pork Menudo": require("./meal_images/Pork Menudo.jpeg"),
  "Dinner:Chicken Curry": require("./meal_images/Chicken Curry.jpeg"),
  "Dinner:Pinakbet": require("./meal_images/Pinakbet.jpeg"),
  "Dinner:Pancit Bihon": require("./meal_images/Pancit Bihon.jpeg"),
  "Dinner:Tofu and Vegetable Stir Fry": require("./meal_images/Tofu and Vegetable Stir Fry.jpeg")
};

function getRecipeImage(name, mealType) {
  return RECIPE_IMAGE_OVERRIDES[`${mealType}:${name}`] || "";
}

export function estimateRecipeMacros(meal, mealType) {
  const parsedCalories = Number(meal?.calories);
  const calories = Number.isFinite(parsedCalories)
    ? Math.max(0, parsedCalories)
    : 0;
  if (!calories) return { protein: 0, carbs: 0, fat: 0 };

  const ingredients = Array.isArray(meal?.ingredients) ? meal.ingredients : [];
  const recipeText = `${meal?.name || ""} ${ingredients.join(" ")}`
    .toLowerCase();
  const hasProtein = /\b(chicken|pork|beef|fish|sardines?|eggs?|tofu|beans?|monggo|mung|shrimp|hotdog|longganisa|tapa|corned beef|liver|peanut|cheese|milk)\b/.test(recipeText);
  const hasStarch = /\b(rice|pandesal|bread|noodles?|bihon|pancit|flour|potato|banana|corn|sugar|sweet potato|glutinous|wrapper|tapioca|kamote|turon|oats)\b/.test(recipeText);
  const hasHighFatIngredient = /\b(coconut milk|cooking oil|oil|fried|peanut butter|mayonnaise|cheese|pork|cream|butter)\b/.test(recipeText);
  const categoryShares = {
    Breakfast: [0.2, 0.55],
    Lunch: [0.25, 0.5],
    Dinner: [0.25, 0.5],
    Snack: [0.1, 0.65]
  };
  const [baseProteinShare, baseCarbShare] = categoryShares[mealType] || [0.2, 0.55];
  const proteinShare = hasProtein ? baseProteinShare : baseProteinShare * 0.6;
  let carbShare = hasStarch ? baseCarbShare : baseCarbShare * 0.8;

  if (hasHighFatIngredient) {
    carbShare -= Math.min(0.08, carbShare);
  }

  return {
    protein: Math.round(calories * proteinShare / 4),
    carbs: Math.round(calories * carbShare / 4),
    fat: Math.round(calories * (1 - proteinShare - carbShare) / 9)
  };
}

export const NUTRITION_BY_MEAL = Object.fromEntries(
  Object.entries(CALORIE_ESTIMATES_BY_MEAL).map(([type, mealEstimates]) => {
    const ingredientsByMeal = new Map(
      (RECIPES_BY_CATEGORY[type] || []).map(([name, , ingredients]) => [
        name,
        ingredients
      ])
    );

    return [
      type,
      Object.fromEntries(
        Object.entries(mealEstimates).map(([name, calories]) => {
          const ingredients = ingredientsByMeal.get(name);
          if (!ingredients) {
            throw new Error(`Missing ${type} recipe data for "${name}".`);
          }

          const macros = estimateRecipeMacros({
            name,
            ingredients,
            calories
          }, type);

          return [name, { calories, ...macros }];
        })
      )
    ];
  })
);

Object.entries(NUTRITION_BY_MEAL).forEach(([type, meals]) => {
  Object.keys(meals).forEach(name => {
    if (!ALL_RECIPES[`${type}:${name}`]) {
      throw new Error(`Missing ${type} recipe data for "${name}".`);
    }
  });
});

export function getMainIngredientCategory(mealName, ingredients = []) {
  const recipeText = `${mealName} ${ingredients.join(" ")}`
    .toLowerCase()
    .replace(/\b(fish sauce|shrimp paste)\b/g, "");

  const proteinCategory = MAIN_INGREDIENT_MATCHERS.find(({ pattern }) =>
    pattern.test(recipeText)
  )?.category;

  if (proteinCategory) return proteinCategory;

  const mainIngredientText = `${mealName} ${ingredients[0] || ""}`
    .toLowerCase();

  return VEGETABLE_PATTERN.test(mainIngredientText)
    ? "Vegetable"
    : "Other";
}

// Add main ingredient, image, and estimated per-serving nutrition to every recipe.
Object.values(ALL_RECIPES).forEach(recipe => {
  const { name } = recipe;
  recipe.mainIngredient = getMainIngredientCategory(
    name,
    recipe.ingredients
  );

  recipe.image = getRecipeImage(name, recipe.type);

  const nutrition = NUTRITION_BY_MEAL[recipe.type]?.[name];
  if (!nutrition) {
    throw new Error(`Missing nutrition data for ${recipe.type} recipe "${name}".`);
  }
  Object.assign(recipe, nutrition);
  recipe.servings = 1;
});

// Return all recipes grouped by meal category.
export const RECIPES_BY_MEAL = {
  Breakfast: RECIPES_BY_CATEGORY.Breakfast.map(([name]) =>
    ALL_RECIPES[`Breakfast:${name}`]
  ),
  Lunch: RECIPES_BY_CATEGORY.Lunch.map(([name]) =>
    ALL_RECIPES[`Lunch:${name}`]
  ),
  Snack: RECIPES_BY_CATEGORY.Snack.map(([name]) =>
    ALL_RECIPES[`Snack:${name}`]
  ),
  Dinner: RECIPES_BY_CATEGORY.Dinner.map(([name]) =>
    ALL_RECIPES[`Dinner:${name}`]
  )
};

function findRecipe(mealName, mealType) {
  return (
    (mealType ? ALL_RECIPES[`${mealType}:${mealName}`] : null) ||
    Object.values(ALL_RECIPES).find(recipe => recipe.name === mealName)
  );
}

// Get main ingredients of a recipe.
export function getMainIngredients(mealName) {
  const recipe = findRecipe(mealName);

  return recipe ? recipe.ingredients : [];
}

// Get the main ingredient category.
export function getRecipeMainIngredient(mealName) {
  const recipe = findRecipe(mealName);

  return recipe ? recipe.mainIngredient : "Other";
}

// Get recipe calories.
export function getRecipeCalories(mealName, mealType) {
  const recipe = findRecipe(mealName, mealType);

  return (
    recipe?.calories ??
    NUTRITION_BY_MEAL[mealType]?.[mealName]?.calories ??
    0
  );
}

// Get complete recipe information.
export function getAllRecipe(meal, mealType) {
  const name = meal?.name || "Meal";
  const type = mealType || meal?.type || "";
  const recipe = findRecipe(name, type);
  const resolvedType = type || recipe?.type || "";
  const nutrition = NUTRITION_BY_MEAL[resolvedType]?.[name];
  const calories =
    recipe?.calories ??
    nutrition?.calories ??
    meal?.calories ??
    0;
  const macros = estimateRecipeMacros({
    name,
    ingredients: meal?.ingredients || recipe?.ingredients || [],
    calories
  }, resolvedType);

  return {
    name,
    mealType: resolvedType,
    estimatedPrice: recipe?.price ?? meal?.price ?? 0,
    calories,
    protein: meal?.protein ?? recipe?.protein ?? nutrition?.protein ?? macros.protein,
    carbs: meal?.carbs ?? recipe?.carbs ?? nutrition?.carbs ?? macros.carbs,
    fat: meal?.fat ?? recipe?.fat ?? nutrition?.fat ?? macros.fat,
    servings: meal?.servings ?? 1,

    mainIngredient:
      recipe?.mainIngredient ||
      meal?.mainIngredient ||
      "Other",

    image:
      recipe?.image ||
      meal?.image ||
      "",

    ingredients:
      recipe?.ingredients ||
      meal?.ingredients ||
      [],

    steps:
      recipe?.process ||
      meal?.process ||
      []
  };
}

export { ALL_RECIPES };
