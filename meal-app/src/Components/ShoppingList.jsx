import React, { useEffect, useMemo, useState } from "react";
import { getMealRecipe } from "./mealRecipeUtils";
import {
  getMealMindStorageKey,
  deleteMealPlanSnapshot,
  readMealPlanHistory,
  toDateInputValue,
  deleteMealPlan as deleteMealPlanFromApi,
  loadMealPlans
} from "./mealPlan";
import PantryTracker from "./Pantry tracker";
import { showAppToast } from "./AppFeedback";
import logo from "../Pages/logo.png";
import "./style.css";

const SHOPPING_CHECKED_KEY = getMealMindStorageKey("mealMindShoppingChecked");
const MEAL_TYPES = ["Breakfast", "Lunch", "Snack", "Dinner"];
const navItems = [
  { name: "Home", icon: "⌂" },
  { name: "Meal Planner", icon: "▦" },
  { name: "Generated Meal Plans", icon: "◷" },
  { name: "Shopping List", icon: "🛒" },
  { name: "Meal Suggestion", icon: "✧" },
  { name: "Favorites", icon: "♡" },
  { name: "Meal History", icon: "◴" }
];

function readSavedPlans() {
  const savedPlans = readMealPlanHistory();
  try {
    const saved = localStorage.getItem(getMealMindStorageKey("mealMindPlanner"));
    const planner = saved ? JSON.parse(saved) : null;
    const currentPlanId = planner?.planId || "legacy-current-plan";
    if (
      planner?.mealPlan &&
      typeof planner.mealPlan === "object" &&
      !Array.isArray(planner.mealPlan) &&
      !savedPlans.some(plan => plan.id === currentPlanId)
    ) {
      savedPlans.push({ ...planner, id: currentPlanId });
    }
  } catch {
    return savedPlans;
  }
  return savedPlans;
}

function readCheckedItems() {
  try {
    const saved = localStorage.getItem(SHOPPING_CHECKED_KEY);
    const checkedItems = saved ? JSON.parse(saved) : [];
    return Array.isArray(checkedItems) ? checkedItems : [];
  } catch {
    return [];
  }
}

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

function ShoppingList({ onNavigate }) {
  const [mealPlans, setMealPlans] = useState(readSavedPlans);
  const [checkedItems, setCheckedItems] = useState(readCheckedItems);
  const [range, setRange] = useState("all");
  const [ingredientSearch, setIngredientSearch] = useState("");
  const [activePage, setActivePage] = useState("Shopping List");
  const [isPantryOpen, setIsPantryOpen] = useState(false);
  const [isLoadingPlans, setIsLoadingPlans] = useState(true);
  const todayKey = toDateInputValue(new Date());

  useEffect(() => {
    let active = true;
    setIsLoadingPlans(true);
    loadMealPlans()
      .then(plans => {
        if (active) setMealPlans(plans);
      })
      .catch(error => {
        if (active) showAppToast(error.message || "Unable to refresh meal plans.", "error");
      })
      .finally(() => {
        if (active) setIsLoadingPlans(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const shoppingItems = useMemo(() => {
    return mealPlans.map(plan => ({
      id: plan.id,
      planType: plan.planType || "Meal",
      savedAt: plan.savedAt,
      days: Object.entries(plan.mealPlan || {})
        .filter(([dateKey, day]) =>
          (range !== "today" || dateKey === todayKey) &&
          day && typeof day === "object" && !Array.isArray(day)
        )
        .map(([dateKey, day]) => ({
          dateKey,
          meals: MEAL_TYPES.flatMap(type => {
            const meal = day[type];
            if (!meal?.name) return [];

            const mealId = `${plan.id}-${dateKey}-${type}`;
            const recipe = getMealRecipe(meal, type);
            const price = Number(meal.price ?? recipe.estimatedPrice);
            const recipeIngredients = recipe.ingredients;
            const ingredients = Array.isArray(meal.customIngredients)
              ? meal.customIngredients
              : Array.isArray(meal.ingredients)
                ? meal.ingredients
                : recipeIngredients;
            return [{
              id: mealId,
              type,
              name: meal.name,
              price: Number.isFinite(price) && price > 0 ? price : null,
              ingredients: [...new Map(
                ingredients
                  .map(ingredient => ingredient.trim())
                  .filter(Boolean)
                  .map(ingredient => [ingredient.toLowerCase(), ingredient])
              ).values()].map(ingredient => ({
                id: `${mealId}-${ingredient.toLowerCase()}`,
                name: ingredient
              }))
            }];
          })
        }))
        .filter(day => day.meals.length > 0)
        .sort((first, second) => second.dateKey.localeCompare(first.dateKey))
    }))
      .filter(plan => plan.days.length > 0)
      .sort((first, second) =>
        Date.parse(second.savedAt || "") - Date.parse(first.savedAt || "") ||
        second.days[0].dateKey.localeCompare(first.days[0].dateKey)
      );
  }, [mealPlans, range, todayKey]);

  useEffect(() => {
    localStorage.setItem(SHOPPING_CHECKED_KEY, JSON.stringify(checkedItems));
  }, [checkedItems]);

  const toggleItem = id => {
    setCheckedItems(current =>
      current.includes(id)
        ? current.filter(item => item !== id)
        : [...current, id]
    );
  };

  const deletePlan = async plan => {
    if (!window.confirm(`Delete this ${plan.planType.toLowerCase()} meal plan and its shopping list? This cannot be undone.`)) {
      return;
    }

    try {
      await deleteMealPlanFromApi(plan.id);
      deleteMealPlanSnapshot(plan.id);
      setMealPlans(currentPlans => currentPlans.filter(item => item.id !== plan.id));
    } catch (error) {
      showAppToast(error.message || "Unable to remove this meal plan.", "error");
    }
  };

  const handleNavigation = page => {
    setActivePage(page);
    if (onNavigate) onNavigate(page);
  };

  const allIngredients = shoppingItems.flatMap(plan =>
    plan.days.flatMap(day => day.meals.flatMap(meal => meal.ingredients))
  );
  const visibleShoppingItems = ingredientSearch.trim()
    ? shoppingItems.map(plan => ({
        ...plan,
        days: plan.days.map(day => ({
          ...day,
          meals: day.meals.map(meal => ({
            ...meal,
            ingredients: meal.ingredients.filter(item =>
              item.name.toLowerCase().includes(ingredientSearch.trim().toLowerCase())
            )
          })).filter(meal => meal.ingredients.length > 0)
        })).filter(day => day.meals.length > 0)
      })).filter(plan => plan.days.length > 0)
    : shoppingItems;
  const completedCount = allIngredients.filter(item =>
    checkedItems.includes(item.id)
  ).length;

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

    <div className={`shopping-list-workspace${isPantryOpen ? " pantry-open" : ""}`}>
    <main className="shopping-list-page">
      <header className="shopping-list-header">
        <div>
          <p className="shopping-list-eyebrow">MEALMIND ORGANIZER</p>
          <h1>Shopping List</h1>
          <p>Ingredients from your generated meal plan, gathered in one place.</p>
        </div>
        <div className="shopping-list-actions">
          <button
            aria-expanded={isPantryOpen}
            aria-controls="pantry-drawer"
            className="shopping-list-secondary"
            onClick={() => setIsPantryOpen(true)}
            type="button"
          >
            Pantry Tracker
          </button>
          <button
            className="shopping-list-primary"
            onClick={() => handleNavigation("Meal Planner")}
            type="button"
          >
            Open Meal Planner
          </button>
        </div>
      </header>

      <section className="shopping-list-panel">
        <div className="shopping-list-toolbar">
          <label htmlFor="shoppingListRange">Show ingredients for</label>
          <select
            id="shoppingListRange"
            onChange={event => setRange(event.target.value)}
            value={range}
          >
            <option value="all">All planned meals</option>
            <option value="today">Today's meals</option>
          </select>
          <span className="shopping-list-progress">
            {completedCount} of {allIngredients.length} checked
          </span>
          <label htmlFor="shoppingIngredientSearch">Search ingredients</label>
          <input
            id="shoppingIngredientSearch"
            type="search"
            value={ingredientSearch}
            onChange={event => setIngredientSearch(event.target.value)}
            placeholder="Search ingredient"
          />
        </div>

        {isLoadingPlans && (
          <p className="app-inline-loading" role="status" aria-live="polite">
            Loading meal plans...
          </p>
        )}

        {visibleShoppingItems.length === 0 ? (
          <div className="shopping-list-empty">
            <span aria-hidden="true"></span>
            <h2>{ingredientSearch ? "No matching ingredients" : "No ingredients to show yet"}</h2>
            <p>
              {ingredientSearch
                ? "Clear the search to see all planned ingredients."
                : "Generate a meal plan to build your shopping list."}
            </p>
            <button
              className="shopping-list-primary"
              onClick={() => ingredientSearch
                ? setIngredientSearch("")
                : handleNavigation("Meal Planner")}
              type="button"
            >
              {ingredientSearch ? "Clear Search" : "Create a meal plan"}
            </button>
          </div>
        ) : (
          <div className="shopping-list-plans">
            {visibleShoppingItems.map(plan => (
              <article className="shopping-list-plan" key={plan.id}>
                <header className="shopping-list-plan-header">
                  <div>
                    <h2>{plan.planType} Meal Plan</h2>
                    <p className="shopping-list-plan-type">
                      {plan.days.length} {plan.days.length === 1 ? "planned day" : "planned days"}
                    </p>
                  </div>
                  <button
                    aria-label={`Delete ${plan.planType.toLowerCase()} meal plan`}
                    className="shopping-list-delete-plan"
                    onClick={() => deletePlan(plan)}
                    type="button"
                  >
                    Delete plan
                  </button>
                </header>
                <div className="shopping-list-days">
                  {plan.days.map(day => (
                    <section className="shopping-list-day" key={day.dateKey}>
                      <h3>{formatPlanDate(day.dateKey)}</h3>
                      <div className="shopping-list-meal-grid">
                        {day.meals.map(meal => (
                          <article className="shopping-list-meal-card" key={meal.id}>
                            <h4>{meal.type}</h4>
                            <p className="shopping-list-meal-name">{meal.name}</p>
                            <p className="shopping-list-meal-price">
                              Estimated cost: {meal.price === null
                                ? "Unavailable"
                                : `₱${meal.price.toLocaleString()}`}
                            </p>
                            <p className="shopping-list-ingredients-label">
                              Ingredients
                            </p>
                            <ul className="shopping-list-items">
                              {meal.ingredients.map(item => {
                                const isChecked = checkedItems.includes(item.id);
                                return (
                                  <li
                                    className={isChecked
                                      ? "shopping-list-item is-checked"
                                      : "shopping-list-item"}
                                    key={item.id}
                                  >
                                    <label>
                                      <input
                                        checked={isChecked}
                                        onChange={() => toggleItem(item.id)}
                                        type="checkbox"
                                      />
                                      <span className="shopping-list-item-name">
                                        {item.name}
                                      </span>
                                    </label>
                                  </li>
                                );
                              })}
                            </ul>
                          </article>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
    {isPantryOpen && (
      <PantryTracker onClose={() => setIsPantryOpen(false)} />
    )}
    </div>
    </div>
  );
}

export default ShoppingList;
