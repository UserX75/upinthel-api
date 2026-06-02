import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './Home.css';  //

const API_BASE = import.meta.env.VITE_API_URL || '';

export default function Home() {
  const navigate = useNavigate();
  const [trending, setTrending] = useState([]);
  const [top35, setTop35] = useState([]);
  const [spotlightIndex, setSpotlightIndex] = useState(0);

  useEffect(() => {
    axios.get(`/api/trending`).then(res => setTrending(res.data));
    axios.get(`/api/top35`).then(res => setTop35(res.data));
  }, []);

  useEffect(() => {
    if (top35.length === 0) return;
    const interval = setInterval(() => {
      setSpotlightIndex(prev => (prev + 1) % top35.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [top35]);

  const currentProfile = top35[spotlightIndex];

  return (
    <div className="home-page">
      {/* Hero Banner */}
      <div className="hero-banner">
        <h1>UP IN THE L</h1>
        <p>Creativity and Adventure – all in one place.</p>
        <button onClick={() => navigate('/explore')}>Start Exploring →</button>
      </div>

      {/* Trending (horizontal scroll) */}
      <section>
        <h2>Hot Topic</h2>
        <div className="horizontal-scroll">
          {trending.map((item, idx) => (
            <div key={idx} className="trending-card">
              <div className="trending-category">{item.category}</div>
              <div>{item.title}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Top 35 Under 35 (spotlight) */}
      {currentProfile && (
        <section className="spotlight-section">
          <h2>Ls Top 35 Under 35</h2>
          <div className="spotlight-card">
            <div className="profile-img">{currentProfile.image_url || '👤'}</div>
            <h3>{currentProfile.name}</h3>
            <p className="field">{currentProfile.field}</p>
            <p>Age {currentProfile.age}</p>
            <p>{currentProfile.description}</p>
            <button>Connect with {currentProfile.name}</button>
          </div>
          <div className="carousel-dots">
            {top35.map((_, i) => (
              <span key={i} className={i === spotlightIndex ? 'dot active' : 'dot'} onClick={() => setSpotlightIndex(i)} />
            ))}
          </div>
        </section>
      )}

      {/* Get Involved */}
      <section>
        <h2>🚀 Get Involved</h2>
        <div className="items-grid">
          <div className="get-involved-card">
            <div>🏨</div>
            <h3>List your property</h3>
            <p>Reach travellers from around the world.</p>
            <button disabled>Coming soon</button>
          </div>
          <div className="get-involved-card">
            <div>🎤</div>
            <h3>Sell your music/art</h3>
            <p>Turn your passion into income.</p>
            <button disabled>Coming soon</button>
          </div>
          <div className="get-involved-card">
            <div>📅</div>
            <h3>Create an event</h3>
            <p>Host workshops, concerts, or tours.</p>
            <button disabled>Coming soon</button>
          </div>
        </div>
      </section>

      {/* (Optional) Nomination form – you can keep your existing form below */}
    </div>
  );
}