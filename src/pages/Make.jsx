import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Make.css";

function Make() {
  const [product, setProduct] = useState("");
  const [ingredients, setIngredients] = useState([]);
  const [newIngredient, setNewIngredient] = useState("");
  const [confirming, setConfirming] = useState(false);
  const navigate = useNavigate();

  const addIngredient = () => {
    if (newIngredient.trim() !== "") {
      setIngredients([...ingredients, newIngredient.trim()]);
      setNewIngredient("");
    }
  };

  const confirmIngredients = () => {
    if (product.trim() && ingredients.length > 0) {
      setConfirming(true);
    } else {
      alert("Please enter a product name and at least one ingredient.");
    }
  };

  // Generate a random 5-digit ID (no duplicates check yet for simplicity)
  const generateId = () => {
    return Math.floor(10000 + Math.random() * 90000);
  };

  const registerProduct = () => {
    const storedData = JSON.parse(localStorage.getItem("cookingEraData")) || {
      items: [],
    };

    // Make sure ingredients are added to pantry (merged list)
    const existingItems = storedData.items || [];
    const newIngredients = ingredients.filter(
      (ing) => !existingItems.find((i) => i.name.toLowerCase() === ing.toLowerCase())
    );

    const ingredientEntries = newIngredients.map((name) => ({
      id: generateId(),
      name,
      ingredients: [],
    }));

    const newProduct = {
      id: generateId(),
      name: product.trim(),
      ingredients,
    };

    const updatedItems = [...existingItems, ...ingredientEntries, newProduct];

    localStorage.setItem("cookingEraData", JSON.stringify({ items: updatedItems }));

    alert(`🎉 Congratulations! ${product} unlocked!`);
    navigate("/");
  };

  return (
    <div className="make-page">
      <h2>Register a New Product</h2>

      <input
        type="text"
        placeholder="Enter product name"
        value={product}
        onChange={(e) => setProduct(e.target.value)}
        className="input-field"
      />

      <div className="ingredient-section">
        <input
          type="text"
          placeholder="Add ingredient"
          value={newIngredient}
          onChange={(e) => setNewIngredient(e.target.value)}
          className="input-field"
        />
        <button onClick={addIngredient} className="small-btn">
          +
        </button>
      </div>

      <ul className="ingredient-list">
        {ingredients.map((ing, i) => (
          <li key={i}>{ing}</li>
        ))}
      </ul>

      {!confirming ? (
        <div className="button-group">
          <button
            onClick={confirmIngredients}
            className="main-btn"
            disabled={!product.trim() || ingredients.length === 0}
          >
            Confirm Ingredients
          </button>
          <button onClick={() => navigate("/")} className="cancel-btn">
            Cancel
          </button>
        </div>
      ) : (
        <div className="confirm-box">
          <p>
            Confirm registering <strong>{product}</strong> with these ingredients?
          </p>
          <ul>
            {ingredients.map((ing, i) => (
              <li key={i}>{ing}</li>
            ))}
          </ul>
          <div className="button-group">
            <button onClick={registerProduct} className="main-btn">
              Add to Pantry
            </button>
            <button onClick={() => setConfirming(false)} className="cancel-btn">
              Back
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Make;



