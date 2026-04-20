// ============================================
// UI CONTROLLER
// ============================================

class UIController {
    constructor() {
        this.initModals();
        this.initEventListeners();
        this.loadLeaderboard();
    }

    // ============================================
    // MODAL MANAGEMENT
    // ============================================

    initModals() {
        this.modals = {
            signIn: document.getElementById('signInModal'),
            settings: document.getElementById('settingsModal'),
            about: document.getElementById('aboutModal'),
            purchase: document.getElementById('purchaseModal')
        };

        // Close buttons
        document.querySelectorAll('.close').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.target.closest('.modal').classList.remove('show');
            });
        });

        // Click outside to close
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.classList.remove('show');
            }
        });
    }

    openModal(modalName) {
        this.modals[modalName]?.classList.add('show');
    }

    closeModal(modalName) {
        this.modals[modalName]?.classList.remove('show');
    }

    // ============================================
    // EVENT LISTENERS
    // ============================================

    initEventListeners() {
        // Header buttons
        document.getElementById('soundToggle').addEventListener('click', () => {
            const isMuted = audioManager.toggleMute();
            document.getElementById('soundToggle').textContent = isMuted ? '🔇' : '🔊';
        });

        document.getElementById('settingsBtn').addEventListener('click', () => {
            this.openModal('settings');
        });

        document.getElementById('aboutBtn').addEventListener('click', () => {
            this.openModal('about');
        });

        document.getElementById('signInBtn').addEventListener('click', () => {
            this.openModal('signIn');
        });

        // Settings
        document.getElementById('volumeSlider').addEventListener('input', (e) => {
            audioManager.setVolume(e.target.value);
            document.getElementById('volumeValue').textContent = e.target.value + '%';
        });

        document.getElementById('soundCheckbox').addEventListener('change', (e) => {
            if (e.target.checked) {
                audioManager.isMuted = false;
            } else {
                audioManager.isMuted = true;
            }
        });

        // Authentication
        document.getElementById('loginBtn').addEventListener('click', () => this.handleLogin());
        document.getElementById('signupBtn').addEventListener('click', () => this.handleSignup());

        // Purchase buttons
        document.querySelectorAll('.purchase-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handlePurchase(e.target.dataset.package));
        });

        // Purchase modal trigger
        this.purchaseModalBtn = document.createElement('button');
        this.purchaseModalBtn.textContent = 'Buy Tickets';
        this.purchaseModalBtn.className = 'btn-secondary';
        this.purchaseModalBtn.addEventListener('click', () => {
            this.openModal('purchase');
        });
    }

    // ============================================
    // AUTHENTICATION HANDLING
    // ============================================

    async handleLogin() {
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const messageDiv = document.getElementById('authMessage');

        if (!email || !password) {
            this.showMessage(messageDiv, 'Please fill in all fields', 'error');
            return;
        }

        const result = await cloudStorage.login(email, password);

        if (result.success) {
            this.showMessage(messageDiv, 'Login successful!', 'success');
            document.getElementById('signInBtn').textContent = '✓ ' + result.user.email;
            setTimeout(() => this.closeModal('signIn'), 1500);
        } else {
            this.showMessage(messageDiv, result.error, 'error');
        }
    }

    async handleSignup() {
        const username = document.getElementById('username').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const messageDiv = document.getElementById('authMessage');

        if (!username || !email || !password) {
            this.showMessage(messageDiv, 'Please fill in all fields', 'error');
            return;
        }

        const result = await cloudStorage.signUp(email, password, username);

        if (result.success) {
            this.showMessage(messageDiv, 'Account created successfully!', 'success');
            document.getElementById('signInBtn').textContent = '✓ ' + username;
            setTimeout(() => this.closeModal('signIn'), 1500);
        } else {
            this.showMessage(messageDiv, result.error, 'error');
        }
    }

    showMessage(element, message, type) {
        element.textContent = message;
        element.className = type;
    }

    // ============================================
    // PURCHASE HANDLING
    // ============================================

    async handlePurchase(package) {
        const packages = {
            '50': { tickets: 50, price: '$0.99' },
            '150': { tickets: 150, price: '$2.49' },
            '500': { tickets: 500, price: '$6.99' },
            'coins': { coins: 5000, price: '$1.99' }
        };

        const pkg = packages[package];
        if (!pkg) return;

        // Simulate payment processing
        audioManager.play('tick');

        // Show loading state
        const btn = event.target;
        const originalText = btn.textContent;
        btn.textContent = 'Processing...';
        btn.disabled = true;

        // Simulate payment delay
        setTimeout(() => {
            if (package === 'coins') {
                game.playerData.coins += pkg.coins;
            } else {
                game.playerData.tickets += pkg.tickets;
            }

            game.updateUI();
            cloudStorage.savePlayerData(game.playerData);

            btn.textContent = '✓ Purchased!';
            audioManager.play('win');

            setTimeout(() => {
                btn.textContent = originalText;
                btn.disabled = false;
                this.closeModal('purchase');
            }, 1500);
        }, 1500);
    }

    // ============================================
    // LEADERBOARD
    // ============================================

    async loadLeaderboard() {
        const leaderboard = document.getElementById('leaderboard');
        leaderboard.innerHTML = '<div class="leaderboard-item">Loading...</div>';

        const players = await cloudStorage.getLeaderboard(5);

        if (players.length === 0) {
            leaderboard.innerHTML = '<div class="leaderboard-item">No players yet</div>';
            return;
        }

        leaderboard.innerHTML = '';
        players.forEach((player, index) => {
            const item = document.createElement('div');
            item.className = 'leaderboard-item';
            item.innerHTML = `
                <span class="rank">#${index + 1}</span>
                <span class="player-name">${player.username}</span>
                <span class="player-score">${player.totalWinnings} pts ${player.rank}</span>
            `;
            leaderboard.appendChild(item);
        });
    }

    // Auto-refresh leaderboard every 30 seconds
    startLeaderboardRefresh() {
        setInterval(() => this.loadLeaderboard(), 30000);
    }
}

// Initialize UI
const uiController = new UIController();
uiController.startLeaderboardRefresh();

// Refresh leaderboard periodically
setInterval(() => {
    if (cloudStorage.initialized) {
        uiController.loadLeaderboard();
    }
}, 30000);