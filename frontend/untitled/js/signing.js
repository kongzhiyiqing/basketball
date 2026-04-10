    document.addEventListener('DOMContentLoaded', function() {
        // Get pre-filled data from sessionStorage
        const preUsername = sessionStorage.getItem('preSignupUsername');
        const preEmail = sessionStorage.getItem('preSignupEmail');
        
        // If there is pre-filled data, fill in the corresponding input boxes
        if (preUsername) {
            document.getElementById('username').value = preUsername;
            // Clear data in sessionStorage
            sessionStorage.removeItem('preSignupUsername');
        }
        if (preEmail) {
            document.getElementById('email').value = preEmail;
            // Clear data in sessionStorage
            sessionStorage.removeItem('preSignupEmail');
        }
        
        // Get elements
        const signupForm = document.getElementById('signupForm');
        const progressBar = document.getElementById('progressBar');
        const steps = document.querySelectorAll('.step');
        const formSteps = document.querySelectorAll('.form-step');
        const successMessage = document.getElementById('successMessage');
        const progressContainer = document.getElementById('progressContainer');

        // Navigation buttons
        const nextToStep2 = document.getElementById('nextToStep2');
        const prevToStep1 = document.getElementById('prevToStep1');
        const nextToStep3 = document.getElementById('nextToStep3');
        const prevToStep2 = document.getElementById('prevToStep2');
        const nextToStep4 = document.getElementById('nextToStep4');
        const prevToStep3 = document.getElementById('prevToStep3');
        const nextToStep5 = document.getElementById('nextToStep5');
        const prevToStep4 = document.getElementById('prevToStep4');
        const submitBtn = document.getElementById('submitBtn');

        // Form inputs - Step 1
        const username = document.getElementById('username');
        const email = document.getElementById('email');
        const phone = document.getElementById('phone');
        const position = document.getElementById('position');

        // Conditional sections
        const playerBasicSection = document.getElementById('playerBasicSection');
        const coachSection = document.getElementById('coachSection');
        const playerContactSection = document.getElementById('playerContactSection');
        const youthContactSection = document.getElementById('youthContactSection');
        const playerMedicalSection = document.getElementById('playerMedicalSection');
        const youthMedicalSection = document.getElementById('youthMedicalSection');

        // Current step
        let currentStep = 1;

        // Check if position requires all steps
        function isFullStepsRequired() {
            const selectedPosition = position.value;
            return selectedPosition === 'Player member' || selectedPosition === 'Youth Player Member';
        }

        // Get the total number of steps based on position
        function getTotalSteps() {
            return isFullStepsRequired() ? 5 : 3;
        }

        // Get the actual step number to display
        function getDisplayStep(actualStep) {
            if (!isFullStepsRequired() && actualStep === 5) {
                return 3;
            }
            return isFullStepsRequired() ? actualStep : (actualStep <= 2 ? actualStep : 3);
        }

        // Get the next step based on current step and position
        function getNextStep(currentStep) {
            if (!isFullStepsRequired() && currentStep === 2) {
                return 5; // Skip to password step
            }
            return currentStep + 1;
        }

        // Get the previous step based on current step and position
        function getPrevStep(currentStep) {
            if (!isFullStepsRequired() && currentStep === 5) {
                return 2; // Go back to basic details
            }
            return currentStep - 1;
        }

        // Create or update connecting lines between steps
        function updateConnectingLines() {
            // Remove any existing connectors
            document.querySelectorAll('.step-connector').forEach(connector => connector.remove());

            // Get visible steps
            const visibleSteps = document.querySelectorAll('.step.visible');

            // Create connecting lines between visible steps
            for (let i = 0; i < visibleSteps.length - 1; i++) {
                const currentStep = visibleSteps[i];
                const nextStep = visibleSteps[i + 1];

                // Calculate positions
                const currentRect = currentStep.getBoundingClientRect();
                const nextRect = nextStep.getBoundingClientRect();
                const containerRect = progressContainer.getBoundingClientRect();

                // Create connector
                const connector = document.createElement('div');
                connector.className = 'step-connector';

                // Position connector
                const left = currentRect.left - containerRect.left + currentRect.width / 2;
                const right = nextRect.left - containerRect.left + nextRect.width / 2;

                connector.style.left = left + 'px';
                connector.style.width = (right - left) + 'px';

                // Add to container
                progressContainer.appendChild(connector);
            }
        }

        // Update progress bar width
        function updateProgressBarWidth() {
            const visibleSteps = document.querySelectorAll('.step.visible');
            if (visibleSteps.length < 2) return;

            const firstStep = visibleSteps[0];
            const lastStep = visibleSteps[visibleSteps.length - 1];

            const firstRect = firstStep.getBoundingClientRect();
            const lastRect = lastStep.getBoundingClientRect();
            const containerRect = progressContainer.getBoundingClientRect();

            const totalWidth = lastRect.left - firstRect.left + lastRect.width / 2 - firstRect.width / 2;
            const startPoint = firstRect.left - containerRect.left + firstRect.width / 2;

            progressBar.style.left = startPoint + 'px';

            // Calculate progress based on current step
            const totalSteps = getTotalSteps();
            const stepProgress = (currentStep - 1) / (totalSteps - 1);
            progressBar.style.width = (totalWidth * stepProgress) + 'px';
        }

        // Update progress bar and step visibility
        function updateProgressBar() {
            // Reset all steps
            steps.forEach(step => {
                step.classList.remove('visible', 'active', 'completed');
                step.style.display = 'none';
            });

            // Determine which steps to show based on position
            const stepsToShow = isFullStepsRequired() ? [1, 2, 3, 4, 5] : [1, 2, 5];

            // Update steps visibility and status
            stepsToShow.forEach((stepNum, index) => {
                const stepElement = document.querySelector(`.step[data-step="${stepNum}"]`);
                if (stepElement) {
                    // Make step visible
                    stepElement.classList.add('visible');
                    stepElement.style.display = 'flex';

                    // Update display number
                    stepElement.textContent = index + 1;
                    stepElement.dataset.displayStep = index + 1;

                    // Update active/completed status
                    if (stepNum < currentStep) {
                        stepElement.classList.add('completed');
                    } else if (stepNum === currentStep) {
                        stepElement.classList.add('active');
                    }
                }
            });

            // Create connecting lines
            updateConnectingLines();

            // Update progress bar width
            updateProgressBarWidth();

            // Adjust the progress container to only show visible steps
            const visibleSteps = document.querySelectorAll('.step.visible');
            if (visibleSteps.length > 0) {
                progressContainer.style.justifyContent = visibleSteps.length <= 3 ? 'space-around' : 'space-between';
            }
        }

        // Navigate to step
        function goToStep(step) {
            // Remove active class from all steps
            formSteps.forEach(formStep => {
                formStep.classList.remove('active', 'fade-in', 'fade-out');
            });

            // Add active class to current step
            const targetStep = document.getElementById('step' + step);
            targetStep.classList.add('active', 'fade-in');

            // Update current step
            currentStep = step;

            // Update progress bar
            updateProgressBar();

            // Check button states for the current step
            checkButtonStates();

            // Update conditional sections
            updateConditionalSections();

            // Update button text based on position
            updateButtonText();
        }

        // Update button text based on position and current step
        function updateButtonText() {
            if (!isFullStepsRequired()) {
                if (currentStep === 2) {
                    nextToStep3.textContent = 'Next';
                }

                if (currentStep === 5) {
                    prevToStep4.textContent = 'Previous';
                }
            }
        }

        // Update conditional sections based on position
        function updateConditionalSections() {
            const selectedPosition = position.value;

            // Hide all conditional sections first
            playerBasicSection.classList.remove('visible');
            coachSection.classList.remove('visible');
            playerContactSection.classList.remove('visible');
            youthContactSection.classList.remove('visible');
            playerMedicalSection.classList.remove('visible');
            youthMedicalSection.classList.remove('visible');

            // Disable all form controls in hidden sections
            document.querySelectorAll('.conditional-section:not(.visible) select, .conditional-section:not(.visible) input').forEach(element => {
                element.disabled = true;
            });

            // Show relevant sections based on position and current step
            if (selectedPosition === 'Player member') {
                if (currentStep >= 2) {
                    playerBasicSection.classList.add('visible');
                    enableFormControls(playerBasicSection);
                }
                if (currentStep >= 3) {
                    playerContactSection.classList.add('visible');
                    enableFormControls(playerContactSection);
                }
                if (currentStep >= 4) {
                    playerMedicalSection.classList.add('visible');
                    enableFormControls(playerMedicalSection);
                }
            } else if (selectedPosition === 'Youth Player Member') {
                if (currentStep >= 2) {
                    playerBasicSection.classList.add('visible');
                    enableFormControls(playerBasicSection);
                }
                if (currentStep >= 3) {
                    youthContactSection.classList.add('visible');
                    enableFormControls(youthContactSection);
                }
                if (currentStep >= 4) {
                    youthMedicalSection.classList.add('visible');
                    enableFormControls(youthMedicalSection);
                }
            } else if (selectedPosition === 'Coach') {
                if (currentStep >= 2) {
                    coachSection.classList.add('visible');
                    enableFormControls(coachSection);
                }
            }
        }

        // Enable form controls in a section
        function enableFormControls(section) {
            section.querySelectorAll('select, input').forEach(element => {
                element.disabled = false;
            });
        }

        // Check if step 1 is valid
        function isStep1Valid() {
            return username.value.trim() !== '' &&
                email.value.trim() !== '' &&
                phone.value.trim() !== '' &&
                /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value);
        }

        // Check if step 2 is valid
        function isStep2Valid() {
            // Basic fields validation
            if (document.getElementById('birthdate').value === '' ||
                document.getElementById('postalCode').value.trim() === '' ||
                document.getElementById('address').value.trim() === '') {
                return false;
            }

            // Position-specific validation
            const selectedPosition = position.value;

            if (selectedPosition === 'Player member' || selectedPosition === 'Youth Player Member') {
                // Validate player basic fields
                if (document.getElementById('playerName').value.trim() === '' ||
                    // document.getElementById('sruNumber').value.trim() === '' ||
                    document.getElementById('playerImage').value.trim() === '') {
                    return false;
                }
            } else if (selectedPosition === 'Coach') {
                // Validate coach fields
                if (document.getElementById('coachName').value.trim() === '' ||
                    !document.getElementById('photoUrl').value.trim() ||
                    !document.getElementById('coachTeamId').value) {
                    return false;
                }
            }

            return true;
        }

        // Check if step 3 is valid
        function isStep3Valid() {
            const selectedPosition = position.value;

            if (selectedPosition === 'Player member' && playerContactSection.classList.contains('visible')) {
                const teamId = document.getElementById('teamId');
                const emergencyContact = document.getElementById('emergencyContact');
                const emergencyPhone = document.getElementById('emergencyPhone');

                if (!teamId.value ||
                    !emergencyContact.value.trim() ||
                    !emergencyPhone.value.trim()) {
                    return false;
                }
            } else if (selectedPosition === 'Youth Player Member' && youthContactSection.classList.contains('visible')) {
                const youthTeamId = document.getElementById('youthTeamId');
                const requiredFields = [
                    'guardian1Name',
                    'guardian1Relation',
                    'guardian1Phone',
                    'guardian1Address',
                    'guardian2Name',
                    'guardian2Relation',
                    'guardian2Phone',
                    'guardian2Address'
                ];

                if (!youthTeamId.value) return false;

                for (const fieldId of requiredFields) {
                    const field = document.getElementById(fieldId);
                    if (!field.value.trim()) return false;
                }
            }

            return true;
        }

        // Check if step 4 is valid
        function isStep4Valid() {
            const selectedPosition = position.value;

            if (selectedPosition === 'Player member') {
                // Validate player medical fields
                if (document.getElementById('doctorName').value.trim() === '' ||
                    document.getElementById('doctorAddress').value.trim() === '' ||
                    document.getElementById('doctorPhone').value.trim() === '' ||
                    document.getElementById('playerPosition').value === '') {
                    return false;
                }
            } else if (selectedPosition === 'Youth Player Member') {
                // Validate youth medical fields
                if (document.getElementById('youthDoctorName').value.trim() === '' ||
                    document.getElementById('youthDoctorAddress').value.trim() === '' ||
                    document.getElementById('youthDoctorPhone').value.trim() === '' ||
                    document.getElementById('youthPlayerPosition').value === '') {
                    return false;
                }
            } else {
                // These positions don't need medical info validation in step 4
                return true;
            }

            return true;
        }

        // Check if step 5 is valid
        function isStep5Valid() {
            const password = document.getElementById('password');
            const confirmPassword = document.getElementById('confirmPassword');

            if (password.value === '' || confirmPassword.value === '') return false;
            return password.value === confirmPassword.value;
        }

        // Check button states based on current step
        function checkButtonStates() {
            switch(currentStep) {
                case 1:
                    nextToStep2.disabled = !isStep1Valid();
                    break;
                case 2:
                    nextToStep3.disabled = !isStep2Valid();
                    break;
                case 3:
                    nextToStep4.disabled = !isStep3Valid();
                    break;
                case 4:
                    nextToStep5.disabled = !isStep4Valid();
                    break;
                case 5:
                    submitBtn.disabled = !isStep5Valid();
                    break;
            }
        }

        // Add input event listeners to form fields - Step 1
        username.addEventListener('input', checkButtonStates);
        email.addEventListener('input', checkButtonStates);
        phone.addEventListener('input', checkButtonStates);
        position.addEventListener('change', function() {
            updateProgressBar();
            updateConditionalSections();
            checkButtonStates();
        });

        // Add input event listeners to all form fields
        document.querySelectorAll('.form-input, .form-select, textarea').forEach(element => {
            element.addEventListener('input', checkButtonStates);
            element.addEventListener('change', checkButtonStates);
        });

        // Add specific event listeners for team selection
        document.getElementById('teamId').addEventListener('change', checkButtonStates);
        document.getElementById('youthTeamId').addEventListener('change', checkButtonStates);
        document.getElementById('coachTeamId').addEventListener('change', checkButtonStates);

        // Event listeners for navigation
        nextToStep2.addEventListener('click', function() {
            if (isStep1Valid()) {
                goToStep(2);
            }
        });

        prevToStep1.addEventListener('click', function() {
            goToStep(1);
        });

        nextToStep3.addEventListener('click', function() {
            if (isStep2Valid()) {
                goToStep(getNextStep(2));
            }
        });

        prevToStep2.addEventListener('click', function() {
            goToStep(2);
        });

        nextToStep4.addEventListener('click', function() {
            if (isStep3Valid()) {
                goToStep(4);
            }
        });

        prevToStep3.addEventListener('click', function() {
            goToStep(3);
        });

        nextToStep5.addEventListener('click', function() {
            if (isStep4Valid()) {
                goToStep(5);
            }
        });

        prevToStep4.addEventListener('click', function() {
            goToStep(getPrevStep(5));
        });

        // Handle window resize to update connecting lines
        window.addEventListener('resize', function() {
            updateConnectingLines();
            updateProgressBarWidth();
        });

        // Form submission
        signupForm.addEventListener('submit', async function(e) {
            e.preventDefault();

            if (isStep5Valid()) {
                try {

                    const registerData = {
                        username: username.value,
                        password: document.getElementById('password').value,
                        email: email.value,
                        phone: phone.value,
                        address: document.getElementById('address').value,
                        dateOfBirth: document.getElementById('birthdate').value,
                        role: position.value === 'Non-player member' ? 'NON_PLAYER' :
                              position.value === 'Coach' ? 'COACH' :
                              position.value === 'Player member' ? 'PLAYER' :
                              position.value === 'Youth Player Member' ? 'YOUTH_PLAYER' :
                              'CHAIRMAN_ASSISTANT'
                    };

                    // Add additional information based on role
                    if (position.value === 'Coach') {
                        registerData.coach = {
                            coachName: document.getElementById('coachName').value,
                            photoUrl: document.getElementById('photoUrl').value,
                            teamId: parseInt(document.getElementById('coachTeamId').value)
                        };
                    } else if (position.value === 'Player member') {
                        registerData.player = {
                            playerName: document.getElementById('playerName').value,
                            playerImage: document.getElementById('playerImage').value,
                            immediateRelative: document.getElementById('emergencyContact').value,
                            immediateRelativePhone: document.getElementById('emergencyPhone').value,
                            doctorName: document.getElementById('doctorName').value,
                            doctorAddress: document.getElementById('doctorAddress').value,
                            doctorPhone: document.getElementById('doctorPhone').value,
                            position: document.getElementById('playerPosition').value,
                            medicalHistory: document.getElementById('healthIssues').value,
                            teamId: parseInt(document.getElementById('teamId').value)
                        };
                    } else if (position.value === 'Youth Player Member') {
                        registerData.player = {
                            playerName: document.getElementById('playerName').value,
                            playerImage: document.getElementById('playerImage').value,
                            immediateRelative: document.getElementById('guardian1Name').value,
                            immediateRelativePhone: document.getElementById('guardian1Phone').value,
                            doctorName: document.getElementById('youthDoctorName').value,
                            doctorAddress: document.getElementById('youthDoctorAddress').value,
                            doctorPhone: document.getElementById('youthDoctorPhone').value,
                            position: document.getElementById('youthPlayerPosition').value,
                            medicalHistory: document.getElementById('youthHealthIssues').value,
                            teamId: parseInt(document.getElementById('youthTeamId').value)
                        };
                        registerData.youthPlayer = {
                            firstGuardianRelationship: document.getElementById('guardian1Relation').value,
                            firstGuardianAddress: document.getElementById('guardian1Address').value,
                            secondGuardianName: document.getElementById('guardian2Name').value,
                            secondGuardianRelationship: document.getElementById('guardian2Relation').value,
                            secondGuardianAddress: document.getElementById('guardian2Address').value,
                            secondGuardianPhone: document.getElementById('guardian2Phone').value
                        };
                    }

                    // Send registration request
                    const response = await fetch('http://localhost:8080/api/user/register', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify(registerData)
                    });

                    const data = await response.json();

                    if (data.code === 200) {
                        // Registration successful
                        signupForm.style.display = 'none';
                        document.querySelector('.progress-container').style.display = 'none';
                        successMessage.style.display = 'block';
                        document.querySelector('.login-link').style.display = 'none';
                    } else {
                        // Registration failed
                        alert('Registration failed: ' + (data.message || data.msg || 'Unknown error'));
                    }
                } catch (error) {
                    console.error('Error:', error);
                    alert('Registration failed, please try again later');
                }
            }
        });

        // Initialize progress bar, conditional sections and button states
        updateProgressBar();
        updateConditionalSections();
        checkButtonStates();
    });
