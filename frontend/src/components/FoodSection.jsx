import { useEffect, useState } from 'react';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faUtensils, faLocationDot, faTag } from '@fortawesome/free-solid-svg-icons';
import './CultureSection.css';

const API_BASE = import.meta.env.VITE_API_URL || '';

export default function FoodSection() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFood = async () => {
      try {
        const res = await axios.get(`/api/explore/restaurants`);
        setRestaurants(res.data);
      } catch (error) {
        console.error('Error fetching food data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchFood();
  }, []);

  if (loading) return <div className="loading">Loading food options...</div>;

  return (
    <div>
      <div className="items-grid">
        {restaurants.map(item => (
          <div key={item.id} className="culture-card">
            <img src={item.image} alt={item.name} className="culture-card-img" />
            <h3>{item.name}</h3>
            <p className="cuisine"><FontAwesomeIcon icon={faUtensils} /> {item.cuisine}</p>
            <p className="location"><FontAwesomeIcon icon={faLocationDot} /> {item.location}</p>
            <p className="price"><FontAwesomeIcon icon={faTag} /> M{item.avg_price} avg</p>
            <div className="card-actions">
              <button>Reserve</button>
              <button>Like</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}