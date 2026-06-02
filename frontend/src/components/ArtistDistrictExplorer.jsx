import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '';

const ArtistDistrictExplorer = ({ onClose }) => {
  const [districts, setDistricts] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState(null);
  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get('/api/explore/districts')
      .then(res => setDistricts(res.data))
      .catch(console.error);
  }, []);

  const fetchArtists = async (district) => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/api/artists/by-district/${district.name}`);
      setArtists(res.data);
      setSelectedDistrict(district);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content large" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✖</button>
        <h3>Explore Artists by District</h3>
        {!selectedDistrict ? (
          <div className="districts-grid">
            {districts.map(d => (
              <div key={d.id} className="district-card" onClick={() => fetchArtists(d)}>
                <img src={d.image_url} alt={d.name} />
                <h3>{d.name}</h3>
                <p>{d.description?.slice(0, 60)}</p>
              </div>
            ))}
          </div>
        ) : (
          <div>
            <button className="back-button" onClick={() => setSelectedDistrict(null)}>← Back to districts</button>
            <h4>Artists in {selectedDistrict.name}</h4>
            {loading ? <div>Loading...</div> : (
              <div className="items-grid">
                {artists.map(artist => (
                  <div key={artist.id} className="culture-card">
                    <img src={artist.image_url} alt={artist.name} />
                    <h4>{artist.name}</h4>
                    <p>{artist.genre}</p>
                    <button>Follow</button>
                  </div>
                ))}
                {artists.length === 0 && <p>No artists registered in this district yet.</p>}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ArtistDistrictExplorer;