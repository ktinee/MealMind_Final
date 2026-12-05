import { getAllRecipe } from "./AllRecipe";

export function getMealRecipe(meal, mealType) {
  return getAllRecipe(meal, mealType);
}

export function getMealNutrition(meal, mealType) {
  return getAllRecipe(meal, mealType);
}

export function normalizeMealPlanNutrition(planner) {
  const mealPlan = planner?.mealPlan;
  if (!mealPlan || typeof mealPlan !== "object" || Array.isArray(mealPlan)) {
    return planner;
  }

  return {
    ...planner,
    mealPlan: Object.fromEntries(
      Object.entries(mealPlan).map(([dateKey, meals]) => {
        if (!meals || typeof meals !== "object" || Array.isArray(meals)) {
          return [dateKey, meals];
        }

        return [
          dateKey,
          Object.fromEntries(
            Object.entries(meals).map(([mealType, meal]) => {
              if (!meal || typeof meal !== "object" || typeof meal.name !== "string") {
                return [mealType, meal];
              }

              const nutrition = getMealNutrition(meal, mealType);
              return [
                mealType,
                {
                  ...meal,
                  calories: nutrition.calories,
                  protein: nutrition.protein,
                  carbs: nutrition.carbs,
                  fat: nutrition.fat,
                },
              ];
            }),
          ),
        ];
      }),
    ),
  };
}
