import React from 'react'

export default function TreeView({ item, setPage }) {
  if (!item) return null
  return (
    <div className="tree-page">
      <h2>{item.name}</h2>
      <p>ID: {item.id}</p>
      <h3>Ingredients</h3>
      {item.ingredients.length ? (
        <ul>
          {item.ingredients.map((i, index) => (
            <li key={index}>{i}</li>
          ))}
        </ul>
      ) : (
        <p>No ingredients recorded.</p>
      )}
      <button onClick={() => setPage('pantry')}>Back to Pantry</button>
    </div>
  )
}
