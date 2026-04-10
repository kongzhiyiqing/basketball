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

    function handleLogout() {
        const loginBtn = document.getElementById('loginBtn');
        const userMenu = document.getElementById('userMenu');
        
        loginBtn.style.display = 'block';
        userMenu.style.display = 'none';
    }

    function logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('username');
        window.location.href = 'matches.html';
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
        const userButton = document.querySelector('.user-menu');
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

    // Get URL parameter for match ID
    const urlParams = new URLSearchParams(window.location.search);
    const matchId = parseInt(urlParams.get('id'));

    // Function to fetch match data from API
    async function fetchMatchData() {
        try {
            const [matchesResponse, matchDetailResponse] = await Promise.all([
                fetch('http://localhost:8080/api/matches'),
                // matchId ? fetch(`/api/matches/${matchId}`) : null
            ]);

            if (!matchesResponse.ok) {
                throw new Error('Failed to fetch matches');
            }

            const matchesData = await matchesResponse.json();
            
            // Check returned data format
            if (matchesData.code === 200 && Array.isArray(matchesData.data)) {
                return {
                    matches: matchesData.data,
                    matchDetail: null // Temporarily ignore details
                };
            } else {
                throw new Error('Invalid data format');
            }
        } catch (error) {
            console.error('Error fetching match data:', error);
            throw error;
        }
    }

    const hasDeletePermission = () => window.AppCommon.isMatchAssistant();

    async function deleteMatch(matchId) {
        if (!hasDeletePermission()) {
            alert('No permission to delete matches');
            return;
        }
        if (!confirm('Are you sure you want to delete this match?')) {
            return;
        }
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:8080/api/matches/delete/${matchId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            if (response.ok && result.code === 200) {
                alert('Match deleted successfully');
                await populateMatchTable();
            } else {
                alert(result.message || 'Failed to delete match');
            }
        } catch (error) {
            console.error('Error deleting match:', error);
            alert('Failed to delete match, please try again later');
        }
    }

    // Function to populate match table and show selected match
    async function populateMatchTable() {
        try {
            const tableBody = document.getElementById('matchTableBody');
            tableBody.innerHTML = '';

            const { matches } = await fetchMatchData();
            
            // Get current date and format as YYYY-MM-DD
            const now = new Date();
            const today = now.getFullYear() + '-' + 
                         String(now.getMonth() + 1).padStart(2, '0') + '-' + 
                         String(now.getDate()).padStart(2, '0');
            
            console.log('Today:', today); // Debug output
            
            matches.forEach((match) => {
                const row = document.createElement('tr');
                row.dataset.matchId = match.id;

                if (match.id === matchId) {
                    row.classList.add('active');
                }

                // Format location
                const location = match.image === 'HOME' ? 'Home' : 'Away';

                // Handle score, display 0-0 if null
                const score = match.score || '0-0';

                // Determine match status
                let status = match.status;
                let statusText = match.statusText;
                
                console.log('Match date:', match.date, 'Today:', today); // Debug output
                
                // If the match is today, change status to "Live"
                if (match.date && match.date.split('T')[0] === today) {
                    status = 'ONGOING';
                    statusText = 'Live';
                    console.log('Match is today!'); // Debug output
                }

                row.innerHTML = `
                    <td>${match.date ? match.date.split('T')[0] : ''}</td>
                    <td>${location}</td>
                    <td>${match.homeTeam.name}</td>
                    <td>${score}</td>
                    <td>${match.awayTeam.name}</td>
                    <td><span class="match-status ${getStatusClass(status)}">${statusText}</span></td>
                    <td>${hasDeletePermission() ? '<button class="btn" style="background-color:#b71c1c;color:#fff;" data-delete-match="1">Delete</button>' : '-'}</td>
                `;

                row.addEventListener('click', async function() {
                    try {
                        const response = await fetch(`http://localhost:8080/api/matches/data/${match.id}`);
                        if (!response.ok) {
                            throw new Error('Failed to fetch match detail');
                        }
                        const detailData = await response.json();
                        
                        if (detailData.code === 200 && detailData.data) {
                            // Remove active class from all rows
                            document.querySelectorAll('#matchTableBody tr').forEach(tr => {
                                tr.classList.remove('active');
                            });

                            // Add active class to clicked row
                            this.classList.add('active');

                            // Update match details
                            updateMatchDetails(detailData.data);
                        } else {
                            throw new Error('Invalid detail data format');
                        }
                    } catch (error) {
                        console.error('Error fetching match detail:', error);
                        alert('Failed to fetch match details, please try again later');
                    }
                });

                const deleteBtn = row.querySelector('[data-delete-match="1"]');
                if (deleteBtn) {
                    deleteBtn.addEventListener('click', function(event) {
                        event.stopPropagation();
                        deleteMatch(match.id);
                    });
                }

                tableBody.appendChild(row);
            });
        } catch (error) {
            console.error('Error populating match table:', error);
            const tableBody = document.getElementById('matchTableBody');
            tableBody.innerHTML = '<tr><td colspan="6" class="error-message">Failed to load match data, please try again later</td></tr>';
        }
    }

    // Function to update match details
    function updateMatchDetails(match) {
        // Update first half details
        document.getElementById('firstHalfTeam1').textContent = match.homeTeam;
        document.getElementById('firstHalfTeam2').textContent = match.awayTeam;
        document.getElementById('firstHalfScore1').textContent = match.firstHalf.homeScore;
        document.getElementById('firstHalfScore2').textContent = match.firstHalf.awayScore;

        // Update second half details
        document.getElementById('secondHalfTeam1').textContent = match.homeTeam;
        document.getElementById('secondHalfTeam2').textContent = match.awayTeam;
        document.getElementById('secondHalfScore1').textContent = match.secondHalf.homeScore;
        document.getElementById('secondHalfScore2').textContent = match.secondHalf.awayScore;

        // Update first half events
        const firstHalfDetails = document.getElementById('firstHalfDetails');
        firstHalfDetails.innerHTML = '';

        if (!match.firstHalf.events || match.firstHalf.events.length === 0) {
            firstHalfDetails.innerHTML = '<div class="detail-item">No data available</div>';
        } else {
            match.firstHalf.events.forEach(event => {
                const eventDiv = document.createElement('div');
                eventDiv.className = 'detail-item';
                eventDiv.innerHTML = `
                    <div class="detail-time">${event.time || 'Time not recorded'}</div>
                    <div class="detail-event">${event.event}</div>
                `;
                firstHalfDetails.appendChild(eventDiv);
            });
        }

        // Update second half events
        const secondHalfDetails = document.getElementById('secondHalfDetails');
        secondHalfDetails.innerHTML = '';

        if (!match.secondHalf.events || match.secondHalf.events.length === 0) {
            secondHalfDetails.innerHTML = '<div class="detail-item">No data available</div>';
        } else {
            match.secondHalf.events.forEach(event => {
                const eventDiv = document.createElement('div');
                eventDiv.className = 'detail-item';
                eventDiv.innerHTML = `
                    <div class="detail-time">${event.time || 'Time not recorded'}</div>
                    <div class="detail-event">${event.event}</div>
                `;
                secondHalfDetails.appendChild(eventDiv);
            });
        }
    }

    // Function to get status class
    function getStatusClass(status) {
        switch(status) {
            case "WIN":
            case "LOSE":
            case "DRAW":
                return "status-completed";
            case "ONGOING":
                return "status-live";
            case "NOT_STARTED":
                return "status-upcoming";
            default:
                return "status-upcoming";
        }
    }

    // Initial load
    document.addEventListener('DOMContentLoaded', async function() {
        checkLoginStatus();
        await populateMatchTable();

        window.AppCommon.onDataMutated(async () => {
            if (document.visibilityState === 'visible') {
                await populateMatchTable();
            }
        }, 250);
        
        // If URL has matchId parameter, automatically load corresponding match details
        if (matchId) {
            try {
                const response = await fetch(`http://localhost:8080/api/matches/data/${matchId}`);
                if (!response.ok) {
                    throw new Error('Failed to fetch match detail');
                }
                const detailData = await response.json();
                
                if (detailData.code === 200 && detailData.data) {
                    // Update match details
                    updateMatchDetails(detailData.data);
                    
                    // Scroll to match details section
                    document.querySelector('.match-details').scrollIntoView({ 
                        behavior: 'smooth',
                        block: 'start'
                    });
                } else {
                    throw new Error('Invalid detail data format');
                }
            } catch (error) {
                console.error('Error fetching match detail:', error);
                alert('Failed to fetch match details, please try again later');
            }
        }

        // Hot reload: refresh match table periodically.
        setInterval(async () => {
            if (document.visibilityState === 'visible') {
                await populateMatchTable();
            }
        }, 15000);
    });
