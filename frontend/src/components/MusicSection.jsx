import { useEffect, useState } from 'react';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPlay, faHeart, faShareAlt, faChartLine, faChevronUp, faChevronDown } from '@fortawesome/free-solid-svg-icons';
import { useCart } from '../context/CartContext';
import ArtistDistrictExplorer from './ArtistDistrictExplorer';
import { getCurrentUser } from '../utils/auth';
import './CultureSection.css';

const API_BASE = import.meta.env.VITE_API_URL || '';

export default function MusicSection() {
  const [topSongs, setTopSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isChartCollapsed, setIsChartCollapsed] = useState(false);
  const [followedArtists, setFollowedArtists] = useState([]);
  const [showExplorer, setShowExplorer] = useState(false);
  const user = getCurrentUser();

  useEffect(() => {
    fetchTopSongs();
    if (user) fetchFollowedArtists();
  }, [user]);

  const fetchTopSongs = async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/music/top30`);
      setTopSongs(res.data);
    } catch (error) {
      console.error('Error fetching top songs:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFollowedArtists = async () => {
    const res = await axios.get(`/api/follows/${user.id}`);
    setFollowedArtists(res.data);
  };

  const handlePlay = async (songId) => {
    await axios.post(`${API_BASE}/api/music/stream?song_id=${songId}`);
    alert('🎵 Playing – stream logged');
  };

  const handleLike = () => alert('❤️ Like feature coming soon!');
  const handleShare = (title) => {
    navigator.clipboard.writeText(`Check out "${title}" on UP IN THE L!`);
    alert('Link copied!');
  };

  const handleFollow = async (artistId) => {
    if (!user) { alert('Please log in'); return; }
    await axios.post(`/api/follows?user_id=${user.id}&artist_id=${artistId}`);
    fetchFollowedArtists();
  };

  const handleUnfollow = async (artistId) => {
    await axios.delete(`/api/follows?user_id=${user.id}&artist_id=${artistId}`);
    fetchFollowedArtists();
  };

  if (loading) return <div className="loading">Loading top 30 chart...</div>;

  return (
    <div className="music-section">
      {/* Top 30 Chart */}
      <div className="music-top30">
        <div className="chart-header" onClick={() => setIsChartCollapsed(!isChartCollapsed)} style={{ cursor: 'pointer' }}>
          <FontAwesomeIcon icon={faChartLine} /> Top 30 Most Played
          <span className="collapse-icon">
            <FontAwesomeIcon icon={isChartCollapsed ? faChevronDown : faChevronUp} />
          </span>
        </div>
        {!isChartCollapsed && (
          <div className="chart-list">
            {topSongs.map((song, idx) => (
              <div key={song.id} className="chart-item">
                <div className="chart-rank">#{idx + 1}</div>
                <div className="chart-info">
                  <div className="song-title">{song.title}</div>
                  <div className="artist-name">{song.artists?.name || 'Unknown'}</div>
                </div>
                <div className="chart-stats">
                  <span className="stream-count">🎧 {song.stream_count || 0}</span>
                </div>
                <div className="chart-actions">
                  <button className="play-btn" onClick={() => handlePlay(song.id)}>
                    <FontAwesomeIcon icon={faPlay} />
                  </button>
                  <button className="like-btn" onClick={handleLike}>
                    <FontAwesomeIcon icon={faHeart} />
                  </button>
                  <button className="share-btn" onClick={() => handleShare(song.title)}>
                    <FontAwesomeIcon icon={faShareAlt} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Followed Artists Section (only if logged in) */}
      {user && (
        <div className="followed-artists">
          <h3>Artists You Follow</h3>
          <div className="items-grid">
            {followedArtists.map(f => (
              <div key={f.artist_id} className="culture-card">
                <img src={f.artists?.image_url || 'https://via.placeholder.com/150'} alt={f.artists?.name} />
                <h4>{f.artists?.name}</h4>
                <button onClick={() => handleUnfollow(f.artist_id)}>Unfollow</button>
              </div>
            ))}
            {followedArtists.length === 0 && <p>You aren't following any artists yet.</p>}
          </div>
          <button className="explore-button" onClick={() => setShowExplorer(true)}>Explore Artists by District</button>
        </div>
      )}
      {showExplorer && <ArtistDistrictExplorer onClose={() => setShowExplorer(false)} />}
    </div>
  );
}