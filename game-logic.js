// ============================================
// DIAMOND SLOTS - GAME LOGIC
// ============================================

class SlotGame {
    constructor() {
        this.playerData = {
            username: 'Guest',
            coins: 1000,
            diamonds: 0,
            energy: 100,
            tickets: 50,
            rank: 'Beginner',
            totalSpins: 0,
            totalWinnings: 0,
            lastSpinTime: Date.now()
        };

        this.gameState = {
            isSpinning: false,
            currentBet: 10,
            energyMultiplier: 1,
            lastResult: null
        };

        this.symbols = ['💎', '⚡', '💡', '💰', '🏆'];
        this.reels = [1, 2, 3];
        this.spinSpeed = 100;
        this.spinsPerRound = 15;

        this.initEventListeners();
        this.loadPlayerData();
        this.updateUI();
    }

    initEventListeners() {
        document.getElementById('spinBtn').addEventListener('click', () => this.spin());
        document.getElementById('increaseBet').addEventListener('click', () => this.increaseBet());
        document.getElementById('decreaseBet').addEventListener('click', () => this.decreaseBet());
    }

    // ============================================
    // SPIN MECHANICS
    // ============================================

    spin() {
        // Validation
        if (this.gameState.isSpinning) return;
        if (this.playerData.tickets <= 0) {
            this.showResult('❌ No tickets! Purchase more to continue.');
            document.getElementById('purchaseModal').classList.add('show');
            return;
        }
        if (this.playerData.energy <= 0) {
            this.showResult('⚠️ Energy depleted! Spin to restore energy.');
            return;
        }

        // Deduct resources
        this.playerData.tickets--;
        this.playerData.energy = Math.max(0, this.playerData.energy - 5);
        this.gameState.isSpinning = true;
        document.getElementById('spinBtn').disabled = true;

        // Play sound
        audioManager.play('spin');

        // Animate reels
        this.animateReels();
    }

    animateReels() {
        const reels = ['reel1', 'reel2', 'reel3'];
        let animationFrames = 0;

        const animate = () => {
            reels.forEach((reelId, index) => {
                const reel = document.getElementById(reelId);
                const rotation = (animationFrames * 50) % (this.symbols.length * 160);
                reel.style.transform = `translateY(-${rotation}px)`;
            });

            animationFrames++;

            if (animationFrames < this.spinsPerRound) {
                requestAnimationFrame(animate);
            } else {
                this.stopReels();
            }
        };

        animate();
    }

    stopReels() {
        const results = [
            this.getRandomSymbol(),
            this.getRandomSymbol(),
            this.getRandomSymbol()
        ];

        const reels = ['reel1', 'reel2', 'reel3'];
        
        reels.forEach((reelId, index) => {
            const reel = document.getElementById(reelId);
            const symbolIndex = this.symbols.indexOf(results[index]);
            const offset = symbolIndex * 160;
            reel.style.transform = `translateY(-${offset}px)`;
        });

        // Process results after animation
        setTimeout(() => {
            this.processResults(results);
        }, 300);
    }

    getRandomSymbol() {
        return this.symbols[Math.floor(Math.random() * this.symbols.length)];
    }

    // ============================================
    // RESULT PROCESSING
    // ============================================

    processResults(results) {
        this.gameState.lastResult = results;
        let winAmount = 0;
        let specialEvent = '';

        // Count symbol occurrences
        const symbolCounts = {};
        results.forEach(symbol => {
            symbolCounts[symbol] = (symbolCounts[symbol] || 0) + 1;
        });

        // Check for 3 of a kind
        for (let symbol in symbolCounts) {
            if (symbolCounts[symbol] === 3) {
                const jackpot = this.calculateJackpot(symbol);
                winAmount = jackpot;
                specialEvent = `🎉 JACKPOT! 3 ${symbol} matched!`;
                break;
            }
        }

        // Check for energy symbols (⚡)
        const energyCount = symbolCounts['⚡'] || 0;
        if (energyCount > 0) {
            this.gameState.energyMultiplier = energyCount;
            winAmount *= energyCount;
        }

        // Check for light symbol (💡) - reduces energy
        if (results.includes('💡')) {
            this.playerData.energy = Math.max(0, this.playerData.energy - 15);
            specialEvent = '💡 Energy reduced by light!';
        }

        // Add coins for 💰 symbols
        const coinSymbols = symbolCounts['💰'] || 0;
        if (coinSymbols > 0) {
            this.playerData.coins += coinSymbols * 50;
        }

        // Add trophy points for 🏆
        const trophySymbols = symbolCounts['🏆'] || 0;
        if (trophySymbols > 0) {
            this.playerData.totalWinnings += trophySymbols * 10;
            this.updateRank();
        }

        // Apply winnings
        this.playerData.coins += winAmount;
        this.playerData.totalSpins++;
        this.playerData.totalWinnings += winAmount;

        // Update UI and show result
        this.updateUI();
        this.displayResult(results, winAmount, specialEvent);

        // Save data
        cloudStorage.savePlayerData(this.playerData);

        // Animation
        if (winAmount > 0) {
            this.playWinAnimation();
            audioManager.play('win');
        }

        this.gameState.isSpinning = false;
        document.getElementById('spinBtn').disabled = false;
    }

    calculateJackpot(symbol) {
        const baseJackpots = {
            '💎': 500,  // Diamond jackpot
            '⚡': 300,  // Energy jackpot
            '💡': 200,  // Light jackpot
            '💰': 1000, // Coins jackpot
            '🏆': 2000  // Trophy jackpot
        };

        let jackpot = baseJackpots[symbol] || 100;

        // Apply bet multiplier
        jackpot *= (1 + this.gameState.currentBet / 10);

        // Apply energy multiplier
        if (symbol === '💎') {
            this.playerData.diamonds++;
            if (this.playerData.diamonds === 1) {
                jackpot *= 1;
            } else if (this.playerData.diamonds === 2) {
                jackpot *= 2;
            } else if (this.playerData.diamonds === 3) {
                jackpot *= 5; // Ultimate jackpot
            }
        }

        return Math.floor(jackpot);
    }

    displayResult(results, winAmount, specialEvent) {
        const resultText = `${results.join(' ')}`;
        let message = `<p style="font-size: 16px; margin-bottom: 10px;">${resultText}</p>`;

        if (winAmount > 0) {
            message += `<p style="color: #4caf50; font-weight: bold;">+${winAmount} 💲</p>`;
        } else {
            message += `<p style="color: #ff9800;">No win this time...</p>`;
        }

        if (specialEvent) {
            message += `<p style="color: #00bcd4; font-size: 14px;">${specialEvent}</p>`;
        }

        this.showResult(message);
    }

    // ============================================
    // BET MANAGEMENT
    // ============================================

    increaseBet() {
        if (this.gameState.currentBet < 100) {
            this.gameState.currentBet += 10;
            document.getElementById('betAmount').value = this.gameState.currentBet;
        }
    }

    decreaseBet() {
        if (this.gameState.currentBet > 1) {
            this.gameState.currentBet -= 10;
            document.getElementById('betAmount').value = this.gameState.currentBet;
        }
    }

    // ============================================
    // RANK SYSTEM
    // ============================================

    updateRank() {
        const score = this.playerData.totalWinnings;
        
        if (score < 1000) this.playerData.rank = 'Beginner';
        else if (score < 5000) this.playerData.rank = 'Novice';
        else if (score < 20000) this.playerData.rank = 'Expert';
        else if (score < 50000) this.playerData.rank = 'Master';
        else this.playerData.rank = 'Legendary';
    }

    // ============================================
    // UI UPDATES
    // ============================================

    updateUI() {
        document.getElementById('coinsDisplay').textContent = this.playerData.coins;
        document.getElementById('diamondsDisplay').textContent = this.playerData.diamonds;
        document.getElementById('energyDisplay').textContent = this.playerData.energy;
        document.getElementById('ticketsDisplay').textContent = this.playerData.tickets;
        document.getElementById('rankDisplay').textContent = this.playerData.rank;
        document.getElementById('betAmount').value = this.gameState.currentBet;
    }

    showResult(message) {
        const resultDisplay = document.getElementById('resultDisplay');
        resultDisplay.innerHTML = `<div id="resultText">${message}</div>`;
    }

    // ============================================
    // ANIMATIONS
    // ============================================

    playWinAnimation() {
        const container = document.getElementById('winAnimation');
        for (let i = 0; i < 30; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = Math.random() * 100 + '%';
            confetti.style.backgroundColor = ['var(--primary-color)', 'var(--accent-color)', 'var(--success-color)'][Math.floor(Math.random() * 3)];
            confetti.style.animationDelay = Math.random() * 0.3 + 's';
            container.appendChild(confetti);

            setTimeout(() => confetti.remove(), 3000);
        }
    }

    // ============================================
    // DATA PERSISTENCE
    // ============================================

    loadPlayerData() {
        const saved = localStorage.getItem('slotGameData');
        if (saved) {
            const data = JSON.parse(saved);
            this.playerData = { ...this.playerData, ...data };
        }
    }

    savePlayerData() {
        localStorage.setItem('slotGameData', JSON.stringify(this.playerData));
    }
}

// Initialize game
const game = new SlotGame();

// Auto-save every 30 seconds
setInterval(() => {
    game.savePlayerData();
}, 30000);