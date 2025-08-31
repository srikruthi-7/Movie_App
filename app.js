const API_KEY = "680e50cbbba3d0a7a1aec0789d877678";
const BASE_URL = "https://api.themoviedb.org/3";
const IMG_URL = "https://image.tmdb.org/t/p/w500";

const input = document.querySelector(".search input");
const btn = document.querySelector(".search button");
const languageSelect = document.getElementById("language-select");
const moviesGrid = document.querySelector(".movies-grid");

const modal = document.querySelector(".modal");
const modalContent = document.querySelector(".modal-body");
const closeBtn = document.querySelector(".close");

async function getPopularMovies(lang = "en-US") {
  const res = await fetch(
    `${BASE_URL}/movie/popular?api_key=${API_KEY}&language=${lang}`
  );
  const data = await res.json();
  showMovies(data.results);
}

async function searchMovies(query, lang = "en-US") {
  const res = await fetch(
    `${BASE_URL}/search/movie?api_key=${API_KEY}&query=${query}&language=${lang}`
  );
  const data = await res.json();
  showMovies(data.results);
}

function showMovies(movies) {
  moviesGrid.innerHTML = "";

  if (!movies || movies.length === 0) {
    moviesGrid.innerHTML = `<h2>No results found</h2>`;
    return;
  }

  movies.forEach((movie) => {
    const card = document.createElement("div");
    card.classList.add("card");
    card.dataset.id = movie.id;

    card.innerHTML = `
      <div class="img">
        <img src="${
          movie.poster_path
            ? IMG_URL + movie.poster_path
            : "https://via.placeholder.com/250x200"
        }" alt="${movie.title}">
      </div>
      <div class="info">
        <h2>${movie.title}</h2>
        <div class="single-info">
          <span>Rate:</span>
          <span>${movie.vote_average}/10</span>
        </div>
        <div class="single-info">
          <span>Release:</span>
          <span>${movie.release_date || "N/A"}</span>
        </div>
      </div>
    `;

    card.addEventListener("click", () => showMovieDetails(movie.id));
    moviesGrid.appendChild(card);
  });
}

async function showMovieDetails(movieId) {
  const lang = languageSelect.value;

  const res = await fetch(
    `${BASE_URL}/movie/${movieId}?api_key=${API_KEY}&language=${lang}`
  );
  const movie = await res.json();

  const castRes = await fetch(
    `${BASE_URL}/movie/${movieId}/credits?api_key=${API_KEY}&language=${lang}`
  );
  const castData = await castRes.json();
  const topCast = castData.cast.slice(0, 5);

  const videoRes = await fetch(
    `${BASE_URL}/movie/${movieId}/videos?api_key=${API_KEY}&language=${lang}`
  );
  const videoData = await videoRes.json();
  const trailer = videoData.results.find(
    (v) => v.type === "Trailer" && v.site === "YouTube"
  );

  modalContent.innerHTML = `
    <h2>${movie.title}</h2>
    <img src="${
      movie.poster_path
        ? IMG_URL + movie.poster_path
        : "https://via.placeholder.com/300x400"
    }" alt="${movie.title}">
    <p><strong>Overview:</strong> ${
      movie.overview || "No description available."
    }</p>
    <p><strong>Rating:</strong> ${movie.vote_average}/10</p>
    <p><strong>Release Date:</strong> ${movie.release_date || "N/A"}</p>
    <h3>Cast:</h3>
    <ul>
      ${topCast
        .map((actor) => `<li>${actor.name} as ${actor.character}</li>`)
        .join("")}
    </ul>
    ${
      trailer
        ? `<h3>Trailer:</h3>
           <iframe width="100%" height="315" 
             src="https://www.youtube.com/embed/${trailer.key}" 
             frameborder="0" allowfullscreen></iframe>`
        : "<p><em>No trailer available</em></p>"
    }
  `;

  modal.style.display = "flex";
}

closeBtn.onclick = () => (modal.style.display = "none");
window.onclick = (e) => {
  if (e.target === modal) modal.style.display = "none";
};

btn.addEventListener("click", () => {
  const query = input.value.trim();
  const lang = languageSelect.value;
  if (query) {
    searchMovies(query, lang);
  } else {
    getPopularMovies(lang);
  }
});

languageSelect.addEventListener("change", () => {
  getPopularMovies(languageSelect.value);
});

// Default load
getPopularMovies();
