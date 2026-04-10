    document.addEventListener('DOMContentLoaded', function() {
        const loginForm = document.querySelector('form');
        const successModal = document.getElementById('successModal');
        const modalOverlay = document.getElementById('modalOverlay');
        const countdownSpan = document.getElementById('countdown');

        // Get the source page URL
        const sourceUrl = document.referrer || 'index.html';
        
        function returnToSource() {
            if (sourceUrl.includes('Login.html') || sourceUrl.includes('signing.html')) {
                window.location.href = 'index.html';
            } else {
                window.location.href = sourceUrl;
            }
        }
        
        function showSuccessModal() {
            successModal.classList.add('show');
            modalOverlay.classList.add('show');
            let countdown = 3;
            let timer;
            
            timer = setInterval(() => {
                countdown--;
                countdownSpan.textContent = countdown;
                
                if (countdown <= 0) {
                    clearInterval(timer);
                    returnToSource();
                }
            }, 1000);
            
            // Store timer to clear it when manually clicked
            successModal.dataset.timer = timer;
        }
        
        // Update click event handler
        window.returnToSource = function() {
            // Clear countdown
            const timer = successModal.dataset.timer;
            if (timer) {
                clearInterval(timer);
            }
            returnToSource();
        };
        
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();

            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            const remember = document.getElementById('remember').checked;

            try {
                const response = await fetch('http://localhost:8080/api/user/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        username: username,
                        password: password
                    })
                });

                const data = await response.json();

                if (data.code === 200) {
                    // Login successful, save token, username, and role information
                    const { token, roleId } = data.data;
                    
                    localStorage.setItem('token', token);
                    localStorage.setItem('username', username);
                    localStorage.setItem('roleId', String(roleId ?? ''));
                    localStorage.removeItem('roleName');
                    
                    if (remember) {
                        localStorage.setItem('rememberusername', username);
                    } else {
                        localStorage.removeItem('rememberusername');
                    }

                    // Show success modal and redirect after delay
                    showSuccessModal();
                } else {
                    // Login failed
                    alert('Login failed: ' + data.message);
                }
            } catch (error) {
                console.error('Error:', error);
                alert('Login failed, please try again later');
            }
        });

        // Check if there is a saved username
        const savedUsername = localStorage.getItem('rememberusername');
        if (savedUsername) {
            document.getElementById('username').value = savedUsername;
            document.getElementById('remember').checked = true;
        }
    });
