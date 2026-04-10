    // Login state management
    let isLoggedIn = false;

    // Function to handle successful login
    function handleLoginSuccess(username, token) {
        isLoggedIn = true;
        
        // Only update UI state
        document.querySelector('.user-avatar').textContent = username.charAt(0).toUpperCase();
        document.querySelector('.user-button span').textContent = username;
        updateUIBasedOnLoginState();
    }

    // Check login status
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
        // Redirect to home page after logout
        window.location.href = 'index.html';
    }


    const getToken = () => window.AppCommon.getToken();
    const hasDeletePermission = () => window.AppCommon.hasDeletePermission();

    // Toggle user dropdown menu
    function toggleUserDropdown() {
        const dropdown = document.getElementById('userDropdown');
        dropdown.classList.toggle('active');
    }

    // Update UI elements based on login state
    function updateUIBasedOnLoginState() {
        const loginBtn = document.getElementById('loginBtn');
        const userMenu = document.getElementById('userMenu');

        if (isLoggedIn) {
            // Show user menu, hide login button
            loginBtn.style.display = 'none';
            userMenu.style.display = 'block';
        } else {
            // Show login button, hide user menu
            loginBtn.style.display = 'block';
            userMenu.style.display = 'none';

            // Close dropdown if open
            document.getElementById('userDropdown').classList.remove('active');
        }
    }

    // Add event listener to login button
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
    window.addEventListener('scroll', function() {
        const header = document.querySelector('header');
        const currentScrollTop = window.scrollY;

        if (currentScrollTop > 50) {
            header.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
        } else {
            header.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
        }
    });

    // Team tabs functionality
    const teamTabs = document.querySelectorAll('.team-tab');
    let currentTeam = 'junior';

    teamTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            // Update active tab
            teamTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');

            // Get team data
            currentTeam = this.dataset.team;
            loadPlayers(currentTeam);
        });
    });

    // Map team names to teamId
    const teamMapping = {
        'junior': 1,    // Junior team
        'intermediate': 2,  // Intermediate team
        'advanced': 3    // Advanced team
    };

    // Position mapping table - updated to actual enum value mappings
    const positionMapping = {
        'FULL_BACK': 'Full Back',
        'WING': 'Wing',
        'CENTRE': 'Centre',
        'SCRUM_HALF': 'Scrum Half',
        'SECOND_ROW': 'Second Row',
        'PROP': 'Prop',
        'HOOKER': 'Hooker',
        'FLANKER': 'Flanker',
        'NUMBER_EIGHT': 'Number Eight'
    };

    // Function to load players based on team
    async function loadPlayers(team) {
        const playersGrid = document.getElementById('playersGrid');
        playersGrid.innerHTML = '<div class="loading">Loading...</div>'; // Add loading prompt

        try {
            // Get teamId
            const teamId = teamMapping[team];
            
            // Call backend API
            const response = await fetch(`http://localhost:8080/api/players?teamId=${teamId}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${getToken()}`  // Use getToken function to get token
                }
            });

            if (!response.ok) {
                throw new Error('Failed to fetch players');
            }

            const data = await response.json();
            
            // Clear loading prompt
            playersGrid.innerHTML = '';

            if (Array.isArray(data)) { // Directly an array
                data.forEach(player => renderPlayerCard(player, playersGrid));
            } else if (data.code === 200 && Array.isArray(data.data)) { // Wrapped in data field
                data.data.forEach(player => renderPlayerCard(player, playersGrid));
            } else {
                throw new Error('Invalid data format');
            }
        } catch (error) {
            console.error('Error loading players:', error);
            playersGrid.innerHTML = '<div class="error-message">Failed to load player data, please try again later</div>';
        }
    }

    // Render player card
    function renderPlayerCard(player, container) {
        const playerCard = document.createElement('div');
        playerCard.className = 'player-card';

        // Build player card HTML
        playerCard.innerHTML = `
            <div class="player-image">
            <img src="${player.playerImage || 'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/59095341481/e8f6/79f1/8f84/674d4fac9657c876748af2f8e26f528f.jpg'}" 
                 alt="${player.playerName}"
                 onerror="this.src='https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/59095341481/e8f6/79f1/8f84/674d4fac9657c876748af2f8e26f528f.jpg'">
            </div>
            <div class="player-content">
            <h3 class="player-name">${player.playerName}</h3>
            <p class="player-position">${positionMapping[player.position] || player.position}</p>
            <p class="player-description">${generatePlayerDescription(player)}</p>
                <div class="player-actions">
                    <button class="player-details-btn" onclick="viewPlayerDetails(${player.id})">View Details</button>
                    ${hasDeletePermission() ? `<button class="player-delete-btn" onclick="deletePlayer(${player.id})">Delete</button>` : ''}
                </div>
            </div>
        `;
        container.appendChild(playerCard);
    }

    async function deletePlayer(playerId) {
        if (!hasDeletePermission()) {
            alert('No permission to delete players');
            return;
        }
        if (!confirm('Are you sure you want to delete this player?')) {
            return;
        }

        try {
            const response = await fetch(`http://localhost:8080/api/players/${playerId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${getToken()}`
                }
            });

            const result = await response.json();
            if (response.ok && (result.code === 200 || result.success === true)) {
                alert('Player deleted successfully');
                loadPlayers(currentTeam);
            } else {
                alert(result.message || result.msg || 'Failed to delete player');
            }
        } catch (error) {
            console.error('Error deleting player:', error);
            alert('Failed to delete player, please try again later');
        }
    }

    // Generate player description
    function generatePlayerDescription(player) {
        let description = '';
        
        // Add team information
        if (player.teamName) {
            description += `${player.teamName} player, `;
        }
        
        // Add youth player indicator
        if (player.isYouthPlayer) {
            description += 'Youth player, ';
        }
        
        // Describe based on position
        switch(player.position) {
            case 'FULL_BACK':
                description += 'Defensive expert, the last line of defense';
                break;
            case 'WING':
                description += 'Fast and capable of breaking through';
                break;
            case 'CENTRE':
                description += 'Balanced in attack and defense, the field commander';
                break;
            case 'SCRUM_HALF':
                description += 'Flexible and the offensive organizer';
                break;
            case 'SECOND_ROW':
                description += 'Tall and strong, excels in aerial battles';
                break;
            case 'PROP':
                description += 'Powerful, the core of the front line';
                break;
            case 'HOOKER':
                description += 'Technically skilled, controls the pace';
                break;
            case 'FLANKER':
                description += 'Agile and a defensive sharpshooter';
                break;
            case 'NUMBER_EIGHT':
                description += 'All-around player, quick in transition';
                break;
            default:
                description += 'All-around player';
        }
        
        return description;
    }

    // Function to view player details
    function viewPlayerDetails(playerId) {
        // Redirect to player details page with player ID
        window.location.href = `player_details.html?id=${playerId}`;
    }

    // Initial load
    document.addEventListener('DOMContentLoaded', function() {
        checkLoginStatus();  // Add login status check
        loadPlayers('junior');

        window.AppCommon.onDataMutated(() => {
            if (document.visibilityState === 'visible') {
                loadPlayers(currentTeam);
            }
        }, 250);

        // Hot reload: refresh current team player list periodically.
        setInterval(() => {
            if (document.visibilityState === 'visible') {
                loadPlayers(currentTeam);
            }
        }, 15000);
    });
