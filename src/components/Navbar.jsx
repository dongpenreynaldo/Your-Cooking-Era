import React from 'react'

export default function Navbar({ setPage }) {
  return (
    <nav className="navbar">
      <h1 onClick={() => setPage('home')} className="logo">Your Cooking Era</h1>
      <div className="nav-buttons">
        <button onClick={() => setPage('make')}>Make</button>
        <button onClick={() => setPage('pantry')}>Pantry</button>
      </div>
    </nav>
  )
}
