import React, { useId } from "react";
import {
  estimateRecipeMacros,
  getAllRecipe
} from "./AllRecipe";
import "./mealNutrition.css";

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
    protein: meal?.protein ?? macros.protein,
    carbs: meal?.carbs ?? macros.carbs,
    fat: meal?.fat ?? macros.fat
  };
}

function MealNutrition({ meal, mealType, align = "left" }) {
  const tooltipId = `meal-nutrition-${useId()}`;
  const nutrition = calculateMealNutrition(meal, mealType);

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
        <strong>Per serving (estimated only)</strong>
        <span>{nutrition.calories} kcal</span>
        <span>Protein: {nutrition.protein} g</span>
        <span>Carbs: {nutrition.carbs} g</span>
        <span>Fat: {nutrition.fat} g</span>
      </span>
    </span>
  );
}

export default MealNutrition;
