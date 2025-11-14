// API Base URL
const API_URL = '/api';

// Debug mode - set to false in production
const DEBUG = true;

function debugLog(message, data) {
    if (DEBUG) {
        console.log(`[DEBUG] ${message}`, data || '');
    }
}

// DOM Elements
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const searchResults = document.getElementById('searchResults');
const diseasesList = document.getElementById('diseasesList');
const modal = document.getElementById('diseaseModal');
const closeModal = document.querySelector('.close');
const diseaseDetails = document.getElementById('diseaseDetails');
// NEW: Auth & History elements
const authStatus = document.getElementById('authStatus');
const showLoginBtn = document.getElementById('showLoginBtn');
const showSignupBtn = document.getElementById('showSignupBtn');
const logoutBtn = document.getElementById('logoutBtn');
const historyBtn = document.getElementById('historyBtn');
const authForms = document.getElementById('authForms');
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const loginError = document.getElementById('loginError');
const signupError = document.getElementById('signupError');
const historyModal = document.getElementById('historyModal');
const historyList = document.getElementById('historyList');
// NEW: Reminder elements
const startReminderBtn = document.getElementById('startReminderBtn');
const stopReminderBtn = document.getElementById('stopReminderBtn');
const reminderStatus = document.getElementById('reminderStatus');
const tipToast = document.getElementById('tipToast');
const tipMessage = document.getElementById('tipMessage');
const tipDoneBtn = document.getElementById('tipDoneBtn');
const tipSnoozeBtn = document.getElementById('tipSnoozeBtn');

// Event Listeners
searchBtn.addEventListener('click', performSearch);
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') performSearch();
});
closeModal.addEventListener('click', () => modal.classList.remove('active'));
window.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('active');
    if (e.target === historyModal) historyModal.classList.remove('active');
});

// NEW: Close buttons support for both modals
document.querySelectorAll('.close').forEach(btn => {
    btn.addEventListener('click', () => {
        modal.classList.remove('active');
        historyModal.classList.remove('active');
    });
});

// NEW: Reminder tips and scheduler
const HEALTH_TIPS = [
    'Drink a glass of water',
    'Take your medicine if it is time',
    'Stand up and stretch for 2 minutes',
    'Check posture and relax shoulders',
    'Take a short walk and breathe deeply'
];

let reminderIntervalId = null;
let snoozeTimeoutId = null;

function pickTip() {
    const i = Math.floor(Math.random() * HEALTH_TIPS.length);
    return HEALTH_TIPS[i];
}

function showToast(message) {
    tipMessage.textContent = message;
    tipToast.style.display = 'block';
}

function hideToast() {
    tipToast.style.display = 'none';
}

function showNotification(message) {
    if ('Notification' in window) {
        if (Notification.permission === 'granted') {
            new Notification(message);
            return;
        }
        if (Notification.permission !== 'denied') {
            Notification.requestPermission().then((perm) => {
                if (perm === 'granted') new Notification(message);
                else showToast(message);
            });
            return;
        }
    }
    showToast(message);
}

function startHealthReminders() {
    if (reminderIntervalId) return;
    reminderStatus.textContent = 'Reminders on';
    startReminderBtn.style.display = 'none';
    stopReminderBtn.style.display = 'inline-block';
    showNotification(pickTip());
    reminderIntervalId = setInterval(() => {
        showNotification(pickTip());
    }, 5 * 60 * 1000);
}

function stopHealthReminders() {
    if (reminderIntervalId) {
        clearInterval(reminderIntervalId);
        reminderIntervalId = null;
    }
    if (snoozeTimeoutId) {
        clearTimeout(snoozeTimeoutId);
        snoozeTimeoutId = null;
    }
    hideToast();
    reminderStatus.textContent = 'Reminders off';
    startReminderBtn.style.display = 'inline-block';
    stopReminderBtn.style.display = 'none';
}

startReminderBtn.addEventListener('click', startHealthReminders);
stopReminderBtn.addEventListener('click', stopHealthReminders);
tipDoneBtn.addEventListener('click', stopHealthReminders);
tipSnoozeBtn.addEventListener('click', () => {
    hideToast();
    if (snoozeTimeoutId) clearTimeout(snoozeTimeoutId);
    snoozeTimeoutId = setTimeout(() => {
        showNotification(pickTip());
    }, 5 * 60 * 1000);
});

// NEW: Auth state helpers
function getToken() {
    return localStorage.getItem('token');
}
function setToken(t) {
    localStorage.setItem('token', t);
    updateAuthUI();
}
function clearToken() {
    localStorage.removeItem('token');
    updateAuthUI();
}
function updateAuthUI() {
    const token = getToken();
    if (token) {
        authStatus.textContent = 'Logged in';
        logoutBtn.style.display = 'inline-block';
        historyBtn.style.display = 'inline-block';
    } else {
        authStatus.textContent = 'Not logged in';
        logoutBtn.style.display = 'none';
        historyBtn.style.display = 'none';
    }
}

// NEW: API fetch wrapper that attaches Authorization header when available
async function apiFetch(path, options = {}) {
    const token = getToken();
    const headers = Object.assign({}, options.headers || {}, { 'Content-Type': 'application/json' });
    if (token) headers['Authorization'] = `Bearer ${token}`;
    const resp = await fetch(`${API_URL}${path}`, Object.assign({}, options, { headers }));
    return resp;
}

// NEW: Auth UI handlers
showLoginBtn.addEventListener('click', () => {
    authForms.style.display = 'grid';
});
showSignupBtn.addEventListener('click', () => {
    authForms.style.display = 'grid';
});
logoutBtn.addEventListener('click', () => {
    clearToken();
});
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.textContent = '';
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    try {
        const resp = await apiFetch('/login', { method: 'POST', body: JSON.stringify({ email, password }) });
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Login failed');
        setToken(data.token);
        authForms.style.display = 'none';
    } catch (err) {
        loginError.textContent = err.message;
    }
});
signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    signupError.textContent = '';
    const username = document.getElementById('signupUsername').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value.trim();
    try {
        const resp = await apiFetch('/signup', { method: 'POST', body: JSON.stringify({ username, email, password }) });
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Signup failed');
        alert('Signup successful. You can now log in.');
        authForms.style.display = 'none';
    } catch (err) {
        signupError.textContent = err.message;
    }
});
historyBtn.addEventListener('click', async () => {
    try {
        historyList.innerHTML = '<div class="loading">Loading history...</div>';
        const resp = await apiFetch('/user/history');
        if (resp.status === 401) {
            historyList.innerHTML = '<div class="error">Please log in to view your history.</div>';
            authForms.style.display = 'grid';
            historyModal.classList.add('active');
            return;
        }
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Failed to fetch history');
        if (!Array.isArray(data) || data.length === 0) {
            historyList.innerHTML = '<div class="empty-state"><h3>No history yet</h3></div>';
        } else {
            const items = data.map(h => `<div class="item-card"><p>${h.query}</p><p style="font-size:0.9em;color:#666;">${new Date(h.created_at).toLocaleString()}</p></div>`).join('');
            historyList.innerHTML = `<div class="detail-section"><h3>🕘 Search History</h3><div class="items-list">${items}</div></div>`;
        }
        historyModal.classList.add('active');
    } catch (err) {
        historyList.innerHTML = `<div class="error">${err.message}</div>`;
        historyModal.classList.add('active');
    }
});

// Initialize - Load all diseases
loadAllDiseases();

// Functions

/**
 * Executes the search query. If exactly one result is returned, it automatically
 * triggers the full disease detail modal.
 */
async function performSearch() {
    const query = searchInput.value.trim();

    if (!query) {
        alert('Please enter a search term');
        return;
    }

    searchResults.innerHTML = '<div class="loading">Searching...</div>';
    searchResults.classList.add('active');

    try {
        // Step 1: Search the API for matching diseases
        const response = await apiFetch(`/search?q=${encodeURIComponent(query)}`);
        const data = await response.json();

        if (!Array.isArray(data)) {
            console.error('API /search did not return an array:', data);
            throw new Error('Invalid search response from API.');
        }

        if (data.length === 0) {
            // No results found
            searchResults.innerHTML = `
                <div class="empty-state">
                    <h3>No results found</h3>
                    <p>Try searching with different keywords</p>
                </div>
            `;
        } else if (data.length === 1) {
            // ✅ CHANGE: If exactly one result (e.g., 'Acne'), show full details immediately.
            const diseaseId = data[0].id;

            // Clear the search results area and remove the active class
            searchResults.innerHTML = '';
            searchResults.classList.remove('active');

            // Call the function that fetches and displays all details (Symptoms, Remedies, etc.)
            await showDiseaseDetails(diseaseId);

        } else {
            // Multiple results found (e.g., 'fever'), display clickable cards.
            displaySearchResults(data);
        }
    } catch (error) {
        console.error('Search error:', error);
        searchResults.innerHTML = '<div class="error">Search failed. Please try again.</div>';
    }
}

/**
 * Displays multiple search results as clickable cards.
 */
function displaySearchResults(diseases) {
    searchResults.innerHTML = '<h3 style="margin-bottom: 15px; color: #667eea;">Search Results:</h3>';

    const resultsContainer = document.createElement('div');
    resultsContainer.className = 'diseases-grid';

    diseases.forEach(disease => {
        const card = createDiseaseCard(disease);
        resultsContainer.appendChild(card);
    });

    searchResults.appendChild(resultsContainer);
    searchResults.classList.add('active');
}

/**
 * Loads and displays all diseases on the main page.
 */
async function loadAllDiseases() {
    diseasesList.innerHTML = '<div class="loading">Loading diseases...</div>';

    try {
        const response = await apiFetch('/diseases');
        const data = await response.json();

        diseasesList.innerHTML = '';

        data.forEach(disease => {
            const card = createDiseaseCard(disease);
            diseasesList.appendChild(card);
        });
    } catch (error) {
        console.error('Load error:', error);
        diseasesList.innerHTML = '<div class="error">Failed to load diseases.</div>';
    }
}

/**
 * Creates the HTML card element for a disease.
 */
function createDiseaseCard(disease) {
    const card = document.createElement('div');
    card.className = 'disease-card';
    card.onclick = () => showDiseaseDetails(disease.id);

    const severityClass = `severity-${disease.severity.toLowerCase()}`;

    card.innerHTML = `
        <h3>${disease.name}</h3>
        <p>${disease.description}</p>
        <span class="severity-badge ${severityClass}">${disease.severity}</span>
    `;

    return card;
}

/**
 * Fetches comprehensive details for a single disease and opens the modal.
 */
async function showDiseaseDetails(diseaseId) {
    diseaseDetails.innerHTML = '<div class="loading">Loading details...</div>';
    modal.classList.add('active');

    try {
        const response = await apiFetch(`/disease/${diseaseId}`);
        const data = await response.json();

        renderDiseaseDetails(data);
    } catch (error) {
        console.error('Details error:', error);
        diseaseDetails.innerHTML = '<div class="error">Failed to load details.</div>';
    }
}

/**
 * Renders the full details (disease, symptoms, remedies, tips, prevention)
 * into the diseaseDetails element inside the modal.
 */
function renderDiseaseDetails(data) {
    const { disease, symptoms, remedies, healthTips, prevention } = data;

    let html = `
        <div class="detail-header">
            <h2>${disease.name}</h2>
            <p style="color: #666; font-size: 1.1em; margin-top: 10px;">${disease.description}</p>
            <span class="severity-badge severity-${disease.severity.toLowerCase()}" style="margin-top: 15px;">
                Severity: ${disease.severity}
            </span>
        </div>
    `;

    // Symptoms Section (Now includes duration and severity from join table)
    if (symptoms && symptoms.length > 0) {
        html += `
            <div class="detail-section">
                <h3>🩺 Symptoms</h3>
                <div class="items-list">
        `;
        symptoms.forEach(symptom => {
                    html += `
                <div class="item-card">
                    <h4>${symptom.name}</h4>
                    <p>${symptom.description}</p>
                    ${symptom.duration ? `<p><strong>Duration:</strong> ${symptom.duration}</p>` : ''}
                    ${symptom.severity ? `<p><strong>Severity:</strong> ${symptom.severity}</p>` : ''}
                </div>
            `;
        });
        html += `</div></div>`;
    }

    // Remedies Section (Now includes correct 'instruction' and other ER attributes)
    if (remedies && remedies.length > 0) {
        html += `
            <div class="detail-section">
                <h3>💊 Remedies</h3>
                <div class="items-list">
        `;
        remedies.forEach(remedy => {
                    const effectivenessClass = `effectiveness-${remedy.effectiveness.toLowerCase()}`;
                    html += `
                <div class="item-card">
                    <h4>${remedy.name}</h4>
                    <p><strong>Description:</strong> ${remedy.description}</p>
                    ${remedy.ingredients ? `<p><strong>Ingredients:</strong> ${remedy.ingredients}</p>` : ''}
                    ${remedy.preparation ? `<p><strong>Preparation:</strong> ${remedy.preparation}</p>` : ''}
                    
                    ${remedy.instruction ? `<p><strong>Usage:</strong> ${remedy.instruction}</p>` : ''} 
                    
                    <span class="effectiveness ${effectivenessClass}">Effectiveness: ${remedy.effectiveness}</span>
                </div>
            `;
        });
        html += `</div></div>`;
    }

    // Health Tips Section (Now includes content and benefit)
    if (healthTips && healthTips.length > 0) { 
        html += `
            <div class="detail-section">
                <h3>💡 Health Tips</h3>
                <div class="items-list">
        `;
        healthTips.forEach(tip => {
            html += `
                <div class="item-card">
                    <h4>${tip.title}</h4>
                    <p>${tip.description}</p>
                    ${tip.category ? `<p style="font-style: italic; color: #764ba2;">Category: ${tip.category}</p>` : ''}
                    ${tip.content ? `<p><strong>Content:</strong> ${tip.content}</p>` : ''}
                    ${tip.benefit ? `<p><strong>Benefit:</strong> ${tip.benefit}</p>` : ''}
                </div>
            `;
        });
        html += `</div></div>`;
    }

    // Prevention Section (Now includes effectiveness from join table)
    if (prevention && prevention.length > 0) { 
        html += `
            <div class="detail-section">
                <h3>🛡️ Prevention</h3>
                <div class="items-list">
        `;
        prevention.forEach(prev => {
            html += `
                <div class="item-card">
                    <h4>${prev.title}</h4>
                    <p>${prev.description}</p>
                    ${prev.prevention_type ? `<p style="font-style: italic; color: #764ba2;">Type: ${prev.prevention_type}</p>` : ''}
                    ${prev.effectiveness ? `<p><strong>Effectiveness:</strong> ${prev.effectiveness}</p>` : ''}
                </div>
            `;
        });
        html += `</div></div>`;
    }

    diseaseDetails.innerHTML = html;
}

// Search on page load if there's a query parameter
const urlParams = new URLSearchParams(window.location.search);
const initialQuery = urlParams.get('q');
if (initialQuery) {
    searchInput.value = initialQuery;
    performSearch();
}

// NEW: Initialize auth UI on load
updateAuthUI();