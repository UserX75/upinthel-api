import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import Home from './pages/Home';
import Culture from './pages/Culture';
import Explore from './pages/Explore';
import Navbar from './components/Navbar';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUser } from '@fortawesome/free-solid-svg-icons';
import { CartProvider } from './context/CartContext';
import CartDrawer from './components/CartDrawer';
import Auth from './pages/Auth';
import './App.css';

function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <CartProvider>
      <BrowserRouter>
        <div className="app">
          {/* Top bar: search + profile */}
          <div className="top-bar">
            <div className="search-wrapper">
              <input type="text" placeholder="🔍 Search art, music, hotels, fashion..." className="global-search" />
            </div>
            <div className="profile-wrapper">
              <button className="profile-icon" onClick={() => navigate('/auth')}>
                  <FontAwesomeIcon icon={faUser} />
              </button>
            </div>
          </div>

          <Navbar isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} />

          <main className="main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/culture/*" element={<Culture />} />
              <Route path="/explore" element={<Explore />} />
            </Routes>
          </main>

          <footer>
            &copy; 2025 UP IN THE L INC. All rights reserved.
          </footer>
        </div>
      </BrowserRouter>
      <CartDrawer />
    </CartProvider>
  );
}

export default App;