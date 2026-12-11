import React, { useState } from "react";
import {
  readFavoriteMeals,
  removeFavoriteMeal
} from "./favoriteMealsStorage";
import { getMealRecipe } from "./mealRecipeUtils";
import MealNutrition from "./MealNutrition";
import logo from "../Pages/logo.png";
import { showAppToast } from "./AppFeedback";
import "./favorites.css";

const navItems = [
  { name: "Home", icon: "⌂" },
  { name: "Meal Planner", icon: "▦" },
  { name: "Generated Meal Plans", icon: "◷" },
  { name: "Shopping List", icon: "🛒" },
  { name: "Meal Suggestion", icon: "✧" },
  { name: "Favorites", icon: "♡" },
  { name: "Meal History", icon: "◴" }
];

function Favorites({ onNavigate }) {
  const [favorites, setFavorites] = useState(readFavoriteMeals);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const handleNavigation = page => {
    if (onNavigate) onNavigate(page);
  };

  const handleRemove = mealId => {
    setFavorites(removeFavoriteMeal(mealId));
    showAppToast("Favorite meal removed.");
  };

  const categories = ["All", ...new Set(
    favorites
      .map(meal => meal.category || meal.type)
      .filter(Boolean)
  )];
  const visibleFavorites = favorites.filter(meal => {
    const matchesCategory =
      category === "All" || (meal.category || meal.type) === category;
    const matchesSearch =
      !search.trim() ||
      meal.name.toLowerCase().includes(search.trim().toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="meal-layout planner-layout">
      <aside className="meal-sidebar">
      <div className="meal-logo">
        <button type="button" className="meal-logo-button" onClick={() => handleNavigation("Home")} aria-label="Go to Home" title="Go to Home">
          <img alt="MealMind" className="meal-logo-image" src={logo} />
        </button>
      </div>
        <p className="sidebar-label">MENU</p>
        <nav aria-label="Main navigation" className="sidebar-links">
          {navItems.map(item => (
            <button
              aria-label={item.name}
              title={item.name}
              aria-current={item.name === "Favorites" ? "page" : undefined}
              className={`sidebar-btn${item.name === "Favorites" ? " selected" : ""}`}
              key={item.name}
              onClick={() => handleNavigation(item.name)}
              type="button"
            >
              <span className="sidebar-icon">{item.icon}</span>
              {item.name}
            </button>
          ))}
        </nav>
        <button
          className="logout-btn"
          onClick={() => handleNavigation("Logout")}
          type="button"
        >
          ↪ Logout
        </button>
      </aside>

      <main className="favorites-page">
        <header className="favorites-header">
          <p>YOUR PERSONAL COLLECTION</p>
          <h1>Favorite Meals</h1>
          <span>Meals you saved from generated plans and suggestions.</span>
        </header>

        {favorites.length > 0 && (
          <div className="favorites-toolbar" aria-label="Filter favorite meals">
            <label htmlFor="favorites-search">Search</label>
            <input
              id="favorites-search"
              type="search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder="Search favorite meals"
            />
            <label htmlFor="favorites-category">Category</label>
            <select
              id="favorites-category"
              value={category}
              onChange={event => setCategory(event.target.value)}
            >
              {categories.map(item => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>
        )}

        {favorites.length === 0 ? (
          <section className="favorites-empty">
            <h2>No favorite meals yet</h2>
            <p>Tap the heart on a generated meal or suggestion to save it here.</p>
            <button
              type="button"
              className="primary-action"
              onClick={() => handleNavigation("Meal Suggestion")}
            >
              Browse Meal Suggestions
            </button>
          </section>
        ) : visibleFavorites.length === 0 ? (
          <section className="favorites-empty">
            <h2>No matching favorites</h2>
            <p>Clear the search or category to see your saved meals.</p>
            <button
              type="button"
              className="primary-action"
              onClick={() => {
                setSearch("");
                setCategory("All");
              }}
            >
              Clear Filters
            </button>
          </section>
        ) : (
          <section aria-label="Favorite meals" className="favorites-grid">
            {visibleFavorites.map(meal => {
              const recipe = getMealRecipe(meal, meal.category || meal.type);
              const image = recipe.image || meal.image;

              return (
                <article className="favorites-card" key={meal.id}>
                  {image && (
                    <img alt={meal.name} loading="lazy" src={image} />
                  )}
                  <div className="favorites-card-content">
                    <span>{meal.category || meal.type || "Meal"}</span>
                    <h2>{meal.name}</h2>
                    <div className="favorites-meal-meta">
                      <MealNutrition
                        meal={recipe}
                        mealType={meal.category || meal.type}
                      />
                      {meal.price ? <span>₱{meal.price}</span> : null}
                    </div>
                    {Array.isArray(meal.ingredients) && meal.ingredients.length > 0 && (
                      <details>
                        <summary>View recipe</summary>
                        <strong>Ingredients</strong>
                        <ul>
                          {meal.ingredients.map((ingredient, index) => (
                            <li key={`${ingredient}-${index}`}>{ingredient}</li>
                          ))}
                        </ul>
                        <strong>Instructions</strong>
                        <ol>
                          {(meal.steps || []).map((step, index) => (
                            <li key={`${index}-${step}`}>{step}</li>
                          ))}
                        </ol>
                      </details>
                    )}
                    <button
                      aria-label={`Remove ${meal.name} from favorites`}
                      className="favorites-remove"
                      onClick={() => handleRemove(meal.id)}
                      type="button"
                    >
                      Remove favorite
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}

export default Favorites;
