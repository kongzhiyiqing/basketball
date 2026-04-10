    // Sidebar navigation functionality
    let cachedTrainingsData = [];

    document.addEventListener('DOMContentLoaded', function() {
        const menuItems = document.querySelectorAll('.menu-item');
        const contentSections = document.querySelectorAll('.content-section');
        const currentSectionText = document.getElementById('currentSection');
        // Update user information on the personal management page
        async function updatePersonalManagementInfo() {
            const nameInput = document.getElementById('personalNameInput');
            const emailInput = document.getElementById('personalEmailInput');
            const roleInput = document.getElementById('personalRoleInput');
            if (!nameInput || !emailInput || !roleInput) {
                return;
            }

            try {
                const response = await fetch('http://localhost:8080/api/user/current', {
                    headers: getAuthHeaders()
                });
                const result = await response.json();

                if (!response.ok || result.code !== 200 || !result.data) {
                    throw new Error(result.message || result.msg || 'Failed to load current user info');
                }

                const user = result.data;
                nameInput.value = user.username || '';
                emailInput.value = user.email || '';
                const roleId = Number.parseInt(String(user.roleId ?? 0), 10);
                roleInput.value = window.AppCommon.getRoleLabelById(Number.isNaN(roleId) ? 0 : roleId);

                // Keep local cache aligned for other pages.
                if (user.username) {
                    localStorage.setItem('username', user.username);
                }
                if (user.email) {
                    localStorage.setItem('email', user.email);
                }
            } catch (error) {
                console.error('Failed to fetch current user info:', error);
                showNotification(`Failed to load personal info: ${error.message}`, 'error');
            }
        }

        async function savePersonalManagementInfo() {
            const nameInput = document.getElementById('personalNameInput');
            const emailInput = document.getElementById('personalEmailInput');
            const saveBtn = document.getElementById('savePersonalInfoBtn');
            if (!nameInput || !emailInput || !saveBtn) {
                return;
            }

            const username = (nameInput.value || '').trim();
            const email = (emailInput.value || '').trim();
            if (!username) {
                showNotification('Name cannot be empty', 'error');
                return;
            }

            const originalText = saveBtn.innerHTML;
            saveBtn.disabled = true;
            saveBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Saving...';

            try {
                const response = await fetch('http://localhost:8080/api/user/current', {
                    method: 'PUT',
                    headers: getAuthHeaders({
                        'Content-Type': 'application/json'
                    }),
                    body: JSON.stringify({
                        username,
                        email
                    })
                });
                const result = await response.json();
                if (!response.ok || result.code !== 200) {
                    throw new Error(result.message || result.msg || 'Failed to update user info');
                }

                localStorage.setItem('username', username);
                localStorage.setItem('email', email);
                showNotification('Personal info updated successfully', 'success');
            } catch (error) {
                console.error('Failed to save personal info:', error);
                showNotification(`Failed to save personal info: ${error.message}`, 'error');
            } finally {
                saveBtn.disabled = false;
                saveBtn.innerHTML = originalText;
            }
        }

        // Remove all content areas from active class, ensuring initial page is blank
        contentSections.forEach(section => {
            section.classList.remove('active');
        });
        const createMatchBtn = document.querySelector('#match-management .create-btn');
        if (createMatchBtn) {
            createMatchBtn.addEventListener('click', function() {
                showCreateMatchModal();
            });
        }
        const savePersonalInfoBtn = document.getElementById('savePersonalInfoBtn');
        if (savePersonalInfoBtn) {
            savePersonalInfoBtn.addEventListener('click', function() {
                savePersonalManagementInfo();
            });
        }
        // Remove all menu items from active class, ensuring no menu items are selected
        menuItems.forEach(menuItem => {
            menuItem.classList.remove('active');
        });
        // Reset breadcrumb navigation
        currentSectionText.textContent = 'Home';
        // Add click event for each menu item
        menuItems.forEach(item => {
            item.addEventListener('click', function() {
                // Get the content area ID to display
                const sectionId = this.getAttribute('data-section');
                // Update breadcrumb navigation
                currentSectionText.textContent = this.textContent.trim();
                // Remove all active classes from menu items
                menuItems.forEach(menuItem => {
                    menuItem.classList.remove('active');
                });
                // Add active class to the clicked menu item
                this.classList.add('active');
                // Hide all content areas
                contentSections.forEach(section => {
                    section.classList.remove('active');
                });
                // Display the corresponding content area
                document.getElementById(sectionId).classList.add('active');
                if (sectionId === 'notification') {
                    initNotificationButtons();
                    // Add this part of the code: Show loading status
                    document.getElementById('notificationList').innerHTML = '<div style="text-align: center; padding: 20px;">Loading...</div>';
                    // Asynchronously load notification data
                    generateNotifications().then(notifications => {
                        renderNotifications(notifications);
                    }).catch(error => {
                        console.error('Failed to load notifications:', error);
                        document.getElementById('notificationList').innerHTML = '<div style="text-align: center; padding: 20px; color: #f44336;">Failed to load, please refresh and try again</div>';
                    });
                }
                if (sectionId === 'member-management') {
                    fetchMembers().then(members => {
                        renderMembers(members);
                    });
                }
                if (sectionId === 'personal-management') {
                    updatePersonalManagementInfo();
                }
                // Update button visibility
                setupRoleBasedButtonVisibility();
            });
        });
        fetchTrainings()
            .then(trainings => {
                // Cache the training data
                cachedTrainingsData = trainings;
                // Render the training data
                renderTrainings(trainings);
            })
            .catch(error => {
                console.error('Failed to fetch training data:', error);
                showNotification('Failed to load training data, please refresh the page and try again', 'error');
            });
        // Generate fake data and render all content
        generateFakeData();
        // Initialize role-based visibility
        setupRoleBasedMenuVisibility();
        setInitialActiveSectionForRole();
        setupRoleBasedButtonVisibility();
        // Expand the first tree menu by default
        setTimeout(() => {
            const firstTreeParent = document.querySelector('.tree-parent');
            if (firstTreeParent) {
                const event = new MouseEvent('click', {
                    bubbles: true,
                    cancelable: true,
                    view: window
                });
                firstTreeParent.dispatchEvent(event);
            }
        }, 500);
    });
    // Set menu visibility based on user role
    function setInitialActiveSectionForRole() {
        const roleId = window.AppCommon.getRoleId();
        const contentSections = document.querySelectorAll('.content-section');
        const menuAnchors = document.querySelectorAll('.menu-item');
        const currentSectionText = document.getElementById('currentSection');

        contentSections.forEach(section => section.classList.remove('active'));
        menuAnchors.forEach(a => a.classList.remove('active'));

        const defaultSectionByRole = {
            1: 'personal-management',
            2: 'match-management',
            3: 'player-management',
            4: 'match-management',
            5: 'member-management',
            6: 'match-management'
        };
        let sectionId = defaultSectionByRole[roleId] || 'personal-management';

        const targetLi = document.querySelector(`.menu-item[data-section="${sectionId}"]`)?.parentElement;
        if (targetLi && targetLi.style.display === 'none') {
            const fallback = ['match-management', 'personal-management', 'notification', 'member-management', 'player-management', 'training-management', 'team-management'];
            sectionId = fallback.find(id => {
                const li = document.querySelector(`.menu-item[data-section="${id}"]`)?.parentElement;
                return li && li.style.display !== 'none';
            }) || 'personal-management';
        }

        const sectionEl = document.getElementById(sectionId);
        if (sectionEl) {
            sectionEl.classList.add('active');
        }
        const link = document.querySelector(`.menu-item[data-section="${sectionId}"]`);
        if (link) {
            link.classList.add('active');
        }
        if (currentSectionText && link) {
            currentSectionText.textContent = link.textContent.trim();
        }
    }

    function setupRoleBasedMenuVisibility() {
        const roleId = window.AppCommon.getRoleId();

        // Get all menu items
        const menuItems = document.querySelectorAll('.sidebar-menu li');

        // Hide all menu items
        menuItems.forEach(item => {
            item.style.display = 'none';
        });

        // Show corresponding menu items based on role
        switch(roleId) {
            case 1: // NON_PLAYER - Non-player member
                showMenuItems(['personal-management', 'notification']);
                break;

            case 2: // PLAYER - Player member
            case 6: // YOUTH_PLAYER - Youth player member
                // Players can only view match records and personal info
                showMenuItems(['match-management', 'notification', 'personal-management']);
                break;

            case 3: // COACH - Coach
                // Coach can manage players and trainings, but cannot access team management
                showMenuItems(['player-management', 'training-management','notification','personal-management']);
                break;

            case 4: // CHAIRMAN_ASSISTANT - Chairman/Match Assistant
                // Match assistant: matches + notification + personal only (no players / training)
                showMenuItems(['match-management', 'notification', 'personal-management']);
                break;

            case 5: // MEMBER_ASSISTANT - Member Assistant
                // Only admin(role_id=5) can access team management; include match management for admins
                showMenuItems(['member-management', 'player-management', 'team-management', 'match-management', 'notification', 'personal-management']);
                break;

            default:
                // By default, show all menu items (admin or unknown role)
                menuItems.forEach(item => {
                    item.style.display = 'block';
                });
        }
    }
    function hasDeletePermission() {
        return window.AppCommon.isAdmin();
    }

    function canManageTrainings() {
        return window.AppCommon.isCoach();
    }

    function canManageMatches() {
        return window.AppCommon.isMatchAssistant();
    }

    function getAuthHeaders(extraHeaders = {}) {
        const token = window.AppCommon.getToken();
        return {
            ...extraHeaders,
            ...(token ? { 'Authorization': `Bearer ${token}` } : {})
        };
    }
    // Show specified menu items
    function showMenuItems(sectionIds) {
        sectionIds.forEach(id => {
            const menuItem = document.querySelector(`.menu-item[data-section="${id}"]`);
            if (menuItem) {
                menuItem.parentElement.style.display = 'block';
            }
        });
    }
    // Control button visibility based on user role
    function setupRoleBasedButtonVisibility() {
        const roleId = window.AppCommon.getRoleId();
        const isCoach = window.AppCommon.isCoach();
        const isMatchAssistant = window.AppCommon.isMatchAssistant();
        const isMemberAssistant = window.AppCommon.isAdmin();

        // Get the create training button and create match button
        const createTrainingBtn = document.querySelector('#training-management .create-btn');
        const createMatchBtn = document.querySelector('#match-management .create-btn');

        // Get notification-related buttons
        const sendNotificationBtn = document.getElementById('sendNotificationBtn');
        const deleteNotificationBtn = document.getElementById('deleteNotificationBtn');

        // Control the visibility of the create training button - only visible to coaches (role 3)
        if (createTrainingBtn) {
            createTrainingBtn.style.display = isCoach ? 'inline-flex' : 'none';
        }

        // Control the visibility of the create match button - only visible to match assistants (role 4)
        if (createMatchBtn) {
            createMatchBtn.style.display = isMatchAssistant ? 'inline-flex' : 'none';
        }

        // Control the visibility of the notification buttons - only visible to member assistants (role 5)
        if (sendNotificationBtn) {
            sendNotificationBtn.style.display = isMemberAssistant ? 'inline-flex' : 'none';
        }

        if (deleteNotificationBtn) {
            deleteNotificationBtn.style.display = isMemberAssistant ? 'inline-flex' : 'none';
        }

        console.log(`Button visibility updated - Current role: ${roleId}`);
    }

    // Initialize notification buttons
    function initNotificationButtons() {
        // Add two buttons to the filters-row in the notification section
        const notificationFiltersRow = document.querySelector('#notification .filters-row .filters');
        if (notificationFiltersRow) {
            // Check if the buttons already exist to avoid duplication
            if (!document.getElementById('sendNotificationBtn')) {
                // Add send notification button
                const sendNotificationBtn = document.createElement('button');
                sendNotificationBtn.className = 'create-btn member-only-btn';
                sendNotificationBtn.id = 'sendNotificationBtn';
                sendNotificationBtn.innerHTML = '<i class="fas fa-paper-plane"></i>Send Notification';
                // Add delete notification button
                const deleteNotificationBtn = document.createElement('button');
                deleteNotificationBtn.className = 'create-btn member-only-btn';
                deleteNotificationBtn.id = 'deleteNotificationBtn';
                deleteNotificationBtn.style.backgroundColor = '#f44336';
                deleteNotificationBtn.innerHTML = '<i class="fas fa-trash"></i>Delete Notification';
                // Append buttons to the filter row
                notificationFiltersRow.appendChild(sendNotificationBtn);
                notificationFiltersRow.appendChild(deleteNotificationBtn);
                // Add button click events
                sendNotificationBtn.addEventListener('click', function() {
                    showSendNotificationModal();
                });
                deleteNotificationBtn.addEventListener('click', function() {
                    showDeleteNotificationConfirmation();
                });
                // Set initial button visibility
                setupRoleBasedButtonVisibility();
            }
        }
    }

    // Fetch all data
    async function generateFakeData() {
        try {
            // Asynchronously fetch player data
            const players = await generatePlayers();
            renderPlayers(players);

            // Asynchronously fetch team data
            const teams = await generateTeams();
            renderTeams(teams);

            // Generate training schedule data
            const trainings = await fetchTrainings();
            renderTrainings(trainings);

            // Generate match data
            const matches = await generateMatches();
            renderMatches(matches);

            // Generate notification data
            const notifications = await generateNotifications();
            renderNotifications(notifications);
        } catch (error) {
            console.error('Failed to generate data:', error);
        }
    }

    // Fetch player list from API
    function generatePlayers() {
        return fetch('http://localhost:8080/api/players', {
            headers: getAuthHeaders()
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Network response is not ok');
                }
                return response.json();
            })
            .catch(error => {
                console.error('Failed to fetch player data:', error);
                // If the API request fails, return an empty array
                return [];
            });
    }

    // Render player data
    function renderPlayers(players) {
        const tableBody = document.getElementById('playerTableBody');
        tableBody.innerHTML = '';

        players.forEach(player => {
            const row = document.createElement('tr');
            row.setAttribute('data-player-id', player.id);

            // Player information column
            const playerInfoCell = document.createElement('td');
            playerInfoCell.innerHTML = `
            <div class="player-info">
                <img src="${player.playerImage}" alt="${player.playerName}">
                <div>
                    <div class="player-name">${player.playerName}</div>
                    <div class="player-number">${player.isYouthPlayer ? "Junior players" : "Adult players"}</div>
                    <input type="hidden" class="player-id" value="${player.id}">
                </div>
            </div>
        `;

            // Team column
            const teamCell = document.createElement('td');
            teamCell.innerHTML = `<span class="team-badge">${player.teamName || 'Unknown Team'}</span>`;

            // Position column
            const positionCell = document.createElement('td');
            positionCell.textContent = player.position;

            // Action column
            const actionCell = document.createElement('td');
            actionCell.innerHTML = `
            <button class="action-btn view-skills-btn">View Skills Details</button>
            ${hasDeletePermission() ? '<button class="action-btn delete-player-btn" style="background-color: #f44336;">Delete</button>' : ''}
        `;

            row.appendChild(playerInfoCell);
            row.appendChild(teamCell);
            row.appendChild(positionCell);
            row.appendChild(actionCell);

            tableBody.appendChild(row);
        });

        // Add click event for the skill view button
        document.querySelectorAll('.view-skills-btn').forEach(button => {
            button.addEventListener('click', function() {
                const playerId = this.closest('tr').getAttribute('data-player-id');
                openSkillsModal(playerId);
            });
        });
        document.querySelectorAll('.delete-player-btn').forEach(button => {
            button.addEventListener('click', async function() {
                const playerId = this.closest('tr').getAttribute('data-player-id');
                await deletePlayerInCenter(playerId);
            });
        });
        document.getElementById('playerPaginationInfo').textContent = `Showing 1 to ${players.length} entries, total ${players.length} records`;
    }

    async function deletePlayerInCenter(playerId) {
        if (!hasDeletePermission()) {
            showNotification('No permission to delete players', 'error');
            return;
        }
        if (!confirm(`Are you sure you want to delete player #${playerId}?`)) {
            return;
        }
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:8080/api/players/${playerId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            if (response.ok && (result.code === 200 || result.success === true)) {
                showNotification('Player deleted successfully', 'success');
                const players = await generatePlayers();
                renderPlayers(players);
            } else {
                showNotification(result.message || result.msg || 'Failed to delete player', 'error');
            }
        } catch (error) {
            console.error('Error deleting player:', error);
            showNotification('Failed to delete player', 'error');
        }
    }

    function openSkillsModal(playerId) {
        if (!document.getElementById('skillsModal')) {
            const modalHTML = `
            <div id="skillsModal" class="modal">
                <div class="modal-content">
                    <div class="modal-header">
                        <h2>Player Skills Details</h2>
                        <span class="close-modal">&times;</span>
                    </div>
                    <div class="modal-body">
                        <div class="player-basic-info">
                            <img id="modalPlayerImage" src="https://pic.52112.com/180331/180331_4/WhNSJlXgyK_small.jpg" alt="Player Photo">
                            <div>
                                <h3 id="modalPlayerName"></h3>
                                <p id="modalPlayerTeam"></p>
                                <p id="modalPlayerPosition"></p>
                            </div>
                        </div>
                        <div class="skills-container">
                            <div id="skillsLoading">Loading...</div>
                            <div id="skillsContent" style="display: none;"></div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button id="editSkillsBtn" class="action-btn">Edit Skills</button>
                        <button id="saveSkillsBtn" class="action-btn" style="display: none;">Save Changes</button>
                        <button id="cancelEditBtn" class="action-btn" style="display: none;">Cancel</button>
                        <button class="close-btn">Close</button>
                    </div>
                </div>
            </div>
        `;
            document.body.insertAdjacentHTML('beforeend', modalHTML);
            // Add modal styles
            const styleElement = document.createElement('style');
            styleElement.textContent = `
            .modal {
                display: none;
                position: fixed;
                z-index: 1000;
                left: 0;
                top: 0;
                width: 100%;
                height: 100%;
                background-color: rgba(0, 0, 0, 0.7);
            }
            .modal-content {
                background-color: #111;
                margin: 5% auto;
                padding: 20px;
                border: 1px solid #333;
                border-radius: 8px;
                width: 80%;
                max-width: 800px;
                max-height: 80vh;
                overflow-y: auto;
                color: #fff;
            }
            .modal-header {
                display: flex;
                justify-content: space-between;
                align-items: center;
                border-bottom: 1px solid #333;
                padding-bottom: 10px;
                margin-bottom: 20px;
            }
            .close-modal {
                color: #aaa;
                font-size: 28px;
                font-weight: bold;
                cursor: pointer;
            }
            .close-modal:hover {
                color: #f0c14b;
            }
            .modal-body {
                margin-bottom: 20px;
            }
            .modal-footer {
                border-top: 1px solid #333;
                padding-top: 10px;
                text-align: right;
            }
            .player-basic-info {
                display: flex;
                margin-bottom: 20px;
                padding-bottom: 15px;
                border-bottom: 1px solid #333;
            }
            .player-basic-info img {
                width: 80px;
                height: 80px;
                border-radius: 50%;
                margin-right: 20px;
            }
            .player-basic-info h3 {
                margin: 0 0 10px 0;
                color: #f0c14b;
            }
            .player-basic-info p {
                margin: 5px 0;
                color: #ccc;
            }
            .skills-container {
                margin-top: 20px;
            }
            .skill-category {
                margin-bottom: 20px;
                background-color: #222;
                border-radius: 8px;
                padding: 15px;
            }
            .skill-category-header {
                font-size: 18px;
                font-weight: bold;
                color: #f0c14b;
                margin-bottom: 10px;
                padding-bottom: 5px;
                border-bottom: 1px solid #444;
            }
            .skill-item {
                display: flex;
                justify-content: space-between;
                align-items: center;
                padding: 8px 0;
                border-bottom: 1px solid #333;
            }
            .skill-item:last-child {
                border-bottom: none;
            }
            .skill-name {
                flex: 1;
            }
            .skill-level {
                display: flex;
                align-items: center;
            }
            .skill-level-indicator {
                display: flex;
                margin-left: 10px;
            }
            .skill-level-dot {
                width: 12px;
                height: 12px;
                border-radius: 50%;
                background-color: #333;
                margin-right: 3px;
            }
            .skill-level-dot.active {
                background-color: #f0c14b;
            }
            .skill-level-select {
                background-color: #333;
                color: #fff;
                border: 1px solid #444;
                border-radius: 4px;
                padding: 5px;
            }
            .skill-comments {
                margin-top: 5px;
                font-size: 12px;
                color: #999;
            }
            .skill-comments-input {
                width: 100%;
                background-color: #333;
                color: #fff;
                border: 1px solid #444;
                border-radius: 4px;
                padding: 5px;
                margin-top: 5px;
                font-size: 12px;
            }
            .close-btn, .action-btn {
                background-color: #333;
                color: #fff;
                border: none;
                padding: 8px 15px;
                border-radius: 4px;
                cursor: pointer;
                margin-left: 10px;
            }
            .action-btn {
                background-color: #f0c14b;
                color: #000;
            }
            .close-btn:hover {
                background-color: #444;
            }
            .action-btn:hover {
                background-color: #d4a73b;
            }
        `;
            document.head.appendChild(styleElement);

            document.querySelector('.close-modal').addEventListener('click', closeSkillsModal);
            document.querySelector('.close-btn').addEventListener('click', closeSkillsModal);
            document.getElementById('editSkillsBtn').addEventListener('click', enableSkillsEditing);
            document.getElementById('saveSkillsBtn').addEventListener('click', saveSkillsChanges);
            document.getElementById('cancelEditBtn').addEventListener('click', cancelSkillsEditing);
        }

        // Show modal
        const modal = document.getElementById('skillsModal');
        modal.style.display = 'block';

        // Show loading
        document.getElementById('skillsLoading').style.display = 'block';
        document.getElementById('skillsContent').style.display = 'none';

        // Reset editing state
        document.getElementById('editSkillsBtn').style.display = 'inline-block';
        document.getElementById('saveSkillsBtn').style.display = 'none';
        document.getElementById('cancelEditBtn').style.display = 'none';

        // Store current player ID
        modal.setAttribute('data-player-id', playerId);

        // Fetch player skill data
        fetchPlayerSkills(playerId);
    }

    // Close skills modal
    function closeSkillsModal() {
        const modal = document.getElementById('skillsModal');
        modal.style.display = 'none';
    }

    // Fetch player skill data
    function fetchPlayerSkills(playerId) {
        fetch(`http://localhost:8080/api/players/skills/${playerId}`, {
            headers: getAuthHeaders()
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to fetch player skill data');
                }
                return response.json();
            })
            .then(data => {
                // Update player basic info
                document.getElementById('modalPlayerName').textContent = data.playerName || 'Unknown Player';
                document.getElementById('modalPlayerTeam').textContent = data.teamName || 'Unknown Team';
                document.getElementById('modalPlayerPosition').textContent = data.position || 'Unknown Position';
                document.getElementById('modalPlayerImage').src = data.playerImage || '';

                // Render skill data
                renderSkillsData(data.skills || []);

                // Hide loading, show content
                document.getElementById('skillsLoading').style.display = 'none';
                document.getElementById('skillsContent').style.display = 'block';
            })
            .catch(error => {
                document.getElementById('skillsContent').innerHTML = `
                <div style="color: #f44336; text-align: center; padding: 20px;">
                Failed to fetch player skill data: ${error.message}
                </div>
            `;
                document.getElementById('skillsLoading').style.display = 'none';
                document.getElementById('skillsContent').style.display = 'block';
            });
    }
    // Render skill data
    function renderSkillsData(skills) {
        const skillsContent = document.getElementById('skillsContent');
        skillsContent.innerHTML = '';

        // Arrange skill categories in the specified order
        const orderedCategories = [
            { id: 1, name: 'passing' },
            { id: 2, name: 'tackling' },
            { id: 3, name: 'kicking' }
        ];

        // Create a map for quick lookup
        const skillsMap = {};
        skills.forEach(category => {
            skillsMap[category.skillCategoryId] = category;
        });

        // Render skill categories in order
        orderedCategories.forEach(orderedCategory => {
            const category = skillsMap[orderedCategory.id] || {
                skillCategoryId: orderedCategory.id,
                skillCategoryName: orderedCategory.name,
                items: []
            };

            const categoryElement = document.createElement('div');
            categoryElement.className = 'skill-category';
            categoryElement.setAttribute('data-category-id', category.skillCategoryId);

            // Add category title
            const categoryHeader = document.createElement('div');
            categoryHeader.className = 'skill-category-header';
            categoryHeader.textContent = category.skillCategoryName;
            categoryElement.appendChild(categoryHeader);

            // Add skill items
            if (category.items && category.items.length > 0) {
                category.items.forEach(item => {
                    const itemElement = document.createElement('div');
                    itemElement.className = 'skill-item';
                    itemElement.setAttribute('data-item-id', item.itemId);

                    // Skill name
                    const nameElement = document.createElement('div');
                    nameElement.className = 'skill-name';
                    nameElement.textContent = item.itemName;

                    // Skill level
                    const levelElement = document.createElement('div');
                    levelElement.className = 'skill-level';

                    // Display current level
                    const levelText = document.createElement('span');
                    levelText.textContent = `Level: ${item.level || 0}`;
                    levelElement.appendChild(levelText);

                    // Level indicator
                    const levelIndicator = document.createElement('div');
                    levelIndicator.className = 'skill-level-indicator';

                    for (let i = 1; i <= 5; i++) {
                        const dot = document.createElement('div');
                        dot.className = `skill-level-dot ${i <= (item.level || 0) ? 'active' : ''}`;
                        levelIndicator.appendChild(dot);
                    }

                    levelElement.appendChild(levelIndicator);

                    // Append to skill item
                    itemElement.appendChild(nameElement);
                    itemElement.appendChild(levelElement);

                    // If there are comments, add them
                    if (item.comments) {
                        const commentsElement = document.createElement('div');
                        commentsElement.className = 'skill-comments';
                        commentsElement.textContent = item.comments;
                        itemElement.appendChild(commentsElement);
                    }

                    categoryElement.appendChild(itemElement);
                });
            } else {
                // If no skill items, show a message
                const noItemsElement = document.createElement('div');
                noItemsElement.style.padding = '10px';
                noItemsElement.style.color = '#999';
                noItemsElement.textContent = 'No skill data available';
                categoryElement.appendChild(noItemsElement);
            }

            skillsContent.appendChild(categoryElement);
        });

    }

    // Enable skill editing mode
    function enableSkillsEditing() {
        const skillsContent = document.getElementById('skillsContent');
        const skillItems = skillsContent.querySelectorAll('.skill-item');

        skillItems.forEach(item => {
            const itemId = item.getAttribute('data-item-id');
            const levelElement = item.querySelector('.skill-level');
            const currentLevel = parseInt(levelElement.querySelector('span').textContent.replace('Level: ', '')) || 0;

            // Replace level display with dropdown selector
            levelElement.innerHTML = '';

            const selectElement = document.createElement('select');
            selectElement.className = 'skill-level-select';
            selectElement.setAttribute('data-item-id', itemId);

            for (let i = 0; i <= 5; i++) {
                const option = document.createElement('option');
                option.value = i;
                option.textContent = i;
                if (i === currentLevel) {
                    option.selected = true;
                }
                selectElement.appendChild(option);
            }

            levelElement.appendChild(selectElement);

            // Add comment input field
            const commentsElement = item.querySelector('.skill-comments');
            const commentsText = commentsElement ? commentsElement.textContent : '';

            if (commentsElement) {
                item.removeChild(commentsElement);
            }

            const commentsInput = document.createElement('input');
            commentsInput.type = 'text';
            commentsInput.className = 'skill-comments-input';
            commentsInput.setAttribute('data-item-id', itemId);
            commentsInput.placeholder = 'Add comment (optional)';
            commentsInput.value = commentsText;

            item.appendChild(commentsInput);
        });

        document.getElementById('editSkillsBtn').style.display = 'none';
        document.getElementById('saveSkillsBtn').style.display = 'inline-block';
        document.getElementById('cancelEditBtn').style.display = 'inline-block';
    }

    // Cancel skill editing
    function cancelSkillsEditing() {
        const playerId = document.getElementById('skillsModal').getAttribute('data-player-id');
        fetchPlayerSkills(playerId);

        // Toggle button display
        document.getElementById('editSkillsBtn').style.display = 'inline-block';
        document.getElementById('saveSkillsBtn').style.display = 'none';
        document.getElementById('cancelEditBtn').style.display = 'none';
    }

    // Save skill changes
    function saveSkillsChanges() {
        const playerId = document.getElementById('skillsModal').getAttribute('data-player-id');
        const skillsContent = document.getElementById('skillsContent');
        const selectElements = skillsContent.querySelectorAll('.skill-level-select');
        const commentsInputs = skillsContent.querySelectorAll('.skill-comments-input');

        // Build request data
        const assessments = [];

        selectElements.forEach(select => {
            const itemId = parseInt(select.getAttribute('data-item-id'));
            const level = parseInt(select.value);

            // Find the corresponding comment input
            const commentsInput = Array.from(commentsInputs).find(
                input => parseInt(input.getAttribute('data-item-id')) === itemId
            );

            const comments = commentsInput ? commentsInput.value : '';

            assessments.push({
                itemId: itemId,
                level: level,
                comments: comments
            });
        });

        const requestData = {
            playerId: parseInt(playerId),
            assessments: assessments
        };

        // Show saving status
        const saveBtn = document.getElementById('saveSkillsBtn');
        const originalText = saveBtn.textContent;
        saveBtn.textContent = 'Saving...';
        saveBtn.disabled = true;

        // Send request
        fetch('http://localhost:8080/api/players/skills/assess', {
            method: 'POST',
            headers: getAuthHeaders({
                'Content-Type': 'application/json'
            }),
            body: JSON.stringify(requestData)
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error(`Server returned error: ${response.status}`);
                }
                return response.json();
            })
            .then(data => {
                // Restore button status
                saveBtn.textContent = originalText;
                saveBtn.disabled = false;

                // Handle multiple backend response shapes:
                // true | { success: true } | { code: 200 } | { data: true }
                const isSuccess = data === true
                    || (data && data.success === true)
                    || (data && data.code === 200)
                    || (data && data.data === true);

                if (isSuccess) {
                    // On success, re-fetch skill data
                    fetchPlayerSkills(playerId);

                    // Toggle button display
                    document.getElementById('editSkillsBtn').style.display = 'inline-block';
                    document.getElementById('saveSkillsBtn').style.display = 'none';
                    document.getElementById('cancelEditBtn').style.display = 'none';

                    // Show success message
                    alert('Skill changes saved successfully');
                } else {
                    const backendMsg = data && (data.message || data.msg || data.error);
                    throw new Error(backendMsg || 'Server returned failure status');
                }
            })
            .catch(error => {
                // Restore button status
                saveBtn.textContent = originalText;
                saveBtn.disabled = false;

                // Show error message
                alert(`Failed to save skill changes: ${error.message}`);
                console.error('Failed to save skill changes:', error);
            });
    }
    // Fetch team data from API
    async function generateTeams() {
        try {
            const response = await fetch('http://localhost:8080/api/teams', {
                headers: getAuthHeaders()
            });
            const result = await response.json();

            if (result.code === 200 && Array.isArray(result.data)) {
                // Transform API response to desired format
                return result.data.map(team => ({
                    id: team.teamId,
                    name: team.teamName,
                    foundYear: team.foundedYear,
                    foundYearText: `Founded in ${team.foundedYear}`,
                    playerCount: team.totalPlayers,
                    matchCount: team.totalMatches,
                    establishDate: team.foundedYear, // Use foundedYear as establishDate
                    introduction: team.teamIntroduction,
                    avatar: `https://pic.nximg.cn/file/20230613/28685908_104856099105_2.jpg` // Placeholder image using team name
                }));
            } else {
                console.error('Invalid API response format:', result);
                return [];
            }
        } catch (error) {
            console.error('Failed to fetch team data:', error);
            return [];
        }
    }

    // Render team data
    function renderTeams(teams) {
        const tableBody = document.getElementById('teamTableBody');
        tableBody.innerHTML = '';

        teams.forEach(team => {
            const row = document.createElement('tr');

            // Team info column
            const teamInfoCell = document.createElement('td');
            teamInfoCell.innerHTML = `
            <div class="team-info">
                <img src="${team.avatar}" alt="${team.name}">
                <div>
                    <div class="team-name">${team.name}</div>
                    <div class="team-year">${team.foundYearText}</div>
                </div>
            </div>
        `;

            // Player count column
            const playerCountCell = document.createElement('td');
            playerCountCell.textContent = team.playerCount;

            // Establish date column
            const establishDateCell = document.createElement('td');
            establishDateCell.textContent = team.establishDate;

            // Match count column
            const matchCountCell = document.createElement('td');
            matchCountCell.textContent = team.matchCount;

            // Action column
            const actionCell = document.createElement('td');
            actionCell.innerHTML = `
        <button class="action-btn view-team-details" data-team-id="${team.id}" data-team-name="${team.name}" data-team-intro="${team.introduction}">View Details</button>
        ${hasDeletePermission() ? `<button class="action-btn delete-team-btn" data-team-id="${team.id}" style="background-color: #f44336;">Delete</button>` : ''}
        `;

            // Append all cells to row
            row.appendChild(teamInfoCell);
            row.appendChild(playerCountCell);
            row.appendChild(establishDateCell);
            row.appendChild(matchCountCell);
            row.appendChild(actionCell);

            // Append row to table
            tableBody.appendChild(row);
        });

        // Add click event for view details button
        addTeamDetailsClickHandlers();

        // Update pagination info
        document.getElementById('teamPaginationInfo').textContent = `Showing 1 to ${teams.length} entries, total ${teams.length} records`;
    }

    // Add click event handlers for team detail buttons
    function addTeamDetailsClickHandlers() {
        const detailButtons = document.querySelectorAll('.view-team-details');
        const deleteButtons = document.querySelectorAll('.delete-team-btn');

        detailButtons.forEach(button => {
            button.addEventListener('click', function() {
                const teamId = this.getAttribute('data-team-id');
                const teamName = this.getAttribute('data-team-name');
                const teamIntro = this.getAttribute('data-team-intro');

                showTeamDetailsModal(teamId, teamName, teamIntro);
            });
        });

        deleteButtons.forEach(button => {
            button.addEventListener('click', async function() {
                const teamId = this.getAttribute('data-team-id');
                await deleteTeamInCenter(teamId);
            });
        });
    }

    async function deleteTeamInCenter(teamId) {
        if (!hasDeletePermission()) {
            showNotification('No permission to delete teams', 'error');
            return;
        }
        if (!confirm(`Are you sure you want to delete team #${teamId}?`)) {
            return;
        }
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:8080/api/teams/${teamId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            if (response.ok && (result.code === 200 || result.success === true)) {
                showNotification('Team deleted successfully', 'success');
                const teams = await generateTeams();
                renderTeams(teams);
            } else {
                showNotification(result.message || result.msg || 'Failed to delete team', 'error');
            }
        } catch (error) {
            console.error('Error deleting team:', error);
            showNotification('Failed to delete team', 'error');
        }
    }

    // Show team detail modal
    function showTeamDetailsModal(teamId, teamName, teamIntro) {
        // Remove existing modal if present
        let existingModal = document.getElementById('teamDetailsModal');
        if (existingModal) {
            existingModal.remove();
        }

        // Create modal
        const modal = document.createElement('div');
        modal.id = 'teamDetailsModal';
        modal.className = 'modal';
        modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.7);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
    `;

        // Create modal content
        const modalContent = document.createElement('div');
        modalContent.className = 'modal-content';
        modalContent.style.cssText = `
        background-color: #111;
        padding: 20px;
        border-radius: 8px;
        width: 80%;
        max-width: 600px;
        position: relative;
        border: 1px solid #333;
    `;

        // Create close button
        const closeButton = document.createElement('span');
        closeButton.className = 'close-button';
        closeButton.innerHTML = '&times;';
        closeButton.style.cssText = `
        position: absolute;
        top: 10px;
        right: 15px;
        font-size: 24px;
        font-weight: bold;
        color: #999;
        cursor: pointer;
    `;

        // Create title
        const title = document.createElement('h2');
        title.textContent = teamName;
        title.style.cssText = `
        color: #f0c14b;
        margin-bottom: 20px;
        padding-bottom: 10px;
        border-bottom: 1px solid #333;
    `;

        // Create content
        const content = document.createElement('div');
        content.innerHTML = `
        <h3 style="color: #ccc; margin-bottom: 10px;">Team Introduction</h3>
        <p style="color: #fff; line-height: 1.6;">${teamIntro || 'No introduction available'}</p>
    `;

        // Assemble modal
        modalContent.appendChild(closeButton);
        modalContent.appendChild(title);
        modalContent.appendChild(content);
        modal.appendChild(modalContent);

        // Append to document
        document.body.appendChild(modal);

        // Add close event
        closeButton.addEventListener('click', function() {
            modal.remove();
        });

        // Close modal on outside click
        modal.addEventListener('click', function(event) {
            if (event.target === modal) {
                modal.remove();
            }
        });
    }

    // Fetch training data from API
    async function fetchTrainings() {
        try {
            const response = await fetch('http://localhost:8080/api/trainings', {
                headers: getAuthHeaders()
            });
            const result = await response.json();

            if (result.code === 200 && result.data) {
                console.log('Training data fetched successfully:', result.data);
                // Cache the data
                cachedTrainingsData = result.data;
                return result.data;
            } else {
                console.error('Failed to fetch training data:', result.message);
                return [];
            }
        } catch (error) {
            console.error('Error fetching training data:', error);
            return [];
        }
    }

    // Render training data
    function renderTrainings(trainings) {
        const tableBody = document.getElementById('trainingTableBody');
        tableBody.innerHTML = '';

        trainings.forEach(training => {
            const row = document.createElement('tr');

            // Store training ID for later operations
            row.setAttribute('data-training-id', training.trainingId);

            // Training info column - use start time instead of training name
            const trainingInfoCell = document.createElement('td');
            trainingInfoCell.innerHTML = `
            <div class="training-info">
                <div>
                    <div class="training-name">${training.startTime || 'N/A'}</div>
                    <div class="training-coach">${training.location || 'N/A'}</div>
                </div>
            </div>
        `;

            // Start date column
            const startDateCell = document.createElement('td');
            startDateCell.textContent = training.trainingDate || 'Not yet';

            // End date column
            const endDateCell = document.createElement('td');
            endDateCell.textContent = training.endTime || 'Not yet';

            // Participants column
            const participantsCell = document.createElement('td');
            participantsCell.textContent = training.totalParticipants || 0;

            // Status column - using attendanceStatus
            const statusCell = document.createElement('td');
            statusCell.innerHTML = `<span class="status-badge in-progress">${training.attendanceStatus || 'N/A'}</span>`;

            // Action column
            const actionCell = document.createElement('td');
            actionCell.innerHTML = `
        <button class="action-btn view-details-btn">View Details</button>
        ${canManageTrainings() ? '<button class="action-btn delete-training-btn" style="background-color: #f44336;">Delete</button>' : ''}
        `;

            // Append all cells to the row
            row.appendChild(trainingInfoCell);
            row.appendChild(startDateCell);
            row.appendChild(endDateCell);
            row.appendChild(participantsCell);
            row.appendChild(statusCell);
            row.appendChild(actionCell);

            // Append the row to the table
            tableBody.appendChild(row);

            // Add click event for the "View Details" button
            const viewDetailsBtn = row.querySelector('.view-details-btn');
            viewDetailsBtn.addEventListener('click', function() {
                const trainingId = row.getAttribute('data-training-id');
                // Directly find the training data from cache
                const trainingData = cachedTrainingsData.find(t => t.trainingId == trainingId);

                // Directly use cached data to update details without condition check
                updateTrainingBasicInfo(trainingData);

                loadTrainingDetails(trainingId);
            });

            const deleteTrainingBtn = row.querySelector('.delete-training-btn');
            if (deleteTrainingBtn) {
                deleteTrainingBtn.addEventListener('click', async function() {
                    const trainingId = row.getAttribute('data-training-id');
                    await deleteTrainingInCenter(trainingId);
                });
            }
        });

        // Update pagination info
        document.getElementById('trainingPaginationInfo').textContent = `Showing 1 to ${trainings.length} entries, total ${trainings.length} records`;
    }

    async function deleteTrainingInCenter(trainingId) {
        if (!canManageTrainings()) {
            showNotification('No permission to delete trainings', 'error');
            return;
        }
        if (!confirm(`Are you sure you want to delete training #${trainingId}?`)) {
            return;
        }
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:8080/api/trainings/${trainingId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            const result = await response.json();
            if (response.ok && (result.code === 200 || result.success === true)) {
                showNotification('Training deleted successfully', 'success');
                const trainings = await fetchTrainings();
                renderTrainings(trainings);
            } else {
                showNotification(result.message || result.msg || 'Failed to delete training', 'error');
            }
        } catch (error) {
            console.error('Error deleting training:', error);
            showNotification('Failed to delete training', 'error');
        }
    }

    async function loadTrainingDetails(trainingId) {
        try {
            // 1. Fetch training basic information
            const trainingResponse = await fetch(`http://localhost:8080/api/trainings/${trainingId}`, {
                headers: getAuthHeaders()
            });
            const trainingResult = await trainingResponse.json();

            if (trainingResult.code === 200 && trainingResult.data) {
                // Update basic information section
                // updateTrainingBasicInfo(trainingResult.data);

                // Update injured players section
                updateTrainingInjuries(trainingResult.data.injuries || []);
            }

            // 2. Fetch attendance information
            const attendanceResponse = await fetch(`http://localhost:8080/api/trainings/${trainingId}/attendance`, {
                headers: getAuthHeaders()
            });
            const attendanceResult = await attendanceResponse.json();

            if (attendanceResult.code === 200 && attendanceResult.data) {
                // Update participant player section
                updateTrainingAttendance(attendanceResult.data);
            }

            // Set training ID attribute on buttons
            const addInjuryBtn = document.getElementById('addInjuryBtn');
            if (addInjuryBtn) {
                addInjuryBtn.setAttribute('data-training-id', trainingId);
            }

            const addPlayerBtn = document.getElementById('addPlayerBtn');
            if (addPlayerBtn) {
                addPlayerBtn.setAttribute('data-training-id', trainingId);
            }

        } catch (error) {
            console.error('Failed to load training details:', error);
            showNotification('Failed to load training details. Please try again later.', 'error');
        }
    }

    // Use a stable default avatar (avoid external placeholder.com DNS failures).
    const DEFAULT_AVATAR_URL = 'https://seal-img.nos-jd.163yun.com/obj/w5rCgMKVw6DCmGzCmsK-/59095341481/e8f6/79f1/8f84/674d4fac9657c876748af2f8e26f528f.jpg';

    function updateTrainingBasicInfo(trainingData) {
        // Get the basic information card
        const basicInfoCard = document.querySelector('.training-details .training-detail-card:first-child');
        if (!basicInfoCard) return;

        // Clear existing content but keep the title
        const title = basicInfoCard.querySelector('.detail-card-title');
        basicInfoCard.innerHTML = '';
        basicInfoCard.appendChild(title);

        // Add new information
        const infoFields = [
            { label: 'Skills Covered', value: trainingData.skillsCovered || 'N/A' },
            { label: 'Activities', value: trainingData.activities || 'N/A' },
            { label: 'Weather Condition', value: trainingData.weatherCondition || 'N/A' },
            { label: 'Notes', value: trainingData.notes || 'N/A' }
        ];

        infoFields.forEach(field => {
            const detailItem = document.createElement('div');
            detailItem.className = 'detail-item';
            detailItem.innerHTML = `
            <div class="detail-label">${field.label}:</div>
            <div class="detail-value">${field.value}</div>
        `;
            basicInfoCard.appendChild(detailItem);
        });
    }

    // Update injured player information
    function updateTrainingInjuries(injuries) {
        // Get the injured player card
        const injuryCard = document.querySelector('.training-details .training-detail-card:nth-child(2)');
        if (!injuryCard) return;

        // Get the title and add button
        const title = injuryCard.querySelector('.detail-card-title');
        const addButton = injuryCard.querySelector('#addInjuryBtn');

        // Clear existing content, keeping the title and button
        injuryCard.innerHTML = '';
        injuryCard.appendChild(title);
        if (addButton) injuryCard.appendChild(addButton);

        // Create injury list container
        const injuryList = document.createElement('div');
        injuryList.className = 'injury-list';
        injuryList.id = 'injuryList';

        // If there are no injury records
        if (!injuries || injuries.length === 0) {
            injuryList.innerHTML = '<div class="no-injuries">No injured players</div>';
            injuryCard.appendChild(injuryList);
            return;
        }

        // Add injury records
        injuries.forEach(injury => {
            const injuryItem = document.createElement('div');
            injuryItem.className = 'injury-item';

            // Create player information section
            const playerInfo = document.createElement('div');
            playerInfo.className = 'injury-player-info';
            playerInfo.innerHTML = `
            <img src="${DEFAULT_AVATAR_URL}" alt="${injury.playerName}">
            <div>
                <div class="injury-player-name">${injury.playerName}</div>
                <div class="injury-player-number">ID: ${injury.playerId}</div>
            </div>
        `;

            // Create injury details section
            const injuryDetails = document.createElement('div');
            injuryDetails.className = 'injury-details';

            // Set dots based on severity level
            let severityDots = '';
            let severityLevel = 0;

            switch(injury.severity) {
                case 'MILD':
                    severityLevel = 1;
                    break;
                case 'MODERATE':
                    severityLevel = 2;
                    break;
                case 'SEVERE':
                    severityLevel = 3;
                    break;
                default:
                    severityLevel = 0;
            }

            // Create severity indicator
            for (let i = 1; i <= 3; i++) {
                severityDots += `<span class="severity-dot ${i <= severityLevel ? 'active' : ''}"></span>`;
            }

            injuryDetails.innerHTML = `
            <div class="injury-type">${injury.injuryDescription}</div>
            <div class="injury-severity">
                    <span class="severity-label">Severity (${injury.severity}):</span>
                <div class="severity-indicator">
                    ${severityDots}
                </div>
            </div>
        `;

            // Add player info and injury details to the injury item
            injuryItem.appendChild(playerInfo);
            injuryItem.appendChild(injuryDetails);

            // Add injury item to the list
            injuryList.appendChild(injuryItem)
        });

        injuryCard.appendChild(injuryList);
    }

    function updateTrainingAttendance(attendanceData) {
        // Get the participating players card
        const playersCard = document.querySelector('.training-details .training-detail-card:nth-child(3)');
        if (!playersCard) return;

        // Get the title
        const title = playersCard.querySelector('.detail-card-title');

        // Clear the existing content, keeping the title
        playersCard.innerHTML = '';
        playersCard.appendChild(title);

        // Create the add player button - make sure this button has an ID
        const addPlayerBtn = document.createElement('button');
        addPlayerBtn.className = 'create-btn';
        addPlayerBtn.id = 'addPlayerBtn'; // Make sure the button has an ID
        addPlayerBtn.innerHTML = '<i class="fas fa-plus"></i>Add Player';

        addPlayerBtn.addEventListener('click', function() {
            console.log('Clicked the dynamically created add player button');
            const trainingId = getCurrentTrainingId();
            if (!trainingId) {
                showNotification('Unable to get the current training ID', 'error');
                return;
            }
            showAddPlayerModal(trainingId);
        });

        playersCard.appendChild(addPlayerBtn);

        // Create the player list container
        const playerList = document.createElement('div');
        playerList.className = 'player-list';

        // If there are no participating players
        if (!attendanceData || attendanceData.length === 0) {
            playerList.innerHTML = '<div style="margin-top: 15px; color: #999; text-align: center;">No participating players</div>';
            playersCard.appendChild(playerList);
            return;
        }

        // Add participating players
        attendanceData.forEach(attendance => {
            // Create a player item
            const playerItem = document.createElement('div');
            playerItem.className = 'player-item';

            // Set the content of the player item
            playerItem.innerHTML = `
            <img src="${DEFAULT_AVATAR_URL}" alt="${attendance.playerName}">
            <span>${attendance.playerName}</span>
            <span style="margin-left: 5px; color: #999; font-size: 12px;">(Rating: ${attendance.performanceRating}/5)</span>
        `;

            // Add to the player list
            playerList.appendChild(playerItem);
        });

        // Add the player list to the card
        playersCard.appendChild(playerList);

        // Initialize the add player button
        initAddPlayerButton();
    }

    function initAddPlayerButton() {
        // Get the add player button
        const addPlayerBtn = document.getElementById('addPlayerBtn');
        if (!addPlayerBtn) return;

        // Add a click event to the button
        addPlayerBtn.addEventListener('click', function() {
            // Get the current training ID
            const trainingId = getCurrentTrainingId();
            if (!trainingId) {
                showNotification('Unable to get the current training ID', 'error');
                return;
            }

            // Show the add player modal
            void showAddPlayerModal(trainingId);
        });
    }

    /**
     * Players visible to the current user: coaches get their team only (/api/players).
     */
    async function fetchTeamPlayersForTrainingModals() {
        try {
            const response = await fetch('http://localhost:8080/api/players', {
                headers: getAuthHeaders()
            });
            if (!response.ok) {
                return [];
            }
            const data = await response.json();
            if (Array.isArray(data)) {
                return data;
            }
            if (data && data.code === 200 && Array.isArray(data.data)) {
                return data.data;
            }
            return [];
        } catch (e) {
            console.error('Failed to fetch players for training modals:', e);
            return [];
        }
    }

    // Show the modal for adding participating players
    async function showAddPlayerModal(trainingId) {
        const players = await fetchTeamPlayersForTrainingModals();

        // Remove existing player modal (avoid duplicate ids -> wrong values read).
        document.querySelectorAll('.modal-overlay').forEach(overlay => {
            if (overlay.querySelector('#addPlayerForm')) {
                overlay.remove();
            }
        });

        // Create the modal overlay
        const modalOverlay = document.createElement('div');
        modalOverlay.className = 'modal-overlay';
        modalOverlay.style.position = 'fixed';
        modalOverlay.style.top = '0';
        modalOverlay.style.left = '0';
        modalOverlay.style.width = '100%';
        modalOverlay.style.height = '100%';
        modalOverlay.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
        modalOverlay.style.display = 'flex';
        modalOverlay.style.justifyContent = 'center';
        modalOverlay.style.alignItems = 'center';
        modalOverlay.style.zIndex = '1000';

        // Create the modal content
        const modalContent = document.createElement('div');
        modalContent.className = 'modal-content';
        modalContent.style.backgroundColor = '#111';
        modalContent.style.borderRadius = '8px';
        modalContent.style.padding = '20px';
        modalContent.style.width = '500px';
        modalContent.style.maxWidth = '90%';
        modalContent.style.maxHeight = '90vh';
        modalContent.style.overflowY = 'auto';

        // Create the modal title
        const modalTitle = document.createElement('h2');
        modalTitle.textContent = 'Add Participating Player';
        modalTitle.style.color = '#f0c14b';
        modalTitle.style.marginBottom = '20px';
        modalTitle.style.borderBottom = '1px solid #333';
        modalTitle.style.paddingBottom = '10px';

        // Create the form
        const form = document.createElement('form');
        form.id = 'addPlayerForm';

        const playerGroup = document.createElement('div');
        playerGroup.className = 'form-group';
        playerGroup.style.marginBottom = '15px';

        const playerLabel = document.createElement('label');
        playerLabel.style.display = 'block';
        playerLabel.style.marginBottom = '5px';
        playerLabel.style.color = '#ccc';
        playerLabel.innerHTML = 'Player <span style="color: #f44336;">*</span>';

        const playerSelect = document.createElement('select');
        playerSelect.id = 'participantPlayerId';
        playerSelect.name = 'playerId';
        playerSelect.required = true;
        playerSelect.style.width = '100%';
        playerSelect.style.padding = '8px';
        playerSelect.style.backgroundColor = '#222';
        playerSelect.style.border = '1px solid #333';
        playerSelect.style.color = '#fff';
        playerSelect.style.borderRadius = '4px';

        const emptyOpt = document.createElement('option');
        emptyOpt.value = '';
        emptyOpt.textContent = players.length ? 'Select a player from your team' : 'No players available for your team';
        playerSelect.appendChild(emptyOpt);

        players.forEach(p => {
            const opt = document.createElement('option');
            opt.value = String(p.id);
            const pos = p.position ? String(p.position) : '';
            const team = p.teamName ? String(p.teamName) : '';
            opt.textContent = [p.playerName || 'Player', pos, team].filter(Boolean).join(' · ');
            playerSelect.appendChild(opt);
        });

        if (!players.length) {
            playerSelect.disabled = true;
            playerSelect.required = false;
        }

        playerGroup.appendChild(playerLabel);
        playerGroup.appendChild(playerSelect);

        const hiddenTraining = document.createElement('input');
        hiddenTraining.type = 'hidden';
        hiddenTraining.id = 'participantTrainingId';
        hiddenTraining.name = 'trainingId';
        hiddenTraining.value = String(trainingId);

        const actions = document.createElement('div');
        actions.className = 'form-actions';
        actions.style.display = 'flex';
        actions.style.justifyContent = 'flex-end';
        actions.style.gap = '10px';
        actions.style.marginTop = '20px';

        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.id = 'cancelPlayerBtn';
        cancelBtn.textContent = 'Cancel';
        cancelBtn.style.cssText = 'padding: 8px 15px; background-color: #333; color: #fff; border: none; border-radius: 4px; cursor: pointer;';

        const submitBtn = document.createElement('button');
        submitBtn.type = 'submit';
        submitBtn.textContent = 'Submit';
        submitBtn.style.cssText = 'padding: 8px 15px; background-color: #f0c14b; color: #000; border: none; border-radius: 4px; cursor: pointer; font-weight: bold;';

        if (!players.length) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'No players available';
        }

        actions.appendChild(cancelBtn);
        actions.appendChild(submitBtn);

        form.appendChild(playerGroup);
        form.appendChild(hiddenTraining);
        form.appendChild(actions);

        // Add elements to the modal
        modalContent.appendChild(modalTitle);
        modalContent.appendChild(form);
        modalOverlay.appendChild(modalContent);

        // Add the modal to the page
        document.body.appendChild(modalOverlay);

        // Add form submission event
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            recordParticipant();
        });

        // Add cancel button event
        cancelBtn.addEventListener('click', function() {
            document.body.removeChild(modalOverlay);
        });

        // Click on the modal overlay to close the modal
        modalOverlay.addEventListener('click', function(e) {
            if (e.target === modalOverlay) {
                document.body.removeChild(modalOverlay);
            }
        });
    }

    // Record training participants
    async function recordParticipant() {
        // Get form data (string IDs avoid JS number precision loss for snowflake IDs)
        const form = document.getElementById('addPlayerForm');
        const trainingIdRaw = form ? (form.querySelector('#participantTrainingId')?.value || '') : '';
        const playerIdRaw = form ? (form.querySelector('#participantPlayerId')?.value || '') : '';

        // Validate data
        if (!trainingIdRaw || !playerIdRaw) {
            console.error('recordParticipant missing fields:', {
                trainingIdRaw,
                playerIdRaw,
                hasForm: !!form,
                participantTrainingId: document.getElementById('participantTrainingId')?.value,
                participantPlayerId: document.getElementById('participantPlayerId')?.value
            });
            alert('Please fill in all required fields');
            return;
        }

        // Prepare request data
        const participantData = {
            trainingId: trainingIdRaw,
            playerId: playerIdRaw
        };

        try {
            // Show loading state
            showLoadingOverlay();

            // Get token from localStorage
            const token = localStorage.getItem('token');

            if (!token) {
                hideLoadingOverlay();
                showNotification('You are not logged in or the token has expired. Please log in again.', 'error');
                return;
            }

            // Send request with token for authentication
            const response = await fetch('http://localhost:8080/api/trainings/participant/record', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` // Use Bearer token authentication
                },
                body: JSON.stringify(participantData)
            });

            // Parse response
            const result = await response.json();

            // Hide loading state
            hideLoadingOverlay();

            // Handle response
            if (result.code === 200) {
                // Close the modal
                const modalOverlay = form ? form.closest('.modal-overlay') : null;
                if (modalOverlay && modalOverlay.parentElement) {
                    modalOverlay.parentElement.removeChild(modalOverlay);
                } else {
                    const firstOverlay = document.querySelector('.modal-overlay');
                    if (firstOverlay && firstOverlay.parentElement) {
                        firstOverlay.parentElement.removeChild(firstOverlay);
                    }
                }

                // Show success message
                showNotification('Participating player added successfully', 'success');

                // Reload training details
                loadTrainingDetails(trainingIdRaw);
            } else {
                // Show error message
                showNotification(result.message || result.msg || 'Failed to add participating player', 'error');

                // If it's an unauthorized error, the token may have expired
                if (response.status === 401 || response.status === 403) {
                    showNotification('Your login has expired. Please log in again.', 'error');
                    // You can add code here to redirect to the login page
                    // window.location.href = '/login';
                }
            }
        } catch (error) {
            // Hide loading state
            hideLoadingOverlay();

            // Show error message
            console.error('Error adding participating player:', error);
            showNotification('Failed to add participating player. Please check your network connection.', 'error');
        }
    }

    // Render injured players data
    function renderInjuries(injuries) {
        const injuryList = document.getElementById('injuryList');
        injuryList.innerHTML = '';

        if (injuries.length === 0) {
            injuryList.innerHTML = '<div class="no-injuries">无受伤球员</div>';
            return;
        }

        injuries.forEach(injury => {
            const injuryItem = document.createElement('div');
            injuryItem.className = 'injury-item';

            // Create player info section
            const playerInfo = document.createElement('div');
            playerInfo.className = 'injury-player-info';
            playerInfo.innerHTML = `
                <img src="${injury.player.avatar}" alt="${injury.player.name}">
                <div>
                    <div class="injury-player-name">${injury.player.name}</div>
                    <div class="injury-player-number">${injury.player.number} | ${injury.player.position}</div>
                </div>
            `;

            // Create injury details section
            const injuryDetails = document.createElement('div');
            injuryDetails.className = 'injury-details';
            injuryDetails.innerHTML = `
                <div class="injury-type">${injury.injuryType}</div>
                <div class="injury-date">Injury Date: ${injury.injuryDate}</div>
                <div class="injury-recovery">Expected Recovery: ${injury.recoveryDate}</div>
                <div class="injury-severity">
                    <span class="severity-label">Severity:</span>
                    <div class="severity-indicator">
                        <span class="severity-dot ${injury.severity >= 1 ? 'active' : ''}"></span>
                        <span class="severity-dot ${injury.severity >= 2 ? 'active' : ''}"></span>
                        <span class="severity-dot ${injury.severity >= 3 ? 'active' : ''}"></span>
                    </div>
                </div>
            `;

            // Add player info and injury details to injury item
            injuryItem.appendChild(playerInfo);
            injuryItem.appendChild(injuryDetails);

            // Add injury item to the list
            injuryList.appendChild(injuryItem);
        });
    }
    document.addEventListener('DOMContentLoaded', function() {
        // Ensure DOM is loaded before adding event listeners
        const addInjuryBtn = document.getElementById('addInjuryBtn');
        if (addInjuryBtn) {
            addInjuryBtn.addEventListener('click', function() {
                // Get current training ID
                const trainingId = getCurrentTrainingId();
                if (!trainingId) {
                    showNotification('无法获取当前训练ID', 'error');
                    return;
                }

                // Show add injury record modal
                void showAddInjuryModal(trainingId);
            });
        }

        // Initialize add player button
        const addPlayerBtn = document.getElementById('addPlayerBtn');
        if (addPlayerBtn) {
            addPlayerBtn.addEventListener('click', function() {
                // Get current training ID
                const trainingId = getCurrentTrainingId();
                if (!trainingId) {
                    showNotification('Failed to get current training ID', 'error');
                    return;
                }

                // Show add player modal
                void showAddPlayerModal(trainingId);
            });
        }

        // If page load requires initializing injured players list
        const players = []; // This should be player data fetched from elsewhere
        if (players.length > 0) {
            const injuries = generateInjuries(players);
            renderInjuries(injuries);
        }
    });
    function getCurrentTrainingId() {
        // Get training ID from add injury button
        const addInjuryBtn = document.getElementById('addInjuryBtn');
        if (addInjuryBtn && addInjuryBtn.hasAttribute('data-training-id')) {
            return addInjuryBtn.getAttribute('data-training-id');
        }

        // Get training ID from add player button
        const addPlayerBtn = document.getElementById('addPlayerBtn');
        if (addPlayerBtn && addPlayerBtn.hasAttribute('data-training-id')) {
            return addPlayerBtn.getAttribute('data-training-id');
        }

        // Get training ID from URL parameters
        const urlParams = new URLSearchParams(window.location.search);
        const trainingId = urlParams.get('trainingId');
        if (trainingId) {
            return trainingId;
        }

        // Get training ID from selected training row
        const selectedRow = document.querySelector('#trainingTableBody tr.selected');
        if (selectedRow && selectedRow.hasAttribute('data-training-id')) {
            return selectedRow.getAttribute('data-training-id');
        }

        return null;
    }

    // Show the modal for adding an injury record
    async function showAddInjuryModal(trainingId) {
        const players = await fetchTeamPlayersForTrainingModals();

        // Create the modal background
        const modalOverlay = document.createElement('div');
        modalOverlay.className = 'modal-overlay';
        modalOverlay.style.position = 'fixed';
        modalOverlay.style.top = '0';
        modalOverlay.style.left = '0';
        modalOverlay.style.width = '100%';
        modalOverlay.style.height = '100%';
        modalOverlay.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
        modalOverlay.style.display = 'flex';
        modalOverlay.style.justifyContent = 'center';
        modalOverlay.style.alignItems = 'center';
        modalOverlay.style.zIndex = '1000';

        // Create the modal content
        const modalContent = document.createElement('div');
        modalContent.className = 'modal-content';
        modalContent.style.backgroundColor = '#111';
        modalContent.style.borderRadius = '8px';
        modalContent.style.padding = '20px';
        modalContent.style.width = '500px';
        modalContent.style.maxWidth = '90%';
        modalContent.style.maxHeight = '90vh';
        modalContent.style.overflowY = 'auto';

        // Create the modal title
        const modalTitle = document.createElement('h2');
        modalTitle.textContent = '添加受伤记录';
        modalTitle.style.color = '#f0c14b';
        modalTitle.style.marginBottom = '20px';
        modalTitle.style.borderBottom = '1px solid #333';
        modalTitle.style.paddingBottom = '10px';

        // Create the form
        const form = document.createElement('form');
        form.id = 'addInjuryForm';

        const playerGroup = document.createElement('div');
        playerGroup.className = 'form-group';
        playerGroup.style.marginBottom = '15px';

        const playerLabel = document.createElement('label');
        playerLabel.style.display = 'block';
        playerLabel.style.marginBottom = '5px';
        playerLabel.style.color = '#ccc';
        playerLabel.innerHTML = 'Player <span style="color: #f44336;">*</span>';

        const playerSelect = document.createElement('select');
        playerSelect.id = 'injuryPlayerId';
        playerSelect.name = 'playerId';
        playerSelect.required = true;
        playerSelect.style.width = '100%';
        playerSelect.style.padding = '8px';
        playerSelect.style.backgroundColor = '#222';
        playerSelect.style.border = '1px solid #333';
        playerSelect.style.color = '#fff';
        playerSelect.style.borderRadius = '4px';

        const injEmptyOpt = document.createElement('option');
        injEmptyOpt.value = '';
        injEmptyOpt.textContent = players.length ? 'Select a player from your team' : 'No players available for your team';
        playerSelect.appendChild(injEmptyOpt);

        players.forEach(p => {
            const opt = document.createElement('option');
            opt.value = String(p.id);
            const pos = p.position ? String(p.position) : '';
            const team = p.teamName ? String(p.teamName) : '';
            opt.textContent = [p.playerName || 'Player', pos, team].filter(Boolean).join(' · ');
            playerSelect.appendChild(opt);
        });

        if (!players.length) {
            playerSelect.disabled = true;
            playerSelect.required = false;
        }

        playerGroup.appendChild(playerLabel);
        playerGroup.appendChild(playerSelect);

        const descGroup = document.createElement('div');
        descGroup.className = 'form-group';
        descGroup.style.marginBottom = '15px';
        descGroup.innerHTML = `
            <label style="display: block; margin-bottom: 5px; color: #ccc;">Injury Description <span style="color: #f44336;">*</span></label>
            <input type="text" id="injuryDescription" name="injuryDescription" required style="width: 100%; padding: 8px; background-color: #222; border: 1px solid #333; color: #fff; border-radius: 4px;">
        `;

        const sevGroup = document.createElement('div');
        sevGroup.className = 'form-group';
        sevGroup.style.marginBottom = '15px';
        sevGroup.innerHTML = `
            <label style="display: block; margin-bottom: 5px; color: #ccc;">Severity <span style="color: #f44336;">*</span></label>
            <select id="severity" name="severity" required style="width: 100%; padding: 8px; background-color: #222; border: 1px solid #333; color: #fff; border-radius: 4px;">
                <option value="">Please select</option>
                <option value="MILD">Mild (MILD)</option>
                <option value="MODERATE">Moderate (MODERATE)</option>
                <option value="SEVERE">Severe (SEVERE)</option>
            </select>
        `;

        const hiddenTraining = document.createElement('input');
        hiddenTraining.type = 'hidden';
        hiddenTraining.id = 'injuryTrainingId';
        hiddenTraining.name = 'trainingId';
        hiddenTraining.value = String(trainingId);

        const actions = document.createElement('div');
        actions.className = 'form-actions';
        actions.style.display = 'flex';
        actions.style.justifyContent = 'flex-end';
        actions.style.gap = '10px';
        actions.style.marginTop = '20px';

        const cancelInjuryBtn = document.createElement('button');
        cancelInjuryBtn.type = 'button';
        cancelInjuryBtn.id = 'cancelInjuryBtn';
        cancelInjuryBtn.textContent = 'Cancel';
        cancelInjuryBtn.style.cssText = 'padding: 8px 15px; background-color: #333; color: #fff; border: none; border-radius: 4px; cursor: pointer;';

        const submitInjuryBtn = document.createElement('button');
        submitInjuryBtn.type = 'submit';
        submitInjuryBtn.textContent = 'Submit';
        submitInjuryBtn.style.cssText = 'padding: 8px 15px; background-color: #f0c14b; color: #000; border: none; border-radius: 4px; cursor: pointer; font-weight: bold;';

        actions.appendChild(cancelInjuryBtn);
        actions.appendChild(submitInjuryBtn);

        form.appendChild(playerGroup);
        form.appendChild(descGroup);
        form.appendChild(sevGroup);
        form.appendChild(hiddenTraining);
        form.appendChild(actions);

        // Add elements to the modal
        modalContent.appendChild(modalTitle);
        modalContent.appendChild(form);
        modalOverlay.appendChild(modalContent);

        // Add the modal to the page
        document.body.appendChild(modalOverlay);

        // Add form submission event
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            recordInjury();
        });

        // Add cancel button event
        cancelInjuryBtn.addEventListener('click', function() {
            document.body.removeChild(modalOverlay);
        });

        // Click on the modal background to close the modal
        modalOverlay.addEventListener('click', function(e) {
            if (e.target === modalOverlay) {
                document.body.removeChild(modalOverlay);
            }
        });
    }

    // Record injury
    async function recordInjury() {
        // Get form data
        const trainingIdRaw = document.getElementById('injuryTrainingId').value;
        const playerIdRaw = document.getElementById('injuryPlayerId').value;
        const injuryDescription = document.getElementById('injuryDescription').value;
        const severity = document.getElementById('severity').value;

        // Validate data
        if (!trainingIdRaw || !playerIdRaw || !injuryDescription || !severity) {
            alert('Please fill in all required fields');
            return;
        }

        // Prepare request data
        const injuryData = {
            trainingId: trainingIdRaw,
            playerId: playerIdRaw,
            injuryDescription,
            severity
        };

        try {
            // Show loading state
            showLoadingOverlay();

            // Get token from localStorage
            const token = localStorage.getItem('token');

            if (!token) {
                hideLoadingOverlay();
                showNotification('Not logged in or token expired, please log in again', 'error');
                return;
            }

            // Send request with token authentication
            const response = await fetch('http://localhost:8080/api/trainings/injury/record', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` // Using Bearer token authentication
                },
                body: JSON.stringify(injuryData)
            });

            // Parse response
            const result = await response.json();

            // Hide loading state
            hideLoadingOverlay();

            // Handle response
            if (result.code === 200) {
                // Close modal
                const modalOverlay = document.querySelector('.modal-overlay');
                if (modalOverlay) {
                    document.body.removeChild(modalOverlay);
                }

                // Show success message
                showNotification('Injury record added successfully', 'success');

                // Reload training details
                await loadTrainingDetails(trainingIdRaw);
            } else {
                // Show error message
                showNotification(result.message || result.msg || 'Failed to add injury record', 'error');

                // If unauthorized error, likely token expired
                if (response.status === 401 || response.status === 403) {
                    showNotification('Login expired, please log in again', 'error');
                    // Could add redirect to login page here
                    // window.location.href = '/login';
                }
            }
        } catch (error) {
            // Hide loading state
            hideLoadingOverlay();

            // Show error message
            console.error('Error adding injury record:', error);
            showNotification('Failed to add injury record, please check network connection', 'error');
        }
    }

    // Function to initialize the create training plan button
    function initCreateTrainingButton() {
        // Get the create training plan button
        const createTrainingBtn = document.querySelector('.filters-row .create-btn');
        if (!createTrainingBtn) return;

        // Add a click event to the button
        createTrainingBtn.addEventListener('click', function() {
            // Show the create training plan modal
            showCreateTrainingModal();
        });
    }

    // Show the create training plan modal
    function showCreateTrainingModal() {
        // Create the modal overlay
        const modalOverlay = document.createElement('div');
        modalOverlay.className = 'modal-overlay';
        modalOverlay.style.position = 'fixed';
        modalOverlay.style.top = '0';
        modalOverlay.style.left = '0';
        modalOverlay.style.width = '100%';
        modalOverlay.style.height = '100%';
        modalOverlay.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
        modalOverlay.style.display = 'flex';
        modalOverlay.style.justifyContent = 'center';
        modalOverlay.style.alignItems = 'center';
        modalOverlay.style.zIndex = '1000';

        // Create the modal content
        const modalContent = document.createElement('div');
        modalContent.className = 'modal-content';
        modalContent.style.backgroundColor = '#111';
        modalContent.style.borderRadius = '8px';
        modalContent.style.padding = '20px';
        modalContent.style.width = '500px';
        modalContent.style.maxWidth = '90%';
        modalContent.style.maxHeight = '90vh';
        modalContent.style.overflowY = 'auto';

        // Create the modal title
        const modalTitle = document.createElement('h2');
        modalTitle.textContent = 'Create Training Plan';
        modalTitle.style.color = '#f0c14b';
        modalTitle.style.marginBottom = '20px';
        modalTitle.style.borderBottom = '1px solid #333';
        modalTitle.style.paddingBottom = '10px';

        // Create the form
        const form = document.createElement('form');
        form.id = 'createTrainingForm';

        // Add form fields
        form.innerHTML = `
        <div class="form-group" style="margin-bottom: 15px;">
            <label style="display: block; margin-bottom: 5px; color: #ccc;">Training Location <span style="color: #f44336;">*</span></label>
            <input type="text" id="location" name="location" required style="width: 100%; padding: 8px; background-color: #222; border: 1px solid #333; color: #fff; border-radius: 4px;">
        </div>

        <div class="form-group" style="margin-bottom: 15px;">
            <label style="display: block; margin-bottom: 5px; color: #ccc;">Training Date <span style="color: #f44336;">*</span></label>
            <input type="date" id="trainingDate" name="trainingDate" required style="width: 100%; padding: 8px; background-color: #222; border: 1px solid #333; color: #fff; border-radius: 4px;">
        </div>

        <div class="form-row" style="display: flex; gap: 10px; margin-bottom: 15px;">
            <div class="form-group" style="flex: 1;">
                <label style="display: block; margin-bottom: 5px; color: #ccc;">Start Time <span style="color: #f44336;">*</span></label>
                <input type="time" id="startTime" name="startTime" required style="width: 100%; padding: 8px; background-color: #222; border: 1px solid #333; color: #fff; border-radius: 4px;">
            </div>

            <div class="form-group" style="flex: 1;">
                <label style="display: block; margin-bottom: 5px; color: #ccc;">End Time <span style="color: #f44336;">*</span></label>
                <input type="time" id="endTime" name="endTime" required style="width: 100%; padding: 8px; background-color: #222; border: 1px solid #333; color: #fff; border-radius: 4px;">
            </div>
        </div>

        <div class="form-group" style="margin-bottom: 15px;">
            <label style="display: block; margin-bottom: 5px; color: #ccc;">Skills Covered in Training</label>
            <input type="text" id="skillsCovered" name="skillsCovered" placeholder="e.g., Passing, Receiving, Tactical Cooperation" style="width: 100%; padding: 8px; background-color: #222; border: 1px solid #333; color: #fff; border-radius: 4px;">
        </div>

        <div class="form-group" style="margin-bottom: 15px;">
            <label style="display: block; margin-bottom: 5px; color: #ccc;">Training Activities</label>
            <input type="text" id="activities" name="activities" placeholder="e.g., Warm-up, Basic Training, Scrimmage" style="width: 100%; padding: 8px; background-color: #222; border: 1px solid #333; color: #fff; border-radius: 4px;">
        </div>

        <div class="form-group" style="margin-bottom: 15px;">
            <label style="display: block; margin-bottom: 5px; color: #ccc;">Weather Condition</label>
            <select id="weatherCondition" name="weatherCondition" style="width: 100%; padding: 8px; background-color: #222; border: 1px solid #333; color: #fff; border-radius: 4px;">
                <option value="">Please Select</option>
                <option value="Sunny">Sunny</option>
                <option value="Cloudy">Cloudy</option>
                <option value="Overcast">Overcast</option>
                <option value="Light Rain">Light Rain</option>
                <option value="Heavy Rain">Heavy Rain</option>
                <option value="Snow">Snow</option>
                <option value="Fog">Fog</option>
            </select>
        </div>

        <div class="form-group" style="margin-bottom: 15px;">
            <label style="display: block; margin-bottom: 5px; color: #ccc;">Training Notes</label>
            <textarea id="notes" name="notes" rows="3" style="width: 100%; padding: 8px; background-color: #222; border: 1px solid #333; color: #fff; border-radius: 4px; resize: vertical;"></textarea>
        </div>

        <div class="form-actions" style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px;">
            <button type="button" id="cancelTrainingBtn" style="padding: 8px 15px; background-color: #333; color: #fff; border: none; border-radius: 4px; cursor: pointer;">Cancel</button>
            <button type="submit" style="padding: 8px 15px; background-color: #f0c14b; color: #000; border: none; border-radius: 4px; cursor: pointer; font-weight: bold;">Create</button>
        </div>
    `;

        // Add form submission event
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            createTraining();
        });

        // Add elements to the modal
        modalContent.appendChild(modalTitle);
        modalContent.appendChild(form);
        modalOverlay.appendChild(modalContent);

        // Add the modal to the page
        document.body.appendChild(modalOverlay);

        // Add cancel button event
        document.getElementById('cancelTrainingBtn').addEventListener('click', function() {
            document.body.removeChild(modalOverlay);
        });

        // Click on the modal overlay to close the modal
        modalOverlay.addEventListener('click', function(e) {
            if (e.target === modalOverlay) {
                document.body.removeChild(modalOverlay);
            }
        });

        // Set the default date to today
        const today = new Date();
        document.getElementById('trainingDate').value = today.toISOString().split('T')[0];

        // Set the default time
        document.getElementById('startTime').value = '14:00';
        document.getElementById('endTime').value = '16:00';
    }

    // Create training plan
    async function createTraining() {
        // Get form data
        const location = document.getElementById('location').value;
        const trainingDate = document.getElementById('trainingDate').value;
        const startTime = document.getElementById('startTime').value;
        const endTime = document.getElementById('endTime').value;
        const skillsCovered = document.getElementById('skillsCovered').value;
        const activities = document.getElementById('activities').value;
        const weatherCondition = document.getElementById('weatherCondition').value;
        const notes = document.getElementById('notes').value;

        // Validate required fields
        if (!location || !trainingDate || !startTime || !endTime) {
            showNotification('Please fill in all required fields', 'error');
            return;
        }

        // Validate end time is after start time
        if (startTime >= endTime) {
            showNotification('End time must be later than start time', 'error');
            return;
        }

        // Prepare request data
        const trainingData = {
            location,
            trainingDate,
            startTime,
            endTime,
            skillsCovered,
            activities,
            weatherCondition,
            notes
        };

        try {
            // Show loading state
            showLoadingOverlay();

            // Get token from localStorage
            const token = localStorage.getItem('token');

            if (!token) {
                hideLoadingOverlay();
                showNotification('Not logged in or token expired, please log in again', 'error');
                return;
            }

            // Send request with token authentication
            const response = await fetch('http://localhost:8080/api/trainings/up_training', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` // Using Bearer token authentication
                },
                body: JSON.stringify(trainingData)
                // Removed credentials: 'include' since we're using token instead of cookies
            });

            // Parse response
            const result = await response.json();

            // Hide loading state
            hideLoadingOverlay();

            // Handle response
            if (result.code === 200) {
                // Close modal
                const modalOverlay = document.querySelector('.modal-overlay');
                if (modalOverlay) {
                    document.body.removeChild(modalOverlay);
                }

                // Show success message
                showNotification('Training plan created successfully', 'success');

                // Reload training list
                fetchTrainings();
            } else {
                // Show error message
                showNotification(result.message || result.msg || 'Failed to create training plan', 'error');

                // If unauthorized error, likely token expired
                if (response.status === 401 || response.status === 403) {
                    showNotification('Login expired, please log in again', 'error');
                    // Could add redirect to login page here
                    // window.location.href = '/login';
                }
            }
        } catch (error) {
            // Hide loading state
            hideLoadingOverlay();

            // Show error message
            console.error('Error creating training plan:', error);
            showNotification('Failed to create training plan, please check network connection', 'error');
        }
    }
    // Display a notification
    function showNotification(message, type = 'info') {
        // Create the notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;

        // Set styles
        notification.style.position = 'fixed';
        notification.style.top = '20px';
        notification.style.right = '20px';
        notification.style.padding = '10px 20px';
        notification.style.borderRadius = '4px';
        notification.style.zIndex = '2000';
        notification.style.minWidth = '200px';
        notification.style.textAlign = 'center';

        // Set different background colors based on the type
        if (type ==='success') {
            notification.style.backgroundColor = '#4caf50';
            notification.style.color = '#fff';
        } else if (type === 'error') {
            notification.style.backgroundColor = '#f44336';
            notification.style.color = '#fff';
        } else {
            notification.style.backgroundColor = '#2196f3';
            notification.style.color = '#fff';
        }

        // Add it to the page
        document.body.appendChild(notification);

        // Automatically remove it after 3 seconds
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 3000);
    }

    // Show the loading overlay
    function showLoadingOverlay() {
        // Create the loading overlay
        const loadingOverlay = document.createElement('div');
        loadingOverlay.className = 'loading-overlay';
        loadingOverlay.style.position = 'fixed';
        loadingOverlay.style.top = '0';
        loadingOverlay.style.left = '0';
        loadingOverlay.style.width = '100%';
        loadingOverlay.style.height = '100%';
        loadingOverlay.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
        loadingOverlay.style.display = 'flex';
        loadingOverlay.style.justifyContent = 'center';
        loadingOverlay.style.alignItems = 'center';
        loadingOverlay.style.zIndex = '2000';

        // Create the loading animation
        const spinner = document.createElement('div');
        spinner.className ='spinner';
        spinner.style.width = '50px';
        spinner.style.height = '50px';
        spinner.style.border = '5px solid #f3f3f3';
        spinner.style.borderTop = '5px solid #f0c14b';
        spinner.style.borderRadius = '50%';
        spinner.style.animation ='spin 1s linear infinite';

        // Add the animation style
        const style = document.createElement('style');
        style.textContent = `
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
    `;
        document.head.appendChild(style);

        // Add to the page
        loadingOverlay.appendChild(spinner);
        document.body.appendChild(loadingOverlay);
    }

    // Hide the loading overlay
    function hideLoadingOverlay() {
        const loadingOverlay = document.querySelector('.loading-overlay');
        if (loadingOverlay) {
            document.body.removeChild(loadingOverlay);
        }
    }

    // Initialize the create training button when
    document.addEventListener('DOMContentLoaded', function() {
        // Initialize the create training button
        initCreateTrainingButton();
    });


    // Fetch match data from the API async
    async function generateMatches() {
        try {
            const response = await fetch('http://localhost:8080/api/matches');
            const result = await response.json();

            if (result.code === 200 && Array.isArray(result.data)) {
                console.log('Match data fetched successfully:', result.data);
                return result.data;
            } else {
                console.error('Incorrect format returned by the API:', result);
                return [];
            }
        } catch (error) {
            console.error('Failed to fetch match data:', error);
            return [];
        }
    }

    // Show the create match popup
    function showCreateMatchModal() {
        // Create the modal overlay
        const modalOverlay = document.createElement('div');
        modalOverlay.className = 'create-match-modal';
        modalOverlay.style.position = 'fixed';
        modalOverlay.style.top = '0';
        modalOverlay.style.left = '0';
        modalOverlay.style.width = '100%';
        modalOverlay.style.height = '100%';
        modalOverlay.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
        modalOverlay.style.display = 'flex';
        modalOverlay.style.justifyContent = 'center';
        modalOverlay.style.alignItems = 'center';
        modalOverlay.style.zIndex = '1000';

        // Create the modal content
        const modalContent = document.createElement('div');
        modalContent.style.backgroundColor = '#111';
        modalContent.style.padding = '20px';
        modalContent.style.borderRadius = '8px';
        modalContent.style.width = '500px';
        modalContent.style.maxWidth = '90%';
        modalContent.style.maxHeight = '90vh';
        modalContent.style.overflowY = 'auto';
        modalContent.style.border = '1px solid #333';

        // Create the title
        const title = document.createElement('h2');
        title.textContent = 'Create New Match';
        title.style.color = '#f0c14b';
        title.style.marginBottom = '20px';
        title.style.paddingBottom = '10px';
        title.style.borderBottom = '1px solid #333';

        // Create the form
        const form = document.createElement('form');
        form.id = 'createMatchForm';

        // Add form fields
        form.innerHTML = `
        <div class="form-group" style="margin-bottom: 15px;">
            <label style="display: block; margin-bottom: 5px; color: #ccc;">Team ID <span style="color: #f44336;">*</span></label>
            <input type="number" id="teamId" name="teamId" required style="width: 100%; padding: 8px; background-color: #222; border: 1px solid #333; color: #fff; border-radius: 4px;">
        </div>

        <div class="form-group" style="margin-bottom: 15px;">
            <label style="display: block; margin-bottom: 5px; color: #ccc;">Opponent Name <span style="color: #f44336;">*</span></label>
            <input type="text" id="opponentName" name="opponentName" required style="width: 100%; padding: 8px; background-color: #222; border: 1px solid #333; color: #fff; border-radius: 4px;">
        </div>

        <div class="form-group" style="margin-bottom: 15px;">
            <label style="display: block; margin-bottom: 5px; color: #ccc;">Match Location <span style="color: #f44336;">*</span></label>
            <select id="location" name="location" required style="width: 100%; padding: 8px; background-color: #222; border: 1px solid #333; color: #fff; border-radius: 4px;">
                <option value="HOME">Home</option>
                <option value="AWAY">Away</option>
                <option value="NEUTRAL">Neutral</option>
            </select>
        </div>

        <div class="form-group" style="margin-bottom: 15px;">
            <label style="display: block; margin-bottom: 5px; color: #ccc;">Match Date <span style="color: #f44336;">*</span></label>
            <input type="date" id="gameDate" name="gameDate" required style="width: 100%; padding: 8px; background-color: #222; border: 1px solid #333; color: #fff; border-radius: 4px;">
        </div>

        <div class="form-group" style="margin-bottom: 15px;">
            <label style="display: block; margin-bottom: 5px; color: #ccc;">Kickoff Time <span style="color: #f44336;">*</span></label>
            <input type="time" id="kickoffTime" name="kickoffTime" required style="width: 100%; padding: 8px; background-color: #222; border: 1px solid #333; color: #fff; border-radius: 4px;">
        </div>

        <div class="form-group" style="margin-bottom: 15px;">
            <label style="display: block; margin-bottom: 5px; color: #ccc;">Match Status</label>
            <select id="result" name="result" style="width: 100%; padding: 8px; background-color: #222; border: 1px solid #333; color: #fff; border-radius: 4px;">
                <option value="NOT_STARTED">Not Started</option>
                <option value="WIN">Won</option>
                <option value="LOSE">Lost</option>
                <option value="DRAW">Draw</option>
            </select>
        </div>

        <div class="form-group" style="margin-bottom: 15px;">
            <label style="display: block; margin-bottom: 5px; color: #ccc;">Total Score</label>
            <input type="text" id="totalScore" name="totalScore" placeholder="e.g., 2-1" style="width: 100%; padding: 8px; background-color: #222; border: 1px solid #333; color: #fff; border-radius: 4px;">
        </div>

        <div class="form-group" style="margin-bottom: 15px;">
            <label style="display: block; margin-bottom: 5px; color: #ccc;">First Half Score</label>
            <input type="text" id="firstHalfScore" name="firstHalfScore" placeholder="e.g., 1-0" style="width: 100%; padding: 8px; background-color: #222; border: 1px solid #333; color: #fff; border-radius: 4px;">
        </div>

        <div class="form-group" style="margin-bottom: 15px;">
            <label style="display: block; margin-bottom: 5px; color: #ccc;">First Half Details</label>
            <textarea id="firstHalfDetails" name="firstHalfDetails" rows="3" style="width: 100%; padding: 8px; background-color: #222; border: 1px solid #333; color: #fff; border-radius: 4px; resize: vertical;"></textarea>
        </div>

        <div class="form-group" style="margin-bottom: 15px;">
            <label style="display: block; margin-bottom: 5px; color: #ccc;">Second Half Score</label>
            <input type="text" id="secondHalfScore" name="secondHalfScore" placeholder="e.g., 1-1" style="width: 100%; padding: 8px; background-color: #222; border: 1px solid #333; color: #fff; border-radius: 4px;">
        </div>

        <div class="form-group" style="margin-bottom: 15px;">
            <label style="display: block; margin-bottom: 5px; color: #ccc;">Second Half Details</label>
            <textarea id="secondHalfDetails" name="secondHalfDetails" rows="3" style="width: 100%; padding: 8px; background-color: #222; border: 1px solid #333; color: #fff; border-radius: 4px; resize: vertical;"></textarea>
        </div>

        <div class="form-actions" style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px;">
            <button type="button" id="cancelMatchBtn" style="padding: 8px 15px; background-color: #333; color: #fff; border: none; border-radius: 4px; cursor: pointer;">Cancel</button>
            <button type="submit" style="padding: 8px 15px; background-color: #f0c14b; color: #000; border: none; border-radius: 4px; cursor: pointer; font-weight: bold;">Create</button>
        </div>
    `;

        // Add elements to the modal
        modalContent.appendChild(title);
        modalContent.appendChild(form);
        modalOverlay.appendChild(modalContent);

        // Add the modal to the page
        document.body.appendChild(modalOverlay);

        // Set the default date to today
        const today = new Date();
        const formattedDate = today.toISOString().split('T')[0];
        document.getElementById('gameDate').value = formattedDate;

        // Set the default time
        document.getElementById('kickoffTime').value = '14:30';

        // Set the default scores
        document.getElementById('totalScore').value = '0-0';
        document.getElementById('firstHalfScore').value = '0-0';
        document.getElementById('secondHalfScore').value = '0-0';

        // Add form submission event
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            createMatch();
        });

        // Add cancel button event
        document.getElementById('cancelMatchBtn').addEventListener('click', function() {
            document.body.removeChild(modalOverlay);
        });

        // Click on the modal overlay to close the modal
        modalOverlay.addEventListener('click', function(e) {
            if (e.target === modalOverlay) {
                document.body.removeChild(modalOverlay);
            }
        });
    }

    // Create match
    async function createMatch() {
        // Get form data
        const teamId = parseInt(document.getElementById('teamId').value);
        const opponentName = document.getElementById('opponentName').value;
        const location = document.getElementById('location').value;
        const gameDate = document.getElementById('gameDate').value;
        const kickoffTime = document.getElementById('kickoffTime').value;
        const result = document.getElementById('result').value;
        const totalScore = document.getElementById('totalScore').value;
        const firstHalfScore = document.getElementById('firstHalfScore').value;
        const firstHalfDetails = document.getElementById('firstHalfDetails').value;
        const secondHalfScore = document.getElementById('secondHalfScore').value;
        const secondHalfDetails = document.getElementById('secondHalfDetails').value;

        // Validate required fields
        if (!teamId || !opponentName || !location || !gameDate || !kickoffTime) {
            showNotification('Please fill in all required fields', 'error');
            return;
        }

        // Prepare request data
        const matchData = {
            teamId,
            opponentName,
            location,
            gameDate,
            kickoffTime,
            result,
            totalScore,
            firstHalfScore,
            firstHalfDetails,
            secondHalfScore,
            secondHalfDetails
        };

        try {
            // Show loading state
            showLoadingOverlay();

            // Get token from localStorage
            const token = localStorage.getItem('token');

            if (!token) {
                hideLoadingOverlay();
                showNotification('Not logged in or token expired, please login again', 'error');
                return;
            }

            // Send request with token authentication
            const response = await fetch('http://localhost:8080/api/matches/up', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(matchData)
            });

            // Parse response
            const result = await response.json();

            // Hide loading state
            hideLoadingOverlay();

            // Handle response
            if (result.code === 200) {
                // Close modal
                const modalOverlay = document.querySelector('.create-match-modal');
                if (modalOverlay) {
                    document.body.removeChild(modalOverlay);
                }

                // Show success message
                showNotification('Match created successfully', 'success');

                // Reload matches list
                const matches = await generateMatches();
                renderMatches(matches);
            } else {
                // Show error message
                showNotification(result.message || 'Failed to create match', 'error');

                // If unauthorized error, likely token expired
                if (response.status === 401 || response.status === 403) {
                    showNotification('Login expired, please login again', 'error');
                }
            }
        } catch (error) {
            // Hide loading state
            hideLoadingOverlay();

            // Show error message
            console.error('Error creating match:', error);
            showNotification('Failed to create match, please check network connection', 'error');
        }
    }

    // Render match data
    function renderMatches(matches) {
        const tableBody = document.getElementById('matchTableBody');
        tableBody.innerHTML = '';

        // Get the current date to determine if the match is today
        const today = new Date();
        const todayStr = today.toISOString().split('T')[0]; // Format: YYYY-MM-DD

        matches.forEach(match => {
            const row = document.createElement('tr');

            // Match information column
            const matchInfoCell = document.createElement('td');
            matchInfoCell.innerHTML = `
            <div class="match-info">
                <div>
                    <div class="match-name">Match #${match.id}</div>
                    <div class="match-date">${match.date || 'Unknown Date'}</div>
                </div>
            </div>
        `;

            // Matchup column
            const teamsCell = document.createElement('td');

            // Get home and away team information
            const homeName = match.homeTeamName || match.homeTeam?.name || 'Unknown Team';
            const awayName = match.awayTeamName || match.awayTeam?.name || 'Unknown Team';

            teamsCell.innerHTML = `
    <div class="match-teams">
        <div class="match-team">
            <div class="match-team-name">${homeName}</div>
        </div>
        <div class="match-vs">
                    ${match.status === 'WIN' || match.status === 'LOSE' || match.status === 'DRAW'?
                `<div class="match-score">${match.score || '0-0'}</div>` :
                'VS'}
        </div>
        <div class="match-team">
            <div class="match-team-name">${awayName}</div>
        </div>
    </div>
`;

            // Match time column
            const dateTimeCell = document.createElement('td');
            dateTimeCell.textContent = match.date || 'Unknown Date';

            // Match location column - The API may not have this field, use a default value
            const locationCell = document.createElement('td');
            locationCell.textContent = match.image || 'Unknown Location';

            // Status column - Map API status to UI status
            const statusCell = document.createElement('td');
            let statusClass = '';
            let statusText = match.statusText || 'Unknown Status';

            // Set the corresponding CSS class based on the API returned status
            switch (match.status) {
                case 'WIN':
                case 'LOSE':
                case 'DRAW':
                    statusClass = 'completed';
                    break;
                case 'NOT_STARTED':
                    statusClass = 'upcoming';
                    break;
                default:
                    // If it's today's match, set it as "In Progress"
                    if (match.date === todayStr) {
                        statusClass = 'live';
                        statusText = 'In Progress';
                    } else {
                        statusClass = 'upcoming';
                    }
            }

            statusCell.innerHTML = `<span class="status-badge ${statusClass}">${statusText}</span>`;

            // Action column
            const actionCell = document.createElement('td');
            actionCell.innerHTML = `
            <button class="action-btn" data-match-id="${match.id}">View Details</button>
            ${canManageMatches() ? '<button class="action-btn delete-match-btn" style="background-color: #f44336;">Delete</button>' : ''}
        `;

            // Add all cells to the row
            row.appendChild(matchInfoCell);
            row.appendChild(teamsCell);
            row.appendChild(dateTimeCell);
            row.appendChild(locationCell);
            row.appendChild(statusCell);
            row.appendChild(actionCell);

            // Add the row to the table
            tableBody.appendChild(row);

            // Add click event for the view details button
            const viewDetailsBtn = row.querySelector('.action-btn');
            viewDetailsBtn.addEventListener('click', function() {
                const matchId = match.id;
                fetch(`http://localhost:8080/api/matches/data/${matchId}`)
                    .then(response => response.json())
                    .then(data => {
                        if (data.code === 200) {
                            updateMatchDetails(data.data);
                        } else {
                            console.error('Failed to get match details:', data.message);
                        }
                    })
                    .catch(error => {
                        console.error('Error getting match details:', error);
                    });
            });
            const deleteBtn = row.querySelector('.delete-match-btn');
            if (deleteBtn) {
                deleteBtn.addEventListener('click', function() {
                    showDeleteMatchConfirmation(match.id);
                });
            }
        });

        // Update pagination information
        document.getElementById('matchPaginationInfo').textContent = `Showing 1 to ${matches.length} of ${matches.length} records`;

        // Update statistical data
        updateMatchStats(matches);
    }

    // Show the confirmation popup for deleting a match
    function showDeleteMatchConfirmation(matchId) {
        // Create the modal overlay
        const modalOverlay = document.createElement('div');
        modalOverlay.className = 'delete-match-modal';
        modalOverlay.style.position = 'fixed';
        modalOverlay.style.top = '0';
        modalOverlay.style.left = '0';
        modalOverlay.style.width = '100%';
        modalOverlay.style.height = '100%';
        modalOverlay.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
        modalOverlay.style.display = 'flex';
        modalOverlay.style.justifyContent = 'center';
        modalOverlay.style.alignItems = 'center';
        modalOverlay.style.zIndex = '1000';

        // Create the modal content
        const modalContent = document.createElement('div');
        modalContent.style.backgroundColor = '#111';
        modalContent.style.padding = '20px';
        modalContent.style.borderRadius = '8px';
        modalContent.style.width = '400px';
        modalContent.style.maxWidth = '90%';
        modalContent.style.textAlign = 'center';
        modalContent.style.border = '1px solid #333';

        // Create the title
        const title = document.createElement('h3');
        title.textContent = 'Confirm Deletion';
        title.style.color = '#f0c14b';
        title.style.marginBottom = '15px';

        // Create the message
        const message = document.createElement('p');
        message.textContent = 'Are you sure you want to delete this match? This action cannot be undone.';
        message.style.color = '#fff';
        message.style.marginBottom = '20px';

        // Create the button container
        const buttonContainer = document.createElement('div');
        buttonContainer.style.display = 'flex';
        buttonContainer.style.justifyContent = 'center';
        buttonContainer.style.gap = '10px';

        // Create the cancel button
        const cancelButton = document.createElement('button');
        cancelButton.textContent = 'Cancel';
        cancelButton.style.padding = '8px 15px';
        cancelButton.style.backgroundColor = '#333';
        cancelButton.style.color = '#fff';
        cancelButton.style.border = 'none';
        cancelButton.style.borderRadius = '4px';
        cancelButton.style.cursor = 'pointer';

        // Create the confirm button
        const confirmButton = document.createElement('button');
        confirmButton.textContent = 'Confirm Deletion';
        confirmButton.style.padding = '8px 15px';
        confirmButton.style.backgroundColor = '#f44336';
        confirmButton.style.color = '#fff';
        confirmButton.style.border = 'none';
        confirmButton.style.borderRadius = '4px';
        confirmButton.style.cursor = 'pointer';

        // Add buttons to the container
        buttonContainer.appendChild(cancelButton);
        buttonContainer.appendChild(confirmButton);

        // Assemble the modal
        modalContent.appendChild(title);
        modalContent.appendChild(message);
        modalContent.appendChild(buttonContainer);
        modalOverlay.appendChild(modalContent);

        // Add to the document
        document.body.appendChild(modalOverlay);

        // Add cancel button event
        cancelButton.addEventListener('click', function() {
            document.body.removeChild(modalOverlay);
        });

        // Add confirm button event
        confirmButton.addEventListener('click', function() {
            deleteMatch(matchId, modalOverlay);
        });

        // Click outside the modal to close
        modalOverlay.addEventListener('click', function(event) {
            if (event.target === modalOverlay) {
                document.body.removeChild(modalOverlay);
            }
        });
    }

    // Delete a match
    async function deleteMatch(matchId, modalOverlay) {
        try {
            if (!canManageMatches()) {
                showNotification('No permission to delete matches', 'error');
                return;
            }
            // Get the token from localStorage
            const token = localStorage.getItem('token');

            if (!token) {
                // Show an error message
                showNotification('Not logged in or the token has expired. Please log in again.', 'error');
                return;
            }

            // Show the loading state
            const confirmButton = modalOverlay.querySelector('button:last-child');
            const originalText = confirmButton.textContent;
            confirmButton.textContent = 'Deleting...';
            confirmButton.disabled = true;

            // Send the delete request
            const response = await fetch(`http://localhost:8080/api/matches/delete/${matchId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            // Parse the response
            const result = await response.json();

            // Handle the response
            if (result.code === 200) {
                // Close the modal
                if (modalOverlay && document.body.contains(modalOverlay)) {
                    document.body.removeChild(modalOverlay);
                }

                // Show a success message
                showNotification('Match deleted successfully', 'success');

                // Reload the match list
                const matches = await generateMatches();
                renderMatches(matches);
            } else {
                // Restore the button state
                confirmButton.textContent = originalText;
                confirmButton.disabled = false;

                // Show an error message
                showNotification(result.message || 'Failed to delete the match', 'error');
            }
        } catch (error) {
            console.error('Error deleting the match:', error);

            // Restore the button state
            const confirmButton = modalOverlay.querySelector('button:last-child');
            confirmButton.textContent = 'Confirm Deletion';
            confirmButton.disabled = false;

            // Show an error message
            showNotification('Failed to delete the match. Please check your network connection.', 'error');
        }
    }

    function updateMatchDetails(matchData) {
        // Hide the edit button
        const editBtn = document.querySelector('#match-management .overview-title .edit-btn');
        if (editBtn) {
            editBtn.style.display = 'none';
        }

        // Get the match details area
        const matchDetails = document.querySelector('.match-details');
        if (!matchDetails) return;

        // Hide the first details area
        const firstCard = matchDetails.querySelector('.match-detail-card:first-child');
        if (firstCard) {
            firstCard.style.display = 'none';
        }

        // Update the first half details
        const firstHalfCard = matchDetails.querySelector('.match-detail-card:nth-child(2)');
        if (firstHalfCard && matchData.firstHalf) {
            // Update the score
            const halfScore = firstHalfCard.querySelector('.half-score');
            if (halfScore) {
                halfScore.textContent = `${matchData.firstHalf.homeScore} : ${matchData.firstHalf.awayScore}`;
            }

            // Update the event list
            const timeline = firstHalfCard.querySelector('.match-timeline');
            if (timeline && matchData.firstHalf.events) {
                timeline.innerHTML = '';

                matchData.firstHalf.events.forEach(event => {
                    const timelineItem = document.createElement('div');
                    timelineItem.className = 'timeline-item';
                    timelineItem.innerHTML = `
                    <div class="timeline-time">${event.time || ''}</div>
                    <div class="timeline-icon"><i class="fas fa-info-circle"></i></div>
                    <div class="timeline-content">${event.event}</div>
                    <div class="timeline-team"></div>
                `;
                    timeline.appendChild(timelineItem);
                });
            }
        }

        // Update the second half details
        const secondHalfCard = matchDetails.querySelector('.match-detail-card:nth-child(3)');
        if (secondHalfCard && matchData.secondHalf) {
            // Update the score
            const halfScore = secondHalfCard.querySelector('.half-score');
            if (halfScore) {
                halfScore.textContent = `${matchData.secondHalf.homeScore} : ${matchData.secondHalf.awayScore}`;
            }

            // Update the event list
            const timeline = secondHalfCard.querySelector('.match-timeline');
            if (timeline && matchData.secondHalf.events) {
                timeline.innerHTML = '';

                matchData.secondHalf.events.forEach(event => {
                    const timelineItem = document.createElement('div');
                    timelineItem.className = 'timeline-item';
                    timelineItem.innerHTML = `
                    <div class="timeline-time">${event.time || ''}</div>
                    <div class="timeline-icon"><i class="fas fa-info-circle"></i></div>
                    <div class="timeline-content">${event.event}</div>
                    <div class="timeline-team"></div>
                `;
                    timeline.appendChild(timelineItem);
                });
            }
        }

        // Update the match header information
        const matchHeader = matchDetails.querySelector('.match-header');
        if (matchHeader) {
            const homeTeamName = matchHeader.querySelector('.match-header-team:first-child .match-header-team-name');
            const awayTeamName = matchHeader.querySelector('.match-header-team:last-child .match-header-team-name');
            const homeScoreValue = matchHeader.querySelector('.match-header-score-value:first-child');
            const awayScoreValue = matchHeader.querySelector('.match-header-score-value:last-child');

            if (homeTeamName) homeTeamName.textContent = matchData.homeTeam;
            if (awayTeamName) awayTeamName.textContent = matchData.awayTeam;

            // Calculate the total score
            const homeTotal = (matchData.firstHalf?.homeScore || 0) + (matchData.secondHalf?.homeScore || 0);
            const awayTotal = (matchData.firstHalf?.awayScore || 0) + (matchData.secondHalf?.awayScore || 0);

            if (homeScoreValue) homeScoreValue.textContent = homeTotal;
            if (awayScoreValue) awayScoreValue.textContent = awayTotal;
        }
    }

    // Update match statistics
    function updateMatchStats(matches) {
        // Total number of matches
        document.getElementById('totalMatchesCount').textContent = matches.length;

        // Number of completed matches
        const completedMatches = matches.filter(match =>
            match.status === 'WIN' || match.status === 'LOSE' || match.status === 'DRAW'
        );
        document.getElementById('completedMatchesCount').textContent = completedMatches.length;

        // Number of upcoming matches
        const upcomingMatches = matches.filter(match =>
            match.status === 'NOT_STARTED'
        );
        document.getElementById('upcomingMatchesCount').textContent = upcomingMatches.length;
    }

    // Generate member data
    async function fetchMembers() {
        try {
            const response = await fetch('http://localhost:8080/api/user/list?page=1&size=20', {
                headers: getAuthHeaders()
            });
            const result = await response.json();

            if (result.code === 200 && Array.isArray(result.data)) {
                console.log('Member data fetched successfully:', result.data);
                return result.data;
            } else {
                console.error('Failed to fetch member data:', result.message);
                return [];
            }
        } catch (error) {
            console.error('Error fetching member data:', error);
            return [];
        }
    }

    // Render member data
    function renderMembers(members) {
        const tableBody = document.getElementById('memberTableBody');
        tableBody.innerHTML = '';
        const canEditMembers = window.AppCommon.isAdmin();

        members.forEach(member => {
            const row = document.createElement('tr');

            // Member information column - Remove the avatar and display the email below the username
            const memberInfoCell = document.createElement('td');
            memberInfoCell.innerHTML = `
            <div class="member-info">
                <div>
                    <div class="member-name">${member.username}</div>
                    <div class="member-id">${member.email}</div>
                </div>
            </div>
        `;

            // Member ID column - Display the ID
            const memberIdCell = document.createElement('td');
            memberIdCell.textContent = member.id;

            // Registration date column
            const registerDateCell = document.createElement('td');
            registerDateCell.textContent = member.dateOfBirth || 'N/A';

            // Role column
            const roleCell = document.createElement('td');
            roleCell.innerHTML = `<span class="status-badge ${getRoleBadgeClass(member.roleName)}">${member.roleName}</span>`;

            // Actions column
            const actionsCell = document.createElement('td');
            actionsCell.innerHTML = canEditMembers
                ? `<button class="action-btn edit-member-btn" data-member-username="${member.username}" style="background-color:#1e88e5;">Edit</button>`
                : '-';

            // Add all cells to the row
            row.appendChild(memberInfoCell);
            row.appendChild(memberIdCell);
            row.appendChild(registerDateCell);
            row.appendChild(roleCell);
            row.appendChild(actionsCell);

            // Add the row to the table
            tableBody.appendChild(row);
        });

        tableBody.querySelectorAll('.edit-member-btn').forEach(button => {
            button.addEventListener('click', async function() {
                const memberUsername = this.getAttribute('data-member-username');
                await editMemberByUsername(memberUsername);
            });
        });

        // Update pagination information
        document.getElementById('memberPaginationInfo').textContent = `Showing 1 to ${members.length} of ${members.length} records`;
    }

    async function editMemberByUsername(memberUsername) {
        if (!window.AppCommon.isAdmin()) {
            showNotification('Only role_id=5 can edit member info', 'error');
            return;
        }

        try {
            const detailResponse = await fetch(`http://localhost:8080/api/user/by-username?username=${encodeURIComponent(memberUsername)}`, {
                headers: getAuthHeaders()
            });
            const detailResult = await detailResponse.json();
            if (!detailResponse.ok || detailResult.code !== 200 || !detailResult.data) {
                throw new Error(detailResult.message || detailResult.msg || 'Failed to fetch member details');
            }

            const user = detailResult.data;
            const modalOverlay = document.createElement('div');
            modalOverlay.className = 'modal-overlay';
            modalOverlay.style.position = 'fixed';
            modalOverlay.style.top = '0';
            modalOverlay.style.left = '0';
            modalOverlay.style.width = '100%';
            modalOverlay.style.height = '100%';
            modalOverlay.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
            modalOverlay.style.display = 'flex';
            modalOverlay.style.justifyContent = 'center';
            modalOverlay.style.alignItems = 'center';
            modalOverlay.style.zIndex = '1000';

            const modalContent = document.createElement('div');
            modalContent.className = 'modal-content';
            modalContent.style.backgroundColor = '#111';
            modalContent.style.borderRadius = '8px';
            modalContent.style.padding = '20px';
            modalContent.style.width = '520px';
            modalContent.style.maxWidth = '90%';
            modalContent.style.maxHeight = '90vh';
            modalContent.style.overflowY = 'auto';

            modalContent.innerHTML = `
            <h2 style="color:#f0c14b;margin-bottom:16px;border-bottom:1px solid #333;padding-bottom:10px;">Edit Member</h2>
            <form id="editMemberForm">
                <div class="form-group" style="margin-bottom:15px;">
                    <label style="display:block;margin-bottom:5px;color:#ccc;">Username <span style="color:#f44336;">*</span></label>
                    <input type="text" id="editMemberUsername" required style="width:100%;padding:8px;background-color:#222;border:1px solid #333;color:#fff;border-radius:4px;" value="${user.username || ''}">
                </div>
                <div class="form-group" style="margin-bottom:15px;">
                    <label style="display:block;margin-bottom:5px;color:#ccc;">Email <span style="color:#f44336;">*</span></label>
                    <input type="email" id="editMemberEmail" required style="width:100%;padding:8px;background-color:#222;border:1px solid #333;color:#fff;border-radius:4px;" value="${user.email || ''}">
                </div>
                <div class="form-group" style="margin-bottom:18px;">
                    <label style="display:block;margin-bottom:5px;color:#ccc;">Role <span style="color:#f44336;">*</span></label>
                    <select id="editMemberRoleId" required style="width:100%;padding:8px;background-color:#222;border:1px solid #333;color:#fff;border-radius:4px;">
                        <option value="1">1 - NON_PLAYER</option>
                        <option value="2">2 - PLAYER</option>
                        <option value="3">3 - COACH</option>
                        <option value="4">4 - CHAIRMAN_ASSISTANT</option>
                        <option value="5">5 - MEMBER_ASSISTANT</option>
                        <option value="6">6 - YOUTH_PLAYER</option>
                    </select>
                </div>
                <div style="display:flex;justify-content:flex-end;gap:10px;">
                    <button type="button" id="cancelEditMemberBtn" style="padding:8px 15px;background-color:#333;color:#fff;border:none;border-radius:4px;cursor:pointer;">Cancel</button>
                    <button type="submit" id="submitEditMemberBtn" style="padding:8px 15px;background-color:#f0c14b;color:#111;border:none;border-radius:4px;cursor:pointer;">Save</button>
                </div>
            </form>
        `;

            modalOverlay.appendChild(modalContent);
            document.body.appendChild(modalOverlay);

            const roleSelect = document.getElementById('editMemberRoleId');
            roleSelect.value = String(user.roleId ?? 1);

            const closeModal = () => {
                if (document.body.contains(modalOverlay)) {
                    document.body.removeChild(modalOverlay);
                }
            };

            document.getElementById('cancelEditMemberBtn').addEventListener('click', closeModal);
            modalOverlay.addEventListener('click', function(e) {
                if (e.target === modalOverlay) {
                    closeModal();
                }
            });

            document.getElementById('editMemberForm').addEventListener('submit', async function(e) {
                e.preventDefault();
                const submitBtn = document.getElementById('submitEditMemberBtn');
                const originalText = submitBtn.textContent;
                submitBtn.textContent = 'Saving...';
                submitBtn.disabled = true;

                try {
                    const newUsername = document.getElementById('editMemberUsername').value.trim();
                    const newEmail = document.getElementById('editMemberEmail').value.trim();
                    const newRoleId = Number.parseInt(document.getElementById('editMemberRoleId').value, 10);

                    if (!newUsername || !newEmail) {
                        throw new Error('Username and email are required');
                    }
                    if (Number.isNaN(newRoleId) || newRoleId < 1 || newRoleId > 6) {
                        throw new Error('Invalid role ID, please select 1-6');
                    }

                    const updateResponse = await fetch(`http://localhost:8080/api/user/by-username?username=${encodeURIComponent(memberUsername)}`, {
                        method: 'PUT',
                        headers: getAuthHeaders({
                            'Content-Type': 'application/json'
                        }),
                        body: JSON.stringify({
                            username: newUsername,
                            email: newEmail,
                            roleId: newRoleId
                        })
                    });
                    const updateResult = await updateResponse.json();
                    if (!updateResponse.ok || updateResult.code !== 200) {
                        throw new Error(updateResult.message || updateResult.msg || 'Failed to update member');
                    }

                    closeModal();
                    showNotification('Member updated successfully', 'success');
                    const members = await fetchMembers();
                    renderMembers(members);
                } catch (submitError) {
                    console.error('Failed to edit member:', submitError);
                    showNotification(`Failed to edit member: ${submitError.message}`, 'error');
                    submitBtn.textContent = originalText;
                    submitBtn.disabled = false;
                }
            });
        } catch (error) {
            console.error('Failed to edit member:', error);
            showNotification(`Failed to edit member: ${error.message}`, 'error');
        }
    }




    // Helper function: Get the corresponding CSS class based on the role name
    function getRoleBadgeClass(roleName) {
        switch(roleName) {
            case 'ADMIN':
                return 'admin';
            case 'COACH':
                return 'coach';
            case 'PLAYER':
                return 'player';
            case 'CHAIRMAN_ASSISTANT':
                return 'staff';
            case 'MEMBER_ASSISTANT':
                return 'staff';
            default:
                return '';
        }
    }


    // Render notification data
    function renderNotifications(notifications) {
        const notificationList = document.getElementById('notificationList');
        notificationList.innerHTML = '';

        if (!notifications || notifications.length === 0) {
            notificationList.innerHTML = '<div style="text-align: center; padding: 20px; color: #999;">No notifications available</div>';
            return;
        }

        notifications.forEach(notification => {
            const notificationItem = document.createElement('div');
            notificationItem.className = 'notification-item';

            // Format the date - Use the correct field name sentAt
            const notificationDate = new Date(notification.sentAt);
            const formattedDate = notificationDate.toLocaleString();

            // Use the correct field names title and content
            notificationItem.innerHTML = `
            <div class="notification-header">
                <div class="notification-title">${notification.title}</div>
                <div class="notification-time">${formattedDate}</div>
            </div>
            <div class="notification-content">${notification.content}</div>
            ${hasDeletePermission() ? `<div style="margin-top: 12px;">
                <button class="action-btn delete-notification-item-btn" data-notification-id="${notification.notificationId}" style="background-color:#f44336;">Delete</button>
            </div>` : ''}
        `;

            notificationList.appendChild(notificationItem);
        });

        notificationList.querySelectorAll('.delete-notification-item-btn').forEach(button => {
            button.addEventListener('click', async function() {
                const notificationId = this.getAttribute('data-notification-id');
                await deleteNotificationDirect(notificationId);
            });
        });
    }

    async function deleteNotificationDirect(notificationId) {
        if (!hasDeletePermission()) {
            showNotification('No permission to delete notifications', 'error');
            return;
        }
        if (!confirm(`Are you sure you want to delete notification #${notificationId}?`)) {
            return;
        }
        const fakeModal = document.createElement('div');
        const fakeBtn = document.createElement('button');
        fakeBtn.textContent = 'Confirm Deletion';
        fakeModal.appendChild(fakeBtn);
        await deleteNotification(notificationId, fakeModal);
    }

    // Modified generateNotifications function
    async function generateNotifications() {
        try {
            const response = await fetch('http://localhost:8080/api/notifications?pageNum=1&pageSize=10', {
                headers: getAuthHeaders()
            });
            if (!response.ok) {
                throw new Error('Failed to get notifications');
            }
            const data = await response.json();

            // Extract the records array from the response
            const notifications = data.records || [];

            // Sort in descending order by notificationId
            return notifications.sort((a, b) => b.notificationId - a.notificationId);
        } catch (error) {
            console.error('Failed to get notification data:', error);
            return []; // Return an empty array when an error occurs
        }
    }



    // Show the send notification modal
    function showSendNotificationModal() {
        // Create the modal overlay
        const modalOverlay = document.createElement('div');
        modalOverlay.className = 'modal-overlay';
        modalOverlay.style.position = 'fixed';
        modalOverlay.style.top = '0';
        modalOverlay.style.left = '0';
        modalOverlay.style.width = '100%';
        modalOverlay.style.height = '100%';
        modalOverlay.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
        modalOverlay.style.display = 'flex';
        modalOverlay.style.justifyContent = 'center';
        modalOverlay.style.alignItems = 'center';
        modalOverlay.style.zIndex = '1000';

        // Create the modal content
        const modalContent = document.createElement('div');
        modalContent.className = 'modal-content';
        modalContent.style.backgroundColor = '#111';
        modalContent.style.borderRadius = '8px';
        modalContent.style.padding = '20px';
        modalContent.style.width = '500px';
        modalContent.style.maxWidth = '90%';
        modalContent.style.maxHeight = '90vh';
        modalContent.style.overflowY = 'auto';

        // Create the modal title
        const modalTitle = document.createElement('h2');
        modalTitle.textContent = 'Send Notification';
        modalTitle.style.color = '#f0c14b';
        modalTitle.style.marginBottom = '20px';
        modalTitle.style.borderBottom = '1px solid #333';
        modalTitle.style.paddingBottom = '10px';

        // Create the form
        const form = document.createElement('form');
        form.id = 'sendNotificationForm';

        // Add form fields
        form.innerHTML = `
        <div class="form-group" style="margin-bottom: 15px;">
            <label style="display: block; margin-bottom: 5px; color: #ccc;">Notification Title <span style="color: #f44336;">*</span></label>
            <input type="text" id="notificationTitle" name="title" required style="width: 100%; padding: 8px; background-color: #222; border: 1px solid #333; color: #fff; border-radius: 4px;">
        </div>

        <div class="form-group" style="margin-bottom: 15px;">
            <label style="display: block; margin-bottom: 5px; color: #ccc;">Notification Content <span style="color: #f44336;">*</span></label>
            <textarea id="notificationContent" name="content" rows="5" required style="width: 100%; padding: 8px; background-color: #222; border: 1px solid #333; color: #fff; border-radius: 4px; resize: vertical;"></textarea>
        </div>

        <div class="form-actions" style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px;">
            <button type="button" id="cancelNotificationBtn" style="padding: 8px 15px; background-color: #333; color: #fff; border: none; border-radius: 4px; cursor: pointer;">Cancel</button>
            <button type="submit" style="padding: 8px 15px; background-color: #f0c14b; color: #000; border: none; border-radius: 4px; cursor: pointer; font-weight: bold;">Send</button>
        </div>
    `;

        // Add elements to the modal
        modalContent.appendChild(modalTitle);
        modalContent.appendChild(form);
        modalOverlay.appendChild(modalContent);

        // Add the modal to the page
        document.body.appendChild(modalOverlay);

        // Add form submit event
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            sendNotification();
        });

        // Add cancel button event
        document.getElementById('cancelNotificationBtn').addEventListener('click', function() {
            document.body.removeChild(modalOverlay);
        });

        // Click on the modal overlay to close the modal
        modalOverlay.addEventListener('click', function(e) {
            if (e.target === modalOverlay) {
                document.body.removeChild(modalOverlay);
            }
        });
    }

    // Send notification
    async function sendNotification() {
        // Get form data
        const title = document.getElementById('notificationTitle').value;
        const content = document.getElementById('notificationContent').value;

        // Validate data
        if (!title || !content) {
            alert('Please fill in all required fields');
            return;
        }

        // Prepare request data
        const notificationData = {
            title: title,  // Ensure the field name is "title"
            content: content  // Ensure the field name is "content"
        };

        try {
            // Show loading state
            showLoadingOverlay();

            // Get token from localStorage
            const token = localStorage.getItem('token');

            if (!token) {
                hideLoadingOverlay();
                showNotification('Not logged in or the token has expired. Please log in again.', 'error');
                return;
            }

            // Send request, use token for authentication
            const response = await fetch('http://localhost:8080/api/notifications/up', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` // Use Bearer token authentication
                },
                body: JSON.stringify(notificationData)
            });

            // Parse response
            const result = await response.json();

            // Hide loading state
            hideLoadingOverlay();

            // Handle response
            if (result.code === 200) {
                // Close the modal
                const modalOverlay = document.querySelector('.modal-overlay');
                if (modalOverlay) {
                    document.body.removeChild(modalOverlay);
                }

                // Show success message
                showNotification('Notification sent successfully', 'success');

                // Reload the notification list
                generateNotifications().then(notifications => {
                    renderNotifications(notifications);
                });
            } else {
                // Show error message
                showNotification(result.message || 'Failed to send notification', 'error');

                // If it's an unauthorized error, the token might have expired
                if (response.status === 401 || response.status === 403) {
                    showNotification('Login has expired. Please log in again.', 'error');
                }
            }
        } catch (error) {
            // Hide loading state
            hideLoadingOverlay();

            // Show error message
            console.error('Error sending notification:', error);
            showNotification('Failed to send notification. Please check your network connection.', 'error');
        }
    }
    // Show the confirmation popup for deleting a notification
    function showDeleteNotificationConfirmation() {
        // Get the ID of the first notification in the notification list
        generateNotifications().then(notifications => {
            if (!notifications || notifications.length === 0) {
                showNotification('There are no notifications to delete.', 'error');
                return;
            }

            // Get the ID of the first notification
            const firstNotificationId = notifications[0].notificationId;

            // Create the modal overlay
            const modalOverlay = document.createElement('div');
            modalOverlay.className = 'delete-confirmation-modal';
            modalOverlay.style.position = 'fixed';
            modalOverlay.style.top = '0';
            modalOverlay.style.left = '0';
            modalOverlay.style.width = '100%';
            modalOverlay.style.height = '100%';
            modalOverlay.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
            modalOverlay.style.display = 'flex';
            modalOverlay.style.justifyContent = 'center';
            modalOverlay.style.alignItems = 'center';
            modalOverlay.style.zIndex = '1000';

            // Create the modal content
            const modalContent = document.createElement('div');
            modalContent.className = 'modal-content';
            modalContent.style.backgroundColor = '#111';
            modalContent.style.borderRadius = '8px';
            modalContent.style.padding = '20px';
            modalContent.style.width = '400px';
            modalContent.style.maxWidth = '90%';
            modalContent.style.textAlign = 'center';

            // Create the title
            const title = document.createElement('h2');
            title.textContent = 'Confirm Deletion';
            title.style.color = '#f0c14b';
            title.style.marginBottom = '20px';

            // Create the message
            const message = document.createElement('p');
            message.textContent = `Are you sure you want to delete the latest notification? (ID: ${firstNotificationId})`;
            message.style.color = '#fff';
            message.style.marginBottom = '20px';

            // Create the button container
            const buttonContainer = document.createElement('div');
            buttonContainer.style.display = 'flex';
            buttonContainer.style.justifyContent = 'center';
            buttonContainer.style.gap = '10px';

            // Create the cancel button
            const cancelButton = document.createElement('button');
            cancelButton.textContent = 'Cancel';
            cancelButton.style.padding = '8px 15px';
            cancelButton.style.backgroundColor = '#333';
            cancelButton.style.color = '#fff';
            cancelButton.style.border = 'none';
            cancelButton.style.borderRadius = '4px';
            cancelButton.style.cursor = 'pointer';

            // Create the confirm button
            const confirmButton = document.createElement('button');
            confirmButton.textContent = 'Confirm Deletion';
            confirmButton.style.padding = '8px 15px';
            confirmButton.style.backgroundColor = '#f44336';
            confirmButton.style.color = '#fff';
            confirmButton.style.border = 'none';
            confirmButton.style.borderRadius = '4px';
            confirmButton.style.cursor = 'pointer';

            // Add buttons to the container
            buttonContainer.appendChild(cancelButton);
            buttonContainer.appendChild(confirmButton);

            // Assemble the modal
            modalContent.appendChild(title);
            modalContent.appendChild(message);
            modalContent.appendChild(buttonContainer);
            modalOverlay.appendChild(modalContent);

            // Add the modal to the page
            document.body.appendChild(modalOverlay);

            // Add cancel button event
            cancelButton.addEventListener('click', function() {
                document.body.removeChild(modalOverlay);
            });

            // Add confirm button event
            confirmButton.addEventListener('click', function() {
                deleteNotification(firstNotificationId, modalOverlay);
            });

            // Click on the modal overlay to close the modal
            modalOverlay.addEventListener('click', function(e) {
                if (e.target === modalOverlay) {
                    document.body.removeChild(modalOverlay);
                }
            });
        }).catch(error => {
            console.error('Failed to get the notification list:', error);
            showNotification('Failed to get the notification list', 'error');
        });
    }

    // Delete a notification
    async function deleteNotification(notificationId, modalOverlay) {
        try {
            // Show loading state
            const confirmButton = modalOverlay.querySelector('button:last-child');
            const originalText = confirmButton.textContent;
            confirmButton.textContent = 'Deleting...';
            confirmButton.disabled = true;

            // Get the token from localStorage
            const token = localStorage.getItem('token');

            if (!token) {
                confirmButton.textContent = originalText;
                confirmButton.disabled = false;
                showNotification('Not logged in or the token has expired. Please log in again.', 'error');
                return;
            }

            // Send the delete request
            const response = await fetch(`http://localhost:8080/api/notifications/delete/${notificationId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            // Parse the response
            const result = await response.json();
            console.log('Response for deleting notification:', result);

            // Handle the response
            if (result.code === 200) {
                // Close the modal
                document.body.removeChild(modalOverlay);

                // Show a success message
                showNotification('Notification deleted successfully', 'success');

                // Reload the notification list
                generateNotifications().then(notifications => {
                    renderNotifications(notifications);
                });
            } else {
                // Restore the button state
                confirmButton.textContent = originalText;
                confirmButton.disabled = false;

                // Show an error message
                showNotification(result.message || 'Failed to delete the notification', 'error');

                // If it's an unauthorized error, the token might have expired
                if (response.status === 401 || response.status === 403) {
                    showNotification('Login has expired. Please log in again.', 'error');
                }
            }
        } catch (error) {
            // Restore the button state
            const confirmButton = modalOverlay.querySelector('button:last-child');
            confirmButton.textContent = 'Confirm Deletion';
            confirmButton.disabled = false;

            // Show an error message
            console.error('Error deleting the notification:', error);
            showNotification('Failed to delete the notification. Please check your network connection.', 'error');
        }
    }

    async function refreshPersonalSectionData() {
        const nameInput = document.getElementById('personalNameInput');
        const emailInput = document.getElementById('personalEmailInput');
        const roleInput = document.getElementById('personalRoleInput');
        if (!nameInput || !emailInput || !roleInput) {
            return;
        }
        try {
            const response = await fetch('http://localhost:8080/api/user/current', {
                headers: getAuthHeaders()
            });
            const result = await response.json();
            if (response.ok && result.code === 200 && result.data) {
                nameInput.value = result.data.username || '';
                emailInput.value = result.data.email || '';
                const roleId = Number.parseInt(String(result.data.roleId ?? 0), 10);
                roleInput.value = window.AppCommon.getRoleLabelById(Number.isNaN(roleId) ? 0 : roleId);
            }
        } catch (error) {
            console.error('Failed to refresh personal section data:', error);
        }
    }

    async function hotReloadCurrentSectionData() {
        if (document.visibilityState !== 'visible') {
            return;
        }

        const activeSection = document.querySelector('.content-section.active');
        if (!activeSection) {
            return;
        }

        try {
            switch (activeSection.id) {
                case 'player-management': {
                    const players = await generatePlayers();
                    renderPlayers(players);
                    break;
                }
                case 'team-management': {
                    const teams = await generateTeams();
                    renderTeams(teams);
                    break;
                }
                case 'training-management': {
                    const trainings = await fetchTrainings();
                    renderTrainings(trainings);
                    break;
                }
                case 'match-management': {
                    const matches = await generateMatches();
                    renderMatches(matches);
                    break;
                }
                case 'notification': {
                    const notifications = await generateNotifications();
                    renderNotifications(notifications);
                    break;
                }
                case 'personal-management': {
                    await refreshPersonalSectionData();
                    break;
                }
                default:
                    break;
            }
        } catch (error) {
            console.error('Hot reload failed:', error);
        }
    }

    // Hot reload: refresh active section periodically.
    setInterval(() => {
        hotReloadCurrentSectionData();
    }, 15000);

    // Event-driven hot reload: refresh right after create/edit/delete success.
    window.AppCommon.onDataMutated(() => {
        hotReloadCurrentSectionData();
    }, 250);
