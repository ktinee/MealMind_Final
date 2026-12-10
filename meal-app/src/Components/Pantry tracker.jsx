import React, { useEffect, useRef, useState } from "react";
import {
  getMealMindStorageKey,
  hasApiSession,
  loadPantry,
  savePantry
} from "./mealPlan";
import "./style.css";

const getPantryKey = () => getMealMindStorageKey("mealMindPantry");
const getPantrySyncedKey = () => getMealMindStorageKey("mealMindPantrySynced");

function readPantry() {
  try {
    const saved = localStorage.getItem(getPantryKey());
    const items = saved ? JSON.parse(saved) : [];
    return Array.isArray(items)
      ? items.filter(item =>
          item &&
          typeof item.item === "string" &&
          item.item.trim() &&
          Number.isSafeInteger(item.qty) &&
          item.qty >= 0
        ).map(item => ({ ...item, item: item.item.trim().toLowerCase() }))
      : [];
  } catch {
    return [];
  }
}

function PantryTracker({ onClose }) {
  const [pantry, setPantry] = useState(readPantry);
  const [itemName, setItemName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [isLoading, setIsLoading] = useState(true);
  const [syncError, setSyncError] = useState("");
  const pantryRef = useRef(pantry);
  const saveQueue = useRef(Promise.resolve());

  useEffect(() => {
    let active = true;
    const localPantry = readPantry();
    pantryRef.current = localPantry;
    setPantry(localPantry);

    if (!hasApiSession()) {
      setIsLoading(false);
      return () => {
        active = false;
      };
    }

    async function loadSavedPantry() {
      try {
        const savedPantry = await loadPantry();
        const hasMigratedLocalPantry =
          localStorage.getItem(getPantrySyncedKey()) === "true";
        const shouldMigrate = !savedPantry.length &&
          !hasMigratedLocalPantry &&
          localPantry.length > 0;
        const items = savedPantry.length
          ? savedPantry
          : shouldMigrate ? localPantry : [];
        if (shouldMigrate) {
          await savePantry(localPantry);
        }
        if (active) {
          pantryRef.current = items;
          setPantry(items);
          localStorage.setItem(getPantryKey(), JSON.stringify(items));
          localStorage.setItem(getPantrySyncedKey(), "true");
        }
      } catch (error) {
        if (active) {
          setSyncError(error.message);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    loadSavedPantry();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const updatePantry = updater => {
    const items = updater(pantryRef.current);
    pantryRef.current = items;
    setPantry(items);
    localStorage.setItem(getPantryKey(), JSON.stringify(items));

    if (hasApiSession()) {
      saveQueue.current = saveQueue.current
        .catch(() => {})
        .then(() => savePantry(items))
        .then(() => {
          localStorage.setItem(getPantrySyncedKey(), "true");
          setSyncError("");
        })
        .catch(error => setSyncError(error.message));
    }
  };

  const addItem = event => {
    event.preventDefault();
    const normalizedName = itemName.trim().toLowerCase();
    const amount = Number(quantity);
    if (isLoading || !normalizedName || !Number.isInteger(amount) || amount < 1) return;

    updatePantry(current => {
      const existing = current.find(
        pantryItem => pantryItem.item === normalizedName
      );
      return existing
        ? current.map(pantryItem =>
            pantryItem.item === normalizedName
              ? { ...pantryItem, qty: pantryItem.qty + amount }
              : pantryItem
          )
        : [...current, { item: normalizedName, qty: amount }];
    });
    setItemName("");
    setQuantity("1");
  };

  const updateQuantity = (itemNameToUpdate, change) => {
    updatePantry(current => current.map(item =>
      item.item === itemNameToUpdate
        ? { ...item, qty: Math.max(0, item.qty + change) }
        : item
    ));
  };

  const lowStockCount = pantry.filter(item => item.qty > 0 && item.qty <= 1).length;
  const outOfStockCount = pantry.filter(item => item.qty === 0).length;

  return (
      <aside
        aria-labelledby="pantry-title"
        aria-modal="false"
        className="pantry-drawer"
        id="pantry-drawer"
        role="dialog"
      >
        <header className="pantry-drawer-header">
          <div>
            <p className="shopping-list-eyebrow">YOUR KITCHEN</p>
            <h2 id="pantry-title">Pantry Tracker</h2>
          </div>
          <button
            aria-label="Close pantry tracker"
            className="pantry-drawer-close"
            onClick={onClose}
            type="button"
          >
            <span aria-hidden="true">×</span>
          </button>
        </header>

        <div className="pantry-overview">
          <p className="pantry-intro">A simple view of everything at home.</p>
          <div className="pantry-summary" aria-label="Pantry summary">
            <div>
              <strong>{pantry.length}</strong>
              <span>Items</span>
            </div>
            <div>
              <strong>{lowStockCount}</strong>
              <span>Running low</span>
            </div>
            <div>
              <strong>{outOfStockCount}</strong>
              <span>Out of stock</span>
            </div>
          </div>
        </div>
        {syncError && (
          <p className="pantry-sync-error" role="status">
            {syncError}
          </p>
        )}

        <form className="pantry-add-form" onSubmit={addItem}>
          <div className="pantry-form-heading">
            <span>Add groceries</span>
          </div>
          <label htmlFor="pantryItem">Grocery item</label>
          <input
            autoFocus
            disabled={isLoading}
            id="pantryItem"
            onChange={event => setItemName(event.target.value)}
            placeholder="e.g. Rice"
            required
            value={itemName}
          />
          <label htmlFor="pantryQuantity">Quantity</label>
          <div className="pantry-quantity-row">
            <input
              disabled={isLoading}
              id="pantryQuantity"
              max="9999"
              min="1"
              onChange={event => setQuantity(event.target.value)}
              required
              step="1"
              type="number"
              value={quantity}
            />
            <button
              className="shopping-list-primary"
              disabled={isLoading}
              type="submit"
            >
              <span aria-hidden="true">+</span>
              <span>Add item</span>
            </button>
          </div>
        </form>

        <div className="pantry-list-heading">
          <h3>Your groceries</h3>
          <span>{pantry.length} {pantry.length === 1 ? "item" : "items"}</span>
        </div>
        <ul className="pantry-items">
          {isLoading ? (
            <li className="pantry-empty pantry-loading">
              <span className="pantry-loading-dot" aria-hidden="true"></span>
              Loading pantry
            </li>
          ) : pantry.length ? pantry.map(item => (
            <li className="pantry-item" key={item.item}>
              <div className="pantry-item-details">
                <div className="pantry-item-name">
                  <span className="pantry-item-avatar" aria-hidden="true">
                    {item.item.charAt(0).toUpperCase()}
                  </span>
                  <div>
                    <strong>{item.item.replace(/\b\w/g, character => character.toUpperCase())}</strong>
                    <span className={
                      item.qty === 0
                        ? "pantry-stock-out"
                        : item.qty <= 1
                          ? "pantry-stock-low"
                          : "pantry-stock-ok"
                    }>
                      {item.qty === 0
                        ? "Out of stock"
                        : item.qty === 1
                          ? "Running low"
                          : `${item.qty} in stock`}
                    </span>
                  </div>
                </div>
                <button
                  aria-label={`Remove ${item.item}`}
                  className="pantry-remove"
                  onClick={() =>
                    updatePantry(current =>
                      current.filter(pantryItem => pantryItem.item !== item.item)
                    )
                  }
                  type="button"
                >
                  <span aria-hidden="true">×</span>
                </button>
              </div>
              <div className="pantry-item-controls">
                <button
                  aria-label={`Use one ${item.item}`}
                  disabled={item.qty === 0}
                  onClick={() => updateQuantity(item.item, -1)}
                  type="button"
                >
                  −
                </button>
                <span>{item.qty}</span>
                <button
                  aria-label={`Add one ${item.item}`}
                  onClick={() => updateQuantity(item.item, 1)}
                  type="button"
                >
                  +
                </button>
              </div>
            </li>
          )) : (
            <li className="pantry-empty">
              <strong>Your pantry is empty.</strong>
              <span> Add the groceries you have at home.</span>
              <button
                type="button"
                onClick={() => document.getElementById("pantryItem")?.focus()}
              >
                Add Your First Grocery
              </button>
            </li>
          )}
        </ul>
      </aside>
  );
}

export default PantryTracker;
