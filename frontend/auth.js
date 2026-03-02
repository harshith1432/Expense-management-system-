const API_BASE_URL = '/api';

function toggleAuthMode() {
    const loginBox = document.getElementById('login-box');
    const signupBox = document.getElementById('signup-box');

    if (loginBox.style.display === 'none') {
        loginBox.style.display = 'block';
        signupBox.style.display = 'none';
        document.title = 'SmartSense AI - Sign In';
    } else {
        loginBox.style.display = 'none';
        signupBox.style.display = 'block';
        document.title = 'SmartSense AI - Sign Up';
    }
}

document.addEventListener('DOMContentLoaded', () => {

    const loginBtn = document.getElementById('login-btn');
    const signupBtn = document.getElementById('signup-btn');

    if (loginBtn) {
        loginBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;

            try {
                // OAuth2 form data requires specific format
                const formData = new URLSearchParams();
                formData.append('username', email); // OAuth2 expects 'username' instead of 'email'
                formData.append('password', password);

                const response = await fetch(`${API_BASE_URL}/auth/login`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                    },
                    body: formData.toString()
                });

                if (response.ok) {
                    const data = await response.json();
                    localStorage.setItem('token', data.access_token);
                    if (data.user && data.user.name) {
                        localStorage.setItem('user_name', data.user.name);
                    }

                    // Fetch users organizations to save the current Org ID
                    fetchOrganizations(data.access_token);
                } else {
                    document.getElementById('login-error').style.display = 'block';
                }
            } catch (err) {
                document.getElementById('login-error').innerText = 'Server error. Please try again.';
                document.getElementById('login-error').style.display = 'block';
            }
        });
    }

    if (signupBtn) {
        signupBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            const name = document.getElementById('signup-name').value;
            const email = document.getElementById('signup-email').value;
            const password = document.getElementById('signup-password').value;
            const orgName = document.getElementById('signup-org').value;

            try {
                // 1. Register User
                const regRes = await fetch(`${API_BASE_URL}/auth/register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, password, role: 'Owner' })
                });

                if (!regRes.ok) {
                    throw new Error('Registration failed (Email might be in use)');
                }

                // 2. Login to get token
                const formData = new URLSearchParams();
                formData.append('username', email);
                formData.append('password', password);

                const loginRes = await fetch(`${API_BASE_URL}/auth/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: formData.toString()
                });

                const loginData = await loginRes.json();
                const token = loginData.access_token;
                localStorage.setItem('token', token);

                // 3. Create Organization
                const orgRes = await fetch(`${API_BASE_URL}/orgs`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        name: orgName,
                        industry_type: 'Unknown',
                        currency: 'INR'
                    })
                });

                const orgData = await orgRes.json();
                localStorage.setItem('org_id', orgData.id);
                localStorage.setItem('org_name', orgData.name);
                localStorage.setItem('user_name', name);

                window.location.href = 'index.html';

            } catch (err) {
                document.getElementById('signup-error').innerText = err.message;
                document.getElementById('signup-error').style.display = 'block';
            }
        });
    }
});

async function fetchOrganizations(token) {
    try {
        const response = await fetch(`${API_BASE_URL}/orgs`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        if (response.ok) {
            const orgs = await response.json();
            if (orgs.length > 0) {
                localStorage.setItem('org_id', orgs[0].id);
                localStorage.setItem('org_name', orgs[0].name);
            }
            window.location.href = 'index.html';
        }
    } catch (e) {
        console.error("Failed to load organizations", e);
        window.location.href = 'index.html';
    }
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('org_id');
    localStorage.removeItem('org_name');
    localStorage.removeItem('user_name');
    window.location.href = 'login.html';
}
