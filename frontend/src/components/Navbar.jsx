import { Link, useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faHome, faPalette, faCompass, faCalendar, faNewspaper, faBuilding, faInfoCircle } from '@fortawesome/free-solid-svg-icons';

export default function Navbar({ isMenuOpen, setIsMenuOpen }) {
  const location = useLocation();

  const menuItems = [
    { path: '/', label: 'Home', icon: faHome },
    { path: '/culture', label: 'Culture', icon: faPalette },
    { path: '/explore', label: 'Explore', icon: faCompass },
    { path: '/events', label: 'Events', icon: faCalendar },
    { path: '/news', label: 'News', icon: faNewspaper },
    { path: '/business', label: 'Business', icon: faBuilding },
    { path: '/about', label: 'About', icon: faInfoCircle },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <div className="logo">
          <img src="/assets/UP IN THE L #1.jpg" alt="Wayy-Up!" />
        </div>

        <button className="menu-toggle" onClick={() => setIsMenuOpen(!isMenuOpen)}>☰</button>

        <ul className={`nav-links ${isMenuOpen ? 'open' : ''}`}>
          {menuItems.map(item => (
            <li key={item.path}>
              <Link
                to={item.path}
                className={location.pathname === item.path ? 'active' : ''}
                onClick={() => setIsMenuOpen(false)}
              >
                <FontAwesomeIcon icon={item.icon} /> {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}