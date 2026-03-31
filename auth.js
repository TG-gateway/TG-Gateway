document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const loginMessage = document.getElementById('login-message');
    const regMessage = document.getElementById('reg-message');

    const handleMessage = (element, text, type) => {
        element.textContent = text;
        element.className = `message-box ${type}`;
        element.style.display = 'block';
    };

    // --- REGISTRATION ---
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('reg-username').value;
        const password = document.getElementById('reg-password').value;
        const confirmPassword = document.getElementById('reg-confirm-password').value;

        if (password !== confirmPassword) {
            return handleMessage(regMessage, 'Passwords do not match.', 'error');
        }

        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (response.ok) {
                handleMessage(regMessage, 'Registration successful! You can now login.', 'success');
                registerForm.reset();
                setTimeout(() => toggleAuth('login'), 2000);
            } else {
                handleMessage(regMessage, data.error || 'Registration failed', 'error');
            }
        } catch (err) {
            handleMessage(regMessage, 'Server communication error', 'error');
        }
    });

    // --- LOGIN ---
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;

        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });

            const data = await response.json();

            if (response.ok) {
                handleMessage(loginMessage, 'Login successful! Redirecting...', 'success');
                
                // Store state
                localStorage.setItem('tg_token', data.token);
                localStorage.setItem('tg_user', JSON.stringify(data.user));

                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1000);
            } else {
                handleMessage(loginMessage, data.error || 'Invalid credentials', 'error');
            }
        } catch (err) {
            handleMessage(loginMessage, 'Server communication error', 'error');
        }
    });

    // Handle Auth toggle from registration callback
    window.toggleAuth = (type) => {
        const loginSection = document.getElementById('login-form');
        const registerSection = document.getElementById('register-form');
        if (type === 'register') {
            loginSection.style.display = 'none';
            registerSection.style.display = 'block';
            document.title = 'Register - TG Gateway';
        } else {
            loginSection.style.display = 'block';
            registerSection.style.display = 'none';
            document.title = 'Login - TG Gateway';
        }
    };
});
