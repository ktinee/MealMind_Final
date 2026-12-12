import { useState, useEffect } from 'react';
import { readFavoriteMeals } from '../Components/favoriteMealsStorage';
import { logoutCurrentSession } from '../Components/mealPlan';
import './style.css';
import logo from './logo.png';
import { getMealRecipe } from '../Components/mealRecipeUtils';
import { calculateMealNutrition } from '../Components/MealNutrition';
import { requestLogout, showAppToast } from '../Components/AppFeedback';
import {
  loadMealPlans,
  readCurrentMealPlan,
  readMealPlanHistory,
  toDateInputValue
} from '../Components/mealPlan';

const SESSION_KEY = 'mealmind_session';

function getUserProfileKey(username) {
  return `mealmind_profile_${username.toLowerCase()}`;
}

function readLocalMealPlans() {
  const savedPlans = readMealPlanHistory();
  const currentPlan = readCurrentMealPlan();
  if (!currentPlan?.mealPlan) return savedPlans;

  const currentPlanId = currentPlan.planId || 'legacy-current-plan';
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

function Profile({ onClose, favoriteMeals, onAddFavorites }) {
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [savedFavoriteMeals] = useState(readFavoriteMeals);
  const [mealPlans, setMealPlans] = useState(readLocalMealPlans);

  const [isEditing, setIsEditing] = useState(false);
  const [message, setMessage] = useState('');
  const displayedFavoriteMeals = favoriteMeals ?? savedFavoriteMeals;

  useEffect(() => {
    try {
      const savedSession = localStorage.getItem(SESSION_KEY);

      if (!savedSession) return;

      const activeUser = JSON.parse(savedSession);
      const currentUsername = activeUser.username || '';

      setUsername(currentUsername);

      const savedProfile = localStorage.getItem(
        getUserProfileKey(currentUsername)
      );

      if (savedProfile) {
        const profile = JSON.parse(savedProfile);

        setName(profile.name || '');
        setBio(profile.bio || '');
      } else {
        setName(currentUsername);
      }
    } catch {
      setMessage('Unable to load your profile.');
    }
  }, []);

  useEffect(() => {
    if (!onClose) return;

    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  useEffect(() => {
    const localPlans = readLocalMealPlans();
    setMealPlans(localPlans);
    let active = true;

    loadMealPlans()
      .then(plans => {
        if (active) {
          setMealPlans(mergeMealPlans(plans, localPlans));
        }
      })
      .catch(() => {
        // Keep the locally stored plan available when the server is unavailable.
      });

    return () => {
      active = false;
    };
  }, []);

  function handleSave(event) {
    event.preventDefault();

    try {
      const savedSession = localStorage.getItem(SESSION_KEY);

      if (!savedSession) {
        setMessage('Please log in first.');
        return;
      }

      const activeUser = JSON.parse(savedSession);

      const profile = {
        name,
        bio
      };

      localStorage.setItem(
        getUserProfileKey(activeUser.username),
        JSON.stringify(profile)
      );

      setIsEditing(false);
      setMessage('Your profile has been updated successfully!');
      showAppToast('Profile updated successfully.');
    } catch {
      setMessage('Unable to save your profile.');
      showAppToast('Unable to save your profile.', 'error');
    }
  }

  function handleAddFavorites() {
    if (onAddFavorites) {
      onAddFavorites();
    } else {
      window.location.assign('/favorites');
    }
  }

  async function handleLogout() {
    try {
      await logoutCurrentSession();
      window.location.assign('/login');
    } catch (error) {
      console.error('Unable to log out:', error);
      setMessage('Unable to log out right now. Please try again.');
    }
  function handleLogout() {
    requestLogout();
  }

  const initials = (name || username)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('');

  const today = new Date();
  const todayKey = toDateInputValue(today);
  const weekday = today.toLocaleDateString('en-US', { weekday: 'long' });
  const planForToday = mealPlans
    .map(plan => ({
      day: plan.mealPlan?.[todayKey] || plan.mealPlan?.[weekday],
      timestamp: Date.parse(plan.updatedAt || plan.savedAt || '') || 0
    }))
    .filter(plan => plan.day)
    .sort((first, second) => second.timestamp - first.timestamp)[0]?.day || {};

  const nutritionSummary = ['Breakfast', 'Lunch', 'Snack', 'Dinner'].reduce(
    (total, mealType) => {
      const plannedMeal = planForToday[mealType];

      if (!plannedMeal?.name) return total;

      const nutrition = calculateMealNutrition(plannedMeal, mealType);
      return {
        calories: total.calories + Number(nutrition.calories || 0),
        protein: total.protein + Number(nutrition.protein || 0),
        carbs: total.carbs + Number(nutrition.carbs || 0),
        fat: total.fat + Number(nutrition.fat || 0)
      };
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
  const plannedMealCount = ['Breakfast', 'Lunch', 'Snack', 'Dinner'].filter(
    mealType => planForToday[mealType]?.name
  ).length;

  const profileContent = (
    <div className="profile-content">
      <div className="profile-page-heading">
        <p className="profile-kicker">ACCOUNT SETTINGS</p>
        <div className="profile-heading-row">
          <h1 id="profile-title">Profile</h1>
          {onClose && (
            <button
              className="profile-drawer-close profile-back-button"
              type="button"
              onClick={onClose}
              aria-label="Close profile"
            >
              Close
            </button>
          )}
          {!onClose && (
            <button
              className="profile-drawer-close profile-back-button"
              type="button"
              onClick={() => window.location.assign('/home')}
            >
              Back to Home
            </button>
          )}
        </div>
        <p>Manage your personal details and saved meals.</p>
      </div>

      <section className="profile-main-card" aria-label="Profile details">
        <div className="profile-user-info">
          <div className="profile-avatar" aria-hidden="true">
            {initials || 'M'}
          </div>

          <div className="profile-user-details">
            <p className="profile-label">PROFILE NAME</p>
            <h2>{name || 'Your Name'}</h2>
            <p>@{username || 'username'}</p>
          </div>

          <div className="profile-favorite-count">
            <strong>{displayedFavoriteMeals.length}</strong>
            <span>Saved meals</span>
          </div>
        </div>

        <div className="profile-about">
          <div className="profile-about-heading">
            <div>
              <p className="profile-section-kicker">ABOUT</p>
              <h3>Personal information</h3>
            </div>

            <button
              type="button"
              className="profile-edit-button"
              onClick={() => {
                setIsEditing(!isEditing);
                setMessage('');
              }}
            >
              {isEditing ? 'Cancel' : 'Edit Profile'}
            </button>
          </div>

          {isEditing ? (
            <form onSubmit={handleSave} className="profile-edit-form">
              <div className="profile-field">
                <label htmlFor="profileName">Profile Name</label>
                <input
                  id="profileName"
                  type="text"
                  value={name}
                  maxLength={80}
                  onChange={e => setName(e.target.value)}
                  placeholder="Enter your name"
                  required
                />
              </div>

              <div className="profile-field">
                <label htmlFor="profileBio">About Me</label>
                <textarea
                  id="profileBio"
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  placeholder="Share your food interests and preferences"
                  rows="4"
                  maxLength={250}
                />
                <span className="profile-character-count">{bio.length}/250</span>
              </div>

              <button type="submit" className="profile-save-button">
                Save Changes
              </button>
            </form>
          ) : (
            <dl className="profile-details-list">
              <div>
                <dt>Username</dt>
                <dd>@{username || 'username'}</dd>
              </div>
              <div>
                <dt>About Me</dt>
                <dd>
                  {bio || 'Add a short introduction about your food interests and favorite meals.'}
                </dd>
              </div>
            </dl>
          )}
        </div>
      </section>

      <section className="profile-nutrition-card" aria-label="Today's nutrition summary">
        <div className="profile-nutrition-heading">
          <div>
            <p className="profile-section-kicker">TODAY'S MEALS</p>
            <h2>Nutrition Summary</h2>
            <p>
              {plannedMealCount
                ? `${plannedMealCount} meal${plannedMealCount === 1 ? '' : 's'} planned`
                : 'No meals planned for today'}
            </p>
          </div>
        </div>

        <dl className="profile-nutrition-grid">
          <div>
            <dt>Calories</dt>
            <dd>{nutritionSummary.calories.toLocaleString()}<span> kcal</span></dd>
          </div>
          <div>
            <dt>Protein</dt>
            <dd>{nutritionSummary.protein}<span> g</span></dd>
          </div>
          <div>
            <dt>Carbs</dt>
            <dd>{nutritionSummary.carbs}<span> g</span></dd>
          </div>
          <div>
            <dt>Fat</dt>
            <dd>{nutritionSummary.fat}<span> g</span></dd>
          </div>
        </dl>
      </section>

      <div className="profile-favorites-section">
        <div className="profile-favorites-heading">
          <div>
            <span className="profile-kicker">YOUR FOOD COLLECTION</span>
            <h2>My Favorites</h2>
            <p>Your most-loved meals in one place.</p>
          </div>
        </div>

        <div className="profile-favorites-grid">
          {displayedFavoriteMeals.slice(0, 2).map((meal, index) => {
            const mealName = meal.name || meal.title || 'Favorite Meal';
            const recipe = getMealRecipe(meal, meal.category || meal.type);
            const mealImage = recipe.image || meal.image || meal.imageUrl;

            return (
              <article className="profile-favorite-card" key={meal.id || mealName + index}>
                <div className="profile-favorite-photo">
                  {mealImage ? (
                    <img src={mealImage} alt={mealName} />
                  ) : (
                    <div className="profile-favorite-placeholder"></div>
                  )}
                  <span className="profile-favorite-label">Saved</span>
                </div>

                <div className="profile-favorite-details">
                  <h3>{mealName}</h3>
                  <p>{meal.category || meal.type || 'Favorite Meal'}</p>
                </div>
              </article>
            );
          })}

          {displayedFavoriteMeals.length === 0 && (
            <div className="profile-empty-favorites">
              <h3>No favorites yet</h3>
              <p>Start saving your favorite meals!</p>
            </div>
          )}
        </div>

        <button
          type="button"
          className="profile-add-favorites"
          onClick={handleAddFavorites}
        >
          View My Favorites
        </button>
      </div>

      {message && (
        <p className="profile-save-message" role="status">
          {message}
        </p>
      )}

      <div className="profile-bottom">
        <button
          type="button"
          className="profile-logout-button"
          onClick={handleLogout}
        >
          Log Out
        </button>
      </div>

    </div>
  );

  if (onClose) {
    return (
      <div
        className="profile-drawer-backdrop"
        onClick={event => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <aside
          className="profile-page profile-drawer"
          role="dialog"
          aria-modal="true"
          aria-labelledby="profile-title"
        >
          {profileContent}
        </aside>
      </div>
    );
  }

  return (
    <main className="profile-page">
      {profileContent}
    </main>
  );
}

export default Profile;
