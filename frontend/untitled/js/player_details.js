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
        // Redirect to home page after logout
        window.location.href = 'index.html';
    }

    // Get token function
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

    // Function to go back to players page
    function goBackToPlayers() {
        window.location.href = 'player.html';
    }


    // Function to get URL parameters
    function getUrlParameter(name) {
        name = name.replace(/[\[]/, '\\[').replace(/[\]]/, '\\]');
        const regex = new RegExp('[\\?&]' + name + '=([^&#]*)');
        const results = regex.exec(location.search);
        return results === null ? '' : decodeURIComponent(results[1].replace(/\+/g, ' '));
    }

    // Function to load player data
    async function loadPlayerData() {
        const playerId = getUrlParameter('id');
        const defaultImage = 'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/59095341481/e8f6/79f1/8f84/674d4fac9657c876748af2f8e26f528f.jpg';

        try {
            console.log('Start fetching player data, ID:', playerId);
            
            const response = await fetch(`http://localhost:8080/api/players/skills/${playerId}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${getToken()}`
                }
            });

            console.log('API response status:', response.status);
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const playerData = await response.json();
            console.log('Fetched player data:', playerData);

            if (!playerData) {
                throw new Error('No player data received');
            }

            // Update basic information
            try {
                // Update player image
                const playerImage = document.getElementById('playerImage');
                if (playerImage) {
                    console.log('Setting player image:', playerData.playerImage);
                    
                    // Set image error handling
                    playerImage.onerror = function() {
                        console.log('Image loading failed, using default image');
                        this.src = defaultImage;
                        this.alt = 'Default avatar';
                    };

                    // Check and set player image
                    if (playerData.playerImage && playerData.playerImage.trim() !== '') {
                        playerImage.src = playerData.playerImage;
                        playerImage.alt = playerData.playerName || 'Player photo';
                    } else {
                        console.log('No player image, using default image');
                        playerImage.src = defaultImage;
                        playerImage.alt = 'Default avatar';
                    }
                }

                // Update other information
                document.getElementById('playerName').textContent = playerData.playerName || 'Unknown Name';
                document.getElementById('playerPosition').textContent = positionMapping[playerData.position] || playerData.position || 'Unknown Position';
                document.getElementById('playerTeam').textContent = `Team: ${playerData.teamName || 'Unknown Team'}`;
            } catch (uiError) {
                console.error('Error updating UI:', uiError);
            }

            // Update radar chart titles
            try {
                console.log('Start updating radar chart titles');
                updateChartTitles(playerData.skills);
            } catch (chartTitleError) {
                console.error('Error updating radar chart titles:', chartTitleError);
            }
            
            // Create radar charts
            try {
                console.log('Start creating radar charts, skill data:', playerData.skills);
                playerData.skills.forEach((skillCategory, index) => {
                    const chartId = `chart${index + 1}`;
                    console.log(`Creating chart ${chartId}`, skillCategory);
                    const canvas = document.getElementById(chartId);
                    if (canvas) {
                        createSkillChart(canvas, skillCategory);
                    } else {
                        console.warn(`Canvas element not found: ${chartId}`);
                    }
                });
            } catch (chartError) {
                console.error('Error creating radar charts:', chartError);
            }

        } catch (error) {
            console.error('Error loading data:', error);
            console.error('Error details:', {
                message: error.message,
                stack: error.stack
            });
            
            // Display more specific error message
            let errorMessage = 'Failed to load player data: ';
            if (error.message.includes('HTTP error')) {
                errorMessage += 'Server connection failed, please check your network connection';
            } else if (error.message.includes('Invalid skills')) {
                errorMessage += 'Invalid data format';
            } else if (error.message.includes('No player data')) {
                errorMessage += 'Player data not found';
            } else {
                errorMessage += 'Please try again later';
            }
            
            alert(errorMessage);
        }
    }

    // Update radar chart titles function with error handling
    function updateChartTitles(skills) {
        if (!Array.isArray(skills)) {
            console.error('Skills data is not in array format:', skills);
            return;
        }

        skills.forEach((skillCategory, index) => {
            try {
                const titleElement = document.querySelector(`#chart${index + 1}Title`);
                if (titleElement) {
                    if (skillCategory && skillCategory.skillCategoryName) {
                        const categoryName = skillCategory.skillCategoryName.charAt(0).toUpperCase() + 
                                          skillCategory.skillCategoryName.slice(1);
                        titleElement.textContent = categoryName;
                    } else {
                        console.warn(`Skill category ${index + 1} data format is incorrect:`, skillCategory);
                        titleElement.textContent = `Skill Category ${index + 1}`;
                    }
                } else {
                    console.warn(`Title element not found: chart${index + 1}Title`);
                }
            } catch (error) {
                console.error(`Error updating title ${index + 1}:`, error);
            }
        });
    }

    // Create skill radar chart function with error handling
    function createSkillChart(canvas, skillCategory) {
        try {
            if (!canvas || !skillCategory) {
                console.error('Invalid parameters:', { canvas, skillCategory });
                return;
            }

            const ctx = canvas.getContext('2d');
            if (!ctx) {
                console.error('Failed to get canvas context');
                return;
            }

            // Check and prepare data
            if (!skillCategory.items || !Array.isArray(skillCategory.items)) {
                console.error('Invalid skill item data:', skillCategory);
                return;
            }

            // Prepare data
            const labels = skillCategory.items.map(item => item.itemName || 'Unknown Skill');
            const data = skillCategory.items.map(item => item.level || 0);

            console.log('Creating radar chart data:', {
                categoryName: skillCategory.skillCategoryName,
                labels: labels,
                data: data
            });

        // Create radar chart
        new Chart(ctx, {
            type: 'radar',
            data: {
                    labels: labels,
                datasets: [{
                        label: skillCategory.skillCategoryName || 'Unknown Category',
                        data: data,
                    backgroundColor: 'rgba(212, 175, 55, 0.2)',
                    borderColor: '#D4AF37',
                    pointBackgroundColor: '#D4AF37',
                    pointBorderColor: '#fff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: '#D4AF37'
                }]
            },
            options: {
                scales: {
                    r: {
                        angleLines: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        },
                        pointLabels: {
                            color: '#D4AF37',
                            font: {
                                size: 14
                            }
                        },
                        ticks: {
                            backdropColor: 'transparent',
                            color: '#aaa',
                            z: 100,
                                stepSize: 1,
                                max: 5,
                            min: 0
                            }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                },
                elements: {
                    line: {
                        borderWidth: 3
                    }
                },
                maintainAspectRatio: false
            }
        });
        } catch (error) {
            console.error('Error creating radar chart:', error);
            console.error('Error details:', {
                message: error.message,
                stack: error.stack,
                skillCategory: skillCategory
            });
        }
    }

    // Load player data when the page loads
    document.addEventListener('DOMContentLoaded', function() {
        checkLoginStatus();  // Add login status check
        loadPlayerData();

        // Event-driven hot reload: refresh player details after data mutations.
        window.AppCommon.onDataMutated(() => {
            if (document.visibilityState === 'visible') {
                loadPlayerData();
            }
        }, 250);
    });
