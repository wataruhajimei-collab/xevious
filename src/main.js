// Main Game Controller
class GameController {
    constructor() {
        // Canvas & Context
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Virtual resolution (standard vertical arcade ratio 3:4)
        this.virtualWidth = 450;
        this.virtualHeight = 600;
        
        this.canvas.width = this.virtualWidth;
        this.canvas.height = this.virtualHeight;
        
        // Game modules
        this.audio = new RetroAudio();
        this.graphics = new RetroGraphics();
        this.map = new GameMap(this.virtualWidth, this.virtualHeight);
        
        // Game State
        this.state = 'START'; // START, PLAYING, GAMEOVER, VICTORY
        
        // Scroll Management
        this.scrollY = this.map.mapLength - this.virtualHeight; // start at the bottom of map
        this.scrollSpeed = 1.0; // pixels per frame
        
        // Game Entities
        this.player = new Player(this.virtualWidth / 2, this.virtualHeight * 0.75);
        this.lasers = [];
        this.bombs = [];
        this.airEnemies = [];
        this.groundEnemies = [];
        this.enemyBullets = [];
        this.explosions = [];
        this.particles = [];
        this.scoreTexts = [];
        this.valchuras = [];
        this.zorvals = [];
        this.bossFragments = [];
        
        // Spawning wave timers
        this.airSpawnTimer = 0;
        this.valchuraSpawnTimer = 300; // First Valchura wave after 5 seconds
        
        // Boss Battle state
        this.bossActive = false;
        this.boss = null; // will hold Bandoagenesis details
        
        // Input variables
        this.keys = new Set();
        this.isDragging = false;
        this.lastTouchX = 0;
        this.lastTouchY = 0;
        this.touchSensitivity = 1.3;
        
        // UI Elements
        this.scoreValEl = document.getElementById('score-val');
        this.highScoreValEl = document.getElementById('high-score-val');
        this.livesContainer = document.getElementById('lives-container');
        this.startScreen = document.getElementById('start-screen');
        this.gameOverScreen = document.getElementById('game-over-screen');
        this.victoryScreen = document.getElementById('victory-screen');
        this.finalScoreEl = document.getElementById('final-score-val');
        this.victoryScoreEl = document.getElementById('victory-score-val');
        this.muteBtn = document.getElementById('mute-btn');
        this.volumeIcon = document.getElementById('volume-icon');

        // New UI Elements (Help & Leaderboard)
        this.helpBtn = document.getElementById('help-btn');
        this.helpModal = document.getElementById('help-modal');
        this.closeHelpBtn = document.getElementById('close-help-btn');
        this.tabBtnControls = document.getElementById('tab-btn-controls');
        this.tabBtnCodex = document.getElementById('tab-btn-codex');
        this.tabControls = document.getElementById('tab-controls');
        this.tabCodex = document.getElementById('tab-codex');
        
        this.scoreSubmitContainer = document.getElementById('score-submit-container');
        this.playerNameInput = document.getElementById('player-name-input');
        this.submitScoreBtn = document.getElementById('submit-score-btn');
        this.leaderboardContainer = document.getElementById('ranking-overlay');
        this.leaderboardList = document.getElementById('overlay-leaderboard-list');

        this.titleRankingBtn = document.getElementById('title-ranking-btn');
        this.tabBtnRanking = document.getElementById('tab-btn-ranking');
        this.tabRanking = document.getElementById('tab-ranking');
        this.helpLeaderboardList = document.getElementById('help-leaderboard-list');
        
        // Timers and animations
        this.time = 0;
        this.isPaused = false;
        
        // Online Leaderboard API configuration (Cloudflare Worker)
        this.apiUrl = 'https://xevios-ranking.wataruhajimei.workers.dev';

        // Screen Fit state initialization
        this.screenFit = localStorage.getItem('xevios_screen_fit') === 'true';
        this.screenModeBtn = document.getElementById('screen-mode-btn');
        if (this.screenModeBtn && this.screenFit) {
            this.screenModeBtn.classList.add('active');
        }

        // Developer Mode State (Private: hidden from general public)
        // Activated if:
        // 1. URL contains ?dev=1 or #dev
        // 2. localStorage 'xevios_dev_mode' === 'true'
        // 3. Secret action: tapping title 5 times
        const urlParams = new URLSearchParams(window.location.search);
        this.isDevMode = urlParams.has('dev') || window.location.hash.includes('dev') || localStorage.getItem('xevios_dev_mode') === 'true';
        if (urlParams.has('dev')) {
            localStorage.setItem('xevios_dev_mode', 'true');
        }
        this.updateDevModeVisibility();

        // Cache container dimensions & rendered canvas sizes to prevent layout-thrashing loops
        this.lastContainerWidth = 0;
        this.lastContainerHeight = 0;
        this.lastScreenFit = null;
        this.renderedCanvasWidth = 450;
        this.renderedCanvasHeight = 600;
        
        this.initEventListeners();
        this.initHelpAndLeaderboardEvents();
        this.resizeCanvas();
        this.updateLivesUI();
        this.loadTopScore();
    }

    initEventListeners() {
        // Prevent default scrolling on mobile to stop rubber-banding
        document.addEventListener('touchstart', (e) => {
            this.lastTouchY = e.touches[0].clientY;
        }, { passive: true });

        document.addEventListener('touchmove', (e) => {
            // Check if the touch is inside any scrollable container
            const scrollable = e.target.closest('.codex-list') ||
                               e.target.closest('#overlay-leaderboard-list') || 
                               e.target.closest('#help-leaderboard-list');
                               
            if (!scrollable) {
                // If it's not a scrollable area, prevent page scroll
                e.preventDefault();
            } else {
                // Inside a scrollable area: prevent body bounce at boundaries
                const scrollTop = scrollable.scrollTop;
                const scrollHeight = scrollable.scrollHeight;
                const clientHeight = scrollable.clientHeight;
                const touchY = e.touches[0].clientY;
                const deltaY = touchY - this.lastTouchY;
                this.lastTouchY = touchY;

                // If scrolling up at the top, or scrolling down at the bottom, prevent default
                if (scrollTop <= 0 && deltaY > 0) {
                    e.preventDefault();
                } else if (scrollTop + clientHeight >= scrollHeight && deltaY < 0) {
                    e.preventDefault();
                }
            }
        }, { passive: false });

        // Window Resize
        window.addEventListener('resize', () => this.resizeCanvas());

        // Keyboard Controls
        window.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();
            this.keys.add(key);

            // BキーでボスBGMのテスト再生
            if (key === 'b' && this.state === 'PLAYING') {
                if (this.audio.bgmType === 'gameplay') {
                    this.audio.stopBGM();
                    this.audio.startBGM('boss');
                } else {
                    this.audio.stopBGM();
                    this.audio.startBGM('gameplay');
                }
            }

            // Developer Quick Shortcuts: 1..9, 0 (0 = Stage 10) (Stage Start), Shift+1..9, 0 (Stage Boss)
            // (Only active when developer mode is unlocked)
            if (this.isDevMode && ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].includes(e.key)) {
                const stageNum = e.key === '0' ? 10 : parseInt(e.key, 10);
                this.warpToStage(stageNum, e.shiftKey);
            }
            
            // Prevent scrolling on arrows/space
            if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
                e.preventDefault();
            }
        });
        window.addEventListener('keyup', (e) => {
            this.keys.delete(e.key.toLowerCase());
        });

        // Touch Controls (Relative Drag anywhere on canvas)
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            if (this.state !== 'PLAYING' || this.player.isDead) return;
            
            const touch = e.touches[0];
            this.isDragging = true;
            this.lastTouchX = touch.clientX;
            this.lastTouchY = touch.clientY;
        }, { passive: false });

        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (!this.isDragging || this.state !== 'PLAYING' || this.player.isDead) return;

            const touch = e.touches[0];
            const canvasW = this.renderedCanvasWidth || this.virtualWidth;
            const canvasH = this.renderedCanvasHeight || this.virtualHeight;
            
            // Calculate pixel movement delta on client screen
            const dxClient = touch.clientX - this.lastTouchX;
            const dyClient = touch.clientY - this.lastTouchY;

            // Map client delta to virtual coordinate space (no DOM layout queries needed!)
            const dxVirtual = dxClient * (this.virtualWidth / canvasW) * this.touchSensitivity;
            const dyVirtual = dyClient * (this.virtualHeight / canvasH) * this.touchSensitivity;

            // Move player
            this.player.x += dxVirtual;
            this.player.y += dyVirtual;

            // Clamp player within boundaries
            this.clampPlayerPosition();

            // Store current touch coordinates for next frame
            this.lastTouchX = touch.clientX;
            this.lastTouchY = touch.clientY;
        }, { passive: false });

        const endDrag = (e) => {
            e.preventDefault();
            this.isDragging = false;
        };
        this.canvas.addEventListener('touchend', endDrag, { passive: false });
        this.canvas.addEventListener('touchcancel', endDrag, { passive: false });

        // Buttons
        // Developer Stage Warp Event Listeners
        const devWarpBtn = document.getElementById('dev-warp-btn');
        const devWarpOverlay = document.getElementById('dev-warp-overlay');
        const closeDevWarpBtn = document.getElementById('close-dev-warp-btn');

        if (devWarpBtn && devWarpOverlay) {
            devWarpBtn.addEventListener('click', () => {
                devWarpOverlay.classList.remove('hidden');
                devWarpOverlay.classList.add('active');
            });
        }
        if (closeDevWarpBtn && devWarpOverlay) {
            closeDevWarpBtn.addEventListener('click', () => {
                devWarpOverlay.classList.add('hidden');
                devWarpOverlay.classList.remove('active');
            });
        }

        // Secret Developer Mode Unlock: Tap title 5 times
        const gameTitle = document.querySelector('.game-title');
        let titleClickCount = 0;
        let titleClickTimer = null;
        if (gameTitle) {
            gameTitle.addEventListener('click', () => {
                titleClickCount++;
                clearTimeout(titleClickTimer);
                titleClickTimer = setTimeout(() => { titleClickCount = 0; }, 2000);
                if (titleClickCount >= 5) {
                    titleClickCount = 0;
                    this.toggleDevMode();
                }
            });
        }

        // Warp buttons clicks
        document.querySelectorAll('.warp-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const target = e.currentTarget;
                const stage = parseInt(target.getAttribute('data-stage'), 10) || 1;
                const isBoss = target.getAttribute('data-boss') === 'true';
                this.warpToStage(stage, isBoss);
            });
        });

        document.getElementById('start-btn').addEventListener('click', () => this.startGame());
        document.getElementById('restart-btn').addEventListener('click', () => this.startGame());
        document.getElementById('victory-restart-btn').addEventListener('click', () => this.startGame());
        document.getElementById('continue-btn').addEventListener('click', () => this.continueGame());
        
        // Game Over Screen Buttons
        const goTitleBtn = document.getElementById('go-title-btn');
        if (goTitleBtn) {
            goTitleBtn.addEventListener('click', () => {
                this.state = 'TITLE';
                this.audio.stopBGM();
                this.map.generateMap(1);
                this.scrollY = this.map.mapLength - this.virtualHeight;
                this.airEnemies = [];
                this.groundEnemies = [];
                this.enemyBullets = [];
                this.gameOverScreen.classList.add('hidden');
                this.startScreen.classList.remove('hidden');
                this.startScreen.classList.add('active');
            });
        }
        
        const gameOverRankingBtn = document.getElementById('gameover-ranking-btn');
        if (gameOverRankingBtn) {
            gameOverRankingBtn.addEventListener('click', () => {
                this.showRankingOverlay();
            });
        }
        
        // Mute toggle
        this.muteBtn.addEventListener('click', () => this.toggleMute());

        // Screen mode toggle (Stretches screen and enters HTML5 Fullscreen mode)
        if (this.screenModeBtn) {
            this.screenModeBtn.addEventListener('click', () => {
                this.screenFit = !this.screenFit;
                localStorage.setItem('xevios_screen_fit', this.screenFit);
                
                if (this.screenFit) {
                    this.screenModeBtn.classList.add('active');
                    const elem = document.getElementById('arcade-cabinet') || document.documentElement;
                    if (elem.requestFullscreen) {
                        elem.requestFullscreen().catch(err => console.log(err));
                    } else if (elem.webkitRequestFullscreen) { // iOS Safari
                        elem.webkitRequestFullscreen();
                    }
                } else {
                    this.screenModeBtn.classList.remove('active');
                    if (document.exitFullscreen) {
                        document.exitFullscreen().catch(err => console.log(err));
                    } else if (document.webkitExitFullscreen) { // iOS Safari
                        document.webkitExitFullscreen();
                    }
                }
                this.resizeCanvas();
            });
        }

        // Keep local state in sync when exiting fullscreen via system gesture (swipe)
        const onFullscreenChange = () => {
            const isFullscreen = !!(document.fullscreenElement || document.webkitFullscreenElement);
            this.screenFit = isFullscreen;
            localStorage.setItem('xevios_screen_fit', isFullscreen);
            if (this.screenModeBtn) {
                if (isFullscreen) {
                    this.screenModeBtn.classList.add('active');
                } else {
                    this.screenModeBtn.classList.remove('active');
                }
            }
            // Trigger resize after browser UI updates
            setTimeout(() => this.resizeCanvas(), 100);
        };
        document.addEventListener('fullscreenchange', onFullscreenChange);
        document.addEventListener('webkitfullscreenchange', onFullscreenChange);
    }

    resizeCanvas() {
        const container = document.getElementById('game-container');
        const hud = document.getElementById('hud');
        if (!container) return;

        // Since HUD and controls are absolute overlays, use the full container dimensions
        const containerWidth = container.clientWidth;
        const containerHeight = container.clientHeight;
        
        // Prevent layout-thrashing: skip resize if dimensions haven't actually changed
        if (containerWidth === this.lastContainerWidth && 
            containerHeight === this.lastContainerHeight && 
            this.screenFit === this.lastScreenFit) {
            return;
        }
        this.lastContainerWidth = containerWidth;
        this.lastContainerHeight = containerHeight;
        this.lastScreenFit = this.screenFit;

        let w, h;
        if (this.screenFit) {
            w = Math.round(containerWidth);
            h = Math.round(containerHeight);
        } else {
            // Calculate best fit maintaining 3:4 aspect ratio (maximum screen size)
            w = Math.round(containerWidth);
            h = Math.round(containerWidth * (4/3));
            
            if (h > containerHeight) {
                h = Math.round(containerHeight);
                w = Math.round(containerHeight * (3/4));
            }
        }
        
        this.renderedCanvasWidth = w;
        this.renderedCanvasHeight = h;

        this.canvas.style.width = `${w}px`;
        this.canvas.style.height = `${h}px`;

        // Align HUD horizontally to match the canvas width and centering
        if (hud) {
            hud.style.width = `${w}px`;
            hud.style.maxWidth = this.screenFit ? '100%' : '450px';
        }

        // Align all screen overlays exactly with the game canvas size and position
        const rect = this.canvas.getBoundingClientRect();
        const containerRect = container.getBoundingClientRect();
        const overlayLeft = rect.left - containerRect.left;
        const overlayTop = rect.top - containerRect.top;

        const overlays = document.querySelectorAll('.screen-overlay');
        overlays.forEach(overlay => {
            overlay.style.width = `${rect.width}px`;
            overlay.style.height = `${rect.height}px`;
            overlay.style.left = `${overlayLeft}px`;
            overlay.style.top = `${overlayTop}px`;
        });
    }

    toggleMute() {
        const muted = this.audio.toggleMute();
        if (muted) {
            // Mute icon SVG (crossed speaker)
            this.volumeIcon.innerHTML = `<path d="M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.5A1.5 1.5 0 003 9v6a1.5 1.5 0 001.5 1.5h1.94l4.5 4.5c.944.945 2.56.276 2.56-1.06V4.06zM18.57 12l2.22-2.22a.75.75 0 10-1.06-1.06L17.5 10.94l-2.23-2.22a.75.75 0 00-1.06 1.06L16.44 12l-2.23 2.22a.75.75 0 101.06 1.06l2.23-2.22 2.22 2.22a.75.75 0 101.06-1.06L18.57 12z" />`;
            this.muteBtn.classList.add('muted');
        } else {
            // Unmute icon SVG (waves speaker)
            this.volumeIcon.innerHTML = `<path d="M13.5 4.06c0-1.336-1.616-2.005-2.56-1.06l-4.5 4.5H4.5A1.5 1.5 0 003 9v6a1.5 1.5 0 001.5 1.5h1.94l4.5 4.5c.944.945 2.56.276 2.56-1.06V4.06zM17.78 9.22a.75.75 0 10-1.06 1.06 3 3 0 010 4.24.75.75 0 001.06 1.06 4.5 4.5 0 000-6.36zM21 7.25a.75.75 0 10-1.06 1.06 6 6 0 010 8.48.75.75 0 101.06 1.06 7.5 7.5 0 000-10.6z" />`;
            this.muteBtn.classList.remove('muted');
        }
    }

    startGame() {
        if (this.state === 'TITLE' || this.startScreen.classList.contains('active')) {
            let name = this.playerNameInput ? this.playerNameInput.value.trim().toUpperCase() : 'UNKNOWN';
            name = name.replace(/[^A-Z0-9_ -]/g, '');
            if (!name) {
                alert('ゲームを始めるには有効な名前を入力してください (A-Z, 0-9, _)');
                return;
            }
            this.playerNameInput.value = name;
            localStorage.setItem('xevios_player_name', name);
            this.currentPlayerName = name;
        } else {
            this.currentPlayerName = localStorage.getItem('xevios_player_name') || 'UNKNOWN';
        }

        this.audio.playStartFanfare(() => {
            this.audio.startBGM();
        });

        // Hide overlays
        this.startScreen.classList.add('hidden');
        this.startScreen.classList.remove('active');
        this.gameOverScreen.classList.add('hidden');
        this.victoryScreen.classList.add('hidden');

        // Reset game states
        this.state = 'PLAYING';
        this.map.generateMap(1); // Fresh map & ground enemies
        this.scrollY = this.map.mapLength - this.virtualHeight;
        this.scrollSpeed = 1.0;
        this.time = 0;
        
        this.player.lives = 3; // Reset lives explicitly to 3 on start/replay
        this.player.respawn(this.virtualWidth / 2, this.virtualHeight * 0.75);
        this.player.score = 0;
        
        // Clear entities
        this.lasers = [];
        this.bombs = [];
        this.airEnemies = [];
        this.groundEnemies = [];
        this.enemyBullets = [];
        this.explosions = [];
        this.particles = [];
        this.scoreTexts = [];
        this.valchuras = [];
        
        this.valchuraSpawnTimer = 220; // Staggered spawn timing
        
        this.bossActive = false;
        this.boss = null;
        this.bossFragments = [];
        this.zorvals = [];
        this.bossSpawned = false;
        this.nextExtendScore = 20000;
        this.difficultyLevel = 1;
        
        this.map.generateMap(1);
        this.updateLivesUI();
        this.updateScoreUI();
    }

    continueGame() {
        this.audio.playStartFanfare(() => {
            this.audio.startBGM(this.bossActive ? 'boss' : 'gameplay');
        });

        // Hide overlays
        this.gameOverScreen.classList.add('hidden');
        
        // Reset player state to playing
        this.state = 'PLAYING';
        this.player.lives = 3;
        this.player.respawn(this.virtualWidth / 2, this.virtualHeight * 0.75);
        this.updateLivesUI();

        // Reset score on continue (prevent infinite accumulation across continues)
        this.player.score = 0;
        document.getElementById('score-val').textContent = '000000';
    }

    // Developer Feature: Warp to Stage (Start or Boss)
    toggleDevMode() {
        this.isDevMode = !this.isDevMode;
        localStorage.setItem('xevios_dev_mode', this.isDevMode ? 'true' : 'false');
        this.updateDevModeVisibility();
        
        // Spawn feedback message
        this.scoreTexts.push(new ScoreText(
            this.virtualWidth / 2,
            this.virtualHeight * 0.45,
            this.isDevMode ? "⚡ DEV MODE ENABLED" : "🔒 DEV MODE DISABLED",
            this.isDevMode ? '#00f2fe' : '#ff3b30'
        ));
    }

    updateDevModeVisibility() {
        const devWarpBtn = document.getElementById('dev-warp-btn');
        if (devWarpBtn) {
            if (this.isDevMode) {
                devWarpBtn.style.display = 'flex';
                devWarpBtn.classList.remove('hidden');
            } else {
                devWarpBtn.style.display = 'none';
                devWarpBtn.classList.add('hidden');
            }
        }
    }

    warpToStage(stageNum, isBoss = false) {
        this.difficultyLevel = stageNum;
        this.state = 'PLAYING';
        this.isPaused = false;

        // Hide overlays
        this.startScreen.classList.add('hidden');
        this.startScreen.classList.remove('active');
        this.gameOverScreen.classList.add('hidden');
        this.victoryScreen.classList.add('hidden');
        const devOverlay = document.getElementById('dev-warp-overlay');
        if (devOverlay) {
            devOverlay.classList.add('hidden');
            devOverlay.classList.remove('active');
        }

        // Clean entity arrays
        this.lasers = [];
        this.bombs = [];
        this.airEnemies = [];
        this.groundEnemies = [];
        this.enemyBullets = [];
        this.explosions = [];
        this.particles = [];
        this.scoreTexts = [];
        this.valchuras = [];
        this.zorvals = [];
        this.bossFragments = [];

        // Respawn player
        this.player.isDead = false;
        this.player.invulnerable = false;
        this.player.respawn(this.virtualWidth / 2, this.virtualHeight * 0.75);

        // Generate Stage (Reset previous stage transition completely on warp)
        this.map.prevStageTheme = null;
        this.map.prevGrassPattern = null;
        this.map.generateMap(stageNum);

        if (isBoss) {
            // Warp directly to boss area (scrollY = 600) and spawn boss!
            this.scrollY = 600;
            this.bossSpawned = true;
            this.triggerBossBattle();
            this.scoreTexts.push(new ScoreText(
                this.virtualWidth / 2,
                this.virtualHeight * 0.45,
                `STAGE ${stageNum} BOSS`,
                '#ff0055'
            ));
        } else {
            // Start of stage (bottom of map)
            this.scrollY = this.map.mapLength - this.virtualHeight;
            this.bossActive = false;
            this.bossSpawned = false;
            this.boss = null;
            this.scrollSpeed = Math.min(2.5, 1.0 + (stageNum - 1) * 0.15);
            this.audio.stopBGM();
            this.audio.startBGM('gameplay');
            this.scoreTexts.push(new ScoreText(
                this.virtualWidth / 2,
                this.virtualHeight * 0.45,
                `STAGE ${stageNum} START`,
                '#00f2fe'
            ));
        }
    }

    loopStage() {
        this.difficultyLevel = (this.difficultyLevel || 1) + 1;
        this.scrollSpeed = Math.min(2.5, 1.0 + (this.difficultyLevel - 1) * 0.15);
        this.scrollY = this.map.mapLength - this.virtualHeight;
        this.map.generateMap(this.difficultyLevel); // ステージ番号を渡す
        this.bossSpawned = false;
        this.zorvals = []; // 次のステージでメルメル入れ替え
        this.audio.play1UP();
        this.scoreTexts.push(new ScoreText(
            this.virtualWidth / 2,
            this.virtualHeight * 0.45,
            `STAGE ${this.difficultyLevel}`,
            '#00f2fe'
        ));
    }

    async fetchWithTimeout(resource, options = {}) {
        const { timeout = 4000 } = options;
        const controller = new AbortController();
        const id = setTimeout(() => controller.abort(), timeout);
        try {
            const response = await fetch(resource, {
                ...options,
                signal: controller.signal
            });
            clearTimeout(id);
            return response;
        } catch (err) {
            clearTimeout(id);
            throw err;
        }
    }

    initHelpAndLeaderboardEvents() {
        // Title Screen Ranking Button
        if (this.titleRankingBtn) {
            this.titleRankingBtn.addEventListener('click', () => {
                this.showRankingOverlay();
            });
        }

        // Click/Touch anywhere on Ranking Overlay to Close it
        const rankingOverlay = document.getElementById('ranking-overlay');
        if (rankingOverlay) {
            rankingOverlay.addEventListener('click', () => {
                rankingOverlay.classList.add('hidden');
                rankingOverlay.classList.remove('active');
                this.loadTopScore();
            });
        }

        // Help Button
        this.helpBtn.addEventListener('click', () => {
            this.openHelp();
            this.showControlsTab();
        });

        // CLOSE button inside the panel
        this.closeHelpBtn.addEventListener('click', () => this.closeHelp());

        // Tap the dark overlay background (outside the panel) to close
        this.helpModal.addEventListener('click', (e) => {
            if (e.target === this.helpModal) {
                this.closeHelp();
            }
        });

        // Tabs in Help
        this.tabBtnControls.addEventListener('click', () => this.showControlsTab());
        this.tabBtnCodex.addEventListener('click', () => this.showCodexTab());
        if (this.tabBtnRanking) {
            this.tabBtnRanking.addEventListener('click', () => this.showRankingTab());
        }

        // Submit Score Button (legacy - removed from UI; score is auto-submitted)
        if (this.submitScoreBtn) {
            this.submitScoreBtn.addEventListener('click', () => this.submitHighScore());
        }
    }

    showControlsTab() {
        this.tabBtnControls.classList.add('active');
        this.tabBtnCodex.classList.remove('active');
        if (this.tabBtnRanking) this.tabBtnRanking.classList.remove('active');
        
        this.tabControls.classList.remove('hidden');
        this.tabCodex.classList.add('hidden');
        if (this.tabRanking) this.tabRanking.classList.add('hidden');
    }


    showCodexTab() {
        this.tabBtnCodex.classList.add('active');
        this.tabBtnControls.classList.remove('active');
        if (this.tabBtnRanking) this.tabBtnRanking.classList.remove('active');
        
        this.tabCodex.classList.remove('hidden');
        this.tabControls.classList.add('hidden');
        if (this.tabRanking) this.tabRanking.classList.add('hidden');

        // Draw character previews on their canvas elements
        requestAnimationFrame(() => this.renderCodexPreviews());
    }

    renderCodexPreviews() {
        const g = this.graphics; // reuse the game's existing RetroGraphics instance
        const t = this.time;     // use current game time for animated effects

        // Helper: get canvas 2D context and clear it
        const getCtx = (id) => {
            const canvas = document.getElementById(id);
            if (!canvas) return null;
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            return ctx;
        };

        const S = 52; // canvas size
        const cx = S / 2;
        const cy = S / 2;

        // ── Player (Zolbaria) ──
        let ctx = getCtx('cdx-zolbaria');
        if (ctx) g.drawPlayer(ctx, cx, cy, 36, 36, t * 0.016);

        // ── Boss (Bandoagenesis) — miniature version ──
        // Boss entry removed to avoid spoilers in codex

        // ── Valchura ──
        ctx = getCtx('cdx-valchura');
        if (ctx) g.drawValchura(ctx, cx, cy, 32, 32, t * 0.05);

        // ── Air enemies ──
        ctx = getCtx('cdx-tonroid');
        if (ctx) g.drawTonroid(ctx, cx, cy, 34, 34, Math.PI * 0.35, t * 0.016);

        ctx = getCtx('cdx-seeso');
        if (ctx) g.drawSeeso(ctx, cx, cy, 30, 30, Math.PI / 2, t * 0.016);

        ctx = getCtx('cdx-miele');
        if (ctx) g.drawMiele(ctx, cx, cy, 30, 30, t * 0.06);

        ctx = getCtx('cdx-chara');
        if (ctx) g.drawChara(ctx, cx, cy, 28, 28, t * 0.07);

        ctx = getCtx('cdx-inakappe');
        if (ctx) g.drawInakappe(ctx, cx, cy, 32, 32, Math.PI);

        ctx = getCtx('cdx-kashi');
        if (ctx) g.drawKashi(ctx, cx, cy, 34, 34, t * 0.05);

        ctx = getCtx('cdx-carlbara');
        if (ctx) g.drawCarlbara(ctx, cx, cy, 40, 40, t * 0.016, 0);

        ctx = getCtx('cdx-raidos');
        if (ctx) g.drawRaidos(ctx, cx, cy, 34, 34, t * 0.03);

        ctx = getCtx('cdx-fleeno');
        if (ctx) g.drawFleeno(ctx, cx, cy, 32, 32, t * 0.04);

        ctx = getCtx('cdx-gyrol');
        if (ctx) g.drawGyrol(ctx, cx, cy, 32, 32, t * 0.05);

        ctx = getCtx('cdx-spirox');
        if (ctx) g.drawSpirox(ctx, cx, cy, 32, 32, t * 0.06);

        ctx = getCtx('cdx-dolgan');
        if (ctx) g.drawDolgan(ctx, cx, cy, 34, 34, t * 0.016, 0);

        ctx = getCtx('cdx-giradospario');
        if (ctx) g.drawGiradospario(ctx, cx, cy, 28, 28, t * 0.05);

        // ── Ground enemies ──
        ctx = getCtx('cdx-papara');
        if (ctx) g.drawPapara(ctx, cx, cy, 30, 30);

        ctx = getCtx('cdx-solmac');
        if (ctx) g.drawSolmac(ctx, cx, cy, 34, 34, t * 0.04);

        ctx = getCtx('cdx-porosgul');
        if (ctx) g.drawPapara(ctx, cx, cy, 34, 34); // Porosgul shares Papara's visual

        ctx = getCtx('cdx-kurobuta');
        if (ctx) g.drawKurobuta(ctx, cx, cy, 36, 28, 'right');

        ctx = getCtx('cdx-kilogram');
        if (ctx) g.drawKilogram(ctx, cx, cy, 36, 28, t * 0.016);

        ctx = getCtx('cdx-atarasis');
        if (ctx) g.drawAtarasis(ctx, cx, cy, 34, 34);

        ctx = getCtx('cdx-bosaraba');
        if (ctx) g.drawBosaraba(ctx, cx, cy, 42, 42);

        ctx = getCtx('cdx-karezaku');
        if (ctx) g.drawKarezaku(ctx, cx, cy, 34, 34, t * 0.04);

        ctx = getCtx('cdx-pirkan');
        if (ctx) g.drawPirkan(ctx, cx, cy, 32, 32);

        ctx = getCtx('cdx-grankan');
        if (ctx) g.drawGrankan(ctx, cx, cy, 26, 26); // w/h=26 scales to 46.8px inside drawGrankan

        ctx = getCtx('cdx-nru');
        if (ctx) g.drawNru(ctx, cx, cy, 14, 'revealed', 1.0); // maxH = 14*3=42, fits in 52px canvas
    }


    showRankingTab() {
        if (!this.tabBtnRanking) return;
        this.tabBtnRanking.classList.add('active');
        this.tabBtnControls.classList.remove('active');
        this.tabBtnCodex.classList.remove('active');
        
        this.tabRanking.classList.remove('hidden');
        this.tabControls.classList.add('hidden');
        this.tabCodex.classList.add('hidden');
        
        this.loadRankingForHelp();
    }

    async loadRankingForHelp() {
        this.helpLeaderboardList.innerHTML = '<div style="font-size: 8px; text-align: center; color: #8f92a1; padding: 10px 0;">LOADING...</div>';
        const leaderboard = await this.fetchLeaderboard();
        this.renderHelpLeaderboard(leaderboard);
    }

    renderHelpLeaderboard(list) {
        this.helpLeaderboardList.innerHTML = '';
        if (!list || list.length === 0) {
            this.helpLeaderboardList.innerHTML = '<div style="font-size: 8px; text-align: center; color: #8f92a1; padding: 10px 0;">NO SCORES YET</div>';
            return;
        }

        // Limit display to top 100 players
        const top100 = list.slice(0, 100);
        top100.forEach((entry, index) => {
            const row = document.createElement('div');
            row.className = 'leaderboard-row';
            const rankClass = index < 3 ? `rank-${index + 1}` : '';
            
            let dateStr = "";
            if (entry.date) {
                const d = new Date(entry.date);
                if (!isNaN(d.getTime())) {
                    dateStr = `${d.getFullYear()}/${String(d.getMonth()+1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
                }
            }
            const locStr = entry.location || "Unknown";
            const metaInfo = dateStr ? `<div style="font-size: 6px; color: #6d738f; margin-top: 3px; white-space: nowrap; text-overflow: ellipsis; overflow: hidden;">${dateStr} | ${locStr}</div>` : "";

            row.innerHTML = `
                <span class="leaderboard-rank ${rankClass}">${index + 1}</span>
                <div class="leaderboard-name" style="display: flex; flex-direction: column;">
                    <span>${entry.name || 'UNKNOWN'}</span>
                    ${metaInfo}
                </div>
                <span class="leaderboard-score">${String(entry.score).padStart(6, '0')}</span>
            `;
            this.helpLeaderboardList.appendChild(row);
        });
    }

    async fetchLeaderboard() {
        try {
            const response = await this.fetchWithTimeout(`${this.apiUrl}/ranking`, { timeout: 5000 });
            if (response.ok) {
                const data = await response.json();
                if (Array.isArray(data)) {
                    localStorage.setItem('xevios_local_scores', JSON.stringify(data));
                    return data;
                }
            }
        } catch (e) {
            console.warn('Online leaderboard fetch failed:', e);
        }

        // オフラインまたはエラー時のフォールバック（ローカル保存分）
        const localData = localStorage.getItem('xevios_local_scores');
        if (localData) {
            try {
                const data = JSON.parse(localData);
                if (Array.isArray(data)) {
                    return data;
                }
            } catch (e) {}
        }
        return [];
    }

    async saveLeaderboard(scoreEntry) {
        try {
            const response = await this.fetchWithTimeout(`${this.apiUrl}/submit`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(scoreEntry),
                timeout: 5000
            });
            if (response.ok) {
                const resData = await response.json();
                if (resData && Array.isArray(resData.ranking)) {
                    localStorage.setItem('xevios_local_scores', JSON.stringify(resData.ranking));
                    return resData.ranking;
                }
                return true;
            }
        } catch (e) {
            console.warn('Online score submission failed:', e);
        }
        return false;
    }

    updateStartScreenTopScore(leaderboard) {
        const topScoreDisplay = document.getElementById('top-score-display');
        if (leaderboard && leaderboard.length > 0) {
            const top = leaderboard[0];
            const formattedScore = String(top.score).padStart(6, '0');
            
            // Update HUD High Score
            this.player.highScore = top.score;
            if (this.highScoreValEl) {
                this.highScoreValEl.textContent = formattedScore;
            }
            
            // Update Start Screen Constant Display
            if (topScoreDisplay) {
                topScoreDisplay.textContent = `🏆 TOP RECORD: ${top.name || 'UNKNOWN'} - ${formattedScore}`;
            }
        } else {
            if (topScoreDisplay) {
                topScoreDisplay.textContent = `🏆 TOP RECORD: NO RECORD YET`;
            }
        }
    }

    async loadTopScore() {
        // オフライン時に保存された未送信スコアがあればバックグラウンドで再送信
        this.flushPendingScore();

        const leaderboard = await this.fetchLeaderboard();
        this.updateStartScreenTopScore(leaderboard);
    }

    async flushPendingScore() {
        const pendingData = localStorage.getItem('xevios_pending_score');
        if (pendingData) {
            try {
                const pending = JSON.parse(pendingData);
                if (pending && pending.name && typeof pending.score === 'number') {
                    const res = await this.saveLeaderboard(pending);
                    if (res) {
                        localStorage.removeItem('xevios_pending_score');
                        if (Array.isArray(res)) {
                            this.updateStartScreenTopScore(res);
                        }
                    }
                }
            } catch (e) {}
        }
    }

    async showRankingOverlay() {
        if (!this.leaderboardContainer) return;
        this.leaderboardContainer.classList.remove('hidden');
        this.leaderboardContainer.classList.add('active');
        this.leaderboardList.innerHTML = '<div style="font-size: 8px; text-align: center; color: #8f92a1; padding: 10px 0;">LOADING...</div>';

        const leaderboard = await this.fetchLeaderboard();
        this.renderLeaderboard(leaderboard);
    }

    openHelp() {
        this.isPaused = true;
        this.helpModal.classList.remove('hidden');
        if (this.state === 'PLAYING') {
            this.audio.stopBGM();
        }
    }

    closeHelp() {
        this.isPaused = false;
        this.helpModal.classList.add('hidden');
        if (this.state === 'PLAYING') {
            this.audio.startBGM(this.bossActive ? 'boss' : 'gameplay');
        }
    }

    async submitHighScore() {
        let name = this.playerNameInput.value.trim().toUpperCase();
        
        // Filter valid characters and limit size
        name = name.replace(/[^A-Z0-9_ -]/g, '');
        if (!name) {
            alert('有効な名前を入力してください (A-Z, 0-9, _)');
            return;
        }
        
        this.playerNameInput.value = name;
        localStorage.setItem('xevios_player_name', name);
        
        // Disable submit UI
        if (this.submitScoreBtn) {
            this.submitScoreBtn.disabled = true;
            this.submitScoreBtn.textContent = 'SUBMITTING...';
        }
        
        const newScore = {
            name: name,
            score: this.player.score,
            date: new Date().toISOString()
        };
        
        const saveResult = await this.saveLeaderboard(newScore);

        if (saveResult) {
            localStorage.removeItem('xevios_pending_score');
            const ranking = Array.isArray(saveResult) ? saveResult : await this.fetchLeaderboard();
            this.renderLeaderboard(ranking);
            this.updateStartScreenTopScore(ranking);
        } else {
            // 送信失敗・オフライン時は pending としてローカルに退避
            localStorage.setItem('xevios_pending_score', JSON.stringify(newScore));
            let localList = [];
            const localData = localStorage.getItem('xevios_local_scores');
            if (localData) {
                try {
                    const data = JSON.parse(localData);
                    if (Array.isArray(data)) localList = data;
                } catch (e) {}
            }
            localList.push(newScore);
            localList.sort((a, b) => b.score - a.score);
            localStorage.setItem('xevios_local_scores', JSON.stringify(localList));
            this.renderLeaderboard(localList);
        }

        // UI をリセットしてランキングオーバーレイを表示
        if (this.scoreSubmitContainer) this.scoreSubmitContainer.classList.add('hidden');
        this.leaderboardContainer.classList.remove('hidden');
        this.leaderboardContainer.classList.add('active');
        if (this.submitScoreBtn) {
            this.submitScoreBtn.disabled = false;
            this.submitScoreBtn.textContent = saveResult ? 'SUBMIT SCORE' : 'SUBMIT SCORE ⚠';
        }
    }

    async autoSubmitHighScore() {
        const name = this.currentPlayerName || 'UNKNOWN';
        
        const newScore = {
            name: name,
            score: this.player.score,
            date: new Date().toISOString()
        };
        
        const saveResult = await this.saveLeaderboard(newScore);

        if (saveResult) {
            localStorage.removeItem('xevios_pending_score');
            const ranking = Array.isArray(saveResult) ? saveResult : await this.fetchLeaderboard();
            this.updateStartScreenTopScore(ranking);
        } else {
            // 送信失敗・オフライン時は pending としてローカルに退避
            localStorage.setItem('xevios_pending_score', JSON.stringify(newScore));
            let localList = [];
            const localData = localStorage.getItem('xevios_local_scores');
            if (localData) {
                try {
                    const data = JSON.parse(localData);
                    if (Array.isArray(data)) localList = data;
                } catch (e) {}
            }
            localList.push(newScore);
            localList.sort((a, b) => b.score - a.score);
            localStorage.setItem('xevios_local_scores', JSON.stringify(localList));
        }
    }

    async loadAndShowLeaderboard() {
        if (this.scoreSubmitContainer) {
            this.scoreSubmitContainer.classList.add('hidden');
        }
        
        // Auto submit high score
        this.autoSubmitHighScore();

        // Prefill previous name
        const savedName = localStorage.getItem('xevios_player_name');
        if (this.playerNameInput) {
            this.playerNameInput.value = savedName || '';
        }
    }

    renderLeaderboard(list) {
        this.leaderboardList.innerHTML = '';
        if (!list || list.length === 0) {
            this.leaderboardList.innerHTML = '<div style="font-size: 8px; text-align: center; color: #8f92a1; padding: 10px 0;">NO SCORES YET</div>';
            return;
        }

        // Limit display to top 100 players
        const top100 = list.slice(0, 100);
        top100.forEach((entry, index) => {
            const row = document.createElement('div');
            row.className = 'leaderboard-row';
            
            const rankClass = index < 3 ? `rank-${index + 1}` : '';
            
            let dateStr = "";
            if (entry.date) {
                const d = new Date(entry.date);
                if (!isNaN(d.getTime())) {
                    dateStr = `${d.getFullYear()}/${String(d.getMonth()+1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
                }
            }
            const locStr = entry.location || "Unknown";
            const metaInfo = dateStr ? `<div style="font-size: 6px; color: #6d738f; margin-top: 3px; white-space: nowrap; text-overflow: ellipsis; overflow: hidden;">${dateStr} | ${locStr}</div>` : "";

            row.innerHTML = `
                <span class="leaderboard-rank ${rankClass}">${index + 1}</span>
                <div class="leaderboard-name" style="display: flex; flex-direction: column;">
                    <span>${entry.name || 'UNKNOWN'}</span>
                    ${metaInfo}
                </div>
                <span class="leaderboard-score">${String(entry.score).padStart(6, '0')}</span>
            `;
            this.leaderboardList.appendChild(row);
        });
    }

    updateLivesUI() {
        this.livesContainer.innerHTML = '';
        for (let i = 0; i < this.player.lives; i++) {
            const ship = document.createElement('div');
            ship.className = 'life-ship';
            this.livesContainer.appendChild(ship);
        }
    }

    updateScoreUI() {
        const padScore = String(this.player.score).padStart(6, '0');
        this.scoreValEl.textContent = padScore;
        
        if (this.player.score > this.player.highScore) {
            this.player.highScore = this.player.score;
        }
        const padHighScore = String(this.player.highScore).padStart(6, '0');
        this.highScoreValEl.textContent = padHighScore;
    }

    addScore(points) {
        this.player.score += points;
        this.updateScoreUI();

        // 1UP Extends: first at 20k, then every 40k thereafter (60k, 100k, 140k...)
        if (this.player.score >= this.nextExtendScore) {
            this.player.lives++;
            this.updateLivesUI();
            this.audio.play1UP();

            // Spawn floating cyan "+1UP" text
            this.scoreTexts.push(new ScoreText(this.player.x, this.player.y - 18, "1UP", '#00f2fe'));

            // Advance extend score threshold
            if (this.nextExtendScore === 20000) {
                this.nextExtendScore = 60000;
            } else {
                this.nextExtendScore += 40000;
            }
        }
    }

    clampPlayerPosition() {
        const halfW = this.player.w / 2;
        const halfH = this.player.h / 2;
        this.player.x = Math.max(halfW, Math.min(this.virtualWidth - halfW, this.player.x));
        this.player.y = Math.max(halfH + 40, Math.min(this.virtualHeight - halfH - 20, this.player.y));
    }

    // MAIN UPDATE LOOP
    // Title Screen Background Attract Demo (Authentic Arcade demo scroll)
    updateTitleDemo() {
        // Continuous smooth scrolling
        this.scrollY -= 0.85;
        if (this.scrollY <= 50) {
            // Loop back smoothly without boss trigger
            this.scrollY = this.map.mapLength - this.virtualHeight;
        }

        // Spawn periodic ground enemies for visible scenery
        const checkAheadY = this.scrollY - 80;
        for (let i = this.map.groundEnemySpawns.length - 1; i >= 0; i--) {
            const spawn = this.map.groundEnemySpawns[i];
            if (spawn.y >= checkAheadY) {
                this.groundEnemies.push(new GroundEnemy(spawn.x, spawn.y, spawn.type));
                this.map.groundEnemySpawns.splice(i, 1);
            }
        }

        // Update ground enemies position
        this.groundEnemies.forEach(enemy => {
            enemy.screenY = enemy.y - this.scrollY;
            if (enemy.radarRotation !== undefined) {
                enemy.radarRotation += 0.02;
            }
        });

        // Periodically spawn floating Toroid / Torkan reconnaissance squads in demo
        if (this.time % 240 === 0) {
            const types = ['toroid', 'torkan', 'zoshi'];
            const type = types[Math.floor(Math.random() * types.length)];
            const startX = 60 + Math.random() * (this.virtualWidth - 120);
            for (let i = 0; i < 3; i++) {
                setTimeout(() => {
                    if (this.state === 'START' || this.state === 'TITLE') {
                        const ae = new AirEnemy(startX + (i - 1) * 30, -20 - i * 35, type);
                        this.airEnemies.push(ae);
                    }
                }, i * 200);
            }
        }

        // Update Air Enemies (peaceful pass-by without shooting at player)
        this.airEnemies.forEach(enemy => {
            enemy.update(this.virtualWidth / 2, this.virtualHeight * 0.8, 1);
        });

        // Clean up out-of-bounds entities
        this.airEnemies = this.airEnemies.filter(e => !e.toRemove && e.y < this.virtualHeight + 100);
        this.groundEnemies = this.groundEnemies.filter(e => !e.toRemove && e.screenY < this.virtualHeight + 100);
    }

    update() {
        if (this.isPaused) return;
        this.time++;

        // In Title / Start Screen: Run background scrolling attract demo!
        if (this.state === 'START' || this.state === 'TITLE') {
            this.updateTitleDemo();
            return;
        }

        if (this.state !== 'PLAYING') return;

        // 1. Scroll background map
        if (!this.bossActive) {
            this.scrollY -= this.scrollSpeed;
            if (this.scrollY <= 600 && !this.bossSpawned) {
                this.bossSpawned = true;
                this.triggerBossBattle();
            }
            // If scrolled to the end (loop map endlessly, victory screen is bypassed)
            if (this.scrollY <= 0) {
                this.loopStage();
            }
        }

        // 2. Keyboard movements
        this.handleKeyboardInput();

        // 3. Update Player State & Auto Weapons
        if (!this.player.isDead) {
            this.player.update();
            this.handleAutoWeapons();
        }

        // 4. Spawn Entities
        this.handleSpawning();

        // 5. Update Entity Collections
        this.updateEntities();

        // 6. Handle Collision Detection
        this.checkCollisions();
    }

    handleKeyboardInput() {
        if (this.player.isDead) return;
        
        let dx = 0;
        let dy = 0;
        const speed = 4.2;

        if (this.keys.has('arrowleft') || this.keys.has('a')) dx = -1;
        if (this.keys.has('arrowright') || this.keys.has('d')) dx = 1;
        if (this.keys.has('arrowup') || this.keys.has('w')) dy = -1;
        if (this.keys.has('arrowdown') || this.keys.has('s')) dy = 1;

        if (dx !== 0 || dy !== 0) {
            // Normalize diagonal speed
            if (dx !== 0 && dy !== 0) {
                dx *= 0.7071;
                dy *= 0.7071;
            }
            this.player.x += dx * speed;
            this.player.y += dy * speed;
            this.clampPlayerPosition();
        }
    }

    handleAutoWeapons() {
        // A. Sapper (Air-to-Air Lasers): fire two parallel lasers from nose
        if (this.player.sapperCooldown === 0) {
            this.player.sapperCooldown = this.player.sapperCooldownMax;
            
            // Left laser
            this.lasers.push(new Laser(this.player.x - 6, this.player.y - 12));
            // Right laser
            this.lasers.push(new Laser(this.player.x + 6, this.player.y - 12));
            
            this.audio.playSapper();
        }

        // B. Buster (Air-to-Ground Bombs): targeting the crosshair reticle
        if (this.player.busterCooldown === 0) {
            this.player.busterCooldown = this.player.busterCooldownMax;

            // Reticle is fixed 140 pixels ahead of player
            const targetX = this.player.x;
            const targetY = this.player.y - 140;

            const bomb = new Bomb(this.player.x, this.player.y, targetX, targetY);

            // Reticle alignment check to lock-on / home target
            let lockedEnemy = null;
            this.groundEnemies.forEach(enemy => {
                if (enemy.toRemove) return;
                const dx = Math.abs(enemy.x - targetX);
                const dy = Math.abs(enemy.screenY - targetY);
                const hitLimit = enemy.type === 'bosaraba' ? 30 : 22;
                if (dx < hitLimit && dy < hitLimit) {
                    lockedEnemy = enemy;
                }
            });

            if (lockedEnemy) {
                bomb.lockedEnemy = lockedEnemy;
            } else if (this.bossActive && this.boss && !this.boss.destroyed) {
                // Check boss hatches
                let lockedHatchIdx = -1;
                this.boss.hatches.forEach((hatch, index) => {
                    if (hatch.destroyed) return;
                    const rot = this.boss.rotation || 0;
                    const rx_hatch = (hatch.lx * Math.cos(rot) - hatch.ly * Math.sin(rot));
                    const ry_hatch = (hatch.lx * Math.sin(rot) + hatch.ly * Math.cos(rot));
                    const hx = this.boss.x + rx_hatch;
                    const hy = this.boss.y + ry_hatch;

                    const dx = Math.abs(hx - targetX);
                    const dy = Math.abs(hy - targetY);
                    if (dx < 22 && dy < 22) {
                        lockedHatchIdx = index;
                    }
                });

                if (lockedHatchIdx !== -1) {
                    bomb.lockedBossHatchIndex = lockedHatchIdx;
                } else if (this.boss.coreExposed) {
                    const dx = Math.abs(this.boss.x - targetX);
                    const dy = Math.abs(this.boss.y - targetY);
                    if (dx < 28 && dy < 28) {
                        bomb.lockedBossCore = true;
                    }
                }
            }

            this.bombs.push(bomb);
            this.audio.playBusterDrop();
        }
    }

    handleSpawning() {
        if (this.bossActive) return;

        // A. Air Enemies Spawn (Periodic waves)
        this.airSpawnTimer--;
        if (this.airSpawnTimer <= 0) {
            // Speed up wave spawning frequency as difficulty level increases
            const freqDiv = Math.min(2.5, 1.0 + (this.difficultyLevel - 1) * 0.15);
            this.airSpawnTimer = (260 + Math.random() * 120) / freqDiv;
            
            // Choose wave configuration with expanded enemy pool
            const r = Math.random();
            let type = 'tonroid';
            if (r < 0.15)      type = 'tonroid';
            else if (r < 0.27) type = 'seeso';
            else if (r < 0.37) type = 'miele';
            else if (r < 0.47) type = 'chara';
            else if (r < 0.55) type = 'inakappe';
            else if (r < 0.62) type = 'kashi';
            else if (r < 0.68) type = 'raidos';
            else if (r < 0.74) type = 'fleeno';
            else if (r < 0.79) type = 'gyrol';
            else if (r < 0.84) type = 'spirox';
            else if (r < 0.88) type = 'dolgan';
            else if (r < 0.94) type = 'giradospario';
            else               type = 'carlbara';

            // Spawns 1 giant Carlbara, dolgan squads, or giradospario rapid energy streams
            const isDolgan = (type === 'dolgan');
            const isGiradospario = (type === 'giradospario');
            const count = (type === 'carlbara') ? 1 : ((isDolgan || isGiradospario) ? 4 : (4 + Math.floor(Math.random() * 3)));
            const startX = Math.random() * (this.virtualWidth - 120) + 60;
            const waveType = Math.random();
            
            // Spawn wave in sequence
            for (let i = 0; i < count; i++) {
                setTimeout(() => {
                    if (this.state !== 'PLAYING' || this.bossActive) return;
                    const offset = (isDolgan || isGiradospario) ? i * 50 : i * 20;
                    const enemyX = (isDolgan || isGiradospario)
                        ? startX + (isGiradospario ? (Math.random() * 80 - 40) : (i - 1) * 50)
                        : startX + (waveType < 0.5 ? offset : -offset);
                    const spawnY = -20 - (isGiradospario ? i * 40 : (isDolgan ? i * 30 : 0));
                    const ae = new AirEnemy(enemyX, spawnY, type);
                    if (type === 'fleeno' || type === 'giradospario') ae.spawnX = enemyX;
                    this.airEnemies.push(ae);
                }, i * (isGiradospario ? 120 : 220)); // Giradospario fires faster in succession
            }
        }

        // B. Ground Enemies Spawn (Loaded dynamically from map coordinates as they approach viewport)
        const checkAheadY = this.scrollY - 80; // pre-load before it enters screen
        
        // Traverse map spawns to check if they have entered the scrolling zone
        for (let i = this.map.groundEnemySpawns.length - 1; i >= 0; i--) {
            const spawn = this.map.groundEnemySpawns[i];
            if (spawn.y >= checkAheadY) {
                // Spawn the active ground enemy
                this.groundEnemies.push(new GroundEnemy(spawn.x, spawn.y, spawn.type));
                // Remove from map list to avoid double spawn
                this.map.groundEnemySpawns.splice(i, 1);
            }
        }

        // C. Valchura Spawn (Periodic spinning metallic shield plates falling down)
        this.valchuraSpawnTimer--;
        
        // Special Pre-Boss Valchura Rush!
        const isPreBossZone = (this.scrollY > 600 && this.scrollY <= 1400);
        
        if (isPreBossZone) {
            // Speed up spawn interval significantly in pre-boss zone
            if (this.valchuraSpawnTimer > 90) {
                this.valchuraSpawnTimer = 90; // force spawn soon
            }
        }
        
        if (this.valchuraSpawnTimer <= 0) {
            if (isPreBossZone) {
                // Spawn larger clusters!
                this.valchuraSpawnTimer = 80 + Math.random() * 30; // rush rate: every 80-110 frames
                
                // Spawn 4 to 6 Valchuras randomly but well-spaced
                const count = 4 + Math.floor(Math.random() * 3);
                const spawnPoints = [];
                const minGap = 80; // Ensure at least 80px horizontal gap
                
                for (let i = 0; i < count; i++) {
                    let attempts = 0;
                    let found = false;
                    let bx = 0;
                    while (attempts < 30 && !found) {
                        attempts++;
                        bx = 35 + Math.random() * (this.virtualWidth - 70);
                        let tooClose = false;
                        for (let j = 0; j < spawnPoints.length; j++) {
                            if (Math.abs(spawnPoints[j].x - bx) < minGap) {
                                tooClose = true;
                                break;
                            }
                        }
                        if (!tooClose) {
                            found = true;
                        }
                    }
                    if (found) {
                        // Stagger the Y coordinate to ensure they arrive at different times
                        const by = -40 - Math.random() * 120;
                        spawnPoints.push({ x: bx, y: by });
                    }
                }
                
                spawnPoints.forEach(pt => {
                    this.valchuras.push(new Valchura(pt.x, pt.y));
                });
            } else {
                // Normal periodic spawn
                this.valchuraSpawnTimer = 800 + Math.random() * 250; // every 13-17 seconds
                
                // Spawn 2 to 3 Valchuras randomly and widely spaced
                const count = 2 + Math.floor(Math.random() * 2);
                const spawnPoints = [];
                const minGap = 100; // Even wider gap for normal spawns
                
                for (let i = 0; i < count; i++) {
                    let attempts = 0;
                    let found = false;
                    let bx = 0;
                    while (attempts < 30 && !found) {
                        attempts++;
                        bx = 35 + Math.random() * (this.virtualWidth - 70);
                        let tooClose = false;
                        for (let j = 0; j < spawnPoints.length; j++) {
                            if (Math.abs(spawnPoints[j].x - bx) < minGap) {
                                tooClose = true;
                                break;
                            }
                        }
                        if (!tooClose) {
                            found = true;
                        }
                    }
                    if (found) {
                        const by = -40 - Math.random() * 100;
                        spawnPoints.push({ x: bx, y: by });
                    }
                }
                
                spawnPoints.forEach(pt => {
                    this.valchuras.push(new Valchura(pt.x, pt.y));
                });
            }
        }
    }

    triggerBossBattle() {
        this.bossActive = true;
        this.scrollSpeed = 0; // stop map scroll
        this.audio.stopBGM(); 
        
        // Start the tense Boss BGM loop after a short dramatic pause
        setTimeout(() => {
            if (this.state === 'PLAYING' && this.bossActive) {
                this.audio.startBGM('boss');
            }
        }, 400);
        
        // Spawn the Stage Boss with stage-specific hatch turret positions
        const stageTheme = ((this.difficultyLevel - 1) % 10) + 1;
        const bossHatches = [];

        if (stageTheme === 1) {
            // Stage 1: Bandoagenesis (4 Turrets: Cross layout around core - gentle starting difficulty)
            const hatchDist = 58;
            for (let i = 0; i < 4; i++) {
                const ang = (i * Math.PI) / 2;
                bossHatches.push({
                    lx: Math.round(Math.cos(ang) * hatchDist),
                    ly: Math.round(Math.sin(ang) * hatchDist),
                    destroyed: false
                });
            }
        } else if (stageTheme === 2) {
            // Stage 2: Thunder Citadel (6 Turrets positioned at the 6 vertices of the Hexagon fortress)
            for (let i = 0; i < 6; i++) {
                const ang = i * Math.PI / 3;
                bossHatches.push({
                    lx: Math.round(Math.cos(ang) * 92),
                    ly: Math.round(Math.sin(ang) * 92),
                    destroyed: false
                });
            }
        } else if (stageTheme === 3) {
            // Stage 3: Sub-Zero Dread (5 Turrets: Nose, Left Wing, Right Wing, and dual rear flanks)
            const coords = [
                { lx: 0, ly: -65 },
                { lx: -78, ly: 0 },
                { lx: 78, ly: 0 },
                { lx: -40, ly: 48 },
                { lx: 40, ly: 48 }
            ];
            coords.forEach(c => bossHatches.push({ ...c, destroyed: false }));
        } else if (stageTheme === 4) {
            // Stage 4: Bio-Command (5 Turrets in bio-pod nodes)
            for (let i = 0; i < 5; i++) {
                const ang = (i * Math.PI * 2) / 5 - Math.PI / 2;
                bossHatches.push({
                    lx: Math.round(Math.cos(ang) * 96),
                    ly: Math.round(Math.sin(ang) * 96),
                    destroyed: false
                });
            }
        } else if (stageTheme === 5) {
            // Stage 5: Void Destroyer (6 Turrets: 4 on diagonal wingtips, 2 lateral inner)
            for (let i = 0; i < 4; i++) {
                const ang = (i * Math.PI / 2) + Math.PI / 4;
                bossHatches.push({
                    lx: Math.round(Math.cos(ang) * 110),
                    ly: Math.round(Math.sin(ang) * 110),
                    destroyed: false
                });
            }
            bossHatches.push({ lx: -46, ly: 0, destroyed: false });
            bossHatches.push({ lx: 46, ly: 0, destroyed: false });
        } else if (stageTheme === 6) {
            // Stage 6: Volcanix (6 Turrets along hexagonal crag perimeter)
            for (let i = 0; i < 6; i++) {
                const ang = (i * Math.PI) / 3;
                bossHatches.push({
                    lx: Math.round(Math.cos(ang) * 90),
                    ly: Math.round(Math.sin(ang) * 90),
                    destroyed: false
                });
            }
        } else if (stageTheme === 7) {
            // Stage 7: Poseidon Leviathan (7 Turrets: Nose, 2 Mid-Wings, 2 Wingtips, 2 Tail Fins)
            const coords = [
                { lx: 0, ly: -75 },
                { lx: -60, ly: -20 },
                { lx: 60, ly: -20 },
                { lx: -105, ly: 30 },
                { lx: 105, ly: 30 },
                { lx: -35, ly: 68 },
                { lx: 35, ly: 68 }
            ];
            coords.forEach(c => bossHatches.push({ ...c, destroyed: false }));
        } else if (stageTheme === 8) {
            // Stage 8: Osiris Apex (7 Turrets: 4 on outer Tier 1 corners, 3 around Apex)
            const r1 = 80;
            const corners = [
                { lx: -r1, ly: -r1 }, { lx: r1, ly: -r1 },
                { lx: r1, ly: r1 },   { lx: -r1, ly: r1 }
            ];
            corners.forEach(c => bossHatches.push({ ...c, destroyed: false }));
            for (let i = 0; i < 3; i++) {
                const ang = (i * Math.PI * 2) / 3 - Math.PI / 2;
                bossHatches.push({
                    lx: Math.round(Math.cos(ang) * 44),
                    ly: Math.round(Math.sin(ang) * 44),
                    destroyed: false
                });
            }
        } else if (stageTheme === 9) {
            // Stage 9: Strato Zephyr (8 Turrets: Forward canards, wings & fuselage)
            const coords = [
                { lx: 0, ly: -85 },
                { lx: -50, ly: -35 },
                { lx: 50, ly: -35 },
                { lx: -100, ly: 45 },
                { lx: 100, ly: 45 },
                { lx: -40, ly: 35 },
                { lx: 40, ly: 35 },
                { lx: 0, ly: 50 }
            ];
            coords.forEach(c => bossHatches.push({ ...c, destroyed: false }));
        } else {
            // Stage 10: Omega Genesis (8 Turrets: 4 on outer fortress wall, 4 on inner cyber ring)
            for (let i = 0; i < 4; i++) {
                const ang = (i * Math.PI / 2) + Math.PI / 4;
                bossHatches.push({
                    lx: Math.round(Math.cos(ang) * 98),
                    ly: Math.round(Math.sin(ang) * 98),
                    destroyed: false
                });
            }
            for (let i = 0; i < 4; i++) {
                const ang = i * Math.PI / 2;
                bossHatches.push({
                    lx: Math.round(Math.cos(ang) * 52),
                    ly: Math.round(Math.sin(ang) * 52),
                    destroyed: false
                });
            }
        }

        this.boss = {
            x: this.virtualWidth / 2,
            y: -150,
            targetY: 160,
            size: 220,
            coreHealth: 1,
            coreExposed: false,
            entered: false,
            hitFlash: 0,
            destroyed: false,
            hatches: bossHatches
        };
        this.boss.entered = false;

        // ゾルバルのウェーブ数を緩やかにスケーリング（1面は1ウェーブ、10面で元5面相当の3ウェーブ程度）
        const midX = this.virtualWidth / 2;
        const midY = 160;
        const wavesCount = Math.max(1, Math.min(4, Math.floor(1 + (this.difficultyLevel - 1) * 0.3)));
        this.zorvals.spawnCount = wavesCount * 4;
        const spawnWave = (waveIndex) => {
            if (!this.bossActive || (this.boss && this.boss.destroyed)) return;
            const corners = [
                { x: 0,                y: 0 },
                { x: this.virtualWidth, y: 0 },
                { x: 0,                y: this.virtualHeight },
                { x: this.virtualWidth, y: this.virtualHeight }
            ];
            corners.forEach(c => {
                this.zorvals.push(new Zorval(c.x, c.y, midX, midY));
            });
        };
        for (let w = 0; w < wavesCount; w++) {
            setTimeout(() => spawnWave(w), w * 500);
        }
    }

    updateEntities() {
        // Update Lasers
        this.lasers.forEach(laser => laser.update());
        this.lasers = this.lasers.filter(laser => !laser.toRemove);

        // Update Valchuras
        this.valchuras.forEach(b => b.update(this.scrollSpeed));
        this.valchuras = this.valchuras.filter(b => !b.toRemove);

        // Update Bombs
        this.bombs.forEach(bomb => {
            bomb.update(this.boss);
            if (bomb.landed) {
                // Bomb hits ground! Trigger ground explosion
                this.explosions.push(new Explosion(bomb.x, bomb.y, 35, 'ground'));
                this.audio.playGroundExplosion();
                this.triggerGroundDamage(bomb.x, bomb.y);
            }
        });
        this.bombs = this.bombs.filter(bomb => !bomb.toRemove);

        // Update Air Enemies
        this.airEnemies.forEach(enemy => {
            const shoot = enemy.update(this.player.x, this.player.y, this.difficultyLevel);
            if (shoot && !this.player.isDead) {
                const bSpeed = 3.6 * Math.min(2.2, 1.0 + (this.difficultyLevel - 1) * 0.12);
                this.enemyBullets.push(new EnemyBullet(enemy.x, enemy.y, this.player.x, this.player.y, null, bSpeed));
            }
        });
        this.airEnemies = this.airEnemies.filter(enemy => !enemy.toRemove);

        // Update Ground Enemies
        this.groundEnemies.forEach(enemy => {
            const shootPattern = enemy.update(this.scrollY, this.player.x, this.player.y, this.bombs, this.difficultyLevel);
            if (shootPattern && !this.player.isDead) {
                const sx = enemy.x;
                const sy = enemy.screenY;
                const px = this.player.x;
                const py = this.player.y;
                
                // Bullet speed difficulty multiplier
                const bSpeed = 3.6 * Math.min(2.2, 1.0 + (this.difficultyLevel - 1) * 0.12);
                const fastBulletSpeed = 5.2 * Math.min(2.2, 1.0 + (this.difficultyLevel - 1) * 0.12);

                if (shootPattern === 'single') {
                    this.enemyBullets.push(new EnemyBullet(sx, sy, px, py, null, bSpeed));
                } else if (shootPattern === '3way') {
                    // Target angle
                    const angle = Math.atan2(py - sy, px - sx);
                    // 3-way spread: target angle, angle - 0.25, angle + 0.25
                    this.enemyBullets.push(new EnemyBullet(sx, sy, px, py, angle, bSpeed));
                    this.enemyBullets.push(new EnemyBullet(sx, sy, px, py, angle - 0.25, bSpeed));
                    this.enemyBullets.push(new EnemyBullet(sx, sy, px, py, angle + 0.25, bSpeed));
                } else if (shootPattern === '5way') {
                    const angle = Math.atan2(py - sy, px - sx);
                    // 5-way spread target fan
                    for (let i = -2; i <= 2; i++) {
                        this.enemyBullets.push(new EnemyBullet(sx, sy, px, py, angle + i * 0.22, bSpeed));
                    }
                } else if (shootPattern === 'radial5') {
                    const angle = Math.atan2(py - sy, px - sx);
                    // 5-way wide radial fan
                    for (let i = -2; i <= 2; i++) {
                        this.enemyBullets.push(new EnemyBullet(sx, sy, px, py, angle + i * 0.35, bSpeed * 0.9));
                    }
                } else if (shootPattern === 'burst') {
                    // Fire 3 bullets in sequence
                    for (let b = 0; b < 3; b++) {
                        setTimeout(() => {
                            if (this.state === 'PLAYING' && !enemy.toRemove && !this.player.isDead) {
                                this.enemyBullets.push(new EnemyBullet(enemy.x, enemy.screenY, this.player.x, this.player.y, null, bSpeed));
                            }
                        }, b * 160);
                    }
                } else if (shootPattern === 'fast') {
                    // Fast targeted bullet
                    this.enemyBullets.push(new EnemyBullet(sx, sy, px, py, null, fastBulletSpeed));
                }
            }
        });
        this.groundEnemies = this.groundEnemies.filter(enemy => !enemy.toRemove);

        // Update Enemy Bullets
        this.enemyBullets.forEach(bullet => bullet.update());
        this.enemyBullets = this.enemyBullets.filter(bullet => !bullet.toRemove);

        // Update Boss details
        if (this.bossActive && this.boss && !this.boss.destroyed) {
            // Boss slow entry
            if (!this.boss.entered) {
                if (this.boss.y < this.boss.targetY) {
                    this.boss.y = Math.min(this.boss.targetY, this.boss.y + 0.6);
                } else {
                    this.boss.y = this.boss.targetY;
                    this.boss.entered = true;
                }
            } else {
                // Float drift: 少数のままスムーズに計算し、描画時のみ Math.round する
                this.boss.x = this.virtualWidth / 2 + Math.sin(this.time * 0.012) * 75;
                this.boss.y = this.boss.targetY + Math.cos(this.time * 0.008) * 18;

                // Core becomes exposed (red, destroyable) only when ALL 8 hatches are gone
                const allDestroyed = this.boss.hatches.every(h => h.destroyed);
                this.boss.coreExposed = allDestroyed;

                // 弾数スケーリング: 1面から10面へ極めて緩やかに増加
                // （Stage 1: 130F, Stage 5: 90F, Stage 10: 60F）
                const bossFireInterval = Math.max(50, Math.round(130 - (this.difficultyLevel - 1) * 7.5));
                if (this.time % bossFireInterval === 0 && !this.player.isDead) {
                    const activeTurrets = [];
                    this.boss.hatches.forEach(hatch => {
                        if (!hatch.destroyed) {
                            const rot = this.boss.rotation || 0;
                            const rx_hatch = (hatch.lx * Math.cos(rot) - hatch.ly * Math.sin(rot));
                            const ry_hatch = (hatch.lx * Math.sin(rot) + hatch.ly * Math.cos(rot));
                            activeTurrets.push({ x: this.boss.x + rx_hatch, y: this.boss.y + ry_hatch });
                        }
                    });

                    if (activeTurrets.length > 0) {
                        // 同時発射数: 1〜5面は1発、6面以降は2発に緩やかに制限
                        let maxFire = 1;
                        if (this.difficultyLevel >= 6) {
                            maxFire = 2;
                        }
                        const fireCount = Math.min(maxFire, activeTurrets.length);
                        // 弾速も10面で元5面相当の緩やかな増加に調整
                        const bSpeed = 2.0 + (this.difficultyLevel - 1) * 0.1;
                        for (let j = 0; j < fireCount; j++) {
                            const idx = Math.floor(Math.random() * activeTurrets.length);
                            const t = activeTurrets[idx];
                            this.enemyBullets.push(new EnemyBullet(t.x, t.y, this.player.x, this.player.y, null, bSpeed));
                        }
                    }
                }
            }

            if (this.boss.hitFlash > 0) this.boss.hitFlash--;
        }
        else if (this.boss && this.boss.crashing) {
            // PHASE 1: Internal detonation (0~35F) before fracture
            if (this.boss.internalDetonateTimer > 0) {
                this.boss.internalDetonateTimer--;
                
                // Hull violent shudder / shake
                this.boss.shakeX = (Math.random() * 12 - 6);
                this.boss.shakeY = (Math.random() * 12 - 6);
                
                // Continuous internal explosions bursting through the hull
                if (this.time % 2 === 0) {
                    const r = Math.random() * 65;
                    const a = Math.random() * Math.PI * 2;
                    const ex = this.boss.x + Math.cos(a) * r;
                    const ey = this.boss.y + Math.sin(a) * r;
                    this.explosions.push(new Explosion(ex, ey, 50 + Math.random() * 30, 'fire'));
                    this.audio.playAirExplosion();
                    
                    for (let p = 0; p < 6; p++) {
                        const pt = new Particle(ex, ey, Math.random() > 0.5 ? '#ffffff' : '#ffcc00');
                        pt.vx = (Math.random() * 8 - 4);
                        pt.vy = (Math.random() * 8 - 4);
                        this.particles.push(pt);
                    }
                }

                // TRIGGER MID-AIR FRACTURE! Hull explodes apart into multiple flying debris fragments
                if (this.boss.internalDetonateTimer <= 0) {
                    this.boss.fractured = true;
                    this.audio.playGroundExplosion();
                    this.audio.playGroundExplosion(); // Double blast impact
                    
                    // Huge central fragmentation blast
                    this.explosions.push(new Explosion(this.boss.x, this.boss.y, 160, 'both'));
                    
                    // Spawn 6 to 8 major armored hull fragments flying outward in all directions
                    const numFragments = 8;
                    const stageIdx = ((this.difficultyLevel - 1) % 10) + 1;
                    
                    // Fragment theme colors
                    let hullBaseColor = '#80899e';
                    let trimColor = '#ff3b30';
                    if (stageIdx === 2) { hullBaseColor = '#c8a848'; trimColor = '#ff8800'; }
                    else if (stageIdx === 3) { hullBaseColor = '#5090c0'; trimColor = '#00f2fe'; }
                    else if (stageIdx === 4) { hullBaseColor = '#2d7a35'; trimColor = '#39ff14'; }
                    else if (stageIdx === 5) { hullBaseColor = '#5a2280'; trimColor = '#ff007f'; }
                    else if (stageIdx === 6) { hullBaseColor = '#502015'; trimColor = '#ff3300'; }
                    else if (stageIdx === 7) { hullBaseColor = '#10507a'; trimColor = '#00ffff'; }
                    else if (stageIdx === 8) { hullBaseColor = '#b89840'; trimColor = '#ffd700'; }
                    else if (stageIdx === 9) { hullBaseColor = '#8ca0c0'; trimColor = '#00e1ff'; }
                    else if (stageIdx === 10) { hullBaseColor = '#404560'; trimColor = '#ff003c'; }

                    for (let i = 0; i < numFragments; i++) {
                        const ang = (i * Math.PI * 2) / numFragments + (Math.random() * 0.3 - 0.15);
                        const blastSpeed = 2.2 + Math.random() * 2.8;
                        const dist = 35 + Math.random() * 25;
                        
                        this.bossFragments.push({
                            x: this.boss.x + Math.cos(ang) * dist,
                            y: this.boss.y + Math.sin(ang) * dist,
                            vx: Math.cos(ang) * blastSpeed,
                            vy: Math.sin(ang) * blastSpeed + 1.2, // Gravity bias downwards
                            rot: Math.random() * Math.PI * 2,
                            vRot: (Math.random() * 0.08 - 0.04),
                            scale: 0.95,
                            decayScale: 0.0035, // Shrinks as it plummets toward ground
                            size: 32 + Math.random() * 20,
                            hullColor: hullBaseColor,
                            trimColor: trimColor,
                            shapeType: i % 3, // 0: angular wedge, 1: turbine/pod chunk, 2: outer armor plate
                            life: 180,
                            landed: false
                        });
                    }
                    
                    // Central shattered reactor core piece
                    this.bossFragments.push({
                        x: this.boss.x,
                        y: this.boss.y,
                        vx: (Math.random() * 1.5 - 0.75),
                        vy: 2.0,
                        rot: 0,
                        vRot: 0.05,
                        scale: 0.85,
                        decayScale: 0.003,
                        size: 28,
                        hullColor: '#1a1d24',
                        trimColor: '#ff2200',
                        shapeType: 3, // core shattered sphere
                        life: 180,
                        landed: false
                    });
                }
            } else {
                // PHASE 2: Debris fragments falling downwards across the screen
                this.boss.crashTimer--;
                this.boss.y += this.scrollSpeed + 2.5;

                // Update all flying boss debris fragments
                this.bossFragments.forEach(frag => {
                    if (!frag.landed) {
                        frag.x += frag.vx;
                        frag.y += frag.vy + this.scrollSpeed * 0.5;
                        frag.rot += frag.vRot;
                        frag.scale = Math.max(0.4, frag.scale - frag.decayScale);
                        frag.life--;
                        
                        // Fire trails & burning sparks emitting from falling wreckage
                        if (this.time % 4 === 0) {
                            const p = new Particle(frag.x, frag.y, Math.random() > 0.5 ? '#ff4400' : '#ffaa00');
                            p.vx = (Math.random() * 3 - 1.5);
                            p.vy = (Math.random() * 3 - 1.5);
                            this.particles.push(p);
                        }

                        // Periodic micro-explosions on falling pieces
                        if (Math.random() < 0.08) {
                            this.explosions.push(new Explosion(frag.x, frag.y, 35 * frag.scale, 'air'));
                        }

                        // Crash impact when fragment hits ground level (life reaches 0 or falls low)
                        if (frag.life <= 0 || frag.y > this.virtualHeight + 50) {
                            frag.landed = true;
                            if (frag.y <= this.virtualHeight + 40) {
                                this.explosions.push(new Explosion(frag.x, frag.y, 65, 'ground'));
                                this.audio.playGroundExplosion();
                            }
                        }
                    } else {
                        // Landed piece scrolls with map
                        frag.y += this.scrollSpeed;
                    }
                });

                // Remove fragments that fell off-screen
                this.bossFragments = this.bossFragments.filter(f => f.y < this.virtualHeight + 120);

                // When all crash time ends and fragments cleared
                if (this.boss.crashTimer <= 0 && this.bossFragments.length === 0) {
                    this.boss = null;
                }
            }
        }

        // Update Explosions
        this.explosions.forEach(exp => exp.update());
        this.explosions = this.explosions.filter(exp => !exp.toRemove);

        // Update Particles
        this.particles.forEach(p => p.update());
        this.particles = this.particles.filter(p => !p.toRemove);

        // Update Score Texts
        this.scoreTexts.forEach(txt => txt.update());
        this.scoreTexts = this.scoreTexts.filter(txt => !txt.toRemove);

        // Update Zorvals (boss companion spheres)
        this.zorvals.forEach(zorval => {
            const bossX = (this.boss && !this.boss.destroyed) ? this.boss.x : this.virtualWidth / 2;
            const bossY = (this.boss && !this.boss.destroyed) ? this.boss.y : 160;
            const shoot = zorval.update(this.player.x, this.player.y, bossX, bossY);
            if (shoot && !this.player.isDead) {
                const bSpeed = 3.0 * Math.min(2.0, 1.0 + (this.difficultyLevel - 1) * 0.1);
                this.enemyBullets.push(new EnemyBullet(zorval.x, zorval.y, this.player.x, this.player.y, null, bSpeed));
            }
        });
        this.zorvals = this.zorvals.filter(z => !z.toRemove);

        // ボス戦中、ゾルバルがやっつけられて減ったら自動補充（難易度でスケーリング）
        if (this.bossActive && this.boss && !this.boss.destroyed) {
            const maxActiveZorvals = Math.min(6, 2 + Math.floor((this.difficultyLevel - 1) * 0.75));
            const maxZorvalsLimit = 4 + (this.difficultyLevel - 1) * 6;
            if (this.zorvals.length < maxActiveZorvals && this.time % 25 === 0) {
                const spawnedSoFar = this.zorvals.spawnCount || 4;
                if (spawnedSoFar < maxZorvalsLimit) {
                    const corners = [
                        { x: 0,                y: 0 },
                        { x: this.virtualWidth, y: 0 },
                        { x: 0,                y: this.virtualHeight },
                        { x: this.virtualWidth, y: this.virtualHeight }
                    ];
                    // 空いている角からスポーン
                    const spawnPt = corners[Math.floor(Math.random() * corners.length)];
                    this.zorvals.push(new Zorval(spawnPt.x, spawnPt.y, this.boss.x, this.boss.y));
                    this.zorvals.spawnCount = spawnedSoFar + 1;
                }
            }
        }

        // Subtle random sparkle shines on player ship
        if (!this.player.isDead && this.time % 20 === 0) {
            const rx = this.player.x + (Math.random() * 20 - 10);
            const ry = this.player.y + (Math.random() * 20 - 10);
            this.particles.push(new Particle(rx, ry, '#ffffff'));
        }
    }

    triggerGroundDamage(bx, by) {
        // Splash damage radius on screen coordinates
        const splashRadius = 26;

        this.groundEnemies.forEach(enemy => {
            if (enemy.toRemove) return;
            
            const dx = enemy.x - bx;
            const dy = enemy.screenY - by;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist <= splashRadius) {
                if (enemy.type === 'nru' && enemy.nruState === 'hidden') {
                    // Reveal Nru
                    enemy.nruState = 'growing';
                    enemy.health = 1; // Needs another hit to destroy
                    this.audio.play1UP(); // Play a nice sound for discovery
                    this.addScore(2000);
                    this.scoreTexts.push(new ScoreText(enemy.x, enemy.screenY, 2000));
                    return; // Return from forEach callback (equivalent to continue)
                }

                enemy.health--;
                if (enemy.health <= 0) {
                    enemy.destroyed = true; // すべての地上物は破壊後に残骸が残る
                    let points = 100;
                    if (enemy.type === 'grankan') points = 400;
                    else if (enemy.type === 'solmac') points = 200;
                    else if (enemy.type === 'kurobuta') points = 200;
                    else if (enemy.type === 'kilogram') points = 200;
                    else if (enemy.type === 'porosgul') points = 300;
                    else if (enemy.type === 'atarasis') points = 300;
                    else if (enemy.type === 'karezaku') points = 400;
                    else if (enemy.type === 'bosaraba') points = 600;
                    else if (enemy.type === 'pirkan')   points = 150;
                    else if (enemy.type === 'nru')      points = 2000;

                    // Trigger ground explosion
                    this.explosions.push(new Explosion(enemy.x, enemy.screenY, 40, 'ground'));
                    this.audio.playGroundExplosion();

                    this.addScore(points);
                    
                    // Spawn score popup
                    this.scoreTexts.push(new ScoreText(enemy.x, enemy.screenY, String(points), '#ffb703'));
                    
                    // Spawn metal fragments
                    for (let p = 0; p < 8; p++) {
                        this.particles.push(new Particle(enemy.x, enemy.screenY, '#bcc3d4'));
                    }
                } else {
                    // Flash metal impact sparkles
                    for (let p = 0; p < 4; p++) {
                        this.particles.push(new Particle(enemy.x, enemy.screenY, '#ffffff'));
                    }
                }
            }
        });

        // Check Boss central core and hatch impact
        if (this.bossActive && this.boss && !this.boss.destroyed) {
            // A. Check core impact — only possible when ALL 8 hatches are destroyed
            if (this.boss.coreExposed) {
                const dx = this.boss.x - bx;
                const dy = this.boss.y - by;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist <= 28) { // landing radius hits center core
                    this.boss.coreHealth--;
                    this.boss.hitFlash = 8;
                    
                    // Red sparks on core hit
                    for (let p = 0; p < 8; p++) {
                        this.particles.push(new Particle(this.boss.x, this.boss.y, '#ff4444'));
                    }

                    if (this.boss.coreHealth <= 0) {
                        this.destroyBoss();
                    }
                }
            } else {
                // Core is protected — bomb hits center but bounces harmlessly
                const dx = this.boss.x - bx;
                const dy = this.boss.y - by;
                const dist = Math.sqrt(dx * dx + dy * dy);
                if (dist <= 28) {
                    // Blue spark deflection effect
                    for (let p = 0; p < 5; p++) {
                        this.particles.push(new Particle(this.boss.x, this.boss.y, '#00f2fe'));
                    }
                }
            }

            // B. Check 8 gun hatches impact
            this.boss.hatches.forEach((hatch, index) => {
                if (hatch.destroyed) return;
                
                const rot = this.boss.rotation || 0;
                const rx_hatch = (hatch.lx * Math.cos(rot) - hatch.ly * Math.sin(rot));
                const ry_hatch = (hatch.lx * Math.sin(rot) + hatch.ly * Math.cos(rot));
                const hx = this.boss.x + rx_hatch;
                const hy = this.boss.y + ry_hatch;

                const dx = hx - bx;
                const dy = hy - by;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist <= 25) { // bomb lands near the hatch
                    hatch.destroyed = true;
                    this.explosions.push(new Explosion(hx, hy, 45, 'ground'));
                    this.audio.playGroundExplosion();

                    this.addScore(400);
                    this.scoreTexts.push(new ScoreText(hx, hy, "400", '#00ffd8'));

                    for (let p = 0; p < 8; p++) {
                        this.particles.push(new Particle(hx, hy, '#bcc3d4'));
                    }
                }
            });
        }
    }

    destroyBoss() {
        this.boss.destroyed = true;
        this.boss.crashing = true;
        this.boss.crashTimer = 220; // Internal explosion phase (0~35F) then mid-air fracture flight
        this.boss.internalDetonateTimer = 35; // Frames before hull violently fractures apart
        this.boss.fractured = false;
        this.boss.scale = 1.0;
        this.boss.rotation = 0;

        // Massive initial core rupture sound & central white-hot energy flash
        this.audio.playGroundExplosion();
        this.explosions.push(new Explosion(this.boss.x, this.boss.y, 130, 'fire'));
        this.explosions.push(new Explosion(this.boss.x, this.boss.y, 80, 'air'));

        // Core containment rupture sparks
        for (let p = 0; p < 45; p++) {
            const pt = new Particle(this.boss.x, this.boss.y, Math.random() > 0.5 ? '#ffffff' : (Math.random() > 0.5 ? '#00f2fe' : '#ff3b30'));
            const ang = Math.random() * Math.PI * 2;
            const spd = Math.random() * 9 + 3;
            pt.vx = Math.cos(ang) * spd;
            pt.vy = Math.sin(ang) * spd;
            this.particles.push(pt);
        }

        // Stop Boss BGM, play Victory Fanfare, then resume normal BGM
        this.audio.stopBGM();
        this.audio.playVictoryFanfare(() => {
            if (this.state === 'PLAYING') {
                this.audio.startBGM('gameplay');
            }
        });

        // Instantly award points for destroying boss
        this.addScore(2000);
        this.scoreTexts.push(new ScoreText(this.boss.x, this.boss.y, "2000", '#00ffd8'));

        // Resume map scroll and disable bossActive so screen starts moving
        this.bossActive = false;
        this.scrollSpeed = 1.2;
    }

    checkCollisions() {
        if (this.player.isDead) return;

        // 1. Sapper Lasers hit Air Enemies or Valchuras
        this.lasers.forEach(laser => {
            // Check Valchuras (indestructible shield bounce) first
            this.valchuras.forEach(b => {
                if (laser.toRemove) return;

                const dx = Math.abs(laser.x - b.x);
                const dy = Math.abs(laser.y - b.y);

                // Hit bounds for Valchura plate
                if (dx < (b.w/2 + 2) && dy < (b.h/2 + 8)) {
                    laser.toRemove = true;
                    this.audio.playMetalPing();

                    // Spark sparks flying up
                    for (let p = 0; p < 5; p++) {
                        const spark = new Particle(laser.x, laser.y - 4, '#ffffff');
                        spark.vx = (Math.random() * 4 - 2);
                        spark.vy = -(Math.random() * 3 + 2); // bounce back up
                        this.particles.push(spark);
                    }
                }
            });

            this.airEnemies.forEach(enemy => {
                if (enemy.toRemove || laser.toRemove) return;

                const dx = laser.x - enemy.x;
                const dy = laser.y - enemy.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < (enemy.w/2 + 2)) {
                    laser.toRemove = true;
                    
                    if (!enemy.health) enemy.health = 1;
                    enemy.health--;

                    if (enemy.health <= 0) {
                        enemy.toRemove = true;

                        // Determine destruction style
                        let expStyle = 'both';
                        if (['giradospario', 'spirox', 'fleeno', 'chara'].includes(enemy.type)) {
                            expStyle = 'fire';
                        } else if (['kashi', 'gyrol', 'raidos', 'dolgan'].includes(enemy.type)) {
                            expStyle = 'shatter';
                        }

                        // Sparkle explosions (larger explosion for Garu Barra)
                        const expSize = enemy.type === 'carlbara' ? 45 : 25;
                        this.explosions.push(new Explosion(enemy.x, enemy.y, expSize, enemy.type, expStyle));
                        this.audio.playAirExplosion();

                        // Score
                        let points = 100;
                        if (enemy.type === 'tonroid') points = 50;
                        else if (enemy.type === 'seeso') points = 100;
                        else if (enemy.type === 'chara') points = 70;
                        else if (enemy.type === 'miele') points = 150;
                        else if (enemy.type === 'inakappe') points = 150;
                        else if (enemy.type === 'kashi') points = 150;
                        else if (enemy.type === 'carlbara') points = 500;
                        else if (enemy.type === 'raidos')   points = 80;
                        else if (enemy.type === 'fleeno')   points = 120;
                        else if (enemy.type === 'gyrol')    points = 100;
                        else if (enemy.type === 'spirox')   points = 200;
                        else if (enemy.type === 'dolgan')   points = 150; // per ship (3 ships = 450 total)
                        
                        this.addScore(points);
                        this.scoreTexts.push(new ScoreText(enemy.x, enemy.y, String(points), '#ffffff'));

                        // Particles (colored based on destruction style)
                        const particleCount = enemy.type === 'carlbara' ? 12 : 6;
                        for (let p = 0; p < particleCount; p++) {
                            let color = '#bcc3d4'; // default metal gray
                            if (expStyle === 'fire') {
                                color = Math.random() < 0.5 ? '#ff9500' : '#ff3b30'; // fire orange/red
                            } else if (expStyle === 'both') {
                                color = Math.random() < 0.5 ? '#ff9500' : '#bcc3d4'; // mixed
                            }
                            this.particles.push(new Particle(enemy.x, enemy.y, color));
                        }
                    } else {
                        // Flashing hit response for armored flyer
                        enemy.hitFlash = 5;
                        this.audio.playMetalPing();
                        for (let p = 0; p < 4; p++) {
                            this.particles.push(new Particle(laser.x, laser.y - 4, '#ffffff'));
                        }
                    }
                }
            });
        });

        // 2. Enemy Bullets hit Player (Invulnerability ignores)
        if (!this.player.invulnerable) {
            this.enemyBullets.forEach(bullet => {
                if (bullet.toRemove) return;

                const dx = bullet.x - this.player.x;
                const dy = bullet.y - this.player.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < (this.player.w/2 + 1)) {
                    bullet.toRemove = true;
                    this.killPlayer();
                }
            });

            // 3. Air Enemies crash into Player
            this.airEnemies.forEach(enemy => {
                if (enemy.toRemove) return;

                const dx = enemy.x - this.player.x;
                const dy = enemy.y - this.player.y;
                const dist = Math.sqrt(dx * dx + dy * dy);

                if (dist < (this.player.w/2 + enemy.w/2 - 4)) {
                    enemy.toRemove = true;
                    this.killPlayer();
                }
            });

            // 4. Valchuras crash into Player
            this.valchuras.forEach(b => {
                const dx = Math.abs(b.x - this.player.x);
                const dy = Math.abs(b.y - this.player.y);
                if (dx < (b.w/2 + this.player.w/2 - 4) && dy < (b.h/2 + this.player.h/2 - 4)) {
                    this.killPlayer();
                }
            });

            // 5. Zorval crash/laser hit Player
            this.zorvals.forEach(zorval => {
                const dx = Math.abs(zorval.x - this.player.x);
                const dy = Math.abs(zorval.y - this.player.y);
                if (dx < (zorval.r + this.player.w/2 - 4) && dy < (zorval.r + this.player.h/2 - 4)) {
                    this.killPlayer();
                }
            });

            // 6. Laser hits Zorval (destroyable)
            this.lasers.forEach(laser => {
                this.zorvals.forEach(zorval => {
                    if (laser.toRemove || zorval.toRemove) return;
                    const dx = laser.x - zorval.x;
                    const dy = laser.y - zorval.y;
                    const dist = Math.sqrt(dx*dx + dy*dy);
                    if (dist < (zorval.r + 3)) {
                        laser.toRemove = true;
                        zorval.health--;
                        if (zorval.health <= 0) {
                            zorval.toRemove = true;
                            this.explosions.push(new Explosion(zorval.x, zorval.y, 30, 'air'));
                            this.audio.playAirExplosion();
                            this.addScore(100);
                            this.scoreTexts.push(new ScoreText(zorval.x, zorval.y, '100', '#ff4444'));
                        } else {
                            for (let p = 0; p < 3; p++) {
                                this.particles.push(new Particle(laser.x, laser.y, '#ff4444'));
                            }
                        }
                    }
                });
            });
        }
    }

    killPlayer() {
        this.player.isDead = true;
        this.player.lives--;
        this.updateLivesUI();
        this.isDragging = false;

        this.explosions.push(new Explosion(this.player.x, this.player.y, 50, 'player'));
        this.audio.playPlayerExplosion();

        // Spawn grey shards
        for (let p = 0; p < 15; p++) {
            this.particles.push(new Particle(this.player.x, this.player.y, '#8a95a5'));
        }

        // If lives left, respawn after delay
        if (this.player.lives > 0) {
            setTimeout(() => {
                if (this.state === 'PLAYING') {
                    this.player.respawn(this.virtualWidth / 2, this.virtualHeight * 0.75);
                }
            }, 2000);
        } else {
            // Out of lives: Game Over
            setTimeout(() => {
                this.triggerGameOver();
            }, 1800);
        }
    }

    triggerGameOver() {
        this.state = 'GAMEOVER';
        this.audio.stopBGM();
        this.finalScoreEl.textContent = String(this.player.score).padStart(6, '0');
        this.gameOverScreen.classList.remove('hidden');
        this.autoSubmitHighScore();
    }

    triggerVictory() {
        this.state = 'VICTORY';
        this.audio.stopBGM();
        this.victoryScoreEl.textContent = String(this.player.score).padStart(6, '0');
        this.victoryScreen.classList.remove('hidden');
    }

    // MAIN RENDER LOOP
    draw() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.virtualWidth, this.virtualHeight);

        // 1. Draw Terrain Map
        this.map.draw(this.ctx, this.scrollY);

        // 2. Draw Ground Enemies
        this.groundEnemies.forEach(enemy => {
            if (enemy.screenY >= -60 && enemy.screenY <= this.virtualHeight + 60) {
                if (enemy.destroyed) {
                    this.graphics.drawDestroyedGroundEnemy(
                        this.ctx,
                        enemy.type,
                        enemy.x,
                        enemy.screenY,
                        enemy.w,
                        enemy.h,
                        enemy.radarRotation || 0,
                        enemy.direction || 'left',
                        this.time * 0.05
                    );
                } else {
                    if (enemy.type === 'papara') {
                        this.graphics.drawPapara(this.ctx, enemy.x, enemy.screenY, enemy.w, enemy.h);
                    } else if (enemy.type === 'solmac') {
                        this.graphics.drawSolmac(this.ctx, enemy.x, enemy.screenY, enemy.w, enemy.h, enemy.radarRotation);
                    } else if (enemy.type === 'porosgul') {
                        this.graphics.drawPapara(this.ctx, enemy.x, enemy.screenY, enemy.w, enemy.h);
                        this.ctx.save();
                        this.ctx.fillStyle = enemy.shootTimer < 25 ? '#ff0000' : '#ffff00';
                        this.ctx.beginPath();
                        this.ctx.arc(enemy.x, enemy.screenY, 3, 0, Math.PI * 2);
                        this.ctx.fill();
                        this.ctx.restore();
                    } else if (enemy.type === 'kurobuta') {
                        this.graphics.drawKurobuta(this.ctx, enemy.x, enemy.screenY, enemy.w, enemy.h, enemy.direction);
                    } else if (enemy.type === 'kilogram') {
                        this.graphics.drawKilogram(this.ctx, enemy.x, enemy.screenY, enemy.w, enemy.h, this.time * 0.05);
                    } else if (enemy.type === 'atarasis') {
                        this.graphics.drawAtarasis(this.ctx, enemy.x, enemy.screenY, enemy.w, enemy.h);
                    } else if (enemy.type === 'bosaraba') {
                        this.graphics.drawBosaraba(this.ctx, enemy.x, enemy.screenY, enemy.w, enemy.h);
                    } else if (enemy.type === 'karezaku') {
                        this.graphics.drawKarezaku(this.ctx, enemy.x, enemy.screenY, enemy.w, enemy.h, enemy.radarRotation);
                    } else if (enemy.type === 'pirkan') {
                        this.graphics.drawPirkan(this.ctx, enemy.x, enemy.screenY, enemy.w, enemy.h);
                    } else if (enemy.type === 'grankan') {
                        this.graphics.drawGrankan(this.ctx, enemy.x, enemy.screenY, enemy.w, enemy.h);
                    } else if (enemy.type === 'nru') {
                        this.graphics.drawNru(this.ctx, enemy.x, enemy.screenY, enemy.w, enemy.nruState, enemy.growth);
                    }
                }
            }
        });

        // 4. Draw Ground Bombs (flying beneath player altitude)
        this.bombs.forEach(bomb => {
            this.graphics.drawBusterBomb(this.ctx, bomb.x, bomb.y, bomb.scale, this.time * 0.05);
        });

        // 5. Draw Stage Boss (Bandoagenesis & Stage Variants)
        if (this.boss && (this.bossActive || (this.boss.crashing && !this.boss.fractured))) {
            const bx = Math.round(this.boss.x + (this.boss.shakeX || 0));
            const by = Math.round(this.boss.y + (this.boss.shakeY || 0));

            // Render boss flashing when hit or during internal detonation
            const flashExposed = (this.boss.hitFlash > 0 || (this.boss.crashing && this.time % 2 === 0));
            this.graphics.drawBandoagenesis(
                this.ctx, 
                bx, 
                by, 
                this.boss.size, 
                this.boss.coreExposed, 
                this.boss.coreHealth,
                this.time * 0.05,
                this.boss.rotation || 0,
                this.boss.scale || 1.0,
                this.boss.hatches || [],
                this.difficultyLevel
            );
            
            if (flashExposed) {
                // White fill overlay to simulate internal reactor overload flash
                this.ctx.save();
                this.ctx.fillStyle = this.boss.crashing ? 'rgba(255, 255, 255, 0.65)' : 'rgba(255, 255, 255, 0.45)';
                this.ctx.beginPath();
                this.ctx.arc(bx, by, this.boss.crashing ? 50 : 22, 0, Math.PI*2);
                this.ctx.fill();
                this.ctx.restore();
            }
        }

        // 5b. Draw Flying Mid-Air Boss Debris Fragments (Fractured apart)
        if (this.bossFragments && this.bossFragments.length > 0) {
            this.bossFragments.forEach(frag => {
                this.ctx.save();
                this.ctx.translate(frag.x, frag.y);
                this.ctx.rotate(frag.rot);
                this.ctx.scale(frag.scale, frag.scale);

                // Directional 3D fragment shadow
                this.ctx.save();
                this.ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
                this.ctx.beginPath();
                this.ctx.arc(15, 15, frag.size * 0.5, 0, Math.PI * 2);
                this.ctx.fill();
                this.ctx.restore();

                // 3D Metallic lighting gradient on each fragment piece
                const fGrad = this.ctx.createLinearGradient(-frag.size * 0.5, -frag.size * 0.5, frag.size * 0.5, frag.size * 0.5);
                fGrad.addColorStop(0.0, '#ffffff');
                fGrad.addColorStop(0.35, frag.hullColor);
                fGrad.addColorStop(1.0, '#101218');
                this.ctx.fillStyle = fGrad;
                this.ctx.strokeStyle = '#05070a';
                this.ctx.lineWidth = 2.0;

                this.ctx.beginPath();
                if (frag.shapeType === 0) {
                    // Angular wedge armor plate
                    this.ctx.moveTo(0, -frag.size * 0.6);
                    this.ctx.lineTo(frag.size * 0.5, frag.size * 0.4);
                    this.ctx.lineTo(-frag.size * 0.5, frag.size * 0.4);
                    this.ctx.closePath();
                } else if (frag.shapeType === 1) {
                    // Jet turbine / pod casing chunk
                    this.ctx.roundRect(-frag.size * 0.4, -frag.size * 0.5, frag.size * 0.8, frag.size, 6);
                } else if (frag.shapeType === 2) {
                    // Trapezoid outer wing segment
                    this.ctx.moveTo(-frag.size * 0.5, -frag.size * 0.3);
                    this.ctx.lineTo(frag.size * 0.5, -frag.size * 0.5);
                    this.ctx.lineTo(frag.size * 0.3, frag.size * 0.5);
                    this.ctx.lineTo(-frag.size * 0.4, frag.size * 0.4);
                    this.ctx.closePath();
                } else {
                    // Shattered reactor core chunk
                    this.ctx.arc(0, 0, frag.size * 0.45, 0, Math.PI * 2);
                }
                this.ctx.fill();
                this.ctx.stroke();

                // Glowing trim / exposed severed electrical cables on fragment
                this.ctx.strokeStyle = frag.trimColor;
                this.ctx.lineWidth = 2;
                this.ctx.beginPath();
                this.ctx.moveTo(-frag.size * 0.25, 0);
                this.ctx.lineTo(frag.size * 0.25, 0);
                this.ctx.stroke();

                // Sparkles at severed rupture edges
                this.ctx.fillStyle = '#ffaa00';
                this.ctx.beginPath();
                this.ctx.arc(frag.size * 0.25, 0, 2.5, 0, Math.PI * 2);
                this.ctx.fill();

                this.ctx.restore();
            });
        }

        // 6. Draw Lasers (Sapper)
        this.lasers.forEach(laser => {
            this.graphics.drawSapper(this.ctx, laser.x, laser.y, laser.w, laser.h);
        });

        // 7. Draw Enemy Bullets (Lightweight high-contrast arcade style without shadowBlur)
        this.enemyBullets.forEach(bullet => {
            this.ctx.save();
            // Outer black border for high contrast
            this.ctx.strokeStyle = '#000000';
            this.ctx.lineWidth = 2.5;
            this.ctx.beginPath();
            this.ctx.arc(bullet.x, bullet.y, 4.5, 0, Math.PI * 2);
            this.ctx.stroke();

            // Inner hot red fill with white center stroke
            this.ctx.fillStyle = '#ff3b30';
            this.ctx.strokeStyle = '#ffffff';
            this.ctx.lineWidth = 1;
            this.ctx.beginPath();
            this.ctx.arc(bullet.x, bullet.y, 3.8, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.stroke();
            this.ctx.restore();
        });

        // 8. Draw Air Enemies
        this.airEnemies.forEach(enemy => {
            const t = this.time * 0.05;
            if (enemy.type === 'tonroid') {
                this.graphics.drawTonroid(this.ctx, enemy.x, enemy.y, enemy.w, enemy.h, enemy.rotation, t);
            } else if (enemy.type === 'seeso') {
                this.graphics.drawSeeso(this.ctx, enemy.x, enemy.y, enemy.w, enemy.h, enemy.angle, t);
            } else if (enemy.type === 'miele') {
                this.graphics.drawMiele(this.ctx, enemy.x, enemy.y, enemy.w, enemy.h, enemy.rotation);
            } else if (enemy.type === 'chara') {
                this.graphics.drawChara(this.ctx, enemy.x, enemy.y, enemy.w, enemy.h, enemy.rotation);
            } else if (enemy.type === 'inakappe') {
                this.graphics.drawInakappe(this.ctx, enemy.x, enemy.y, enemy.w, enemy.h, enemy.angle);
            } else if (enemy.type === 'kashi') {
                this.graphics.drawKashi(this.ctx, enemy.x, enemy.y, enemy.w, enemy.h, enemy.rotation);
            } else if (enemy.type === 'carlbara') {
                this.graphics.drawCarlbara(this.ctx, enemy.x, enemy.y, enemy.w, enemy.h, t, enemy.hitFlash > 0);
            } else if (enemy.type === 'raidos') {
                this.graphics.drawRaidos(this.ctx, enemy.x, enemy.y, enemy.w, enemy.h, enemy.rotation || 0);
            } else if (enemy.type === 'fleeno') {
                this.graphics.drawFleeno(this.ctx, enemy.x, enemy.y, enemy.w, enemy.h, enemy.rotation || 0);
            } else if (enemy.type === 'gyrol') {
                this.graphics.drawGyrol(this.ctx, enemy.x, enemy.y, enemy.w, enemy.h, t);
            } else if (enemy.type === 'spirox') {
                this.graphics.drawSpirox(this.ctx, enemy.x, enemy.y, enemy.w, enemy.h, enemy.rotation || 0);
            } else if (enemy.type === 'dolgan') {
                this.graphics.drawDolgan(this.ctx, enemy.x, enemy.y, enemy.w, enemy.h, t, enemy.hitFlash > 0);
            } else if (enemy.type === 'giradospario') {
                this.graphics.drawGiradospario(this.ctx, enemy.x, enemy.y, enemy.w, enemy.h, t);
            }
        });

        // 8.5 Draw Valchuras
        this.valchuras.forEach(b => {
            this.graphics.drawValchura(this.ctx, b.x, b.y, b.w, b.h, b.rotation);
        });

        // 8.6 Draw Zorvals (boss companion black spheres)
        this.zorvals.forEach(zorval => {
            this.graphics.drawZorval(this.ctx, zorval.x, zorval.y, zorval.r, this.time * 0.05);
        });

        // 9. Draw Player (Only in PLAYING or GAMEOVER, not in attract TITLE mode)
        if (this.state !== 'START' && this.state !== 'TITLE' && !this.player.isDead) {
            // Flash when invulnerable
            if (!this.player.invulnerable || Math.floor(this.time / 5) % 2 === 0) {
                this.graphics.drawPlayer(this.ctx, this.player.x, this.player.y, this.player.w, this.player.h, this.time * 0.05);
            }
        }

        // 10. Draw Particles
        this.particles.forEach(p => {
            this.ctx.save();
            this.ctx.globalAlpha = p.getAlpha();
            this.ctx.fillStyle = p.color;
            // Draw diamond particle
            this.ctx.beginPath();
            this.ctx.rect(p.x - 2, p.y - 2, 4, 4);
            this.ctx.fill();
            this.ctx.restore();
        });

        // 11. Draw Explosions
        this.explosions.forEach(exp => {
            this.graphics.drawExplosion(this.ctx, exp.x, exp.y, exp.size, exp.getProgress(), exp.type, exp.style);
        });

        // 11.5 Draw Target Reticle (Blaster range) - Draw on top of everything!
        if (this.state === 'PLAYING' && !this.player.isDead) {
            const rx = this.player.x;
            const ry = this.player.y - 140;

            // Check lock-on condition (reticle aligns with ground enemy or boss core)
            let isLockedOn = false;

            this.groundEnemies.forEach(enemy => {
                if (enemy.toRemove) return;
                const dx = Math.abs(enemy.x - rx);
                const dy = Math.abs(enemy.screenY - ry);
                const hitLimit = enemy.type === 'bosaraba' ? 30 : 22;
                if (dx < hitLimit && dy < hitLimit) {
                    isLockedOn = true;
                }
            });

            if (this.bossActive && this.boss && !this.boss.destroyed) {
                // Check core lock-on
                if (this.boss.coreExposed) {
                    const dx = Math.abs(this.boss.x - rx);
                    const dy = Math.abs(this.boss.y - ry);
                    if (dx < 28 && dy < 28) {
                        isLockedOn = true;
                    }
                }
                
                // Check hatches lock-on
                this.boss.hatches.forEach(hatch => {
                    if (hatch.destroyed) return;
                    const rot = this.boss.rotation || 0;
                    const rx_hatch = (hatch.lx * Math.cos(rot) - hatch.ly * Math.sin(rot));
                    const ry_hatch = (hatch.lx * Math.sin(rot) + hatch.ly * Math.cos(rot));
                    const hx = this.boss.x + rx_hatch;
                    const hy = this.boss.y + ry_hatch;

                    const dx = Math.abs(hx - rx);
                    const dy = Math.abs(hy - ry);
                    if (dx < 22 && dy < 22) {
                        isLockedOn = true;
                    }
                });
            }

            this.graphics.drawBusterReticle(this.ctx, rx, ry, 18, this.time * 0.05, isLockedOn);
        }

        // 12. Draw Floating Scores
        this.scoreTexts.forEach(txt => {
            this.graphics.drawScoreText(this.ctx, txt.x, txt.y, txt.text, txt.color, txt.getProgress());
        });
    }

    // MAIN LOOP TIE-IN
    tick() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.tick());
    }
}

// Global initialization
window.addEventListener('DOMContentLoaded', () => {
    const game = new GameController();
    game.tick();
});

