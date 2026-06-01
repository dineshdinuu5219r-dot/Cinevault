import React, { useState, useEffect } from 'react';

function DetailRow({ label, value }) {
  return (
    <div className="detail-row">
      <span className="detail-label">{label}</span>
      <span className="detail-value">{value}</span>
    </div>
  );
}

function formatRuntime(minutes) {
  if (!minutes) return 'N/A';
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  return `${h}h ${m}m`;
}

function formatReleaseDate(dateStr) {
  if (!dateStr) return 'N/A';
  // Try to parse DD/MM/YY or common formats
  // Format: "30/10/95" => day/month/year(2-digit)
  const parts = dateStr.split('/');
  if (parts.length === 3) {
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    let year = parseInt(parts[2], 10);
    if (year < 100) year += year < 30 ? 2000 : 1900;
    const date = new Date(year, month, day);
    if (!isNaN(date.getTime())) {
      return date.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    }
  }
  // Fallback: try native Date parsing
  const d = new Date(dateStr);
  if (!isNaN(d.getTime())) {
    return d.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }
  return dateStr;
}

function VoteBar({ score }) {
  const pct = (score / 10) * 100;
  return (
    <div className="vote-bar-wrap">
      <div className="vote-bar-track">
        <div
          className="vote-bar-fill"
          style={{ width: `${pct}%` }}
          role="progressbar"
          aria-valuenow={score}
          aria-valuemin={0}
          aria-valuemax={10}
        />
      </div>
      <span className="vote-bar-label">{score.toFixed(1)} / 10</span>
    </div>
  );
}

function MovieDetail({ movieId, onBack }) {
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchMovie() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/movies/${movieId}`);
        if (!res.ok) throw new Error('Movie not found');
        const payload = await res.json();
        setMovie(payload.data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchMovie();
  }, [movieId]);

  return (
    <div className="page detail-page">
      <header className="site-header detail-header">
        <div className="header-inner">
          <button className="back-btn" onClick={onBack} aria-label="Back to movie list">
            <span className="back-arrow">←</span>
            <span>Back to Films</span>
          </button>
        </div>
      </header>

      <main className="detail-main">
        {loading && (
          <div className="detail-skeleton">
            <div className="skeleton sk-title-lg" />
            <div className="skeleton sk-tagline" />
            <div className="skeleton sk-block" />
            <div className="skeleton sk-block" />
          </div>
        )}

        {error && (
          <div className="error-state">
            <span className="error-icon">⚠️</span>
            <p>{error}</p>
            <button className="back-btn inline-back" onClick={onBack}>← Back to Films</button>
          </div>
        )}

        {!loading && !error && movie && (
          <div className="detail-card">
            <div className="detail-hero">
              <div className="detail-tag">{movie.status}</div>
              <h1 className="detail-title">{movie.title}</h1>
              {movie.original_title !== movie.title && (
                <p className="detail-original-title">{movie.original_title}</p>
              )}
              {movie.tagline && (
                <p className="detail-tagline">"{movie.tagline}"</p>
              )}
            </div>

            <div className="detail-rating-section">
              <p className="rating-heading">Audience Score</p>
              <VoteBar score={movie.vote_average} />
              <p className="vote-count">{movie.vote_count?.toLocaleString()} votes</p>
            </div>

            {movie.overview && (
              <div className="detail-overview">
                <h2 className="overview-heading">Overview</h2>
                <p className="overview-text">{movie.overview}</p>
              </div>
            )}

            <div className="detail-meta">
              <h2 className="meta-heading">Details</h2>
              <div className="detail-rows">
                <DetailRow label="Release Date" value={formatReleaseDate(movie.release_date)} />
                <DetailRow label="Runtime" value={formatRuntime(movie.runtime)} />
                <DetailRow label="Status" value={movie.status} />
                <DetailRow label="Vote Average" value={`${movie.vote_average?.toFixed(1)} / 10`} />
                <DetailRow label="Vote Count" value={movie.vote_count?.toLocaleString()} />
              </div>
            </div>

            <div className="detail-back-footer">
              <button className="back-btn-large" onClick={onBack}>
                ← Back to All Films
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default MovieDetail;
