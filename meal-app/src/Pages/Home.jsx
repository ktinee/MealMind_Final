
import React, { useEffect, useState } from "react";
import Profile from "./Profile";
import MealPlanner from "../Components/Meal Planner";
import MealPlanHistory from "../Components/GeneratedMeal";
import PastMealHistory from "../Components/MealHistory";
import ShoppingList from "../Components/ShoppingList";
import MealSuggestion from "../Components/Meal Suggestion";
import Favorites from "../Components/Favorites";
import logo from "./logo.png";
import MealNutrition, {
  calculateMealNutrition
} from "../Components/MealNutrition";
import { RECIPES_BY_MEAL } from "../Components/AllRecipe";
import {
  loadMealPlans,
  loadMostGeneratedMeals,
  toDateInputValue,
  readCurrentMealPlan,
  readMealPlanHistory
} from "../Components/mealPlan";
import {
  readFavoriteMeals,
  removeFavoriteMeal,
  saveFavoriteMeal
} from "../Components/favoriteMealsStorage";
import { getMealRecipe } from "../Components/mealRecipeUtils";
import { requestLogout, showAppToast } from "../Components/AppFeedback";
import "./style.css";
const SESSION_KEY = "mealmind_session";

function getSessionUsername() {
  try {
    const savedSession = window.localStorage.getItem(SESSION_KEY);
    const session = savedSession ? JSON.parse(savedSession) : null;
    return typeof session?.username === "string" && session.username.trim()
      ? session.username.trim()
      : "User";
  } catch {
    return "User";
  }
}

const meals = ["Breakfast", "Lunch", "Snack", "Dinner"].flatMap(category =>
  (RECIPES_BY_MEAL[category] || []).map(recipe => ({
    ...recipe,
    id: `${category}-${recipe.name}`,
    category
  }))
);

function readLocalMealPlans() {
  const savedPlans = readMealPlanHistory();
  const currentPlan = readCurrentMealPlan();
  if (!currentPlan?.mealPlan) return savedPlans;

  const currentPlanId = currentPlan.planId || "legacy-current-plan";
  return [
    { ...currentPlan, id: currentPlanId },
    ...savedPlans.filter(plan => plan.id !== currentPlanId)
  ];
}

function mergeMealPlans(primaryPlans, fallbackPlans) {
  const plansById = new Map(
    fallbackPlans.map(plan => [plan.id, plan])
  );
  primaryPlans.forEach(plan => plansById.set(plan.id, plan));
  return [...plansById.values()];
}

function getCalendarDays(month) {
  const firstOfMonth = new Date(month.getFullYear(), month.getMonth(), 1);
  const mondayOffset = (firstOfMonth.getDay() + 6) % 7;
  const daysInMonth = new Date(
    month.getFullYear(),
    month.getMonth() + 1,
    0
  ).getDate();
  const cellCount = Math.ceil((mondayOffset + daysInMonth) / 7) * 7;
  const calendarStart = new Date(
    month.getFullYear(),
    month.getMonth(),
    1 - mondayOffset
  );

  return Array.from({ length: cellCount }, (_, index) => {
    const date = new Date(
      calendarStart.getFullYear(),
      calendarStart.getMonth(),
      calendarStart.getDate() + index
    );
    return {
      date,
      dateKey: toDateInputValue(date),
      isCurrentMonth: date.getMonth() === month.getMonth()
    };
  });
}

const navigation = [
  { name: "Home", icon: "⌂" },
  { name: "Meal Planner", icon: "▦" },
  { name: "Generated Meal Plans", icon: "◷", page: "Generated Meal Plans" },
  { name: "Shopping List", icon: "🛒" },
  { name: "Meal Suggestion", icon: "✧" },
  { name: "Favorites", icon: "♡" },
  { name: "Meal History", icon: "◴" }
];

function Home({ onNavigate, initialPage = "Home" }) {
  const [activePage, setActivePage] = useState(initialPage);
  const [activeCategory, setActiveCategory] = useState("All");
  const [favorites, setFavorites] = useState(readFavoriteMeals);
  const [search, setSearch] = useState("");
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [openMealRecipe, setOpenMealRecipe] = useState(null);
  const [openRecommendationRecipe, setOpenRecommendationRecipe] = useState(null);
  const [mealPlans, setMealPlans] = useState(readLocalMealPlans);
  const [mostGeneratedMeal, setMostGeneratedMeal] = useState(null);
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const date = new Date();
    return new Date(date.getFullYear(), date.getMonth(), 1);
  });
  const [isLoadingMealData, setIsLoadingMealData] = useState(true);
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(() =>
    toDateInputValue(new Date())
  );
  const username = getSessionUsername();
  const today = new Date();
  const todayKey = toDateInputValue(today);
  const weekday = today.toLocaleDateString("en-US", { weekday: "long" });

  useEffect(() => {
    if (activePage !== "Home") return undefined;

    let active = true;
    setIsLoadingMealData(true);
    setMealPlans(readLocalMealPlans());
    Promise.allSettled([
      loadMealPlans(),
      loadMostGeneratedMeals()
    ]).then(results => {
      if (!active) return;

      const [plansResult, mealsResult] = results;
      if (plansResult.status === "fulfilled") {
        setMealPlans(mergeMealPlans(plansResult.value, readLocalMealPlans()));
      } else {
        showAppToast("Meal plans could not be refreshed. Showing saved plans.", "error");
      }

      if (mealsResult.status === "fulfilled") {
        setMostGeneratedMeal(mealsResult.value[0] || null);
      }
      setIsLoadingMealData(false);
    });
    return () => {
      active = false;
    };
  }, [activePage, todayKey]);

  const planForToday = mealPlans
    .map(plan => ({
      day: plan.mealPlan?.[todayKey] || plan.mealPlan?.[weekday],
      timestamp: Date.parse(plan.updatedAt || plan.savedAt || "") || 0
    }))
    .filter(plan => plan.day)
    .sort((first, second) => second.timestamp - first.timestamp)[0]?.day || {};
  const dailyMeals = ["Breakfast", "Lunch", "Dinner", "Snack"].map(category => {
    const plannedMeal = planForToday[category];
    const recipe = plannedMeal?.name
      ? getMealRecipe(plannedMeal, category)
      : null;
    const nutrition = plannedMeal?.name
      ? calculateMealNutrition(plannedMeal, category)
      : { calories: 0, protein: 0, carbs: 0, fat: 0 };
    return {
      category,
      name: plannedMeal?.name || "No meal planned",
      calories: nutrition.calories,
      price: plannedMeal?.price ?? recipe?.estimatedPrice ?? 0,
      isPlanned: Boolean(plannedMeal?.name),
      hasNutrition: Boolean(plannedMeal?.name),
      image: recipe?.image || plannedMeal?.image || "",
      recipe,
      macros: {
        protein: nutrition.protein,
        carbs: nutrition.carbs,
        fat: nutrition.fat
      }
    };
  });

  const totalCalories = dailyMeals.reduce(
    (total, meal) => total + Number(meal.calories || 0), 0
  );
  const totalMacros = dailyMeals.reduce((total, meal) => ({
    protein: total.protein + meal.macros.protein,
    carbs: total.carbs + meal.macros.carbs,
    fat: total.fat + meal.macros.fat
  }), { protein: 0, carbs: 0, fat: 0 });
  const totalEstimatedCost = dailyMeals.reduce(
    (total, meal) => total + Number(meal.price || 0), 0
  );
  const plannedMealCount = dailyMeals.filter(meal => meal.isPlanned).length;
  const mealCountsByDate = new Map();
  const mealNamesByDate = new Map();
  mealPlans.forEach(plan => {
    Object.entries(plan.mealPlan || {}).forEach(([dateKey, day]) => {
      if (!day || typeof day !== "object" || Array.isArray(day)) return;
      const names = ["Breakfast", "Lunch", "Snack", "Dinner"].flatMap(
        category => day[category]?.name
          ? [`${category}: ${day[category].name}`]
          : []
      );
      if (names.length) {
        mealCountsByDate.set(
          dateKey,
          (mealCountsByDate.get(dateKey) || 0) + names.length
        );
        mealNamesByDate.set(dateKey, [
          ...(mealNamesByDate.get(dateKey) || []),
          ...names
        ]);
      }
    });
  });
  const calendarDays = getCalendarDays(calendarMonth);
  const calendarMonthLabel = calendarMonth.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric"
  });
  const weekdayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const featuredMeal = mostGeneratedMeal
    ? meals.find(meal =>
        meal.category === mostGeneratedMeal.category &&
        meal.name.toLowerCase() === mostGeneratedMeal.name.toLowerCase()
      )
    : null;
  const featuredRecipe = featuredMeal
    ? getMealRecipe(featuredMeal, featuredMeal.category)
    : null;

  useEffect(() => {
    if (!mostGeneratedMeal) return;

    const savedMeal = mealPlans
      .flatMap(plan => Object.values(plan.mealPlan || {}))
      .map(day => day?.[mostGeneratedMeal.category])
      .find(meal =>
        typeof meal?.name === "string" &&
        meal.name.trim().toLowerCase() === mostGeneratedMeal.name.toLowerCase()
      );
    const mealDetails = savedMeal || featuredMeal || mostGeneratedMeal;
    const recipe = getMealRecipe(mealDetails, mostGeneratedMeal.category);

    setFavorites(saveFavoriteMeal({
      name: mostGeneratedMeal.name,
      category: mostGeneratedMeal.category,
      image: recipe.image || mealDetails.image || "",
      calories: mealDetails.calories ?? recipe.calories,
      price: mealDetails.price ?? recipe.estimatedPrice,
      ingredients: mealDetails.customIngredients || mealDetails.ingredients || recipe.ingredients,
      steps: mealDetails.customSteps || mealDetails.steps || recipe.steps
    }));
  }, [mostGeneratedMeal, mealPlans, featuredMeal]);

  const categories = ["All", "Breakfast", "Lunch", "Snack", "Dinner"];

  const matchingMeals = meals.filter(meal => {
    const matchesCategory =
      activeCategory === "All" || meal.category === activeCategory;

    const matchesSearch =
      meal.name.toLowerCase().includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });
  const filteredMeals = activeCategory === "All"
    ? categories.slice(1).flatMap(category =>
        matchingMeals
          .filter(meal => meal.category === category)
          .slice(0, 2)
      )
    : matchingMeals.slice(0, 8);

  const handleNavigation = (page) => {
    if (page === "My Profile") {
      setIsProfileOpen(true);
      return;
    }

    if (page === "Logout") {
      requestLogout();
      return;
    }

    setActivePage(page);

    if (onNavigate) {
      onNavigate(page);
    }
  };

  const renderProfile = () => isProfileOpen ? (
    <Profile
      onClose={() => setIsProfileOpen(false)}
      favoriteMeals={favorites}
      onAddFavorites={() => {
        setIsProfileOpen(false);
        handleNavigation("Favorites");
      }}
    />
  ) : null;

  const isFavorite = meal =>
    favorites.some(favorite =>
      favorite.name === meal.name && favorite.category === meal.category
    );

  const toggleFavorite = meal => {
    const existing = favorites.find(favorite =>
      favorite.name === meal.name && favorite.category === meal.category
    );
    if (existing) {
      setFavorites(removeFavoriteMeal(existing.id));
      showAppToast("Favorite meal removed.");
      return;
    }

    const recipe = getMealRecipe(meal, meal.category);
    setFavorites(saveFavoriteMeal({
      name: meal.name,
      category: meal.category,
      image: recipe.image || meal.image,
      calories: meal.calories ?? recipe.calories,
      price: meal.price ?? recipe.estimatedPrice,
      ingredients: recipe.ingredients,
      steps: recipe.steps
    }));
    showAppToast("Meal added to favorites.");
  };

  if (activePage === "Meal Planner") {
    return (
      <>
        <MealPlanner
          initialDate={selectedCalendarDate}
          onNavigate={handleNavigation}
        />
        {renderProfile()}
      </>
    );
  }

  if (activePage === "Generated Meal Plans") {
    return (
      <>
        <MealPlanHistory onNavigate={handleNavigation} />
        {renderProfile()}
      </>
    );
  }

  if (activePage === "Meal History") {
    return (
      <>
        <PastMealHistory onNavigate={handleNavigation} />
        {renderProfile()}
      </>
    );
  }

  if (activePage === "Shopping List") {
    return (
      <>
        <ShoppingList onNavigate={handleNavigation} />
        {renderProfile()}
      </>
    );
  }

  if (activePage === "Meal Suggestion") {
    return (
      <>
        <MealSuggestion onNavigate={handleNavigation} />
        {renderProfile()}
      </>
    );
  }

  if (activePage === "Favorites") {
    return (
      <>
        <Favorites onNavigate={handleNavigation} />
        {renderProfile()}
      </>
    );
  }

  return (
    <div className="meal-layout">

      {/* SIDEBAR */}
      <aside className="meal-sidebar">
        <div className="meal-logo">
          <button
            type="button"
            className="meal-logo-button"
            onClick={() => handleNavigation("Home")}
            aria-label="Go to Home"
            title="Go to Home"
          >
            <img alt="MealMind" className="meal-logo-image" src={logo} />
          </button>
        </div>

        <p className="sidebar-label">MENU</p>

        <div className="sidebar-links">
          {navigation.map((item) => (
            <button
              key={item.name}
              aria-label={item.name}
              title={item.name}
              className={`sidebar-btn ${
                activePage === (item.page || item.name) ? "selected" : ""
              }`}
              onClick={() => handleNavigation(item.page || item.name)}
            >
              <span className="sidebar-icon">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </div>

        <button
          className="logout-btn"
          onClick={() => handleNavigation("Logout")}
        >
          ↪ Logout
        </button>

      </aside>

      {/* MAIN CONTENT */}
      <main className="meal-main">

        {/* HEADER */}
        <header className="meal-header">

          <div>
            <p className="header-small">YOUR HEALTHY FOOD COMPANION</p>
            <h2>Hello, {username}</h2>
            <p
              className={`home-data-status${isLoadingMealData ? " is-loading" : ""}`}
              role="status"
              aria-live="polite"
            >
              {isLoadingMealData ? "Loading meal data..." : "Meal data updated"}
            </p>
          </div>

          <div className="home-header-actions">
            <button
              className="profile-btn"
              onClick={() => setIsProfileOpen(true)}
              type="button"
            >
              My Profile
            </button>
          </div>

        </header>

        <div className="home-overview-grid">
          <section aria-label="Meal plan calendar" className="home-calendar-card">
            <header className="home-calendar-header">
              <div>
                <p className="home-widget-eyebrow">YOUR SCHEDULE</p>
                <h2>Meal calendar</h2>
              </div>
              <div className="home-calendar-controls">
                <button
                  aria-label="Previous month"
                  onClick={() => setCalendarMonth(current =>
                    new Date(current.getFullYear(), current.getMonth() - 1, 1)
                  )}
                  type="button"
                >
                  ‹
                </button>
                <button
                  aria-label="Next month"
                  onClick={() => setCalendarMonth(current =>
                    new Date(current.getFullYear(), current.getMonth() + 1, 1)
                  )}
                  type="button"
                >
                  ›
                </button>
              </div>
            </header>
            <p className="home-calendar-month">{calendarMonthLabel}</p>
            <div aria-hidden="true" className="home-calendar-grid home-calendar-weekdays">
              {weekdayLabels.map(day => <span key={day}>{day}</span>)}
            </div>
            <div aria-label={`${calendarMonthLabel} meal plan dates`} className="home-calendar-grid">
              {calendarDays.map(({ date, dateKey, isCurrentMonth }) => {
                const plannedCount = mealCountsByDate.get(dateKey) || 0;
                const plannedMeals = mealNamesByDate.get(dateKey) || [];
                const isToday = dateKey === todayKey;
                return (
                  <button
                    aria-label={`${date.toLocaleDateString(undefined, {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                      year: "numeric"
                    })}${plannedMeals.length
                      ? `, ${plannedMeals.join(", ")}`
                      : ", no generated meals planned"}`}
                    aria-pressed={selectedCalendarDate === dateKey}
                    className={`home-calendar-day${isCurrentMonth ? "" : " is-outside-month"}${isToday ? " is-today" : ""}${plannedCount ? " has-meals" : ""}${selectedCalendarDate === dateKey ? " is-selected" : ""}`}
                    key={dateKey}
                    onClick={() => setSelectedCalendarDate(dateKey)}
                    title={plannedCount ? `${plannedCount} meals planned` : undefined}
                    type="button"
                  >
                    <span>{date.getDate()}</span>
                    {plannedCount > 0 && (
                      <span aria-hidden="true" className="home-calendar-meal-count">
                        {plannedCount}
                      </span>
                    )}
                    <span className="home-calendar-meal-popover" role="tooltip">
                      <span className="home-calendar-popover-date-panel">
                        <span className="home-calendar-popover-heading">
                          <span className="home-calendar-popover-date">
                            <small>MEALS ON</small>
                            <strong>
                              {date.toLocaleDateString(undefined, {
                                month: "long",
                                day: "numeric"
                              })}
                            </strong>
                          </span>
                          {plannedMeals.length > 0 && (
                            <span className="home-calendar-popover-count">
                              {plannedMeals.length}
                            </span>
                          )}
                        </span>
                      </span>
                      <span className="home-calendar-popover-meals-panel">
                        {plannedMeals.length ? (
                          <span className="home-calendar-popover-meals">
                            {plannedMeals.map((meal, index) => {
                              const [category, ...nameParts] = meal.split(": ");
                              return (
                                <span
                                  className="home-calendar-popover-meal"
                                  key={`${dateKey}-${index}-${meal}`}
                                >
                                  <span className="home-calendar-popover-category">
                                    {category}
                                  </span>
                                  <span className="home-calendar-popover-name">
                                    {nameParts.join(": ")}
                                  </span>
                                </span>
                              );
                            })}
                          </span>
                        ) : (
                          <span className="home-calendar-popover-empty">
                            No generated meals planned
                          </span>
                        )}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <div className="home-dashboard-right">
            <div className="home-highlights-grid">
              <section className="welcome-card">
                <div className="favorite-meal-heading">
                  <p>MOST GENERATED MEAL</p>
                </div>
                <div className="favorite-meal-content">
                  {featuredMeal?.image && (
                    <img
                      alt={featuredMeal.name}
                      className="favorite-meal-image"
                      loading="lazy"
                      src={featuredMeal.image}
                    />
                  )}
                  <div className="favorite-meal-info">
                    <h1>{mostGeneratedMeal?.name || "No generated meals yet"}</h1>
                    {mostGeneratedMeal ? (
                      <>
                        <span>
                          {mostGeneratedMeal.category} · {mostGeneratedMeal.count}{" "}
                          {mostGeneratedMeal.count === 1 ? "point" : "points"}
                        </span>
                        {featuredRecipe && (
                          <MealNutrition
                            meal={featuredRecipe}
                            mealType={mostGeneratedMeal.category}
                          />
                        )}
                      </>
                    ) : (
                      <span>Generate and save a meal plan to see your most chosen meal.</span>
                    )}
                  </div>
                </div>
              </section>

              <section className="cost-card">
                <div className="cost-card-heading">
                  <span aria-hidden="true"></span>
                  <p>ESTIMATED MEAL COST</p>
                </div>
                <h1>₱{totalEstimatedCost.toLocaleString()}</h1>
                <p className="cost-card-description">
                  Total for today's generated meals
                </p>
              </section>
            </div>

            <section aria-label="Today's nutrition summary" className="calorie-card home-nutrition-card">
              <div className="home-nutrition-heading">
                <div className="calorie-top">
                  <p>DAILY NUTRITION SUMMARY</p>
                </div>
                <span className="home-nutrition-meal-count">
                  {plannedMealCount} of 4 meals planned
                </span>
              </div>
              <div className="home-nutrition-summary">
                <div>
                  <span>Calories</span>
                  <strong>{totalCalories.toLocaleString()}</strong>
                  <small>kcal</small>
                </div>
                <div>
                  <span>Protein</span>
                  <strong>{totalMacros.protein}</strong>
                  <small>g</small>
                </div>
                <div>
                  <span>Carbs</span>
                  <strong>{totalMacros.carbs}</strong>
                  <small>g</small>
                </div>
                <div>
                  <span>Fat</span>
                  <strong>{totalMacros.fat}</strong>
                  <small>g</small>
                </div>
              </div>
              <div
                aria-label="Estimated nutrition by meal"
                className="home-nutrition-breakdown"
                role="table"
              >
                <div className="home-nutrition-column-headings" role="row">
                  <span role="columnheader">Meal</span>
                  <span role="columnheader">kcal</span>
                  <span role="columnheader">Protein</span>
                  <span role="columnheader">Carbs</span>
                  <span role="columnheader">Fat</span>
                </div>
                {dailyMeals.map(meal => (
                  <div
                    className="home-nutrition-row"
                    key={meal.category}
                    role="row"
                  >
                    <span role="rowheader">{meal.category}</span>
                    <span role="cell">
                      {meal.hasNutrition ? meal.calories : "—"}
                    </span>
                    <span role="cell">
                      {meal.hasNutrition ? `${meal.macros.protein}g` : "—"}
                    </span>
                    <span role="cell">
                      {meal.hasNutrition ? `${meal.macros.carbs}g` : "—"}
                    </span>
                    <span role="cell">
                      {meal.hasNutrition ? `${meal.macros.fat}g` : "—"}
                    </span>
                  </div>
                ))}
              </div>
              <p className="home-nutrition-note">
                Per one-person serving. Macro values are rough estimates from recipe ingredients and calories; actual portions vary.
              </p>
            </section>
          </div>
        </div>

        <section className="meal-section home-today-plan-section">
          <div className="section-title">
            <div>
              <h2>Today's Meal Plan</h2>
              <p>Your meals scheduled for today</p>
            </div>
            <div className="meal-section-actions">
              <button
                className="view-btn"
                onClick={() => handleNavigation("Generated Meal Plans")}
              >
                View Generated Plans →
              </button>
            </div>
          </div>
          <div className="daily-meal-grid">
            {dailyMeals.map(meal => (
              <div className="daily-card" key={meal.category}>
                <div className="daily-card-top">
                  <span>{meal.category}</span>
                  <span className="meal-check">{meal.isPlanned ? "Done" : ""}</span>
                </div>
                {meal.isPlanned && meal.image && (
                  <img
                    alt={meal.name}
                    className="daily-card-image"
                    loading="lazy"
                    src={meal.image}
                  />
                )}
                <h3>{meal.name}</h3>
                {meal.isPlanned ? (
                  <MealNutrition
                    meal={{
                      ...meal.recipe,
                      calories: meal.calories,
                      protein: meal.macros.protein,
                      carbs: meal.macros.carbs,
                      fat: meal.macros.fat
                    }}
                    mealType={meal.category}
                  />
                ) : (
                  <p>Add a meal in Meal Planner</p>
                )}
                {meal.isPlanned && (
                  <>
                    <button
                      aria-expanded={openMealRecipe === meal.category}
                      className="daily-recipe-button"
                      onClick={() =>
                        setOpenMealRecipe(current =>
                          current === meal.category ? null : meal.category
                        )
                      }
                      type="button"
                    >
                      {openMealRecipe === meal.category
                        ? "Hide Recipe"
                        : "View Recipe"}
                    </button>
                    {openMealRecipe === meal.category && (
                      <div className="daily-recipe-details">
                        <strong>Ingredients</strong>
                        <ul>
                          {meal.recipe.ingredients.map((ingredient, index) => (
                            <li key={`${ingredient}-${index}`}>{ingredient}</li>
                          ))}
                        </ul>
                        <strong>Instructions</strong>
                        <ol>
                          {meal.recipe.steps.map((step, index) => (
                            <li key={`${index}-${step}`}>{step}</li>
                          ))}
                        </ol>
                      </div>
                    )}
                  </>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* MEAL RECOMMENDATIONS */}
        <div className="meal-section">

          <div className="section-title">
            <div>
              <h2>Meal Recommendations</h2>
              <p>Discover something delicious today!</p>
            </div>

            <button
              className="view-btn"
              onClick={() => handleNavigation("Meal Suggestion")}
            >
              Explore More →
            </button>
          </div>

          {/* CATEGORY BUTTONS */}
          <div className="meal-filter">

            {categories.map(category => (
              <button
                key={category}
                className={
                  activeCategory === category ? "filter-active" : ""
                }
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}

          </div>

          {/* SEARCH */}
          <input
            className="meal-search"
            type="text"
            placeholder="Search your favorite meals..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {/* RECOMMENDED MEALS */}
          <div className="recommended-grid">

            {filteredMeals.map(meal => (

              <div className="recommend-card" key={meal.id}>

                <div className="meal-image">
                  {meal.image && <img src={meal.image} alt={meal.name} />}

                  <button
                    aria-label={`${isFavorite(meal) ? "Remove" : "Add"} ${meal.name} ${isFavorite(meal) ? "from" : "to"} favorites`}
                    aria-pressed={isFavorite(meal)}
                    className={`favorite-btn${isFavorite(meal) ? " is-favorite" : ""}`}
                    onClick={() => toggleFavorite(meal)}
                    title={isFavorite(meal) ? "Remove from favorites" : "Add to favorites"}
                    type="button"
                  >
                    {isFavorite(meal) ? "♥" : "♡"}
                  </button>

                  <span className="image-category">
                    {meal.category}
                  </span>
                </div>

                <div className="recommend-info">

                  <h3>{meal.name}</h3>

                  <div className="recommend-bottom">
                    <MealNutrition
                      meal={meal}
                      mealType={meal.category}
                    />

                    <button
                      aria-expanded={openRecommendationRecipe === meal.id}
                      className="recommend-recipe-button"
                      onClick={() =>
                        setOpenRecommendationRecipe(current =>
                          current === meal.id ? null : meal.id
                        )
                      }
                      type="button"
                    >
                      {openRecommendationRecipe === meal.id
                        ? "Hide Recipe"
                        : "View Recipe →"}
                    </button>
                  </div>

                {openRecommendationRecipe === meal.id && (
                  <div className="daily-recipe-details">
                    <strong>Ingredients</strong>
                    <ul>
                      {meal.ingredients.map((ingredient, index) => (
                        <li key={`${ingredient}-${index}`}>{ingredient}</li>
                      ))}
                    </ul>
                    <strong>Instructions</strong>
                    <ol>
                      {meal.process.map((step, index) => (
                        <li key={`${index}-${step}`}>{step}</li>
                      ))}
                    </ol>
                  </div>
                )}

                </div>

              </div>

            ))}

            {filteredMeals.length === 0 && (
              <div className="no-meals">
                No meals found. Try another search.
              </div>
            )}

          </div>

        </div>
      </main>

      {renderProfile()}
    </div>
  );
}

export default Home;
