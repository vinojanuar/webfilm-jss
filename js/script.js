const apiKey = "216117bd327213a56fd59801a44041b2";

const url = `https://api.themoviedb.org/3/movie/popular?api_key=${apiKey}`;

const movieGrid = document.querySelector(".movie-grid");

fetch(url)
  .then(res => res.json())
  .then(data => {

    movieGrid.innerHTML = ""; // reset

    data.results.forEach(movie => {

      const card = document.createElement("div");
      card.classList.add("movie-card");

      card.innerHTML = `
        <img src="https://image.tmdb.org/t/p/w500${movie.poster_path}">
      `;

      movieGrid.appendChild(card);

    });

  })
  .catch(err => console.log(err));