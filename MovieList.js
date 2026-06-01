import React, { useState, useEffect } from 'react';

function StarRating({ score }) {
  const filled = Math.round(score / 2);
  return (
    <div className="star-rating" aria-label={`Rating: ${score} out of 10`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <span key={i} className={i < filled ? 'star filled' : 'star'}>★</span>
      ))}
      <span className="score-label">{score.toFixed(1)}</span>
    </div>
  );
}

function MovieList({ onMovieClick }) {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    async function fetchMovies() {
      try {
        const res = await fetch('/api/movies');
        if (!res.ok) throw new Error('Failed to fetch movies');
        const payload = await res.json();
        setMovies(payload.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchMovies();
  }, []);

  const filtered = movies.filter((m) =>
    m.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="page list-page">
      <header className="site-header">
        <div className="header-inner">
          <div className="logo-area">
            <span className="logo-icon">🎬</span>
            <h1 className="site-title">CineVault</h1>
          </div>
          <p className="site-subtitle">A curated collection of films</p>
        </div>
      </header>

      <main className="list-main">
        <div className="search-bar-wrap">
          <span className="search-icon">🔍</span>
          <input
            className="search-bar"
            type="text"
            placeholder="Search movies..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            aria-label="Search movies"
          />
          {searchTerm && (
            <button className="clear-btn" onClick={() => setSearchTerm('')} aria-label="Clear search">✕</button>
          )}
        </div>

        {loading && (
          <div className="loading-grid">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="card skeleton-card">
                <div className="skeleton skeleton-title" />
                <div className="skeleton skeleton-tag" />
                <div className="skeleton skeleton-stars" />
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="error-state">
            <span className="error-icon">⚠️</span>
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && (
          <>
            <p className="results-count">
              {filtered.length === movies.length
                ? `${movies.length} films`
                : `${filtered.length} of ${movies.length} films`}
            </p>
            <div className="movies-grid">
              {filtered.map((movie, i) => (
                <button
                  key={movie.id}
                  className="card movie-card"
                  onClick={() => onMovieClick(movie.id)}
                  style={{ animationDelay: `${i * 30}ms` }}
                  aria-label={`View details for ${movie.title}`}
                >
                  <div className="card-accent" />
                  <div className="card-body">
                    <h2 className="movie-title">{movie.title}</h2>
                    {movie.tagline ? (
                      <p className="movie-tagline">"{movie.tagline}"</p>
                    ) : (
                      <p className="movie-tagline no-tagline">No tagline</p>
                    )}
                  </div>
                  <div className="card-footer">
                    <StarRating score={movie.vote_average} />
                  </div>
                </button>
              ))}
            </div>
            {filtered.length === 0 && (
              <div className="empty-state">
                <p>No movies match "<strong>{searchTerm}</strong>"</p>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default MovieList;
