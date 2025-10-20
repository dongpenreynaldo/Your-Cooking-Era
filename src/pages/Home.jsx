import React from 'react'

export default function Home({ setPage }) {
  return (
    <div className="home">
      <h2>Welcome to Your Cooking Era</h2>
      <p>Track, discover, and unlock your cooking journey!</p>
      <div className="home-buttons">
        <button onClick={() => setPage('make')}>Make</button>
        <button onClick={() => setPage('pantry')}>Pantry</button>
      </div>
    </div>
  )
}
