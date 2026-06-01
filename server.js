const express = require("express");
const path = require("path");
const fs = require("fs");

const app = express();

// Load movies data once at startup
const moviesData = JSON.parse(
  fs.readFileSync(path.join(__dirname, "movies_metadata.json"), "utf-8")
);

// List all movies (returns id, title, tagline, vote_average)
app.get("/api/movies", (request, response) => {
  console.log("❇️ GET /api/movies");
  const movies = moviesData.map(({ id, title, tagline, vote_average }) => ({
    id,
    title,
    tagline,
    vote_average,
  }));
  response.json({ data: movies });
});

// Get single movie by ID
app.get("/api/movies/:id", (request, response) => {
  const id = parseInt(request.params.id, 10);
  console.log(`❇️ GET /api/movies/${id}`);
  const movie = moviesData.find((m) => m.id === id);
  if (!movie) {
    return response.status(404).json({ error: "Movie not found" });
  }
  response.json({ data: movie });
});

// Ping route
app.get("/api/ping", (request, response) => {
  response.send("pong!");
});

// Port-switching logic
let port;
console.log("❇️ NODE_ENV is", process.env.NODE_ENV);
if (process.env.NODE_ENV === "production") {
  port = process.env.PORT || 3000;
  app.use(express.static(path.join(__dirname, "../build")));
  app.get("*", (request, response) => {
    response.sendFile(path.join(__dirname, "../build", "index.html"));
  });
} else {
  port = 3001;
}

const listener = app.listen(port, () => {
  console.log("❇️ Express server is running on port", listener.address().port);
});
