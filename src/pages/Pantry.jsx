import React, { useEffect, useState } from "react";
import "./Pantry.css";

function Pantry() {
  const [items, setItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem("cookingEraData")) || { items: [] };
    const sortedItems = [...data.items].sort((a, b) => a.name.localeCompare(b.name));
    setItems(sortedItems);
  }, []);

  const handleItemClick = (item) => {
    setSelectedItem(item);
  };

  const handleCloseTree = () => {
    setSelectedItem(null);
  };

  return (
    <div className="pantry-page">
      <h2>Pantry</h2>

      {!selectedItem ? (
        <ul className="pantry-list">
          {items.map((item) => (
            <li key={item.id} onClick={() => handleItemClick(item)}>
              {item.name} <span className="item-id">#{item.id}</span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="tree-view">
          <h3>{selectedItem.name}</h3>
          <p>
            <strong>ID:</strong> #{selectedItem.id}
          </p>

          {selectedItem.ingredients.length > 0 ? (
            <div className="constellation">
              <svg width="100%" height="400">
                {/* Central product bubble */}
                <circle cx="50%" cy="200" r="40" fill="#f7dba7" stroke="#6a4b15" strokeWidth="2" />
                <text x="50%" y="205" textAnchor="middle" fontSize="14" fill="#4b2e05">
                  {selectedItem.name}
                </text>

                {/* Ingredient bubbles arranged around */}
                {selectedItem.ingredients.map((ing, i) => {
                  const angle = (i / selectedItem.ingredients.length) * 2 * Math.PI;
                  const x = 50 + 30 * Math.cos(angle);
                  const y = 200 + 30 * Math.sin(angle);
                  const lineX = 50 + 20 * Math.cos(angle);
                  const lineY = 200 + 20 * Math.sin(angle);

                  return (
                    <g key={i}>
                      <line
                        x1={`${50}%`}
                        y1="200"
                        x2={`${x}%`}
                        y2={y}
                        stroke="#b08853"
                        strokeWidth="1.5"
                      />
                      <circle cx={`${x}%`} cy={y} r="25" fill="#fcebd4" stroke="#c89b5c" strokeWidth="1.5" />
                      <text
                        x={`${x}%`}
                        y={y + 4}
                        textAnchor="middle"
                        fontSize="12"
                        fill="#5a3810"
                      >
                        {ing}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          ) : (
            <p>(No ingredients listed)</p>
          )}

          <button onClick={handleCloseTree} className="cancel-btn">
            ← Back to Pantry
          </button>
        </div>
      )}
    </div>
  );
}

export default Pantry;
