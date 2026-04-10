    // Login state management
    let isLoggedIn = false;

    // Function to handle successful login
    function handleLoginSuccess(username, token) {
        isLoggedIn = true;
        
        // Update UI state only
        document.querySelector('.user-avatar').textContent = username.charAt(0).toUpperCase();
        document.querySelector('.user-button span').textContent = username;
        updateUIBasedOnLoginState();
    }

    // Check if already logged in
    function checkLoginStatus() {
        const token = localStorage.getItem('token');
        const username = localStorage.getItem('username');
        if (token && username) {
            handleLoginSuccess(username, token);
        }
    }

    // Logout function
    function logout() {
        isLoggedIn = false;
        // Clear token and username from localStorage
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        updateUIBasedOnLoginState();
    }

    // Function to get token
    function getToken() {
        return localStorage.getItem('token');
    }

    // Toggle user dropdown menu
    function toggleUserDropdown() {
        const dropdown = document.getElementById('userDropdown');
        dropdown.classList.toggle('active');
    }

    // Update UI elements based on login state
    function updateUIBasedOnLoginState() {
        const loginBtn = document.getElementById('loginBtn');
        const userMenu = document.getElementById('userMenu');
        const signupCard = document.getElementById('signupCard');
        const heroMessage = document.getElementById('heroMessage');

        if (isLoggedIn) {
            // Show user menu, hide login button
            loginBtn.style.display = 'none';
            userMenu.style.display = 'block';

            // Hide signup card, show motivational message
            signupCard.style.display = 'none';
            heroMessage.style.display = 'block';
        } else {
            // Show login button, hide user menu
            loginBtn.style.display = 'block';
            userMenu.style.display = 'none';

            // Show signup card, hide motivational message
            signupCard.style.display = 'block';
            heroMessage.style.display = 'none';

            // Close dropdown if open
            document.getElementById('userDropdown').classList.remove('active');
        }
    }

    // Check login status when page loads
    document.addEventListener('DOMContentLoaded', function() {
        checkLoginStatus();
        fetchAndDisplayMatches();
    });

    // Add event listener to login button for navigation
    document.getElementById('loginBtn').addEventListener('click', function() {
        window.location.href = 'Login.html';
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', function(event) {
        const userButton = document.querySelector('.user-button');
        const userDropdown = document.getElementById('userDropdown');

        if (isLoggedIn && userButton && !userButton.contains(event.target) &&
            userDropdown && !userDropdown.contains(event.target)) {
            userDropdown.classList.remove('active');
        }
    });

    // Add a class to header when scrolling
    let lastScrollTop = 0;
    window.addEventListener('scroll', function() {
        const header = document.querySelector('header');
        const currentScrollTop = window.scrollY;

        if (currentScrollTop > 50) {
            header.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
        } else {
            header.style.backgroundColor = 'rgba(0, 0, 0, 0)';
        }

        // Store the current scroll position for next comparison
        lastScrollTop = currentScrollTop;
    });

    // Global variables for matches handling
    const matchesContainer = document.getElementById('matches-container');
    const paginationContainer = document.getElementById('pagination');
    let currentPage = 1;
    const matchesPerPage = 3; // Adjust as needed
    let allMatches = [];

    // Function to fetch matches from the database API
    async function fetchMatches() {
        try {
            // Only fetch if we don't have the data
            if (allMatches.length === 0) {
                const response = await fetch('http://localhost:8080/api/matches?page=1&size=9');
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                const data = await response.json();
                allMatches = data.data; // Store all matches in the global variable
            }
            return allMatches;
        } catch (error) {
            console.error('Error fetching matches:', error);
            throw error;
        }
    }

    // Variables to track current state
    let currentTranslate = 0;
    let isDragging = false;
    let startPos = 0;
    let currentTranslateStart = 0;

    // Update load function to handle scroll effects
    async function loadMatches(page = 1, direction = 'right') {
        try {
            const oldPage = currentPage;
            currentPage = page;

            if (allMatches.length === 0) {
                matchesContainer.innerHTML = `
                    <div class="loader">
                        <div class="spinner"></div>
                    </div>
                `;
                const matches = await fetchMatches();
                renderMatches(matches, page);
            } else {
                const matches = await fetchMatches();
                const gridWrapper = document.querySelector('.matches-grid-wrapper');
                const grid = document.querySelector('.matches-grid');
                
                // Calculate new position
                const newTranslate = -(page - 1) * gridWrapper.offsetWidth;
                
                // Apply transition effect
                grid.style.transform = `translateX(${newTranslate}px)`;
                currentTranslate = newTranslate;
                
                // Update pagination
                renderPagination(Math.ceil(matches.length / matchesPerPage), page);
            }
        } catch (error) {
            matchesContainer.innerHTML = `
                <div class="error-message">
                    <p>Failed to load match data. Please try again later.</p>
                    <button class="btn" onclick="loadMatches()">Retry</button>
                </div>
            `;
        }
    }

    // Update render function to support scroll effects
    function renderMatches(matches, page = 1) {
        matchesContainer.innerHTML = '';

        const totalPages = Math.ceil(matches.length / matchesPerPage);
        
        // Create wrapper container
        const gridWrapper = document.createElement('div');
        gridWrapper.className = 'matches-grid-wrapper';
        
        const matchesGrid = document.createElement('div');
        matchesGrid.className = 'matches-grid';
        
        // Render all match cards
        matches.forEach(match => {
            const statusClass = match.status === 'WIN' ? 'status-completed' :
                match.status === 'LOSE' ? 'status-completed' :
                match.status === 'DRAW' ? 'status-completed' :
                'status-upcoming';

            const matchCard = document.createElement('div');
            matchCard.className = 'match-card';
            matchCard.innerHTML = `
                <div class="match-image">
                    <img src="https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/59077228662/22ff/78d5/ee71/6f85f93e9fdc438f5f45327cc7f5faa1.png" alt="Match">
                </div>
                <div class="match-content">
                    <div class="match-date">${match.date || 'Date TBD'}</div>
                    <div class="match-status ${statusClass}">${match.statusText}</div>
                    <div class="match-teams">
                        <div class="team">
                            <div class="team-name">${match.homeTeam.name}</div>
                        </div>
                        <div class="match-score">${match.score || '0-0'}</div>
                        <div class="team">
                            <div class="team-name">${match.awayTeam.name}</div>
                        </div>
                    </div>
                    <button onclick="viewMatchDetails(${match.id})" class="btn btn-full">View Details</button>
                </div>
            `;

            matchesGrid.appendChild(matchCard);
        });

        gridWrapper.appendChild(matchesGrid);
        matchesContainer.appendChild(gridWrapper);

        // Set initial position
        currentTranslate = -(page - 1) * gridWrapper.offsetWidth;
        matchesGrid.style.transform = `translateX(${currentTranslate}px)`;

        // Add touch and mouse event listeners
        gridWrapper.addEventListener('mousedown', startDragging);
        gridWrapper.addEventListener('touchstart', startDragging);
        gridWrapper.addEventListener('mousemove', drag);
        gridWrapper.addEventListener('touchmove', drag);
        gridWrapper.addEventListener('mouseup', stopDragging);
        gridWrapper.addEventListener('touchend', stopDragging);
        gridWrapper.addEventListener('mouseleave', stopDragging);

        renderPagination(totalPages, page);
    }

    // Dragging related functions
    function startDragging(e) {
        isDragging = true;
        startPos = e.type === 'mousedown' ? e.pageX : e.touches[0].pageX;
        currentTranslateStart = currentTranslate;
    }

    function drag(e) {
        if (!isDragging) return;
        e.preventDefault();
        
        const currentPosition = e.type === 'mousemove' ? e.pageX : e.touches[0].pageX;
        const diff = currentPosition - startPos;
        
        const grid = document.querySelector('.matches-grid');
        const gridWrapper = document.querySelector('.matches-grid-wrapper');
        const maxTranslate = 0;
        const minTranslate = -(Math.ceil(allMatches.length / matchesPerPage) - 1) * gridWrapper.offsetWidth;
        
        let newTranslate = currentTranslateStart + diff;
        newTranslate = Math.min(maxTranslate, Math.max(minTranslate, newTranslate));
        
        grid.style.transform = `translateX(${newTranslate}px)`;
        currentTranslate = newTranslate;
    }

    function stopDragging() {
        if (!isDragging) return;
        isDragging = false;
        
        const gridWrapper = document.querySelector('.matches-grid-wrapper');
        const pageWidth = gridWrapper.offsetWidth;
        const currentPage = Math.round(Math.abs(currentTranslate) / pageWidth) + 1;
        
        loadMatches(currentPage);
    }

    // Update pagination render function
    function renderPagination(totalPages, currentPage) {
        paginationContainer.innerHTML = '';

        if (totalPages <= 1) return;

        // Previous page button
        const prevBtn = document.createElement('button');
        prevBtn.className = 'pagination-btn';
        prevBtn.textContent = 'Previous';
        prevBtn.disabled = currentPage === 1;
        prevBtn.addEventListener('click', () => loadMatches(currentPage - 1));
        paginationContainer.appendChild(prevBtn);

        // Page number buttons
        for (let i = 1; i <= totalPages; i++) {
            const pageBtn = document.createElement('button');
            pageBtn.className = `pagination-btn ${i === currentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.addEventListener('click', () => {
                if (i === currentPage) return;
                loadMatches(i);
            });
            paginationContainer.appendChild(pageBtn);
        }

        // Next page button
        const nextBtn = document.createElement('button');
        nextBtn.className = 'pagination-btn';
        nextBtn.textContent = 'Next';
        nextBtn.disabled = currentPage === totalPages;
        nextBtn.addEventListener('click', () => loadMatches(currentPage + 1));
        paginationContainer.appendChild(nextBtn);
    }

    // Add window resize event listener
    window.addEventListener('resize', () => {
        const gridWrapper = document.querySelector('.matches-grid-wrapper');
        if (gridWrapper) {
            const grid = document.querySelector('.matches-grid');
            currentTranslate = -(currentPage - 1) * gridWrapper.offsetWidth;
            grid.style.transform = `translateX(${currentTranslate}px)`;
        }
    });

    // Initial load of matches when DOM is ready
    document.addEventListener('DOMContentLoaded', () => {
        loadMatches(1);
    });

    // Function to view match details
    function viewMatchDetails(matchId) {
        if (matchId) {
            // Navigate to matches page with match ID
            window.location.href = `matches.html?id=${matchId}`;
        }
    }
