// script.js - Handles login and dashboard functionality for the Journal App

// Check if the current page is the login page by verifying if the login form exists
if (document.getElementById('loginForm')) {
    // Get references to the login form and error message elements
    const loginForm = document.getElementById('loginForm');
    const errorMessage = document.getElementById('errorMessage');

    // Add event listener for form submission to handle login
    loginForm.addEventListener('submit', async function(e) {
        // Prevent the default form submission behavior
        e.preventDefault();
        // Retrieve the entered username and password values
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        // Send login request to server
        try {
            const response = await fetch('/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await response.json();
            if (data.success) {
                // Redirect to the dashboard page
                window.location.href = '/dashboard';
            } else {
                // Display error message for invalid credentials
                errorMessage.style.display = 'block';
            }
        } catch (error) {
            console.error('Login error:', error);
            errorMessage.style.display = 'block';
        }
    });
}

// Check if the current page is the dashboard page
if (window.location.pathname.includes('dashboard')) {
    // Get references to the entry form, entries display div, and logout button
    const entryForm = document.getElementById('entryForm');
    const entriesDiv = document.getElementById('entries');
    const logoutBtn = document.getElementById('logoutBtn');

    // Function to load and display journal entries from server
    async function loadEntries() {
        try {
            const response = await fetch('/entries');
            if (response.ok) {
                const entries = await response.json();
                // Clear the entries display area
                entriesDiv.innerHTML = '';
                // Iterate through each entry and create HTML elements to display them
                entries.forEach((entry) => {
                    const entryDiv = document.createElement('div');
                    entryDiv.className = 'entry';
                    entryDiv.innerHTML = `
                        <h3>${entry.title}</h3>
                        <p>${entry.content}</p>
                        <small>${new Date(entry.date).toLocaleString()}</small>
                    `;
                    entriesDiv.appendChild(entryDiv);
                });
            } else if (response.status === 401) {
                // Not logged in, redirect to login
                window.location.href = '/';
            }
        } catch (error) {
            console.error('Load entries error:', error);
        }
    }

    // Add event listener for the entry form submission to add new journal entries
    entryForm.addEventListener('submit', async function(e) {
        // Prevent default form submission
        e.preventDefault();
        // Get the title and content from the form inputs
        const title = document.getElementById('title').value;
        const content = document.getElementById('content').value;

        // Send add entry request to server
        try {
            const response = await fetch('/entries', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title, content })
            });
            if (response.ok) {
                // Reload and display the entries
                loadEntries();
                // Reset the form fields
                entryForm.reset();
            }
        } catch (error) {
            console.error('Add entry error:', error);
        }
    });

    // Add event listener for the logout button to handle user logout
    logoutBtn.addEventListener('click', async function() {
        // Send logout request to server
        try {
            await fetch('/logout', { method: 'POST' });
        } catch (error) {
            console.error('Logout error:', error);
        }
        // Redirect back to the login page
        window.location.href = '/';
    });

    // Load and display entries when the page loads
    loadEntries();
}
