import { useEffect, useState } from 'react';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import './CultureSection.css';

const API_BASE = import.meta.env.VITE_API_URL || '';

export default function ArtSection() {
  const [artworks, setArtworks] = useState([]);
  const [search, setSearch] = useState('');
  const [offset, setOffset] = useState(0);
  const limit = 6;
  const { addToCart } = useCart();

  useEffect(() => {
    fetchArtworks();
  }, [search, offset]);

  const fetchArtworks = async () => {
    try {
      const res = await axios.get(`/api/art`, { params: { limit, offset, search } });
      setArtworks(res.data);
    } catch (error) {
      console.error('Error fetching art:', error);
    }
  };

  const randomDiscovery = () => {
    if (artworks.length === 0) return;
    const random = artworks[Math.floor(Math.random() * artworks.length)];
    alert(`✨ Discover: ${random.title} by ${random.visual_artists?.name || 'Unknown artist'}`);
  };

  return (
    <div>
      <div className="random-discovery">
        <button onClick={randomDiscovery}>✨ Random Discovery</button>
      </div>
      <div className="search-bar">
        <input type="text" placeholder="Search art by title or artist..." value={search} onChange={(e) => { setSearch(e.target.value); setOffset(0); }} />
      </div>
      <div className="items-grid">
        {artworks.map(art => (
          <div key={art.id} className="culture-card">
            <img src={art.image_url || 'https://via.placeholder.com/300'} alt={art.title} />
            <div className="culture-card-content">
              <h3>{art.title}</h3>
              <p className="artist">{art.visual_artists?.name || 'Unknown artist'}</p>
              <p className="description">{art.description?.slice(0, 80)}</p>
              <p className="price">M{art.price}</p>
              <div className="card-actions">
                <button>❤️ Like</button>
                <button onClick={() => addToCart({
                  id: art.id,
                  type: 'art',
                  name: art.title,
                  price: art.price,
                  image: art.image_url,
                })}>Add to Cart</button>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="pagination">
        <button onClick={() => setOffset(Math.max(0, offset - limit))} disabled={offset === 0}>← Previous</button>
        <button onClick={() => setOffset(offset + limit)} disabled={artworks.length < limit}>Next →</button>
      </div>
    </div>
  );
}