import React, { useEffect, useState } from "react";
import {
  archiveCurrentMealPlan,
  createMealPlanId,
  loadMealPlans,
  readMealPlanHistory,
  saveMealPlan,
  saveMealPlanSnapshot,
  toDateInputValue
} from "./mealPlan";
import { getMealRecipe } from "./mealRecipeUtils";
import MealNutrition from "./MealNutrition";
import logo from "../Pages/logo.png";
import { showAppToast } from "./AppFeedback";
import "./style.css";

const navItems = [
  { name: "Home", icon: "⌂" },
  { name: "Meal Planner", icon: "▦" },
  { name: "Generated Meal Plans", icon: "◷" },
  { name: "Shopping List", icon: "🛒" },
  { name: "Meal Suggestion", icon: "✧" },
  { name: "Favorites", icon: "♡" },
  { name: "Meal History", icon: "◴" }
];

const mealTypes = ["Breakfast", "Lunch", "Snack", "Dinner"];

function formatPlanDate(dateKey) {
  const date = new Date(`${dateKey}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? dateKey
    : date.toLocaleDateString(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric"
      });
}

function MealHistory({ onNavigate }) {
  const [pastDays, setPastDays] = useState([]);
  const [activePage, setActivePage] = useState("Meal History");
  const [reuseError, setReuseError] = useState("");
  const [reuseErrorDayId, setReuseErrorDayId] = useState("");
  const [isReusing, setIsReusing] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);

  useEffect(() => {
    archiveCurrentMealPlan();
    let active = true;
    setIsLoadingHistory(true);
    const updatePastDays = plans => {
      const today = toDateInputValue(new Date());
      const entries = plans.flatMap(plan =>
        Object.entries(plan.mealPlan || {})
          .filter(([dateKey, day]) =>
            dateKey < today &&
            day &&
            typeof day === "object" &&
            !Array.isArray(day)
          )
          .map(([dateKey, day]) => ({
            id: `${plan.id}-${dateKey}`,
            dateKey,
            planType: plan.planType || "Meal",
            meals: mealTypes.flatMap(type => {
              const meal = day[type];
              return meal?.name ? [{ type, ...meal }] : [];
            })
          }))
          .filter(day => day.meals.length > 0)
      );
      setPastDays(entries.sort((first, second) =>
        second.dateKey.localeCompare(first.dateKey)
      ));
    };

    loadMealPlans()
      .then(plans => {
        if (active) updatePastDays(plans);
      })
      .catch(error => {
        if (active) {
          showAppToast(error.message || "Unable to refresh meal history.", "error");
          updatePastDays(readMealPlanHistory());
        }
      })
      .finally(() => {
        if (active) setIsLoadingHistory(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const handleNavigation = page => {
    setActivePage(page);
    if (onNavigate) onNavigate(page);
  };

  const reuseHistoryDay = async day => {
    if (isReusing) return;

    const planId = createMealPlanId();
    const today = toDateInputValue(new Date());
    const reusedMeals = Object.fromEntries(
      day.meals.map(({ type, ...meal }) => [type, meal])
    );
    const newPlan = {
      planId,
      planType: "Daily",
      mealPlan: { [today]: reusedMeals }
    };

    setIsReusing(true);
    setReuseError("");
    setReuseErrorDayId(day.id);
    try {
      await saveMealPlan(planId, newPlan, false);
      saveMealPlanSnapshot(newPlan, planId);
      handleNavigation("Generated Meal Plans");
    } catch (error) {
      setReuseError(
        error instanceof Error
          ? error.message
          : "Unable to reuse this meal plan. Please try again."
      );
    } finally {
      setIsReusing(false);
    }
  };

  return (
    <div className="meal-layout planner-layout">
      <aside className="meal-sidebar">
        <div className="meal-logo">
          <button type="button" className="meal-logo-button" onClick={() => handleNavigation("Home")} aria-label="Go to Home" title="Go to Home">
            <img alt="MealMind" className="meal-logo-image" src={logo} />
          </button>
        </div>
        <p className="sidebar-label">MENU</p>
        <div className="sidebar-links">
          {navItems.map(item => (
            <button
              aria-label={item.name}
              title={item.name}
              className={`sidebar-btn${activePage === item.name ? " selected" : ""}`}
              key={item.name}
              onClick={() => handleNavigation(item.name)}
              type="button"
            >
              <span className="sidebar-icon">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </div>
        <button
          className="logout-btn"
          onClick={() => handleNavigation("Logout")}
          type="button"
        >
          ↪ Logout
        </button>
      </aside>

    <main className="past-meal-history-page">
      <header className="past-meal-history-header">
        <div>
          <p className="past-meal-history-eyebrow">YOUR MEALMIND COLLECTION</p>
          <h1>Meal History</h1>
          <p>Generated meals automatically appear here after their scheduled date.</p>
        </div>
        <div className="past-meal-history-actions">
          <button
            className="past-meal-history-primary"
            onClick={() => handleNavigation("Meal Planner")}
            type="button"
          >
            + Create a plan
          </button>
        </div>
      </header>

      {isLoadingHistory && (
        <p className="app-inline-loading" role="status" aria-live="polite">
          Loading meal history...
        </p>
      )}

      {pastDays.length === 0 ? (
        <section className="past-meal-history-empty">
          <h2>No past meals yet</h2>
          <p>Generated meals will move here automatically after their scheduled date.</p>
          <button
            type="button"
            className="past-meal-history-primary"
            onClick={() => handleNavigation("Meal Planner")}
          >
            Create a Meal Plan
          </button>
        </section>
      ) : (
        <section aria-label="Past generated meals" className="past-meal-history-list">
          {pastDays.map(day => (
            <article className="past-meal-history-card" key={day.id}>
              <header className="past-meal-history-card-header">
                <div>
                  <span className="past-meal-history-badge">
                    {day.planType} plan
                  </span>
                  <h2>{formatPlanDate(day.dateKey)}</h2>
                </div>
                <div className="past-meal-history-day-actions">
                  <span className="past-meal-history-count">
                    {day.meals.length} {day.meals.length === 1 ? "meal" : "meals"}
                  </span>
                  <button
                    className="past-meal-history-reuse-button"
                    disabled={isReusing}
                    onClick={() => reuseHistoryDay(day)}
                    type="button"
                  >
                    {isReusing && reuseErrorDayId === day.id
                      ? "Adding..."
                      : "Reuse this day"}
                  </button>
                </div>
              </header>
              {reuseErrorDayId === day.id && reuseError && (
                <p className="past-meal-reuse-error" role="alert">
                  {reuseError}
                </p>
              )}
              <div className="past-meal-history-meals">
                {day.meals.map(meal => {
                  const recipe = getMealRecipe(meal, meal.type);
                  return (
                    <article
                      className="past-meal-history-meal"
                      key={`${day.id}-${meal.type}`}
                    >
                      {(recipe.image || meal.image) && (
                        <img
                          alt={meal.name}
                          loading="lazy"
                          src={recipe.image || meal.image}
                        />
                      )}
                      <span>{meal.type}</span>
                      <strong>{meal.name}</strong>
                      <MealNutrition meal={meal} mealType={meal.type} />
                      <details>
                        <summary>View recipe</summary>
                        <h3>{recipe.name}</h3>
                        <p>Ingredients</p>
                        <ul>
                          {recipe.ingredients.map((ingredient, index) => (
                            <li key={`${ingredient}-${index}`}>{ingredient}</li>
                          ))}
                        </ul>
                        <p>Instructions</p>
                        <ol>
                          {recipe.steps.map((step, index) => (
                            <li key={`${index}-${step}`}>{step}</li>
                          ))}
                        </ol>
                      </details>
                    </article>
                  );
                })}
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
    </div>
  );
}

export default MealHistory;
