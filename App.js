import React, { useState, useEffect } from 'react';
import MovieList from './MovieList';
import MovieDetail from './MovieDetail';
import './App.css';

function App() {
  const [currentPage, setCurrentPage] = useState('list');
  const [selectedMovieId, setSelectedMovieId] = useState(null);

  const goToMovie = (id) => {
    setSelectedMovieId(id);
    setCurrentPage('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goToList = () => {
    setCurrentPage('list');
    setSelectedMovieId(null);
  };

  return (
    <div className="app">
      {currentPage === 'list' ? (
        <MovieList onMovieClick={goToMovie} />
      ) : (
        <MovieDetail movieId={selectedMovieId} onBack={goToList} />
      )}
    </div>
  );
}

export default App;
