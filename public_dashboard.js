document.addEventListener('DOMContentLoaded', () => {
    // --- Element References ---
    const startBtn = document.getElementById('start-bot-btn');
    const stopBtn = document.getElementById('stop-bot-btn');
    const logDisplay = document.getElementById('log-display');
    const balanceDisplay = document.getElementById('account-balance');
    const botCards = document.querySelectorAll('.bot-card');
    let selectedBot = null;

    // --- State Management ---
    let isBotRunning = false;
    let logInterval = null;

    // --- Functions ---
    function logMessage(message) {
        const messageEl = document.createElement('div');
        messageEl.className = 'log-message';
        messageEl.textContent = `> ${message}`;
        logDisplay.appendChild(messageEl);
        logDisplay.scrollTop = logDisplay.scrollHeight;
    }

    function updateUI() {
        startBtn.style.display = isBotRunning ? 'none' : 'block';
        stopBtn.style.display = isBotRunning ? 'block' : 'none';
        startBtn.disabled = !selectedBot;
        if (!selectedBot) {
            startBtn.textContent = 'SELECT A BOT';
        } else if (selectedBot) {
            startBtn.textContent = `ACTIVATE '${selectedBot.toUpperCase()}'`;
        }
    }

    async function fetchBotStatus() {
        const accessToken = localStorage.getItem('deriv_token');
        if (!accessToken || !isBotRunning) {
            clearInterval(logInterval);
            return;
        }
        try {
            const response = await fetch('/.netlify/functions/bot-controller', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'status', token: accessToken }),
            });
            const data = await response.json();
            if (data.logs) {
                data.logs.forEach(log => logMessage(log));
            }
            if (data.balance) {
                balanceDisplay.textContent = `$${data.balance.toFixed(2)}`;
            }
            if (!data.isRunning) {
                isBotRunning = false;
                clearInterval(logInterval);
                logMessage('Cloud Brain reports bot has halted.');
                updateUI();
            }
        } catch (error) {
            logMessage('Error fetching status from Cloud Brain.');
        }
    }

    // --- Event Listeners ---
    botCards.forEach(card => {
        card.addEventListener('click', () => {
            if (isBotRunning) return;
            botCards.forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            selectedBot = card.dataset.bot;
            updateUI();
        });
    });

    startBtn.addEventListener('click', async () => { /* ... (rest of the function is the same, no need to change) ... */ });
    stopBtn.addEventListener('click', async () => { /* ... (rest of the function is the same, no need to change) ... */ });

    // --- Initialization ---
    // **THE SECOND CRITICAL FIX IS HERE:**
    const urlParams = new URLSearchParams(window.location.search);
    const accessToken = urlParams.get('token');
    if (accessToken) {
        localStorage.setItem('deriv_token', accessToken);
        // Redirect to the clean URL without the token in the address bar
        window.history.replaceState({}, document.title, "/dashboard.html");
    }

    if (localStorage.getItem('deriv_token')) {
        logMessage('Commander, your secure token is loaded. Please select a bot to begin.');
        // In a real app, we would fetch the initial balance here.
        balanceDisplay.textContent = '$10,000.00'; // Placeholder
    } else {
        // If there's no token, redirect back to the login page.
        window.location.href = '/';
    }
    updateUI();
});