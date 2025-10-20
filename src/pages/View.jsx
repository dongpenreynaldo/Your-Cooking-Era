import React from "react";
import { useItems } from "../context/ItemContext";

export default function View() {
  const { items } = useItems();

  return (
    <div className="view-container">
      <h2>Your Registered Items</h2>
      {!items.length && <p>No items yet — start by making one!</p>}

      <ul className="item-list">
        {items.map((item) => (
          <li key={item.id} className="item-card">
            <strong>{item.name}</strong>
            <small>ID: {item.id}</small>
            {item.parent && <p>Made from: {item.parent}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
