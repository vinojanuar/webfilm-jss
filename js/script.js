/* ================= CONFIG ================= */
const apiKey = "216117bd327213a56fd59801a44041b2";
const baseUrl = "https://api.themoviedb.org/3";
const imgUrl = "https://image.tmdb.org/t/p/w500";
const imgOriginal = "https://image.tmdb.org/t/p/original";
const noImage = "https://via.placeholder.com/300x450?text=No+Image";

function getDetailUrl(movieId, source = "tmdb") {
  const inDetailPage = location.pathname.includes("page-detail");
  const base = inDetailPage ? "detail.html" : "../page-detail/detail.html";

  if (source === "free") {
    return `${base}?source=free&id=${encodeURIComponent(movieId)}`;
  }

  return `${base}?id=${movieId}`;
}

/* ================= FETCH TMDB ================= */
async function fetchApi(endpoint, extraParams = "") {
  try {
    const res = await fetch(
      `${baseUrl}${endpoint}?api_key=${apiKey}&language=id-ID${extraParams}`
    );
    if (!res.ok) throw new Error("Request gagal");
    return await res.json();
  } catch (error) {
    console.error("Gagal fetch data:", error);
    return null;
  }
}

async function fetchMovies(endpoint, page = 1, extraParams = "") {
  const data = await fetchApi(endpoint, `&page=${page}${extraParams}`);
  return data?.results || [];
}

async function fetchMoviesMany(endpoint, pages = 3, extraParams = "") {
  const requests = [];
  for (let page = 1; page <= pages; page++) {
    requests.push(fetchMovies(endpoint, page, extraParams));
  }
  const results = await Promise.all(requests);
  return results.flat();
}

/* ================= FREE FULL MOVIES (Internet Archive) ================= */
const freeMoviesCatalog = [
  {
    id: "night_of_the_living_dead",
    title: "Night of the Living Dead",
    year: "1968",
    overview:
      "Sekelompok orang terperangkap di sebuah rumah saat mayat hidup mulai menyerang. Film horor klasik domain publik.",
  },
  {
    id: "Plan_9_from_Outer_Space_1959",
    title: "Plan 9 from Outer Space",
    year: "1959",
    overview:
      "Alien mencoba mencegah umat manusia menghancurkan alam semesta. Film sci-fi klasik yang ikonik.",
  },
  {
    id: "his_girl_friday",
    title: "His Girl Friday",
    year: "1940",
    overview:
      "Komedi romantis tentang editor koran dan mantan istrinya yang terlibat kasus berita besar.",
  },
  {
    id: "the_general_with_music",
    title: "The General",
    year: "1926",
    overview:
      "Petualangan komedi Buster Keaton di era Perang Saudara Amerika. Salah satu film bisu terbaik.",
  },
  {
    id: "Charade1963",
    title: "Charade",
    year: "1963",
    overview:
      "Seorang janda di Paris terlibat konspirasi setelah kematian suaminya. Thriller-komedi klasik.",
  },
  {
    id: "D.O.A.1950",
    title: "D.O.A.",
    year: "1950",
    overview:
      "Seorang pria yang keracunan harus menemukan pembunuhnya sebelum waktunya habis.",
  },
  {
    id: "TheLittleShopofHorrors1960",
    title: "The Little Shop of Horrors",
    year: "1960",
    overview:
      "Komedi horor tentang tanaman pemakan manusia di sebuah toko bunga kecil.",
  },
  {
    id: "carnival_of_souls_1962",
    title: "Carnival of Souls",
    year: "1962",
    overview:
      "Setelah kecelakaan mobil, seorang wanita mengalami kejadian mengerikan yang tak masuk akal.",
  },
];

async function getArchiveMp4Url(identifier) {
  try {
    const res = await fetch(`https://archive.org/metadata/${identifier}`);
    const data = await res.json();
    const files = data.files || [];

    const preferred =
      files.find(
        (f) =>
          typeof f.name === "string" &&
          f.name.toLowerCase().endsWith(".mp4") &&
          (f.format === "MPEG4" || f.format === "h.264")
      ) ||
      files.find(
        (f) =>
          typeof f.name === "string" && f.name.toLowerCase().endsWith(".mp4")
      );

    if (!preferred) return null;

    return `https://archive.org/download/${identifier}/${encodeURIComponent(
      preferred.name
    )}`;
  } catch (error) {
    console.error("Gagal ambil video Archive:", error);
    return null;
  }
}

/* ================= UI ================= */
function createMovieCard(movie, source = "tmdb") {
  const card = document.createElement("div");
  card.className = "movie-card";
  card.dataset.id = movie.id;

  const imagePath =
    movie.poster ||
    (movie.poster_path ? `${imgUrl}${movie.poster_path}` : noImage);
  const title = movie.title || movie.name || "Untitled";

  card.innerHTML = `
    <img src="${imagePath}" alt="${title}">
    <p class="movie-title">${title}</p>
  `;

  card.addEventListener("click", () => {
    if (!movie.id) return;
    window.location.href = getDetailUrl(movie.id, source);
  });

  return card;
}

function renderMovies(container, movies, source = "tmdb") {
  container.innerHTML = "";

  if (!movies.length) {
    container.innerHTML = "<p>Film tidak ditemukan.</p>";
    return;
  }

  movies.forEach((movie) => {
    container.appendChild(createMovieCard(movie, source));
  });
}

function setupSearch(inputEl, getMovies, container) {
  if (!inputEl) return;

  inputEl.addEventListener("input", () => {
    const keyword = inputEl.value.trim().toLowerCase();
    const movies = getMovies();

    if (!keyword) {
      renderMovies(container, movies);
      return;
    }

    const filtered = movies.filter((movie) => {
      const title = (movie.title || movie.name || "").toLowerCase();
      return title.includes(keyword);
    });

    renderMovies(container, filtered);
  });
}

function formatRuntime(minutes) {
  if (!minutes) return "-";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h > 0 ? `${h}j ${m}m` : `${m}m`;
}

/* ================= LANDING ================= */
const trendingContainer = document.getElementById("trendingMovies");

if (trendingContainer) {
  (async () => {
    trendingContainer.innerHTML = "<p>Loading...</p>";
    const movies = await fetchMovies("/movie/popular", 1);
    trendingContainer.innerHTML = "";
    movies.slice(0, 10).forEach((movie) => {
      trendingContainer.appendChild(createMovieCard(movie, "tmdb"));
    });
  })();
}

/* ================= HOME ================= */
const freeGrid = document.getElementById("freeGrid");

if (freeGrid) {
  freeGrid.innerHTML = "";
  freeMoviesCatalog.forEach((movie) => {
    freeGrid.appendChild(
      createMovieCard(
        {
          id: movie.id,
          title: movie.title,
          poster: `https://archive.org/services/img/${movie.id}`,
        },
        "free"
      )
    );
  });
}

const homeGrid = document.getElementById("homeGrid");

if (homeGrid) {
  let homeMovies = [];

  (async () => {
    homeGrid.innerHTML = "<p>Loading...</p>";
    homeMovies = await fetchMoviesMany("/movie/popular", 3);
    renderMovies(homeGrid, homeMovies, "tmdb");
  })();

  setupSearch(
    document.getElementById("searchInput"),
    () => homeMovies,
    homeGrid
  );
}

/* ================= BROWSE ================= */
const browseGrid = document.getElementById("browseGrid");

if (browseGrid) {
  let browseMovies = [];

  async function loadBrowseMovies(genreId = "all") {
    browseGrid.innerHTML = "<p>Loading...</p>";

    if (genreId === "all") {
      browseMovies = await fetchMoviesMany("/movie/popular", 3);
    } else {
      browseMovies = await fetchMoviesMany(
        "/discover/movie",
        3,
        `&with_genres=${genreId}&sort_by=popularity.desc`
      );
    }

    renderMovies(browseGrid, browseMovies, "tmdb");
  }

  const categoryFilter = document.getElementById("categoryFilter");
  if (categoryFilter) {
    categoryFilter.addEventListener("click", (e) => {
      const button = e.target.closest("button");
      if (!button) return;

      categoryFilter.querySelectorAll("button").forEach((btn) => {
        btn.classList.remove("active");
      });
      button.classList.add("active");

      const searchInput = document.getElementById("searchInput");
      if (searchInput) searchInput.value = "";

      loadBrowseMovies(button.dataset.genre);
    });
  }

  setupSearch(
    document.getElementById("searchInput"),
    () => browseMovies,
    browseGrid
  );

  loadBrowseMovies("all");
}

/* ================= DETAIL PAGE ================= */
const detailContent = document.getElementById("detailContent");

if (detailContent) {
  const params = new URLSearchParams(window.location.search);
  const movieId = params.get("id");
  const source = params.get("source") || "tmdb";

  const backBtn = document.getElementById("backBtn");
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      if (history.length > 1) history.back();
      else window.location.href = "../page-home/home.html";
    });
  }

  if (!movieId) {
    detailContent.innerHTML =
      '<p class="detail-error">Film tidak ditemukan. Kembali ke Home lalu pilih film.</p>';
  } else if (source === "free") {
    loadFreeMovieDetail(movieId);
  } else {
    loadMovieDetail(movieId);
  }
}

async function loadFreeMovieDetail(identifier) {
  const detailContent = document.getElementById("detailContent");
  detailContent.innerHTML = '<p class="detail-loading">Memuat film gratis...</p>';

  const movie =
    freeMoviesCatalog.find((item) => item.id === identifier) || {
      id: identifier,
      title: identifier,
      year: "-",
      overview: "Film domain publik dari Internet Archive.",
    };

  const poster = `https://archive.org/services/img/${identifier}`;
  const videoUrl = await getArchiveMp4Url(identifier);

  document.title = `${movie.title} - ESFLIX`;

  detailContent.innerHTML = `
    <section class="detail-hero" style="background-image:url('${poster}')">
      <div class="detail-hero-inner">
        <div class="detail-poster" id="posterPlay">
          <img src="${poster}" alt="${movie.title}">
          <div class="poster-play-overlay">
            <i class="fa-solid fa-play"></i>
          </div>
        </div>

        <div class="detail-info">
          <h1>${movie.title}</h1>
          <p class="detail-tagline">Film gratis • Domain publik</p>

          <div class="detail-meta">
            <span class="rating-badge">GRATIS</span>
            <span>${movie.year || "-"}</span>
            <span>Internet Archive</span>
          </div>

          <div class="genre-list">
            <span class="genre-chip">Full Movie</span>
            <span class="genre-chip">Legal</span>
            <span class="genre-chip">Public Domain</span>
          </div>

          <div class="detail-overview">
            <h2>Sinopsis</h2>
            <p>${movie.overview}</p>
          </div>

          <div class="detail-actions">
            <button type="button" class="btn-play" id="playMovieBtn">
              <i class="fa-solid fa-play"></i> Putar Film
            </button>
            <a class="btn-secondary" href="../page-home/home.html">
              <i class="fa-solid fa-house"></i> Kembali ke Home
            </a>
          </div>
        </div>
      </div>
    </section>
  `;

  setupMoviePlayer(movie.title, {
    type: "html5",
    src: videoUrl,
    note: "Film penuh dari Internet Archive (legal & gratis).",
  });
}

async function loadMovieDetail(movieId) {
  const detailContent = document.getElementById("detailContent");
  detailContent.innerHTML = '<p class="detail-loading">Memuat detail film...</p>';

  const [movie, credits, videos, similar] = await Promise.all([
    fetchApi(`/movie/${movieId}`),
    fetchApi(`/movie/${movieId}/credits`),
    fetchApi(`/movie/${movieId}/videos`),
    fetchApi(`/movie/${movieId}/similar`, "&page=1"),
  ]);

  if (!movie || movie.success === false) {
    detailContent.innerHTML =
      '<p class="detail-error">Gagal memuat detail film. Coba lagi nanti.</p>';
    return;
  }

  document.title = `${movie.title} - ESFLIX`;

  const backdrop = movie.backdrop_path
    ? `${imgOriginal}${movie.backdrop_path}`
    : movie.poster_path
      ? `${imgOriginal}${movie.poster_path}`
      : "";

  const poster = movie.poster_path
    ? `${imgUrl}${movie.poster_path}`
    : noImage;

  const year = movie.release_date ? movie.release_date.slice(0, 4) : "-";
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : "-";

  const genres = (movie.genres || [])
    .map((g) => `<span class="genre-chip">${g.name}</span>`)
    .join("");

  const youtubeVideos = (videos?.results || []).filter((v) => v.site === "YouTube");
  const trailer =
    youtubeVideos.find((v) => v.type === "Trailer") ||
    youtubeVideos.find((v) => v.type === "Teaser") ||
    youtubeVideos[0] ||
    null;

  const cast = (credits?.cast || []).slice(0, 10);
  const castHtml = cast.length
    ? cast
        .map((person) => {
          const photo = person.profile_path
            ? `${imgUrl}${person.profile_path}`
            : "https://via.placeholder.com/200x200?text=No+Photo";
          return `
            <div class="cast-card">
              <img src="${photo}" alt="${person.name}">
              <p>${person.name}<span>${person.character || ""}</span></p>
            </div>
          `;
        })
        .join("")
    : "<p>Data pemeran tidak tersedia.</p>";

  detailContent.innerHTML = `
    <section class="detail-hero" style="background-image:url('${backdrop}')">
      <div class="detail-hero-inner">
        <div class="detail-poster" id="posterPlay">
          <img src="${poster}" alt="${movie.title}">
          <div class="poster-play-overlay">
            <i class="fa-solid fa-play"></i>
          </div>
        </div>

        <div class="detail-info">
          <h1>${movie.title}</h1>
          ${
            movie.tagline
              ? `<p class="detail-tagline">${movie.tagline}</p>`
              : ""
          }

          <div class="detail-meta">
            <span class="rating-badge"><i class="fa-solid fa-star"></i> ${rating}</span>
            <span>${year}</span>
            <span>${formatRuntime(movie.runtime)}</span>
            <span>${movie.status || ""}</span>
          </div>

          <div class="genre-list">${genres}</div>

          <div class="detail-overview">
            <h2>Sinopsis</h2>
            <p>${movie.overview || "Sinopsis belum tersedia untuk film ini."}</p>
          </div>

          <div class="detail-actions">
            <button type="button" class="btn-play" id="playMovieBtn">
              <i class="fa-solid fa-play"></i> Putar Trailer
            </button>
            <a class="btn-secondary" href="../page-home/home.html">
              <i class="fa-solid fa-clapperboard"></i> Lihat Film Gratis
            </a>
          </div>
        </div>
      </div>
    </section>

    <section class="detail-section">
      <h2>Pemeran</h2>
      <div class="cast-row">${castHtml}</div>
    </section>

    <section class="detail-section">
      <h2>Film Serupa</h2>
      <div class="similar-row" id="similarMovies"></div>
    </section>
  `;

  const similarRow = document.getElementById("similarMovies");
  const similarMovies = (similar?.results || []).slice(0, 10);

  if (!similarMovies.length) {
    similarRow.innerHTML = "<p>Tidak ada rekomendasi serupa.</p>";
  } else {
    similarMovies.forEach((item) => {
      similarRow.appendChild(createMovieCard(item, "tmdb"));
    });
  }

  setupMoviePlayer(movie.title, {
    type: "youtube",
    key: trailer?.key || null,
    note: "Film bioskop berbayar hanya bisa diputar trailernya (legal). Untuk film penuh, pilih section Film Gratis di Home.",
  });
}

function setupMoviePlayer(movieTitle, media) {
  const modal = document.getElementById("playerModal");
  const playerFrame = document.getElementById("playerFrame");
  const playerTitle = document.getElementById("playerTitle");
  const playerNote = document.getElementById("playerNote");
  const closePlayer = document.getElementById("closePlayer");
  const playMovieBtn = document.getElementById("playMovieBtn");
  const posterPlay = document.getElementById("posterPlay");

  if (!modal || !playerFrame) return;

  if (playerNote && media?.note) {
    playerNote.textContent = media.note;
  }

  function openPlayer() {
    playerTitle.textContent = `Putar: ${movieTitle}`;

    if (media?.type === "html5" && media.src) {
      playerFrame.innerHTML = `
        <video controls autoplay playsinline style="width:100%;height:100%;background:#000;">
          <source src="${media.src}" type="video/mp4">
          Browser tidak mendukung pemutar video.
        </video>
      `;
    } else if (media?.type === "youtube" && media.key) {
      playerFrame.innerHTML = `
        <iframe
          src="https://www.youtube.com/embed/${media.key}?autoplay=1&rel=0"
          title="Putar ${movieTitle}"
          allowfullscreen
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture">
        </iframe>
      `;
    } else if (media?.type === "html5" && !media.src) {
      playerFrame.innerHTML = `
        <div class="player-empty">
          File film belum ditemukan di Internet Archive. Coba film gratis lainnya.
        </div>
      `;
    } else {
      playerFrame.innerHTML = `
        <div class="player-empty">
          Video belum tersedia untuk film ini.
        </div>
      `;
    }

    modal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closePlayerModal() {
    modal.hidden = true;
    playerFrame.innerHTML = "";
    document.body.style.overflow = "";
  }

  playMovieBtn?.addEventListener("click", openPlayer);
  posterPlay?.addEventListener("click", openPlayer);
  closePlayer?.addEventListener("click", closePlayerModal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closePlayerModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) closePlayerModal();
  });
}
