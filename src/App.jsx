import React, { useEffect, useState } from "react";

/**
 * Your Cooking Era — single-file app component (home / make / pantry / edit)
 *
 * Fixes included:
 * - generateUniqueId: always returns a 5-digit string not used by any existing item
 * - when registering, each NEW ingredient gets its own ID, then the product gets its own ID
 * - items saved/loaded to/from localStorage ("pantryItems")
 * - ASCII diagram shows ingredients above product with arrow
 */

const STORAGE_KEY = "pantryItems_v1";

function loadItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveItems(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

/** Return a unique 5-digit ID string (00001..99999) not present in `items` */
function generateUniqueId(items) {
  // map existing ids to numbers (ignore malformed)
  const used = new Set(items.map((it) => {
    const n = parseInt(it.id, 10);
    return Number.isFinite(n) ? n : null;
  }).filter(Boolean));
  // find next smallest unused integer starting from 1
  let candidate = 1;
  while (used.has(candidate) && candidate < 99999) candidate++;
  return String(candidate).padStart(5, "0");
}

export default function App() {
  const [page, setPage] = useState("home"); // "home" | "make" | "pantry" | "edit" | "view"
  const [items, setItems] = useState([]);
  const [productName, setProductName] = useState("");
  const [ingredients, setIngredients] = useState([""]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [unlockedItem, setUnlockedItem] = useState(null);
  const [editingItem, setEditingItem] = useState(null);

  // load on mount
  useEffect(() => {
    const loaded = loadItems();
    setItems(loaded);
  }, []);

  // save whenever items change
  useEffect(() => {
    saveItems(items);
  }, [items]);

  // helper: update items state and persist
  function updateItems(next) {
    setItems(next);
    saveItems(next);
  }

  // UI helpers
  function goHome() {
    setPage("home");
    setSelectedItem(null);
    setEditingItem(null);
    setUnlockedItem(null);
    setProductName("");
    setIngredients([""]);
  }

  /* ---------- MAKE flow ---------- */

  function addIngredientField() {
    setIngredients((s) => [...s, ""]);
  }

  function updateIngredientValue(index, value) {
    setIngredients((s) => {
      const copy = [...s];
      copy[index] = value;
      return copy;
    });
  }

  function removeIngredientField(index) {
    setIngredients((s) => s.filter((_, i) => i !== index));
  }

  function confirmAndRegister() {
    const name = productName.trim();
    const cleaned = ingredients.map((i) => i.trim()).filter(Boolean);

    if (!name) {
      alert("Please enter a product name.");
      return;
    }
    if (cleaned.length === 0) {
      alert("Please add at least one ingredient.");
      return;
    }

    // Build updated items array step-by-step to ensure unique IDs:
    const updated = [...items];

    // Add missing ingredients first (each gets its own ID)
    cleaned.forEach((ing) => {
      const exists = updated.find((it) => it.name.toLowerCase() === ing.toLowerCase());
      if (!exists) {
        const newId = generateUniqueId(updated);
        updated.push({
          id: newId,
          name: ing,
          type: "ingredient",
          ingredients: [],   // ingredients of this item (empty for basic ingredients)
        });
      }
    });

    // Now add the product with its own unique ID
    const productId = generateUniqueId(updated);
    const product = {
      id: productId,
      name,
      type: "product",
      ingredients: cleaned.slice(), // record names of ingredient strings
    };

    // Link parent-child (store only names in this simple model)
    // (We could also store ids for stronger linking; keep names for readability)
    updated.push(product);

    // Sort alphabetically by name for pantry display
    const sorted = updated.sort((a, b) => a.name.localeCompare(b.name));

    updateItems(sorted);

    // Show unlocked modal
    setUnlockedItem(product);
    setPage("unlocked");
  }

  /* ---------- PANTRY view / item click ---------- */

  function openItem(item) {
    setSelectedItem(item);
    setPage("view");
  }

  /* ---------- EDIT ---------- */

  function startEdit(item) {
    // copy item into editing state
    setEditingItem({ ...item });
    // prepare editing fields
    setProductName(item.name);
    setIngredients(item.ingredients && item.ingredients.length ? item.ingredients.slice() : [""]);
    setPage("edit");
  }

  function saveEdit() {
    if (!editingItem) return;
    // apply new name and ingredients
    const name = productName.trim();
    const cleaned = ingredients.map((i) => i.trim()).filter(Boolean);
    if (!name) {
      alert("Name cannot be empty.");
      return;
    }

    // Update item in items list (by id)
    const updated = items.map((it) =>
      it.id === editingItem.id ? { ...it, name, ingredients: cleaned } : it
    ).sort((a, b) => a.name.localeCompare(b.name));

    updateItems(updated);
    setEditingItem(null);
    goHome(); // return to home to reduce UI complexity
    setPage("pantry");
  }

  /* ---------- small utilities ---------- */

  function asciiDiagramFor(item) {
    if (!item) return "";
    if (!item.ingredients || item.ingredients.length === 0) {
      return `${item.name}`;
    }
    // ingredients each on own line, then arrow down, then product
    const lines = item.ingredients.map((ing) => `  ${ing}`);
    lines.push("    ↓");
    lines.push(`  ${item.name}`);
    return lines.join("\n");
  }

  /* ---------- Render ---------- */
  return (
    <div className="app-root">
      {/* top-left persistent Home button */}
      <button className="home-button" onClick={goHome}>🏠 Home</button>

      {/* HOME */}
      {page === "home" && (
        <div className="page center">
          <h1>Your Cooking Era</h1>
          <div className="cta">
            <button onClick={() => setPage("make")} className="cta-make">🍳 Make</button>
            <button onClick={() => setPage("pantry")} className="cta-pantry">🧺 Pantry</button>
          </div>

          <section className="small-preview">
            <h3>Pantry Preview</h3>
            {items.length === 0 ? <p className="muted">No items yet — try making one.</p> :
              <ul className="preview-list">
                {items.slice(0, 8).map((it) => (
                  <li key={it.id} onClick={() => openItem(it)}>
                    {it.name} <span className="id-tag">#{it.id}</span>
                  </li>
                ))}
              </ul>}
          </section>
        </div>
      )}

      {/* MAKE */}
      {page === "make" && (
        <div className="page">
          <h2>Create a New Product</h2>

          <label>Product name</label>
          <input value={productName} onChange={(e) => setProductName(e.target.value)} placeholder="e.g. Pancake" />

          <label>Ingredients</label>
          <div className="ingredients-area">
            {ingredients.map((val, idx) => (
              <div className="ingredient-row" key={idx}>
                <input
                  value={val}
                  onChange={(e) => updateIngredientValue(idx, e.target.value)}
                  placeholder={`Ingredient ${idx + 1}`}
                />
                {ingredients.length > 1 ? (
                  <button className="small" onClick={() => removeIngredientField(idx)}>✕</button>
                ) : null}
              </div>
            ))}
            <div style={{ marginTop: 8 }}>
              <button onClick={addIngredientField} className="small">+ Add ingredient</button>
            </div>
          </div>

          <div className="actions">
            <button className="primary" onClick={confirmAndRegister}>Add to Pantry</button>
            <button className="ghost" onClick={goHome}>Cancel</button>
          </div>
        </div>
      )}

      {/* UNLOCKED modal/page */}
      {page === "unlocked" && unlockedItem && (
        <div className="page center">
          <h2>🎉 Congratulations!</h2>
          <p><strong>{unlockedItem.name}</strong> has been unlocked!</p>
          <p className="muted">ID: #{unlockedItem.id}</p>

          <pre className="ascii-diagram">{asciiDiagramFor(unlockedItem)}</pre>

          <div className="actions">
            <button onClick={() => { setPage("pantry"); setUnlockedItem(null); }}>View Pantry</button>
            <button onClick={goHome}>Return Home</button>
          </div>
        </div>
      )}

      {/* PANTRY - full list */}
      {page === "pantry" && (
        <div className="page">
          <h2>Pantry — All Items</h2>
          {items.length === 0 ? (
            <p className="muted">No items yet.</p>
          ) : (
            <ul className="pantry-list">
              {items.map((it) => (
                <li key={it.id} className="pantry-row">
                  <div className="pantry-left" onClick={() => openItem(it)}>
                    <strong>{it.name}</strong>
                    <div className="id-small">#{it.id}</div>
                  </div>
                  <div className="pantry-actions">
                    <button className="small" onClick={() => startEdit(it)}>Edit</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* VIEW ITEM (detailed tree) */}
      {page === "view" && selectedItem && (
        <div className="page">
          <h2>{selectedItem.name}</h2>
          <p className="muted">ID: #{selectedItem.id}</p>
          <pre className="ascii-diagram">{asciiDiagramFor(selectedItem)}</pre>
          <div className="actions">
            <button onClick={() => setPage("pantry")}>← Back to Pantry</button>
            <button onClick={() => startEdit(selectedItem)}>Edit</button>
          </div>
        </div>
      )}

      {/* EDIT item */}
      {page === "edit" && editingItem && (
        <div className="page">
          <h2>Edit: {editingItem.name}</h2>
          <label>New name</label>
          <input value={productName} onChange={(e) => setProductName(e.target.value)} />

          <label>Ingredients (for this item)</label>
          <div className="ingredients-area">
            {ingredients.map((val, idx) => (
              <div className="ingredient-row" key={idx}>
                <input value={val} onChange={(e) => updateIngredientValue(idx, e.target.value)} />
                {ingredients.length > 1 ? <button className="small" onClick={() => removeIngredientField(idx)}>✕</button> : null}
              </div>
            ))}
            <div style={{ marginTop: 8 }}>
              <button onClick={addIngredientField} className="small">+ Add ingredient</button>
            </div>
          </div>

          <div className="actions">
            <button className="primary" onClick={() => {
              // apply saved values to editingItem then persist
              const updated = items.map(it => it.id === editingItem.id ? { ...it, name: productName.trim(), ingredients: ingredients.map(s => s.trim()).filter(Boolean) } : it).sort((a,b)=>a.name.localeCompare(b.name));
              updateItems(updated);
              setEditingItem(null);
              setPage("pantry");
              setProductName("");
              setIngredients([""]);
            }}>Save</button>

            <button className="ghost" onClick={() => { setEditingItem(null); setPage("pantry"); }}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* small helpers used inside component body */
function updateIngredientValue(index, value) {
  // placeholder, will be overridden inside render where defined via closure
}
function removeIngredientField(index) {
  // placeholder, will be overridden inside render where defined via closure
}
function addIngredientField() {
  // placeholder, will be overridden inside render where defined via closure
}
