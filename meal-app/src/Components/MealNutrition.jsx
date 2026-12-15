import React, { useId } from "react";
import {
  estimateRecipeMacros,
  getAllRecipe,
  getMealServingWeight
} from "./AllRecipe";
import "./style.css";

export function calculateMealNutrition(meal, mealType) {
  const recipe = getAllRecipe(meal, mealType);
  const calories = meal?.calories ?? recipe.calories;
  const macros = estimateRecipeMacros({
    name: meal?.name,
    ingredients: meal?.ingredients || recipe.ingredients,
    calories
  }, mealType || meal?.type || meal?.category || recipe.mealType);

  return {
    ...recipe,
    calories,
    protein: macros.protein,
    carbs: macros.carbs,
    fat: macros.fat
  };
}

function MealNutrition({ meal, mealType, align = "left" }) {
  const tooltipId = `meal-nutrition-${useId()}`;
  const nutrition = calculateMealNutrition(meal, mealType);
  const resolvedMealType =
    mealType || meal?.type || meal?.category || nutrition.mealType;
  const servingWeight = getMealServingWeight(
    meal?.name || nutrition.name,
    resolvedMealType
  );

  return (
    <span
      className={`meal-nutrition${align === "right" ? " meal-nutrition--right" : ""}`}
    >
      <button
        aria-describedby={tooltipId}
        className="meal-nutrition-button"
        type="button"
      >
        Nutrition
      </button>
      <span
        className="meal-nutrition-tooltip"
        id={tooltipId}
        role="tooltip"
      >
        <strong>Per serving </strong>
        {servingWeight > 0 && (
          <span>Serving weight: {servingWeight} g</span>
        )}
        <span>Calories: {nutrition.calories} kcal</span>
        <span>Protein: {nutrition.protein} g</span>
        <span>Carbs: {nutrition.carbs} g</span>
        <span>Fat: {nutrition.fat} g</span>
      </span>
    </span>
  );
}

export default MealNutrition;
