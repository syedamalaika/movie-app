import movies from './data.js';

document.addEventListener('DOMContentLoaded', () => {
    // Selectors
    const movieContainer = document.getElementById('movie-container');
    const recentContainer = document.getElementById('recent-container');
    const recentSection = document.getElementById('recent-section');
    const searchInput = document.getElementById('movie-search');
    const genreSelect = document.getElementById('genre-select');
    const header = document.getElementById('main-header');
    const listingsTitle = document.getElementById('listings-title');
    const viewFavorites = document.getElementById('view-favorites');
    const modal = document.getElementById('movie-modal');
    const modalBody = document.getElementById('modal-body');
    const closeModal = document.getElementById('close-modal');

    // State
    let favorites = JSON.parse(localStorage.getItem('cineplex_favorites')) || [];
    let recentlyViewed = JSON.parse(localStorage.getItem('cineplex_recent')) || [];
    let currentMode = 'browse'; // 'browse' or 'favorites'

    /**
     * Renders movie cards into a target container
     */
    function renderMovies(movieList, targetContainer) {
        targetContainer.innerHTML = '';

        if (movieList.length === 0) {
            targetContainer.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 4rem 0;">
                    <i class="fas fa-search" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 1rem;"></i>
                    <h3>No movies found</h3>
                    <p style="color: var(--text-muted);">Try a different search term or genre</p>
                </div>
            `;
            return;
        }

        movieList.forEach(movie => {
            const isFav = favorites.includes(movie.id);
            const card = document.createElement('div');
            card.className = 'movie-card';
            card.innerHTML = `
                <button class="favorite-btn ${isFav ? 'active' : ''}" data-id="${movie.id}">
                    <i class="${isFav ? 'fas' : 'far'} fa-heart"></i>
                </button>
                <img src="${movie.image}" alt="${movie.title}" loading="lazy">
                <div class="movie-info">
                    <h3 class="card-title">${movie.title}</h3>
                    <div class="card-meta">
                        <span>${movie.year} • ${movie.genre}</span>
                        <span class="rating"><i class="fas fa-star"></i> ${movie.rating}</span>
                    </div>
                </div>
            `;

            // Card Click Handler (Open Details)
            card.addEventListener('click', (e) => {
                if (!e.target.closest('.favorite-btn')) {
                    openMovieDetails(movie);
                }
            });

            // Favorite Toggle Handler
            const favBtn = card.querySelector('.favorite-btn');
            favBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                toggleFavorite(movie.id);
            });

            targetContainer.appendChild(card);
        });
    }

    /**
     * Toggles a movie in the favorites list
     */
    function toggleFavorite(id) {
        if (favorites.includes(id)) {
            favorites = favorites.filter(favId => favId !== id);
        } else {
            favorites.push(id);
        }
        localStorage.setItem('cineplex_favorites', JSON.stringify(favorites));

        // Refresh Current View
        if (currentMode === 'favorites') {
            displayFavorites();
        } else {
            filterMovies();
        }
    }

    /**
     * Handles movie filtering and searching
     */
    function filterMovies() {
        const searchTerm = searchInput.value.toLowerCase();
        const selectedGenre = genreSelect.value;

        const filtered = movies.filter(movie => {
            const matchesSearch = movie.title.toLowerCase().includes(searchTerm);
            const matchesGenre = selectedGenre === 'all' || movie.genre === selectedGenre;
            return matchesSearch && matchesGenre;
        });

        renderMovies(filtered, movieContainer);
    }

    /**
     * Opens the movie modal with details
     */
    function openMovieDetails(movie) {
        // Track recently viewed
        addToRecentlyViewed(movie.id);

        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';

        modalBody.innerHTML = `
            <div style="position:relative; width:100%; height:400px; background: url('${movie.image}') center/cover;">
                <div style="position:absolute; bottom:0; left:0; width:100%; padding:2rem; background: linear-gradient(transparent, var(--bg-dark-gray));">
                    <h2 style="font-size: 3rem; margin-bottom: 0.5rem;">${movie.title}</h2>
                    <div style="display:flex; gap: 1rem; align-items: center;">
                        <span style="color: #46d369; font-weight: 700;">${Math.round(movie.rating * 10)}% Match</span>
                        <span>${movie.year}</span>
                        <span style="border: 1px solid rgba(255,255,255,0.4); padding: 0 0.4rem; font-size: 0.7rem;">HD</span>
                    </div>
                </div>
            </div>
            <div style="padding: 2rem; display: grid; grid-template-columns: 2fr 1fr; gap: 2rem;">
                <div>
                    <div style="display:flex; gap: 1rem; margin-bottom: 1.5rem;">
                        <button class="btn btn-play" style="width: auto;"><i class="fas fa-play"></i> Play</button>
                        <button class="favorite-btn active" style="position:static; width: 45px; height: 45px;"><i class="fas fa-plus"></i></button>
                    </div>
                    <p style="font-size: 1.1rem;">${movie.description}</p>
                </div>
                <div style="font-size: 0.9rem;">
                    <p style="margin-bottom: 0.5rem;"><span style="color: var(--text-muted);">Cast:</span> ${movie.cast.join(', ')}</p>
                    <p><span style="color: var(--text-muted);">Genres:</span> ${movie.genre}</p>
                </div>
            </div>
        `;
    }

    /**
     * Adds movie ID to recently viewed list
     */
    function addToRecentlyViewed(id) {
        recentlyViewed = recentlyViewed.filter(recentId => recentId !== id);
        recentlyViewed.unshift(id);
        if (recentlyViewed.length > 5) recentlyViewed.pop();

        localStorage.setItem('cineplex_recent', JSON.stringify(recentlyViewed));
        updateRecentSection();
    }

    /**
     * Updates and shows the recently viewed section
     */
    function updateRecentSection() {
        if (recentlyViewed.length > 0) {
            recentSection.style.display = 'block';
            const recentMovies = recentlyViewed.map(id => movies.find(m => m.id === id)).filter(Boolean);
            renderMovies(recentMovies, recentContainer);
        }
    }

    /**
     * Displays the favorites list
     */
    function displayFavorites() {
        currentMode = 'favorites';
        listingsTitle.textContent = "My List";
        const favMovies = movies.filter(m => favorites.includes(m.id));
        renderMovies(favMovies, movieContainer);
    }

    // Event Listeners
    searchInput.addEventListener('input', () => {
        currentMode = 'browse';
        listingsTitle.textContent = "Search Results";
        filterMovies();
    });

    genreSelect.addEventListener('change', () => {
        currentMode = 'browse';
        listingsTitle.textContent = genreSelect.value === 'all' ? "Trending Now" : `${genreSelect.value} Movies`;
        filterMovies();
    });

    viewFavorites.addEventListener('click', (e) => {
        e.preventDefault();
        displayFavorites();
    });

    closeModal.addEventListener('click', () => {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    });

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Initial Load
    renderMovies(movies, movieContainer);
    updateRecentSection();
});
