    // Login state management
    function checkLoginStatus() {
        const token = localStorage.getItem('token');
        const username = localStorage.getItem('username');
        if (token && username) {
            handleLoginSuccess();
        } else {
            handleLogout();
        }
    }

    function handleLoginSuccess() {
        const loginBtn = document.getElementById('loginBtn');
        const userMenu = document.getElementById('userMenu');
        const userSpan = userMenu.querySelector('span');
        const userAvatar = userMenu.querySelector('.user-avatar');
        
        loginBtn.style.display = 'none';
        userMenu.style.display = 'block';
        
        const username = localStorage.getItem('username');
        userSpan.textContent = username;
        userAvatar.textContent = username.charAt(0).toUpperCase();
    }

    function logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        window.location.href = 'team.html';
    }

    // Toggle user dropdown menu
    function toggleUserDropdown() {
        const dropdown = document.getElementById('userDropdown');
        dropdown.classList.toggle('active');
    }

    // Add event listener to login button
    document.getElementById('loginBtn').addEventListener('click', function() {
        window.location.href = 'Login.html';
    });

    // Close dropdown when clicking outside
    document.addEventListener('click', function(event) {
        const userButton = document.querySelector('.user-button');
        const userDropdown = document.getElementById('userDropdown');

        if (userButton && !userButton.contains(event.target) &&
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
    let currentTeam = '1'; // Default to Junior Team

    const getToken = () => window.AppCommon.getToken();
    const hasDeletePermission = () => window.AppCommon.hasDeletePermission();
    const getAuthHeaders = (extraHeaders = {}) => {
        const token = getToken();
        return {
            ...extraHeaders,
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        };
    };

    teamTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            // Update active tab
            teamTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');

            // Get team data
            currentTeam = this.dataset.team;
            updateTeamContent(currentTeam);
        });
    });

    // Function to update team content
    function updateTeamContent(teamId) {
        // Update team name
        const teamNames = {
            '1': 'Junior Team',
            '2': 'Intermediate Team',
            '3': 'Senior Team'
        };
        document.getElementById('teamName').textContent = teamNames[teamId];

        // Update players grid
        const playersGrid = document.getElementById('playersGrid');
        playersGrid.innerHTML = '<div class="loading-text" style="color: #D4AF37; text-align: center;">Loading player information...</div>';

        // Call API to get player list
        fetch(`http://localhost:8080/api/players?teamId=${teamId}`, {
            headers: getAuthHeaders()
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`Failed to load players: ${response.status}`);
                }
                return response.json();
            })
            .then(players => {
                playersGrid.innerHTML = '';
                players.slice(0, 4).forEach(player => {
                    const playerCard = document.createElement('div');
                    playerCard.className = 'player-card';
                    playerCard.innerHTML = `
                        <div class="player-image">
                            <img src="${player.playerImage || 'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/59095341481/e8f6/79f1/8f84/674d4fac9657c876748af2f8e26f528f.jpg'}" alt="${player.playerName}">
                        </div>
                        <div class="player-content">
                            <h3 class="player-name">${player.playerName}</h3>
                            <p class="player-position">${player.position || 'Unknown Position'}</p>
                            <p class="player-description">${player.isYouthPlayer ? 'Youth Player' : 'Professional Player'}</p>
                            <div class="player-actions">
                                <button class="player-details-btn" onclick="viewPlayerDetails(${player.id})">View Details</button>
                                ${hasDeletePermission() ? `<button class="delete-btn" onclick="deletePlayer(${player.id})">Delete</button>` : ''}
                            </div>
                        </div>
                    `;
                    playersGrid.appendChild(playerCard);
                });

                // If no player data
                if (players.length === 0) {
                    playersGrid.innerHTML = '<div class="no-data-text" style="color: #D4AF37; text-align: center;">No player data available for this team</div>';
                }
            })
            .catch(error => {
                console.error('Error fetching players:', error);
                playersGrid.innerHTML = '<div class="error-text" style="color: #ff6b6b; text-align: center;">Failed to load player information, please try again</div>';
            });

        // Get coach information
        const coachesGrid = document.getElementById('coachesGrid');
        coachesGrid.innerHTML = '<div class="loading-text" style="color: #D4AF37; text-align: center;">Loading coach information...</div>';

        fetch(`http://localhost:8080/api/coaches/team/${teamId}`, {
            headers: getAuthHeaders()
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`Failed to load coaches: ${response.status}`);
                }
                return response.json();
            })
            .then(result => {
                if (result.code === 200 && Array.isArray(result.data)) {
                    coachesGrid.innerHTML = '';
                    result.data.slice(0, 3).forEach(coach => {
                        const coachCard = document.createElement('div');
                        coachCard.className = 'coach-card';
                        coachCard.innerHTML = `
                            <div class="coach-image">
                                <img src="${coach.coachImage || 'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/59095341481/e8f6/79f1/8f84/674d4fac9657c876748af2f8e26f528f.jpg'}" alt="${coach.coachName}">
                            </div>
                            <div class="coach-content">
                                <h3 class="coach-name">${coach.coachName}</h3>
                                <p class="coach-position">${coach.position}</p>
                                ${hasDeletePermission() ? `<div class="coach-actions"><button class="delete-btn" onclick="deleteCoach(${coach.id})">Delete</button></div>` : ''}
                            </div>
                        `;
                        coachesGrid.appendChild(coachCard);
                    });
                } else {
                    coachesGrid.innerHTML = '<div class="error-text" style="color: #ff6b6b; text-align: center;">Failed to load coach information</div>';
                }
            })
            .catch(error => {
                console.error('Error fetching coaches:', error);
                coachesGrid.innerHTML = '<div class="error-text" style="color: #ff6b6b; text-align: center;">Failed to load coach information, please re-login and try again</div>';
            });
    }

    // Execute when page loads
    window.onload = function() {
        // Get URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        const teamId = urlParams.get('teamId') || '1'; // Default to 1 if no parameter
        
        // Set corresponding tab to active
        teamTabs.forEach(tab => {
            if (tab.dataset.team === teamId) {
                tab.classList.add('active');
            } else {
                tab.classList.remove('active');
            }
        });

        // Update team content
        updateTeamContent(teamId);

        // Check login status
        checkLoginStatus();
    };

    window.AppCommon.onDataMutated(() => {
        if (document.visibilityState === 'visible') {
            updateTeamContent(currentTeam);
        }
    }, 250);

    // Function to view player details
    function viewPlayerDetails(playerId) {
        // Redirect to player details page with player ID
        window.location.href = `player_details.html?id=${playerId}`;
    }

    async function deletePlayer(playerId) {
        if (!hasDeletePermission()) {
            alert('No permission to delete players');
            return;
        }
        if (!confirm('Are you sure you want to delete this player?')) return;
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
                updateTeamContent(currentTeam);
            } else {
                alert(result.message || result.msg || 'Failed to delete player');
            }
        } catch (error) {
            console.error('Error deleting player:', error);
            alert('Failed to delete player');
        }
    }

    async function deleteCoach(coachId) {
        if (!hasDeletePermission()) {
            alert('No permission to delete coaches');
            return;
        }
        if (!confirm('Are you sure you want to delete this coach?')) return;
        try {
            const response = await fetch(`http://localhost:8080/api/coaches/${coachId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${getToken()}`
                }
            });
            const result = await response.json();
            if (response.ok && (result.code === 200 || result.success === true)) {
                alert('Coach deleted successfully');
                updateTeamContent(currentTeam);
            } else {
                alert(result.message || result.msg || 'Failed to delete coach');
            }
        } catch (error) {
            console.error('Error deleting coach:', error);
            alert('Failed to delete coach');
        }
    }

    // Hot reload: refresh current team information periodically.
    setInterval(() => {
        if (document.visibilityState === 'visible') {
            updateTeamContent(currentTeam);
        }
    }, 15000);
