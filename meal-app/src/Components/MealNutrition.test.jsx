import { calculateMealNutrition } from "./MealNutrition";

test("recalculates macros from the current meal calories instead of saved values", () => {
  const nutrition = calculateMealNutrition({
    name: "Tapsilog",
    calories: 800,
    protein: 10,
    carbs: 20,
    fat: 5
  }, "Breakfast");

  expect(nutrition).toMatchObject({
    calories: 800,
    protein: 40,
    carbs: 94,
    fat: 29
  });
});
