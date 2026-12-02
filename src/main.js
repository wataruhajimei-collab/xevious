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
        this.groundBloodSplats = [];
        
        // Spawning wave timers
        this.airSpawnTimer = 0;
        this.valchuraSpawnTimer = 300; // First Valchura wave after 5 seconds
        
        // Boss Battle state
        this.bossActive = false;
        this.boss = null; // will hold Bandoagenesis details

        // Stage 10 (multiples of 10) Space Escape & 3D Green Planet Cutscene
        this.spaceCutscene = null;
        this.fortressEscapeCountdown = 0;
        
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

        // 11面以降の任意ステージワープ機能 (カスタム入力 & プリセットショートカット)
        const customStageInput = document.getElementById('custom-stage-input');
        const customWarpStartBtn = document.getElementById('custom-warp-start-btn');
        const customWarpBossBtn = document.getElementById('custom-warp-boss-btn');
        if (customWarpStartBtn && customStageInput) {
            customWarpStartBtn.addEventListener('click', () => {
                const st = Math.max(1, parseInt(customStageInput.value, 10) || 11);
                this.warpToStage(st, false);
            });
        }
        if (customWarpBossBtn && customStageInput) {
            customWarpBossBtn.addEventListener('click', () => {
                const st = Math.max(1, parseInt(customStageInput.value, 10) || 11);
                this.warpToStage(st, true);
            });
        }
        document.querySelectorAll('.quick-stage-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const st = parseInt(e.currentTarget.getAttribute('data-stage'), 10) || 11;
                if (customStageInput) customStageInput.value = st;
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
        this.groundBloodSplats = [];
        this.zorvals = [];
        this.bossSpawned = false;
        this.spaceCutscene = null;
        this.fortressEscapeCountdown = 0;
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

        // Clean entity arrays and unconditionally clear previous boss states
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
        this.groundBloodSplats = [];
        this.boss = null;
        this.bossActive = false;
        this.bossSpawned = false;
        this.spaceCutscene = null;
        this.fortressEscapeCountdown = 0;

        // Base stage scroll speed (reaches 1.5x at stage 11)
        const normalSpeed = Math.min(1.5, 1.0 + (stageNum - 1) * 0.05);
        this.scrollSpeed = normalSpeed;

        // Respawn player
        this.player.isDead = false;
        this.player.invulnerable = false;
        this.player.respawn(this.virtualWidth / 2, this.virtualHeight * 0.75);

        // Generate Stage (Reset previous stage transition completely AFTER generateMap on warp)
        this.map.generateMap(stageNum);
        this.map.prevStageTheme = null;
        this.map.prevGrassPattern = null;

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
        this.scrollSpeed = Math.min(1.5, 1.0 + (this.difficultyLevel - 1) * 0.05);
        this.scrollY = this.map.mapLength - this.virtualHeight;
        this.map.generateMap(this.difficultyLevel); // ステージ番号を渡す
        this.bossSpawned = false;
        this.zorvals = []; // 次のステージでメルメル入れ替え
        this.groundBloodSplats = []; // Clear previous stage's boss blood stains completely!
        this.bossFragments = []; // Clear lingering boss fragments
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

        ctx = getCtx('cdx-vortex');
        if (ctx) g.drawVortex(ctx, cx, cy, 32, 32, t * 0.05);

        ctx = getCtx('cdx-zegroff');
        if (ctx) g.drawZegroff(ctx, cx, cy, 32, 32, t * 0.05, false);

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

        ctx = getCtx('cdx-zolgos');
        if (ctx) g.drawZolgos(ctx, cx, cy, 34, 34, t * 0.05, false);

        ctx = getCtx('cdx-gilgar');
        if (ctx) g.drawGilgar(ctx, cx, cy, 34, 34, t * 0.05);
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

        // 0. Stage 10 (10の倍数面) クリア後の宇宙脱出＆立体緑惑星アプローチ演出
        if (this.spaceCutscene && this.spaceCutscene.active) {
            this.updateSpaceCutscene();
            return;
        }

        // ボス墜落後、少し間を置いてから要塞脱出演出へ移行
        if (this.fortressEscapeCountdown > 0) {
            this.fortressEscapeCountdown--;
            if (this.fortressEscapeCountdown <= 0) {
                this.startSpaceEscapeCutscene();
                return;
            }
        }

        // 1. Scroll background map
        if (!this.bossActive) {
            this.scrollY -= this.scrollSpeed;
            if (this.scrollY <= 600 && !this.bossSpawned) {
                this.bossSpawned = true;
                this.triggerBossBattle();
            }
            // 10の倍数面でボス撃破・墜落演出待機中は先に通常ループさせない
            const waitingForSpaceEscape = (this.difficultyLevel % 10 === 0) &&
                this.bossSpawned &&
                (this.fortressEscapeCountdown > 0 || (this.boss && this.boss.crashing));
            if (waitingForSpaceEscape && this.scrollY < 90) {
                this.scrollY = 90;
            }
            // If scrolled to the end (loop map endlessly, victory screen is bypassed)
            if (this.scrollY <= 0 && !waitingForSpaceEscape) {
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
        // 10の倍数面ボス撃破〜宇宙脱出演出中は新規雑魚スポーンを停止
        if ((this.spaceCutscene && this.spaceCutscene.active) ||
            this.fortressEscapeCountdown > 0 ||
            ((this.difficultyLevel % 10 === 0) && this.boss && this.boss.crashing)) {
            return;
        }

        // A. Air Enemies Spawn (Periodic waves)
        this.airSpawnTimer--;
        if (this.airSpawnTimer <= 0) {
            // Progressive wave frequency: continuous scaling without hard cap at Stage 10
            // 難易度調整: 成長勾配を0.055→0.035へ（11面で約1.35倍に出現頻度をマイルド化）
            const freqDiv = 1.0 + (this.difficultyLevel - 1) * 0.035;
            this.airSpawnTimer = (250 + Math.random() * 90) / freqDiv;
            
            // Choose wave configuration based on stage theme (loops 1-10 themes)
            const currentStage = (((this.difficultyLevel - 1) % 10) + 1);
            const airTables = {
                1: ['tonroid', 'chara', 'seeso', 'raidos', 'fleeno'], // 面1: ナスカ
                2: ['tonroid', 'seeso', 'inakappe', 'kashi', 'fleeno', 'gyrol'], // 面2: 砂漠
                3: ['miele', 'chara', 'kashi', 'dolgan', 'gyrol', 'vortex'], // 面3: 雪原
                4: ['raidos', 'fleeno', 'inakappe', 'spirox', 'tonroid', 'chara'], // 面4: 密林
                5: ['miele', 'gyrol', 'spirox', 'dolgan', 'zegroff', 'vortex'], // 面5: 夜景
                6: ['spirox', 'giradospario', 'carlbara', 'dolgan', 'inakappe', 'zegroff'], // 面6: 溶岩
                7: ['fleeno', 'gyrol', 'vortex', 'giradospario', 'raidos', 'dolgan'], // 面7: 深海
                8: ['carlbara', 'dolgan', 'zegroff', 'seeso', 'miele', 'giradospario'], // 面8: 黄金
                9: ['spirox', 'vortex', 'zegroff', 'giradospario', 'carlbara', 'kashi'], // 面9: 天空
                10: ['carlbara', 'spirox', 'miele', 'dolgan', 'gyrol', 'kashi', 'seeso'] // 面10: 10面調整（11面より体感簡単になるよう精鋭の過密出現を緩和）
            };
            const stagePool = airTables[currentStage] || airTables[1];

            // Progressive multiple simultaneous waves: 決して上限で頭打ちにならず無限に増え続ける
            // 難易度調整: 11面で2編隊（過密緩和）、16面から3編隊、25面から4編隊と段階的に拡大
            const simultaneousWaves = Math.min(8, Math.floor(1 + (this.difficultyLevel - 1) * 0.12));

            for (let w = 0; w < simultaneousWaves; w++) {
                const type = stagePool[Math.floor(Math.random() * stagePool.length)];
                const isDolgan = (type === 'dolgan');
                const isGiradospario = (type === 'giradospario');
                const isZegroff = (type === 'zegroff');
                const isVortex = (type === 'vortex');
                const baseCount = (type === 'carlbara') ? 1 : ((isDolgan || isGiradospario || isZegroff || isVortex) ? 3 : (4 + Math.floor(Math.random() * 3)));
                // 面が進むほど編隊内の機数も微増（最大+3機、11面では+0機、18面以降+1機）
                const bonusCount = Math.min(3, Math.floor((this.difficultyLevel - 1) * 0.05));
                const count = (type === 'carlbara') ? 1 : (baseCount + bonusCount);

                const startX = Math.random() * (this.virtualWidth - 140) + 70;
                const waveType = Math.random();
                const waveDelay = w * 160; // slight offset between simultaneous waves
                
                // Spawn wave in sequence
                for (let i = 0; i < count; i++) {
                    setTimeout(() => {
                        if (this.state !== 'PLAYING' || this.bossActive) return;
                        const offset = (isDolgan || isGiradospario || isZegroff) ? i * 45 : i * 20;
                        const enemyX = (isDolgan || isGiradospario || isZegroff)
                            ? startX + (isGiradospario ? (Math.random() * 80 - 40) : (i - 1) * 45)
                            : startX + (waveType < 0.5 ? offset : -offset);
                        const spawnY = -20 - (isGiradospario ? i * 40 : (isDolgan ? i * 30 : (isZegroff ? i * 35 : 0)));
                        const ae = new AirEnemy(enemyX, spawnY, type);
                        if (type === 'fleeno' || type === 'giradospario' || type === 'vortex') ae.spawnX = enemyX;
                        this.airEnemies.push(ae);
                    }, waveDelay + i * (isGiradospario ? 120 : (isZegroff ? 180 : 220)));
                }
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

        // Clear any ground enemies / spawns in the boss arena (y < 1500) so no pyramids appear
        if (this.groundEnemies) {
            this.groundEnemies = this.groundEnemies.filter(e => e.mapY > 1500);
        }
        if (this.map && this.map.groundEnemySpawns) {
            this.map.groundEnemySpawns = this.map.groundEnemySpawns.filter(s => s.y > 1500);
        } 
        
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
            // Stage 10: Omega Genesis / Bio-Brain Core (6 Turrets: 外郭4門＋内輪2門に調整し11面より体感突破しやすく)
            for (let i = 0; i < 4; i++) {
                const ang = (i * Math.PI / 2) + Math.PI / 4;
                bossHatches.push({
                    lx: Math.round(Math.cos(ang) * 98),
                    ly: Math.round(Math.sin(ang) * 98),
                    destroyed: false
                });
            }
            // 内輪2門（上下）
            bossHatches.push({ lx: 0, ly: -52, destroyed: false });
            bossHatches.push({ lx: 0, ly: 52, destroyed: false });
        }

        const isBio = (stageTheme === 10);
        this.boss = {
            x: this.virtualWidth / 2,
            y: -50, // closer to view so it glides smoothly onto screen without silent pause
            targetY: 160,
            size: 220,
            coreHealth: 1,
            coreExposed: false,
            entered: false,
            driftTimer: 0,
            hitFlash: 0,
            destroyed: false,
            isBioBoss: isBio,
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
                // Gentle bullet speed curve (1.5x at Stage 11, matching scroll speed scaling)
                const bSpeed = 3.6 * Math.min(1.5, 1.0 + (this.difficultyLevel - 1) * 0.05);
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
                
                // Bullet speed difficulty multiplier (gentle 1.5x curve at Stage 11)
                const bSpeed = 3.6 * Math.min(1.5, 1.0 + (this.difficultyLevel - 1) * 0.05);
                const fastBulletSpeed = 5.2 * Math.min(1.5, 1.0 + (this.difficultyLevel - 1) * 0.05);

                if (shootPattern === 'single') {
                    // 15面以降に低確率で2way弾に昇格（11面付近の弾幕激化を防止）
                    if (this.difficultyLevel >= 15 && Math.random() < Math.min(0.5, (this.difficultyLevel - 14) * 0.04)) {
                        const angle = Math.atan2(py - sy, px - sx);
                        this.enemyBullets.push(new EnemyBullet(sx, sy, px, py, angle - 0.15, bSpeed));
                        this.enemyBullets.push(new EnemyBullet(sx, sy, px, py, angle + 0.15, bSpeed));
                    } else {
                        this.enemyBullets.push(new EnemyBullet(sx, sy, px, py, null, bSpeed));
                    }
                } else if (shootPattern === '3way') {
                    // Target angle
                    const angle = Math.atan2(py - sy, px - sx);
                    // 20面以降は4way/5wayに微増
                    if (this.difficultyLevel >= 20) {
                        for (let i = -2; i <= 2; i++) {
                            this.enemyBullets.push(new EnemyBullet(sx, sy, px, py, angle + i * 0.22, bSpeed));
                        }
                    } else {
                        // 3-way spread: target angle, angle - 0.25, angle + 0.25
                        this.enemyBullets.push(new EnemyBullet(sx, sy, px, py, angle, bSpeed));
                        this.enemyBullets.push(new EnemyBullet(sx, sy, px, py, angle - 0.25, bSpeed));
                        this.enemyBullets.push(new EnemyBullet(sx, sy, px, py, angle + 0.25, bSpeed));
                    }
                } else if (shootPattern === '5way') {
                    const angle = Math.atan2(py - sy, px - sx);
                    // 25面以降は7wayに微増
                    const spreadHalf = this.difficultyLevel >= 25 ? 3 : 2;
                    for (let i = -spreadHalf; i <= spreadHalf; i++) {
                        this.enemyBullets.push(new EnemyBullet(sx, sy, px, py, angle + i * 0.20, bSpeed));
                    }
                } else if (shootPattern === 'radial5') {
                    const angle = Math.atan2(py - sy, px - sx);
                    // 5-way wide radial fan (22面以降は7way放射)
                    const spreadHalf = this.difficultyLevel >= 22 ? 3 : 2;
                    for (let i = -spreadHalf; i <= spreadHalf; i++) {
                        this.enemyBullets.push(new EnemyBullet(sx, sy, px, py, angle + i * 0.32, bSpeed * 0.9));
                    }
                } else if (shootPattern === 'burst') {
                    // Fire sequence (16面以降は発射数が3→4発、26面以降は5発に漸増)
                    const burstCount = Math.min(5, 3 + Math.floor((this.difficultyLevel - 1) * 0.05));
                    for (let b = 0; b < burstCount; b++) {
                        setTimeout(() => {
                            if (this.state === 'PLAYING' && !enemy.toRemove && !this.player.isDead) {
                                this.enemyBullets.push(new EnemyBullet(enemy.x, enemy.screenY, this.player.x, this.player.y, null, bSpeed));
                            }
                        }, b * 150);
                    }
                } else if (shootPattern === 'fast') {
                    // Fast targeted bullet (25面以降は高速2連射)
                    this.enemyBullets.push(new EnemyBullet(sx, sy, px, py, null, fastBulletSpeed));
                    if (this.difficultyLevel >= 25) {
                        setTimeout(() => {
                            if (this.state === 'PLAYING' && !enemy.toRemove && !this.player.isDead) {
                                this.enemyBullets.push(new EnemyBullet(enemy.x, enemy.screenY, this.player.x, this.player.y, null, fastBulletSpeed));
                            }
                        }, 120);
                    }
                } else if (shootPattern === 'twin') {
                    // Gilgar twin cannon shots
                    this.enemyBullets.push(new EnemyBullet(sx - 5, sy, px, py, null, bSpeed * 1.05));
                    this.enemyBullets.push(new EnemyBullet(sx + 5, sy, px, py, null, bSpeed * 1.05));
                }
            }
        });
        this.groundEnemies = this.groundEnemies.filter(enemy => !enemy.toRemove);

        // Update Enemy Bullets
        this.enemyBullets.forEach(bullet => bullet.update());
        this.enemyBullets = this.enemyBullets.filter(bullet => !bullet.toRemove);

        // Update Boss details
        if (this.bossActive && this.boss && !this.boss.destroyed) {
            // Boss majestic glide entry (continuous descent, then seamless sway without teleport)
            if (!this.boss.entered) {
                this.boss.x = this.virtualWidth / 2;
                if (this.boss.y < this.boss.targetY) {
                    const entrySpeed = (this.boss.y < 40) ? 2.5 : 1.4;
                    this.boss.y = Math.min(this.boss.targetY, this.boss.y + entrySpeed);
                } else {
                    this.boss.y = this.boss.targetY;
                    this.boss.entered = true;
                    this.boss.driftTimer = 0;
                }
            } else {
                // Smooth ease-in sway drift: Begins seamlessly at center with zero sudden jump!
                this.boss.driftTimer = (this.boss.driftTimer || 0) + 1;
                const easeIn = Math.min(1.0, this.boss.driftTimer / 75); // 1.25s smooth gentle sway ramp-up
                this.boss.x = this.virtualWidth / 2 + Math.sin(this.boss.driftTimer * 0.012) * (75 * easeIn);
                this.boss.y = this.boss.targetY + Math.sin(this.boss.driftTimer * 0.008) * (18 * easeIn);

                // Core becomes exposed (red, destroyable) only when ALL 8 hatches are gone
                const allDestroyed = this.boss.hatches.every(h => h.destroyed);
                this.boss.coreExposed = allDestroyed;

                // 弾数スケーリング: 11面以降も徐々に砲撃間隔が短縮（最速45フレームまでマイルドに漸減）
                const bossFireInterval = Math.max(45, Math.round(130 - (this.difficultyLevel - 1) * 2.8));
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
                        // 同時発射数: 1〜8面は1発、9〜18面は2発、19〜28面は3発、29面以降は4発
                        let maxFire = 1;
                        if (this.difficultyLevel >= 29) {
                            maxFire = 4;
                        } else if (this.difficultyLevel >= 19) {
                            maxFire = 3;
                        } else if (this.difficultyLevel >= 9) {
                            maxFire = 2;
                        }
                        const fireCount = Math.min(maxFire, activeTurrets.length);
                        // 弾速も11面で1.5倍となる緩やかな増加に調整
                        const bSpeed = 2.0 * Math.min(1.5, 1.0 + (this.difficultyLevel - 1) * 0.05);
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
            if (!this.boss.landed) {
                this.boss.crashTimer--;
                const totalCrash = this.boss.totalCrashTime || 1200;
                const progress = (totalCrash - this.boss.crashTimer) / totalCrash;
                const isBio = (this.boss.isBioBoss === true);
                
                // 2x Faster Descent (cinematic, responsive breakup)
                this.boss.x += (this.boss.vx || 0);
                this.boss.y += this.scrollSpeed * 0.22 + 0.42;
                
                // 2x Faster rotation
                this.boss.rotation = (this.boss.rotation || 0) + (this.boss.rotSpeed || 0.0032);
                
                // Shrinks gradually toward 50% scale over 1200 frames (~20 seconds)
                this.boss.scale = Math.max(0.5, 1.0 - (1.0 - 0.5) * progress);

                // Continuous slow-motion explosions & visceral eruptions
                if (this.time % 6 === 0) {
                    const range = 65 * this.boss.scale;
                    const ox = this.boss.x + (Math.random() * range * 2 - range);
                    const oy = this.boss.y + (Math.random() * range * 2 - range);
                    const expSize = (Math.random() > 0.6) ? 75 : 50;
                    const isGas = Math.random() < 0.65;
                    const type = isGas ? 'gasoline' : (isBio ? 'fire' : 'air');
                    const style = isGas ? 'gasoline' : (isBio ? 'both' : 'fire');
                    this.explosions.push(new Explosion(ox, oy, expSize * this.boss.scale, type, style));
                    
                    if (isBio) {
                        // Continuous blood dropping to ground during descent
                        if (this.time % 18 === 0) {
                            this.spawnGroundBlood(ox, oy, 40 * this.boss.scale, 2);
                        }
                        // ── CONTINUOUS 5X SLOW-MO BLOOD & VISCERA FOUNTAIN ──
                        const bloodColors = ['#ff1744', '#b71c1c', '#ff5252', '#880e4f', '#d50000', '#f48fb1', '#800020'];
                        for (let p = 0; p < 8; p++) {
                            const bColor = bloodColors[Math.floor(Math.random() * bloodColors.length)];
                            const pt = new Particle(ox, oy, bColor);
                            const bAng = Math.random() * Math.PI * 2;
                            const bSpd = (Math.random() * 6.0 + 2.0) * 0.22; // 5x slower
                            pt.vx = Math.cos(bAng) * bSpd;
                            pt.vy = Math.sin(bAng) * bSpd + 0.35;
                            pt.maxLife = 70 + Math.random() * 60;
                            this.particles.push(pt);
                        }
                        // Continuously spawn flying meat shreds and torn visceral organs (5x slower)
                        if (this.time % 15 === 0) {
                            const oAng = Math.random() * Math.PI * 2;
                            this.bossFragments.push({
                                type: (Math.random() > 0.5 ? 'meat_chunk' : 'viscera_organ'),
                                x: ox,
                                y: oy,
                                vx: Math.cos(oAng) * (Math.random() * 0.6 + 0.3),
                                vy: Math.sin(oAng) * 0.4 + 0.36,
                                gravity: 0.01,
                                rot: Math.random() * Math.PI * 2,
                                vRot: (Math.random() * 0.024 - 0.012),
                                scale: this.boss.scale * 0.75,
                                decayScale: 0.0003,
                                size: 18 + Math.random() * 16,
                                life: 800,
                                color: (Math.random() > 0.5 ? '#ff1744' : '#800c2a')
                            });
                        }
                    } else {
                        // Heavy dense smoke & fiery spark trails (5x slower)
                        for (let p = 0; p < 3; p++) {
                            const pt = new Particle(ox, oy, Math.random() > 0.4 ? '#ff5500' : '#444444');
                            pt.vx = (Math.random() * 0.8 - 0.4);
                            pt.vy = (Math.random() * 0.8 - 0.4) - 0.2;
                            pt.maxLife = 70 + Math.random() * 60;
                            this.particles.push(pt);
                        }
                    }
                    
                    if (this.time % 20 === 0) {
                        this.audio.playAirExplosion();
                    }
                }

                // Occasionally a detached hull plate/chunk chips off and falls (2x faster)
                if (this.time % 16 === 0 && Math.random() < 0.8) {
                    const chipAngle = Math.random() * Math.PI * 2;
                    const chipDist = 45 * this.boss.scale;
                    this.bossFragments.push({
                        type: isBio ? 'brain_clump' : 'armor_block',
                        x: this.boss.x + Math.cos(chipAngle) * chipDist,
                        y: this.boss.y + Math.sin(chipAngle) * chipDist,
                        vx: Math.cos(chipAngle) * 0.72,
                        vy: 0.56 + Math.random() * 0.48,
                        gravity: 0.02,
                        rot: Math.random() * Math.PI * 2,
                        vRot: (Math.random() * 0.04 - 0.02),
                        rotX: isBio ? 0 : Math.random() * Math.PI,
                        vRotX: isBio ? 0 : (Math.random() * 0.04 - 0.02),
                        rotY: isBio ? 0 : Math.random() * Math.PI,
                        vRotY: isBio ? 0 : (Math.random() * 0.04 - 0.02),
                        scale: this.boss.scale * 0.6,
                        decayScale: 0.001,
                        size: 20 + Math.random() * 14,
                        life: 450,
                        landed: false
                    });
                }

                // (Fragment update moved to unified handler below so fragments land and scroll out)

                // FINAL GROUND IMPACT: Body crashes onto the terrain with a colossal explosion
                if (this.boss.crashTimer <= 0) {
                    this.boss.landed = true;
                    this.boss.scale = 0.5;
                    this.boss.landedRotation = this.boss.rotation;

                    // 10の倍数面（機械要塞）では墜落後しばらく余韻を見せてから宇宙脱出アニメーションを開始
                    if (this.difficultyLevel % 10 === 0 && !this.spaceCutscene && this.fortressEscapeCountdown <= 0) {
                        this.fortressEscapeCountdown = 155;
                    }

                    // Colossal gasoline fiery explosion
                    this.explosions.push(new Explosion(this.boss.x, this.boss.y, 160, 'gasoline', 'gasoline'));
                    this.explosions.push(new Explosion(this.boss.x - 35, this.boss.y - 25, 110, 'gasoline', 'gasoline'));
                    this.explosions.push(new Explosion(this.boss.x + 35, this.boss.y + 20, 110, 'gasoline', 'gasoline'));
                    this.explosions.push(new Explosion(this.boss.x, this.boss.y, 130, 'ground'));

                    // Ground blood staining on impact for bio boss
                    if (isBio) {
                        this.spawnGroundBlood(this.boss.x, this.boss.y, 130, 8);
                    }

                    // Crisp fast-fading sparks (yellow lingering shortened)
                    for (let p = 0; p < 35; p++) {
                        const pt = new Particle(this.boss.x, this.boss.y, Math.random() > 0.5 ? '#ff4444' : '#ffaa00');
                        pt.vx = (Math.random() * 8 - 4);
                        pt.vy = (Math.random() * 8 - 4);
                        pt.maxLife = 20 + Math.random() * 12;
                        this.particles.push(pt);
                    }

                    this.audio.playGroundExplosion();
                    this.audio.playGroundExplosion();

                    // Delayed secondary gasoline ground detonations in the smoking crater
                    for (let i = 0; i < 3; i++) {
                        const ex = this.boss.x + (Math.random() * 80 - 40);
                        const ey = this.boss.y + (Math.random() * 80 - 40);
                        setTimeout(() => {
                            if (this.boss && this.state === 'PLAYING') {
                                this.explosions.push(new Explosion(ex, ey, 75, 'gasoline', 'gasoline'));
                                if (isBio) {
                                    this.spawnGroundBlood(ex, ey, 45, 2);
                                }
                                this.audio.playGroundExplosion();
                            }
                        }, 120 + i * 160);
                    }
                }
            } else {
                // Landed phase: crashed burning wreckage stays intact on the ground and scrolls away
                this.boss.y += this.scrollSpeed;
                this.boss.rotation = this.boss.landedRotation;

                // Residual smoke from wreckage
                if (this.time % 16 === 0) {
                    const ox = this.boss.x + (Math.random() * 60 - 30);
                    const oy = this.boss.y + (Math.random() * 60 - 30);
                    this.particles.push(new Particle(ox, oy, '#555555'));
                }

                if (this.boss.y - this.boss.size * 0.4 > this.virtualHeight + 80) {
                    this.boss = null;
                    this.scrollSpeed = Math.min(1.5, 1.0 + (this.difficultyLevel - 1) * 0.05);
                }
            }
        }

        // ── UPDATE BOSS FRAGMENTS: AIR TRAVEL, GROUND LANDING & TERRAIN SCROLL-OUT ──
        if (this.bossFragments && this.bossFragments.length > 0) {
            const isBossLanded = Boolean(this.boss && this.boss.landed);
            const bossX = this.boss ? this.boss.x : this.virtualWidth / 2;
            const bossY = this.boss ? this.boss.y : this.virtualHeight * 0.7;

            this.bossFragments.forEach(frag => {
                // Check if fragment should touch down onto the terrain:
                // Smooth landing trigger: when boss crashes down or fragment reaches ground altitude (scale ~0.5)
                if (!frag.landed) {
                    if (isBossLanded || frag.scale <= 0.50 || (frag.life && frag.life <= 80)) {
                        frag.landed = true;
                        // Smoothly ease scale towards 0.5 without sudden snap
                        frag.targetScale = 0.5;
                        frag.vx = 0;
                        frag.vy = 0;
                        frag.gravity = 0;
                        frag.vRot = 0;
                        frag.vRotX = 0;
                        frag.vRotY = 0;

                        // Bio fragment landing splashes blood onto terrain!
                        if (frag.type === 'giant_eyeball') {
                            this.spawnGroundBlood(frag.x, frag.y, 65, 3);
                        } else if (frag.type === 'viscera_organ' || frag.type === 'severed_brain_lobe' || frag.type === 'meat_chunk') {
                            this.spawnGroundBlood(frag.x, frag.y, 35, 1);
                        }

                        // Small impact thud / dust
                        const impactColor = (frag.type === 'giant_eyeball' || frag.type === 'viscera_organ' || frag.type === 'severed_brain_lobe') ? '#880e4f' : '#666666';
                        for (let d = 0; d < 5; d++) {
                            const dp = new Particle(frag.x, frag.y, impactColor);
                            dp.vx = (Math.random() * 2 - 1);
                            dp.vy = (Math.random() * 2 - 1);
                            dp.maxLife = 25;
                            this.particles.push(dp);
                        }
                    }
                }

                if (frag.landed) {
                    // GROUND PHASE: Rests on terrain and scrolls down continuously with the map & boss wreckage!
                    // Giant eyeball: stays attached to boss socket, softly resting and trembling
                    if (frag.targetScale && frag.scale > frag.targetScale) {
                        frag.scale += (frag.targetScale - frag.scale) * 0.1; // smooth ease-in to grounded scale
                    }
                    frag.y += this.scrollSpeed;

                    if (frag.type === 'giant_eyeball') {
                        // Soft organic shivering while lying on the ground ("ブルブルと揺れたまま地上に横たわる")
                        frag.shiverX = Math.sin(this.time * 0.5) * 1.2 + Math.cos(this.time * 1.2) * 0.6;
                        frag.shiverY = Math.cos(this.time * 0.6) * 0.9 + Math.sin(this.time * 1.4) * 0.4;

                        if (frag.nerveSegments) {
                            // Anchor nerve root to the boss wreckage center socket
                            frag.nerveSegments[frag.nerveSegments.length - 1].x = bossX;
                            frag.nerveSegments[frag.nerveSegments.length - 1].y = bossY;
                            for (let s = 0; s < frag.nerveSegments.length; s++) {
                                frag.nerveSegments[s].y += this.scrollSpeed;
                                // Subtle tremor through nerves
                                if (s > 0 && s < frag.nerveSegments.length - 1) {
                                    frag.nerveSegments[s].x += Math.sin(this.time * 0.2 + s) * 0.35;
                                    frag.nerveSegments[s].y += Math.cos(this.time * 0.25 + s) * 0.25;
                                }
                            }
                        }
                        if (frag.nerveBranch) {
                            frag.nerveBranch.forEach(bSeg => {
                                bSeg.y += this.scrollSpeed;
                            });
                        }
                    } else {
                        if (frag.nerveSegments) {
                            frag.nerveSegments.forEach(seg => {
                                seg.y += this.scrollSpeed;
                            });
                        }
                        if (frag.nerveBranch) {
                            frag.nerveBranch.forEach(bSeg => {
                                bSeg.y += this.scrollSpeed;
                            });
                        }
                    }
                } else {
                    // AIR PHASE: Flies outward and falls toward ground
                    if (frag.type === 'giant_eyeball') {
                        // Eye arcs upward, then falls alongside the descending boss body smoothly
                        frag.x += frag.vx;
                        frag.y += frag.vy;
                        if (frag.gravity) frag.vy += frag.gravity;

                        // Tether constraint: dragged with the crashing boss body so it falls in sync
                        const targetTetherX = bossX + (frag.tetherOffset ? frag.tetherOffset.x : 0);
                        const targetTetherY = bossY + (frag.tetherOffset ? frag.tetherOffset.y : 45);
                        frag.vx += (targetTetherX - frag.x) * 0.02;
                        frag.vy += (targetTetherY - frag.y) * 0.02;

                        // Damping so movement is smooth and non-erratic
                        frag.vx *= 0.96;
                        frag.vy *= 0.96;

                        // Gradual continuous scale reduction synced to boss scale as it plummets
                        if (this.boss) {
                            frag.scale += (this.boss.scale - frag.scale) * 0.08;
                        } else {
                            frag.scale = Math.max(0.5, frag.scale - 0.001);
                        }

                        // Gentle tremor in flight
                        frag.shiverX = Math.sin(this.time * 0.3) * 0.8;
                        frag.shiverY = Math.cos(this.time * 0.4) * 0.8;
                        frag.rot += frag.vRot;

                        // Update trailing nerve cords connected directly between eyeball (frag.x, frag.y) and boss socket (bossX, bossY)
                        if (frag.nerveSegments) {
                            // First segment stays on eyeball, last segment anchors in boss center socket
                            frag.nerveSegments[0].x = frag.x;
                            frag.nerveSegments[0].y = frag.y;
                            frag.nerveSegments[frag.nerveSegments.length - 1].x = bossX;
                            frag.nerveSegments[frag.nerveSegments.length - 1].y = bossY;

                            // Smooth catenary / bezier relaxation along the nerve cord
                            for (let s = 1; s < frag.nerveSegments.length - 1; s++) {
                                const prev = frag.nerveSegments[s - 1];
                                const next = frag.nerveSegments[s + 1];
                                const idealX = (prev.x + next.x) * 0.5;
                                const idealY = (prev.y + next.y) * 0.5 + 1.2;
                                frag.nerveSegments[s].x += (idealX - frag.nerveSegments[s].x) * 0.45;
                                frag.nerveSegments[s].y += (idealY - frag.nerveSegments[s].y) * 0.45;
                            }
                        }
                        if (frag.nerveBranch) {
                            const root = frag.nerveSegments ? (frag.nerveSegments[4] || frag) : frag;
                            let bPrevX = root.x + 8;
                            let bPrevY = root.y;
                            for (let b = 0; b < frag.nerveBranch.length; b++) {
                                const bSeg = frag.nerveBranch[b];
                                const bdx = bPrevX - bSeg.x;
                                const bdy = bPrevY - bSeg.y;
                                const bdist = Math.sqrt(bdx * bdx + bdy * bdy);
                                const bTarget = 8;
                                if (bdist > bTarget) {
                                    bSeg.x += (bdx / bdist) * (bdist - bTarget) * 0.65;
                                    bSeg.y += (bdy / bdist) * (bdist - bTarget) * 0.65;
                                }
                                bSeg.x += Math.sin(this.time * 0.2 + b) * 0.4;
                                bPrevX = bSeg.x;
                                bPrevY = bSeg.y;
                            }
                        }
                    } else {
                        // Standard debris
                        frag.x += frag.vx;
                        if (frag.gravity) frag.vy += frag.gravity;
                        frag.y += frag.vy + this.scrollSpeed * 0.1;
                        frag.rot += frag.vRot;
                        if (frag.vRotX) frag.rotX = (frag.rotX || 0) + frag.vRotX;
                        if (frag.vRotY) frag.rotY = (frag.rotY || 0) + frag.vRotY;
                        frag.scale = Math.max(0.5, frag.scale - (frag.decayScale || 0.0008));
                        if (frag.life) frag.life--;
                    }

                    // Continuous blood / spark trails during flight
                    if (this.time % 4 === 0) {
                        if (frag.type === 'giant_eyeball') {
                            const bloodPt = new Particle(frag.x, frag.y, Math.random() > 0.4 ? '#b71c1c' : '#ff1744');
                            bloodPt.vx = (Math.random() * 0.8 - 0.4);
                            bloodPt.vy = -0.3;
                            bloodPt.maxLife = 35;
                            this.particles.push(bloodPt);
                        } else if (frag.type === 'viscera_organ' || frag.type === 'brain_clump' || frag.type === 'severed_brain_lobe') {
                            const pt = new Particle(frag.x, frag.y, Math.random() > 0.5 ? '#b71c1c' : '#ff4081');
                            pt.vx = (Math.random() * 0.8 - 0.4);
                            pt.vy = (Math.random() * 0.8 - 0.4);
                            pt.maxLife = 35;
                            this.particles.push(pt);
                        } else {
                            const pt = new Particle(frag.x, frag.y, Math.random() > 0.4 ? '#ff6600' : '#444444');
                            pt.vx = (Math.random() * 0.8 - 0.4);
                            pt.vy = (Math.random() * 0.8 - 0.4);
                            pt.maxLife = 30;
                            this.particles.push(pt);
                        }
                    }
                }
            });

            // Scroll out: naturally removed once scrolled past the bottom edge of the screen!
            this.bossFragments = this.bossFragments.filter(f => f.y - (f.size || 30) < this.virtualHeight + 120);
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
                const bSpeed = 3.0 * Math.min(1.5, 1.0 + (this.difficultyLevel - 1) * 0.05);
                this.enemyBullets.push(new EnemyBullet(zorval.x, zorval.y, this.player.x, this.player.y, null, bSpeed));
            }
        });
        this.zorvals = this.zorvals.filter(z => !z.toRemove);

        // ボス戦中、ゾルバルがやっつけられて減ったら自動補充（難易度でスケーリング）
        if (this.bossActive && this.boss && !this.boss.destroyed) {
            // 難易度調整: 補充上限と同時数をマイルド化（11面で同時最大4体、総数14体程度）
            const maxActiveZorvals = Math.min(6, 2 + Math.floor((this.difficultyLevel - 1) * 0.25));
            const maxZorvalsLimit = 4 + (this.difficultyLevel - 1) * 2;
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
                    else if (enemy.type === 'zolgos')   points = 500;
                    else if (enemy.type === 'gilgar')   points = 350;

                    // Trigger ground explosion
                    this.explosions.push(new Explosion(enemy.x, enemy.screenY, 40, 'ground'));
                    this.audio.playGroundExplosion();

                    this.addScore(points);
                    
                    // Spawn score popup
                    this.scoreTexts.push(new ScoreText(enemy.x, enemy.screenY, String(points), '#ffb703'));

                    // 地上砲台の撃ち返し弾（18面以降、面が進むにつれて確率上昇）
                    if (this.difficultyLevel >= 18 && !this.player.isDead && enemy.type !== 'solmac' && enemy.type !== 'pirkan' && enemy.type !== 'grankan') {
                        const groundRevChance = Math.min(0.75, (this.difficultyLevel - 15) * 0.025);
                        if (Math.random() < groundRevChance) {
                            const revSpeed = 3.0 * Math.min(1.5, 1.0 + (this.difficultyLevel - 1) * 0.05);
                            this.enemyBullets.push(new EnemyBullet(enemy.x, enemy.screenY, this.player.x, this.player.y, null, revSpeed));
                        }
                    }
                    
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
        this.boss.totalCrashTime = 560; // 2x faster than previous slow-mo (~9.3 seconds cinematic destruction)
        this.boss.crashTimer = 560;
        this.boss.scale = 1.0;
        this.boss.rotation = 0;
        this.boss.rotSpeed = 0.0032; // 2x faster death spin
        this.boss.vx = (Math.random() * 0.28 - 0.14); // 2x faster drift
        this.boss.crackLines = []; // internal structural fractures across the hull

        const stageTheme = ((this.difficultyLevel - 1) % 10) + 1;
        const isBioBoss = (stageTheme === 10);
        this.boss.isBioBoss = isBioBoss;

        // Pre-calculate 5 to 7 major hull fracture cracks across the boss body
        for (let i = 0; i < 6; i++) {
            const ang = (i * Math.PI) / 3 + (Math.random() * 0.3 - 0.15);
            const len = 45 + Math.random() * 35;
            this.boss.crackLines.push({
                x1: Math.cos(ang) * 15,
                y1: Math.sin(ang) * 15,
                x2: Math.cos(ang) * len,
                y2: Math.sin(ang) * len,
                bendX: Math.cos(ang + 0.3) * (len * 0.55),
                bendY: Math.sin(ang + 0.3) * (len * 0.55)
            });
        }

        // Initial core rupture: gasoline fire billowing eruption
        this.audio.playGroundExplosion();
        this.explosions.push(new Explosion(this.boss.x, this.boss.y, 140, 'gasoline', 'gasoline'));
        this.explosions.push(new Explosion(this.boss.x + (Math.random() * 40 - 20), this.boss.y + (Math.random() * 40 - 20), 100, 'gasoline', 'gasoline'));
        this.explosions.push(new Explosion(this.boss.x, this.boss.y, 90, 'fire'));

        if (isBioBoss) {
            // ── STAGE 10 VISCERAL POP-OUT: FULL BIO-ERUPTION! ──
            // 1. Primary Giant Eyeball pops out UPWARD & FORWARD ("まず真下よりやや上方に飛び出てそのままズルズルと本体と共に墜落して着地する")
            const baseSegments = [];
            for (let s = 0; s < 18; s++) {
                baseSegments.push({ x: this.boss.x, y: this.boss.y });
            }
            const branchSegments = [];
            for (let s = 0; s < 12; s++) {
                branchSegments.push({ x: this.boss.x, y: this.boss.y });
            }
            this.bossFragments.push({
                type: 'giant_eyeball',
                x: this.boss.x,
                y: this.boss.y - 10,
                // Pop out upward (negative vy: upward leap) and slightly to one side
                vx: (Math.random() * 0.8 - 0.4),
                vy: -2.8, // leaps upward first!
                gravity: 0.045, // pulled down by gravity with the falling boss body
                rot: 0,
                vRot: 0.005,
                scale: 1.0,
                decayScale: 0.0004,
                size: 52,
                life: 9999, // stays forever
                landed: false,
                tetherOffset: { x: (Math.random() * 60 - 30), y: 40 }, // offset relative to boss center where it rests
                nerveSegments: baseSegments,
                nerveBranch: branchSegments
            });

            // Initial blood spill around boss core
            this.spawnGroundBlood(this.boss.x, this.boss.y, 110, 4);

            // 2. Secondary Mini-Eyeballs bursting out laterally (5x slower)
            for (let e = 0; e < 2; e++) {
                const sideDir = (e === 0) ? -1 : 1;
                this.bossFragments.push({
                    type: 'mini_eyeball',
                    x: this.boss.x + sideDir * 35,
                    y: this.boss.y + 10,
                    vx: sideDir * (Math.random() * 0.9 + 0.7),
                    vy: Math.random() * 0.8 + 0.36,
                    gravity: 0.018,
                    rot: Math.random() * Math.PI * 2,
                    vRot: sideDir * 0.024,
                    scale: 1.0,
                    decayScale: 0.0008,
                    size: 24,
                    life: 580,
                    landed: false
                });
            }

            // 3. Severed Giant Cerebral Hemispheres (Left & Right Massive Brain Lobes drifting apart 5x slower)
            this.bossFragments.push({
                type: 'severed_brain_lobe',
                side: 'left',
                x: this.boss.x - 45,
                y: this.boss.y - 15,
                vx: -0.96, // 2x faster drift
                vy: 0.60,
                gravity: 0.016,
                rot: 0,
                vRot: -0.008,
                scale: 1.0,
                decayScale: 0.0008,
                size: 68,
                life: 600,
                landed: false
            });
            this.bossFragments.push({
                type: 'severed_brain_lobe',
                side: 'right',
                x: this.boss.x + 45,
                y: this.boss.y - 15,
                vx: 0.96, // 2x faster drift
                vy: 0.60,
                gravity: 0.016,
                rot: 0,
                vRot: 0.008,
                scale: 1.0,
                decayScale: 0.0008,
                size: 68,
                life: 600,
                landed: false
            });

            // 4. Writhing Intestine / Gut Tentacles spewing out (5x slower)
            for (let t = 0; t < 5; t++) {
                const tAng = (t * Math.PI * 2) / 5 + (Math.random() * 0.4 - 0.2);
                this.bossFragments.push({
                    type: 'intestine_gut',
                    x: this.boss.x,
                    y: this.boss.y,
                    vx: Math.cos(tAng) * (Math.random() * 1.0 + 0.5),
                    vy: Math.sin(tAng) * 0.8 + 0.64,
                    gravity: 0.02,
                    rot: Math.random() * Math.PI * 2,
                    vRot: (Math.random() * 0.032 - 0.016),
                    scale: 1.0,
                    decayScale: 0.0009,
                    size: 40,
                    life: 580,
                    landed: false
                });
            }

            // 5. Huge swarm of 22 flying internal viscera blobs drifting leisurely (5x slower)
            for (let v = 0; v < 22; v++) {
                const vAng = (v * Math.PI * 2) / 22 + (Math.random() * 0.2 - 0.1);
                const vSpd = (Math.random() * 3.4 + 1.2) * 0.40; // 2x faster than 5x
                const organTypes = ['viscera_organ', 'brain_clump', 'meat_chunk', 'bloody_tendon'];
                this.bossFragments.push({
                    type: organTypes[v % organTypes.length],
                    x: this.boss.x + Math.cos(vAng) * 25,
                    y: this.boss.y + Math.sin(vAng) * 25,
                    vx: Math.cos(vAng) * vSpd,
                    vy: Math.sin(vAng) * vSpd + 0.60,
                    gravity: 0.022,
                    rot: Math.random() * Math.PI * 2,
                    vRot: (Math.random() * 0.04 - 0.02),
                    scale: 1.0,
                    decayScale: 0.0009,
                    size: 24 + Math.random() * 20,
                    life: 580,
                    landed: false,
                    color: (v % 3 === 0) ? '#ff1744' : ((v % 3 === 1) ? '#b52355' : '#6b0820')
                });
            }

            // 6. Colossal full-screen geyser of blood blast covering the entire screen ("画面全てを覆うくらいに飛び散らせて")
            const bloodColors = ['#ff1744', '#b71c1c', '#ff5252', '#880e4f', '#d50000', '#f48fb1', '#800020', '#4a0011'];
            // 380 high-velocity blood droplets bursting radially to every corner of the screen
            for (let p = 0; p < 380; p++) {
                const color = bloodColors[Math.floor(Math.random() * bloodColors.length)];
                const size = 5 + Math.random() * 12;
                const shape = Math.random() < 0.4 ? 'splat' : 'circle';
                const pt = new Particle(this.boss.x, this.boss.y, color, size, shape);
                const ang = Math.random() * Math.PI * 2;
                // Speeds reaching up to 16px/frame, easily covering the 450x600 screen in 30-40 frames
                const spd = Math.random() * 14 + 2.0;
                pt.vx = Math.cos(ang) * spd;
                pt.vy = Math.sin(ang) * spd * 1.1 + 0.35; // expansive vertical and horizontal coverage
                pt.maxLife = 55 + Math.random() * 45;
                this.particles.push(pt);
            }

            // Scatter massive blood stains across the entire battlefield grid
            for (let s = 0; s < 16; s++) {
                const sx = Math.random() * this.virtualWidth;
                const sy = Math.random() * this.virtualHeight;
                this.spawnGroundBlood(sx, sy, 40 + Math.random() * 55, 2);
            }
        } else {
            // ── STAGES 1-9 MECHANICAL BOSSES: 5X SLOWER AIR BREAKUP & ARMOR BLOCKS ──
            // Spawn 8 to 12 major separating armor blocks that tumble in 5x slow-motion
            const armorSectors = 8;
            for (let a = 0; a < armorSectors; a++) {
                const aAng = (a * Math.PI * 2) / armorSectors + (Math.random() * 0.2 - 0.1);
                const spd = (Math.random() * 2.5 + 1.2) * 0.40; // 2x faster
                this.bossFragments.push({
                    type: 'armor_block',
                    x: this.boss.x + Math.cos(aAng) * 35,
                    y: this.boss.y + Math.sin(aAng) * 35,
                    vx: Math.cos(aAng) * spd,
                    vy: Math.sin(aAng) * spd + 0.50, // forward drift
                    gravity: 0.02,
                    rot: Math.random() * Math.PI * 2,
                    vRot: (Math.random() * 0.04 - 0.02),
                    rotX: Math.random() * Math.PI,
                    vRotX: (Math.random() * 0.04 - 0.02),
                    rotY: Math.random() * Math.PI,
                    vRotY: (Math.random() * 0.04 - 0.02),
                    scale: 1.0,
                    decayScale: 0.0009,
                    size: 28 + Math.random() * 16,
                    life: 580,
                    landed: false
                });
            }

            // Core containment rupture sparks (short-lived crisp sparks, yellow spore lingering removed!)
            for (let p = 0; p < 35; p++) {
                const pt = new Particle(this.boss.x, this.boss.y, Math.random() > 0.5 ? '#ffffff' : (Math.random() > 0.5 ? '#ffaa00' : '#ff3b30'));
                const ang = Math.random() * Math.PI * 2;
                const spd = (Math.random() * 8 + 3) * 0.35;
                pt.vx = Math.cos(ang) * spd;
                pt.vy = Math.sin(ang) * spd;
                pt.maxLife = 22 + Math.random() * 14; // Shortened, no more endless spinning
                this.particles.push(pt);
            }
        }

        // Stop Boss BGM, play Victory Fanfare, then resume normal BGM
        this.audio.stopBGM();
        this.audio.playVictoryFanfare(() => {
            const isFortressEscapePending = (this.difficultyLevel % 10 === 0) &&
                (this.fortressEscapeCountdown > 0 || (this.boss && this.boss.crashing) || (this.spaceCutscene && this.spaceCutscene.active));
            if (this.state === 'PLAYING' && !isFortressEscapePending) {
                this.audio.startBGM('gameplay');
            }
        });

        // Instantly award points for destroying boss
        this.addScore(2000);
        this.scoreTexts.push(new ScoreText(this.boss.x, this.boss.y, "2000", '#00ffd8'));

        // Resume gentle map scroll (0.35) during crash so screen drifts slowly and keeps boss on screen
        this.bossActive = false;
        this.scrollSpeed = 0.35;
    }

    // Spawn sprawling crimson blood splats on the ground that scroll with terrain
    spawnGroundBlood(screenX, screenY, baseRadius = 60, splatCount = 3) {
        if (!this.groundBloodSplats) this.groundBloodSplats = [];
        const worldY = this.scrollY + screenY;
        const bloodAlphas = [
            'rgba(140, 5, 25, 0.88)',
            'rgba(180, 10, 35, 0.85)',
            'rgba(90, 0, 18, 0.92)',
            'rgba(120, 0, 20, 0.86)'
        ];

        for (let i = 0; i < splatCount; i++) {
            const ox = (i === 0) ? 0 : (Math.random() * baseRadius * 1.6 - baseRadius * 0.8);
            const oy = (i === 0) ? 0 : (Math.random() * baseRadius * 1.4 - baseRadius * 0.7);
            const r = (i === 0) ? baseRadius : baseRadius * (0.45 + Math.random() * 0.65);
            this.groundBloodSplats.push({
                x: screenX + ox,
                worldY: worldY + oy,
                r: r,
                color: bloodAlphas[Math.floor(Math.random() * bloodAlphas.length)],
                coreColor: 'rgba(50, 0, 10, 0.95)',
                seed: Math.random() * Math.PI * 2
            });
        }

        // Limit maximum blood splats to prevent memory/performance issues
        if (this.groundBloodSplats.length > 120) {
            this.groundBloodSplats = this.groundBloodSplats.slice(this.groundBloodSplats.length - 120);
        }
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
                        else if (enemy.type === 'giradospario') points = 150;
                        else if (enemy.type === 'vortex')   points = 180;
                        else if (enemy.type === 'zegroff')  points = 300;
                        
                        this.addScore(points);
                        this.scoreTexts.push(new ScoreText(enemy.x, enemy.y, String(points), '#ffffff'));

                        // 撃ち返し弾（撃破時反撃弾）: 15面以降、面が進むにつれて少しずつ確率で発射（どこまでも頭打ちにならない難易度要素）
                        if (this.difficultyLevel >= 15 && !this.player.isDead) {
                            // 15面: 10%, 20面: 20%, 30面: 40%, 40面: 60%, 50面: 80%...
                            const revengeChance = Math.min(0.85, (this.difficultyLevel - 10) * 0.02);
                            if (Math.random() < revengeChance) {
                                const revSpeed = 3.2 * Math.min(1.5, 1.0 + (this.difficultyLevel - 1) * 0.05);
                                this.enemyBullets.push(new EnemyBullet(enemy.x, enemy.y, this.player.x, this.player.y, null, revSpeed));
                            }
                        }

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

    // =========================================================================
    // STAGE 10 (10の倍数面) クリア後: 機械要塞脱出 → プレイアブル3D宇宙シューティング → 緑の惑星突入
    // =========================================================================
    startSpaceEscapeCutscene() {
        this.audio.stopBGM();
        this.audio.playEscapeBoost();

        // 演出・3Dステージ開始前に旧2Dエンティティを完全クリーンアップ
        this.airEnemies = [];
        this.enemyBullets = [];
        this.lasers = [];
        this.bombs = [];
        this.scoreTexts = [];
        this.valchuras = [];
        this.zorvals = [];
        this.boss = null;
        this.bossActive = false;
        this.bossFragments = [];
        this.groundBloodSplats = [];

        this.player.isDead = false;
        this.player.invulnerable = true;
        this.player.invulnerableTimer = 2400;

        // 3D宇宙空間用スターフィールド生成
        const stars = [];
        for (let i = 0; i < 155; i++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = 0.12 + Math.random() * 1.45;
            const colors = ['#ffffff', '#cceeff', '#b8f5e0', '#ffe8b8', '#a4c8ff'];
            stars.push({
                x: Math.cos(angle) * dist * 260,
                y: Math.sin(angle) * dist * 300,
                z: 0.15 + Math.random() * 1.85,
                sx: Math.random() * this.virtualWidth,
                sy: Math.random() * this.virtualHeight,
                spd: 6 + Math.random() * 16,
                size: 0.8 + Math.random() * 1.8,
                color: colors[i % colors.length]
            });
        }

        // 要塞外縁の連鎖誘爆データ
        const rimBlasts = [];
        for (let i = 0; i < 18; i++) {
            rimBlasts.push({
                x: 28 + Math.random() * (this.virtualWidth - 56),
                offsetY: 8 + Math.random() * 90,
                triggerT: 48 + Math.floor(Math.random() * 90),
                maxR: 22 + Math.random() * 34
            });
        }

        this.spaceCutscene = {
            active: true,
            t: 0,
            // タイムライン:
            // 0..160: 要塞加速脱出 | 160..225: 3D視点切替 | 225..1545: 3D宇宙シューティング(約22秒)
            // 1545..1640: 緑の惑星へダイブ＆雲突破 | 1640..1690: 次面(11/21面…)へ滑らかに着地
            playStartT: 225,
            playEndT: 1545,
            stageStartT: 1640,
            totalDuration: 1690,

            fortressScrollY: Math.max(120, this.scrollY),
            fortressSpeed: Math.max(1.8, this.scrollSpeed),
            fortressRimY: -45,
            shipX: this.player.x,
            shipY: this.player.y,
            stars: stars,
            rimBlasts: rimBlasts,
            shockwaves: [],
            contrailL: [],
            contrailR: [],
            voyageSoundPlayed: false,
            bgmStarted: false,
            bonusAwarded: false,
            bonusPoints: 0,
            nextStageStarted: false,
            nextStageNum: (this.difficultyLevel || 10) + 1,

            // ── 3Dシューティング用状態 ──
            shipWX: 0,
            shipWY: -40,
            prevPlayerX: this.virtualWidth * 0.5,
            prevPlayerY: this.virtualHeight * 0.72,
            velX: 0,
            velY: 0,
            roll: 0,
            yaw: 0,
            pitch: -0.08,
            camX: 0,
            camY: 0,
            fireCooldown: 0,
            lasers3D: [],
            enemies3D: [],
            enemyShots3D: [],
            explosions3D: [],
            lockedEnemy: null,
            kills: 0,
            combo: 0,
            shieldHits: 0,
            shieldInvuln: 0,
            shieldFlash: 0,
            shakeTimer: 0,
            cruiserSpawned: false,
            spawnTimer: 18
        };
    }

    // 3D空間座標(wx, wy, wz) -> 2Dスクリーン投影 (wz=0:自機面, wz=18:遠景の緑惑星付近)
    projectSpace3D(wx, wy, wz, cs) {
        const W = this.virtualWidth;
        const H = this.virtualHeight;
        const vx = W * 0.5;
        const vy = H * 0.36;
        const depth = Math.max(0.4, wz + 3.6);
        const persp = 3.6 / depth;
        return {
            x: vx + (wx - cs.camX) * persp,
            y: vy - (wy - cs.camY) * persp,
            persp: persp
        };
    }

    spawnSpace3DWave(cs) {
        const t = cs.t;
        const p = (t - cs.playStartT) / (cs.playEndT - cs.playStartT); // 0..1

        // 1. 中盤〜後半クライマックス (p ≈ 0.56): 3D大型エスコート巡洋艦（中ボス）出現！
        if (p >= 0.54 && !cs.cruiserSpawned) {
            cs.cruiserSpawned = true;
            cs.enemies3D.push({
                type: 'cruiser3d',
                wx: 0,
                wy: 55,
                wz: 18.0,
                vx: 0,
                vy: 0,
                vz: -0.14,
                hp: 10,
                maxHp: 10,
                hitRadius: 56,
                points: 1000,
                hitFlash: 0,
                bank: 0,
                fireTimer: 55,
                seed: Math.random() * 10,
                age: 0
            });
            // 護衛戦闘機2機を両翼に随伴
            [-145, 145].forEach(ox => {
                cs.enemies3D.push({
                    type: 'fighter3d',
                    wx: ox, wy: 25, wz: 15.0,
                    vx: -ox * 0.004, vy: 0, vz: -0.15,
                    hp: 2, maxHp: 2, hitRadius: 36, points: 200,
                    hitFlash: 0, bank: 0, fireTimer: 40 + Math.floor(Math.random() * 25),
                    seed: Math.random() * 10, age: 0, waveAmp: 1.5
                });
            });
            return;
        }

        // 終盤は新規出現を止めて緑の惑星へ飛び込む余韻を作る
        if (p > 0.90) return;

        const roll = Math.random();
        if (p < 0.22 || (roll < 0.44)) {
            // V字編隊の3Dインターセプター戦闘機 (2〜3機)
            const count = (p > 0.35 && Math.random() < 0.55) ? 3 : 2;
            const baseX = (Math.random() - 0.5) * 290;
            const baseY = -55 + Math.random() * 165;
            for (let i = 0; i < count; i++) {
                const off = (i - (count - 1) * 0.5);
                cs.enemies3D.push({
                    type: 'fighter3d',
                    wx: Math.max(-225, Math.min(225, baseX + off * 78)),
                    wy: Math.max(-95, Math.min(150, baseY + Math.abs(off) * 30)),
                    wz: 15.2 + Math.abs(off) * 1.3,
                    vx: -baseX * 0.004,
                    vy: (Math.random() - 0.5) * 0.6,
                    vz: -(0.155 + p * 0.055),
                    hp: 2,
                    maxHp: 2,
                    hitRadius: 36,
                    points: 200,
                    hitFlash: 0,
                    bank: 0,
                    fireTimer: 32 + Math.floor(Math.random() * 32),
                    seed: Math.random() * Math.PI * 2,
                    age: 0,
                    waveAmp: 1.3 + Math.random() * 1.2
                });
            }
        } else if (roll < 0.72) {
            // 3D回転八面体クリスタルドローン (1〜2機)
            const count = Math.random() < 0.5 ? 2 : 1;
            for (let i = 0; i < count; i++) {
                const side = (i === 0 ? -1 : 1) * (70 + Math.random() * 120);
                cs.enemies3D.push({
                    type: 'drone3d',
                    wx: count === 1 ? (Math.random() - 0.5) * 290 : side,
                    wy: -65 + Math.random() * 175,
                    wz: 15.2 + i * 1.2,
                    vx: (Math.random() - 0.5) * 1.4,
                    vy: (Math.random() - 0.5) * 0.9,
                    vz: -(0.135 + p * 0.045),
                    hp: 3,
                    maxHp: 3,
                    hitRadius: 36,
                    points: 300,
                    hitFlash: 0,
                    bank: 0,
                    fireTimer: 42 + Math.floor(Math.random() * 32),
                    seed: Math.random() * Math.PI * 2,
                    age: 0
                });
            }
        } else {
            // 機械要塞の吹き飛んだ3Dスペースデブリ＆小惑星群 (2〜3個)
            const count = 2 + (Math.random() < 0.45 ? 1 : 0);
            for (let i = 0; i < count; i++) {
                cs.enemies3D.push({
                    type: 'asteroid3d',
                    wx: (Math.random() - 0.5) * 350,
                    wy: -90 + Math.random() * 210,
                    wz: 15.0 + i * 1.5,
                    vx: (Math.random() - 0.5) * 0.9,
                    vy: (Math.random() - 0.5) * 0.7,
                    vz: -(0.18 + p * 0.05),
                    hp: 3,
                    maxHp: 3,
                    hitRadius: 34,
                    points: 150,
                    hitFlash: 0,
                    rotSpd: (Math.random() < 0.5 ? 1 : -1) * (0.04 + Math.random() * 0.05),
                    seed: Math.random() * Math.PI * 2,
                    age: 0
                });
            }
        }
    }

    spawnSpace3DExplosion(cs, wx, wy, wz, big = false) {
        const shards = [];
        const count = big ? 14 : 8;
        for (let i = 0; i < count; i++) {
            const ang = Math.random() * Math.PI * 2;
            const spd = (big ? 4.2 : 2.6) + Math.random() * 3.5;
            shards.push({
                ox: 0, oy: 0,
                vx: Math.cos(ang) * spd,
                vy: Math.sin(ang) * spd,
                rot: Math.random() * Math.PI * 2,
                vRot: (Math.random() - 0.5) * 0.35,
                size: (big ? 8 : 5) + Math.random() * 6,
                color: (i % 3 === 0) ? '#ffaa33' : ((i % 3 === 1) ? '#d94058' : '#7b8fa8')
            });
        }
        cs.explosions3D.push({
            wx, wy, wz,
            age: 0,
            maxAge: big ? 34 : 22,
            maxR: big ? 82 : 44,
            shards: shards
        });
    }

    updateSpaceCutscene() {
        const cs = this.spaceCutscene;
        if (!cs || !cs.active) return;
        cs.t++;
        const t = cs.t;
        const W = this.virtualWidth;
        const H = this.virtualHeight;

        if (cs.shieldInvuln > 0) cs.shieldInvuln--;
        if (cs.shieldFlash > 0) cs.shieldFlash--;
        if (cs.shakeTimer > 0) cs.shakeTimer--;

        // ── Phase 1 (t = 0..160): 要塞上で急加速→要塞外縁を突き破り宇宙空間へ ──
        if (t <= 160) {
            const targetX = W * 0.5;
            const targetY = H * 0.68 - Math.max(0, (t - 70) * 0.45);
            cs.shipX += (targetX - cs.shipX) * 0.08;
            cs.shipY += (targetY - cs.shipY) * 0.08;

            const accelT = Math.min(1, t / 85);
            cs.fortressSpeed = 1.8 + accelT * accelT * 25.0;
            cs.fortressScrollY -= cs.fortressSpeed;
            if (cs.fortressScrollY < 160) cs.fortressScrollY += 1500;

            if (t >= 52) {
                const breakP = (t - 52) / 108;
                cs.fortressRimY = -30 + (breakP * breakP) * (H + 170);
            }
            if (t % 16 === 6 && t < 145) {
                cs.shockwaves.push({ x: cs.shipX, y: cs.shipY - 10, r: 10, alpha: 0.9 });
            }
            if (t === 68 || t === 96 || t === 124) {
                this.audio.playAirExplosion();
            }
        }

        // 衝撃波リング更新
        for (let i = cs.shockwaves.length - 1; i >= 0; i--) {
            const sw = cs.shockwaves[i];
            sw.r += 5.5;
            sw.y += 10.5;
            sw.alpha -= 0.045;
            if (sw.alpha <= 0) cs.shockwaves.splice(i, 1);
        }

        // ── Phase 2 (t = 160..225): 3D空間へ切替＆操作ハンドオフ ──
        if (t === 165 && !cs.voyageSoundPlayed) {
            cs.voyageSoundPlayed = true;
            this.audio.playSpaceVoyage();
        }
        if (t === cs.playStartT) {
            // プレイヤー操作の初期位置を中央下にセット
            this.player.x = W * 0.5;
            this.player.y = H * 0.72;
            cs.prevPlayerX = this.player.x;
            cs.prevPlayerY = this.player.y;
            cs.shipWX = 0;
            cs.shipWY = -55;
            if (!cs.bgmStarted) {
                cs.bgmStarted = true;
                this.audio.startBGM('gameplay');
            }
        }

        // ── スターフィールド更新 ──
        const in3D = (t >= 165);
        for (let i = 0; i < cs.stars.length; i++) {
            const st = cs.stars[i];
            if (!in3D) {
                st.sy += st.spd * (1 + Math.min(2.2, t / 60));
                if (st.sy > H + 20) {
                    st.sy = -15;
                    st.sx = Math.random() * W;
                }
            } else {
                const zSpeed = (t >= cs.playEndT) ? 0.052 : 0.026;
                st.z -= zSpeed;
                if (st.z <= 0.08) {
                    const ang = Math.random() * Math.PI * 2;
                    const dist = 0.14 + Math.random() * 1.45;
                    st.x = Math.cos(ang) * dist * 260;
                    st.y = Math.sin(ang) * dist * 300;
                    st.z = 1.95;
                }
            }
        }

        // ── Phase 3 (t = 225..1545): プレイアブル 3D宇宙シューティング！ ──
        if (t >= cs.playStartT && t < cs.playEndT) {
            // 1. キーボード＆タッチドラッグで自在に3D操縦！
            this.handleKeyboardInput();
            // 3D空間内での操作範囲クランプ
            this.player.x = Math.max(36, Math.min(W - 36, this.player.x));
            this.player.y = Math.max(105, Math.min(H - 58, this.player.y));

            const dx = this.player.x - cs.prevPlayerX;
            const dy = this.player.y - cs.prevPlayerY;
            cs.prevPlayerX = this.player.x;
            cs.prevPlayerY = this.player.y;

            cs.velX += (dx - cs.velX) * 0.25;
            cs.velY += (dy - cs.velY) * 0.25;

            const targetWX = (this.player.x - W * 0.5) * 1.10;
            const targetWY = (H * 0.62 - this.player.y) * 0.92;
            cs.shipWX += (targetWX - cs.shipWX) * 0.35;
            cs.shipWY += (targetWY - cs.shipWY) * 0.35;

            // 操縦に応じたリアルな3Dバンク角・ヨー・ピッチ角
            const targetRoll  = Math.max(-0.58, Math.min(0.58, -cs.velX * 0.085 - (cs.shipWX / 280) * 0.14));
            const targetYaw   = Math.max(-0.32, Math.min(0.32,  cs.velX * 0.045));
            const targetPitch = Math.max(-0.38, Math.min(0.28, -0.06 - cs.velY * 0.055));
            cs.roll  += (targetRoll  - cs.roll)  * 0.18;
            cs.yaw   += (targetYaw   - cs.yaw)   * 0.18;
            cs.pitch += (targetPitch - cs.pitch) * 0.18;

            // 3Dカメラ視差追従（操縦に合わせて宇宙と緑の惑星が立体的に揺れる）
            cs.camX += (cs.shipWX * 0.28 - cs.camX) * 0.12;
            cs.camY += (cs.shipWY * 0.24 - cs.camY) * 0.12;

            // 2. 3D照準＆自動ロックオン判定
            const aimWX = cs.shipWX + cs.velX * 5.0;
            const aimWY = cs.shipWY - cs.velY * 4.5 + 14;
            const farAim = this.projectSpace3D(aimWX, aimWY, 11.5, cs);

            let bestTarget = null;
            let bestDist = 66;
            for (let i = 0; i < cs.enemies3D.length; i++) {
                const e = cs.enemies3D[i];
                if (e.wz < 1.5 || e.wz > 16.5) continue;
                const proj = this.projectSpace3D(e.wx, e.wy, e.wz, cs);
                const d = Math.hypot(proj.x - farAim.x, proj.y - farAim.y);
                if (d < bestDist) {
                    bestDist = d;
                    bestTarget = e;
                }
            }
            cs.lockedEnemy = bestTarget;

            // 3. 3D連装プラズマレーザー自動発射（クリア直前t>1485は停止）
            if (cs.fireCooldown > 0) cs.fireCooldown--;
            if (cs.fireCooldown <= 0 && t < cs.playEndT - 55) {
                cs.fireCooldown = 9;
                const tgtWX = bestTarget ? bestTarget.wx : aimWX;
                const tgtWY = bestTarget ? bestTarget.wy : aimWY;
                const tgtWZ = bestTarget ? Math.max(3.5, bestTarget.wz) : 13.0;
                const vz = 0.78;
                const stepsToTgt = Math.max(5, (tgtWZ - 0.6) / vz);

                [-28, 28].forEach(gunOx => {
                    const sx = cs.shipWX + gunOx;
                    const sy = cs.shipWY - 76;
                    cs.lasers3D.push({
                        wx: sx,
                        wy: sy,
                        wz: 0.70,
                        prevWX: sx,
                        prevWY: sy,
                        prevWZ: 0.30,
                        vx: (tgtWX - sx) / stepsToTgt,
                        vy: (tgtWY - sy) / stepsToTgt,
                        vz: vz,
                        target: bestTarget
                    });
                });
                this.audio.playSapper();
            }

            // 4. 3D敵ウェーブ生成
            cs.spawnTimer--;
            if (cs.spawnTimer <= 0 && t < cs.playEndT - 90) {
                this.spawnSpace3DWave(cs);
                const prog = (t - cs.playStartT) / (cs.playEndT - cs.playStartT);
                cs.spawnTimer = Math.max(46, Math.round(78 - prog * 26));
            }

            // 5. 3Dレーザー移動＆敵ヒット判定
            for (let i = cs.lasers3D.length - 1; i >= 0; i--) {
                const l = cs.lasers3D[i];
                l.prevWX = l.wx;
                l.prevWY = l.wy;
                l.prevWZ = l.wz;
                // ロックオン対象が生きている場合は軽くホーミング補正して3D射撃を気持ちよく！
                if (l.target && l.target.hp > 0 && l.target.wz > l.wz) {
                    const rem = Math.max(2, (l.target.wz - l.wz) / l.vz);
                    l.vx += ((l.target.wx - l.wx) / rem - l.vx) * 0.22;
                    l.vy += ((l.target.wy - l.wy) / rem - l.vy) * 0.22;
                }
                l.wx += l.vx;
                l.wy += l.vy;
                l.wz += l.vz;

                let hit = false;
                for (let j = cs.enemies3D.length - 1; j >= 0; j--) {
                    const e = cs.enemies3D[j];
                    if (Math.abs(l.wz - e.wz) < 1.45) {
                        const dist = Math.hypot(l.wx - e.wx, l.wy - e.wy);
                        if (dist < e.hitRadius) {
                            e.hp--;
                            e.hitFlash = 5;
                            hit = true;
                            if (e.hp <= 0) {
                                const proj = this.projectSpace3D(e.wx, e.wy, e.wz, cs);
                                const isBig = (e.type === 'cruiser3d');
                                this.spawnSpace3DExplosion(cs, e.wx, e.wy, e.wz, isBig);
                                this.addScore(e.points);
                                cs.kills++;
                                cs.combo++;
                                this.scoreTexts.push(new ScoreText(
                                    proj.x, proj.y,
                                    isBig ? `${e.points}!` : `${e.points}`,
                                    isBig ? '#ffee44' : '#00f2fe'
                                ));
                                if (isBig) {
                                    this.audio.playGroundExplosion();
                                    this.audio.playAirExplosion();
                                    cs.shakeTimer = 14;
                                } else {
                                    this.audio.playAirExplosion();
                                }
                                cs.enemies3D.splice(j, 1);
                            } else {
                                this.audio.playMetalPing();
                            }
                            break;
                        }
                    }
                }
                if (hit || l.wz > 19.5) {
                    cs.lasers3D.splice(i, 1);
                }
            }

            // 6. 3D敵機移動＆3Dプラズマ弾発射＆自機衝突判定
            for (let i = cs.enemies3D.length - 1; i >= 0; i--) {
                const e = cs.enemies3D[i];
                e.age++;
                if (e.hitFlash > 0) e.hitFlash--;

                if (e.type === 'cruiser3d') {
                    // 大型エスコート艦は wz=6.5 付近でホバリング旋回しつつ攻撃、終盤は離脱
                    if (e.wz > 6.6 && e.age < 260) {
                        e.wz += e.vz;
                    } else if (e.age >= 260) {
                        e.wz -= 0.16;
                    }
                    const nextX = Math.sin(e.age * 0.028) * 145;
                    e.bank = (nextX - e.wx) * 0.05;
                    e.wx = nextX;
                    e.wy = 42 + Math.cos(e.age * 0.04) * 38;
                } else if (e.type === 'fighter3d') {
                    const sway = Math.cos(e.age * 0.065 + e.seed) * (e.waveAmp || 1.4);
                    e.wx += e.vx + sway;
                    e.wy += e.vy;
                    e.wz += e.vz;
                    e.bank = Math.max(-0.5, Math.min(0.5, sway * 0.16));
                } else {
                    e.wx += e.vx;
                    e.wy += e.vy;
                    e.wz += e.vz;
                }

                // 3D敵弾発射（手前過ぎず遠過ぎない見やすい距離帯から）
                if (e.type !== 'asteroid3d' && e.wz > 4.2 && e.wz < 14.5 && t < cs.playEndT - 60) {
                    e.fireTimer--;
                    if (e.fireTimer <= 0) {
                        e.fireTimer = (e.type === 'cruiser3d') ? 44 : 78;
                        const vz = -0.25;
                        const steps = Math.max(12, e.wz / Math.abs(vz));
                        const aimOffsets = (e.type === 'cruiser3d') ? [-45, 45] : [0];
                        aimOffsets.forEach(aOx => {
                            cs.enemyShots3D.push({
                                wx: e.wx + aOx * 0.5,
                                wy: e.wy,
                                wz: e.wz - 0.3,
                                vx: (cs.shipWX + aOx - e.wx) / steps,
                                vy: ((cs.shipWY - 70) - e.wy) / steps,
                                vz: vz
                            });
                        });
                    }
                }

                // 自機面（wz ≈ 0）での接触判定
                if (e.wz <= 0.65 && e.wz >= -0.45 && cs.shieldInvuln <= 0) {
                    const d = Math.hypot(e.wx - cs.shipWX, e.wy - (cs.shipWY - 70));
                    if (d < (e.hitRadius * 0.85)) {
                        this.triggerSpace3DShieldHit(cs);
                        this.spawnSpace3DExplosion(cs, e.wx, e.wy, Math.max(0.4, e.wz), false);
                        cs.enemies3D.splice(i, 1);
                        continue;
                    }
                }

                if (e.wz < -1.5) {
                    cs.enemies3D.splice(i, 1);
                }
            }

            // 7. 3D敵弾移動＆自機シールド被弾判定
            for (let i = cs.enemyShots3D.length - 1; i >= 0; i--) {
                const s = cs.enemyShots3D[i];
                s.wx += s.vx;
                s.wy += s.vy;
                s.wz += s.vz;

                if (s.wz <= 0.55 && s.wz >= -0.45 && cs.shieldInvuln <= 0) {
                    const d = Math.hypot(s.wx - cs.shipWX, s.wy - (cs.shipWY - 70));
                    if (d < 28) {
                        this.triggerSpace3DShieldHit(cs);
                        cs.enemyShots3D.splice(i, 1);
                        continue;
                    }
                }
                if (s.wz < -1.2) {
                    cs.enemyShots3D.splice(i, 1);
                }
            }

            // 8. クリア直前（t === playEndT - 55）: 残敵一掃＆3Dスペースボーナス付与！
            if (t === cs.playEndT - 55 && !cs.bonusAwarded) {
                cs.bonusAwarded = true;
                cs.enemyShots3D = [];
                cs.enemies3D.forEach(e => {
                    this.spawnSpace3DExplosion(cs, e.wx, e.wy, e.wz, false);
                });
                cs.enemies3D = [];
                const perfect = (cs.shieldHits === 0) ? 5000 : 0;
                const bonus = cs.kills * 150 + perfect;
                cs.bonusPoints = bonus;
                if (bonus > 0) this.addScore(bonus);
                this.audio.stopBGM();
                this.audio.playSpaceVoyage();
                this.audio.play1UP();
            }
        }

        // 3D爆発エフェクト＆浮遊スコア更新
        for (let i = cs.explosions3D.length - 1; i >= 0; i--) {
            const ex = cs.explosions3D[i];
            ex.age++;
            ex.shards.forEach(sh => {
                sh.ox += sh.vx;
                sh.oy += sh.vy;
                sh.rot += sh.vRot;
            });
            if (ex.age >= ex.maxAge) cs.explosions3D.splice(i, 1);
        }
        this.scoreTexts.forEach(st => st.update());
        this.scoreTexts = this.scoreTexts.filter(st => !st.toRemove);

        // ── Phase 4前半 (t = playEndT..stageStartT): 緑の惑星へ堂々とダイブ突入！ ──
        if (t >= cs.playEndT && t < cs.stageStartT) {
            cs.shipWX += (0 - cs.shipWX) * 0.08;
            cs.shipWY += (0 - cs.shipWY) * 0.08;
            cs.camX += (0 - cs.camX) * 0.08;
            cs.camY += (0 - cs.camY) * 0.08;
            cs.roll  += (0 - cs.roll)  * 0.10;
            cs.yaw   += (0 - cs.yaw)   * 0.10;
            cs.pitch += (-0.28 - cs.pitch) * 0.08;
            cs.lasers3D = [];
            cs.enemyShots3D = [];
        }

        // ── 立体自機の翼端イオンコントレイル更新 ──
        if (t >= 210 && t < cs.stageStartT) {
            const pose = this.getSpaceCutscene3DShipPose(t);
            const wingHalf = 54 * pose.scale;
            const cr = Math.cos(pose.roll), sr = Math.sin(pose.roll);
            const lx = pose.x - wingHalf * cr;
            const ly = pose.y - wingHalf * sr + 8 * pose.scale;
            const rx = pose.x + wingHalf * cr;
            const ry = pose.y + wingHalf * sr + 8 * pose.scale;

            cs.contrailL.push({ x: lx, y: ly, scale: pose.scale });
            cs.contrailR.push({ x: rx, y: ry, scale: pose.scale });
            if (cs.contrailL.length > 20) cs.contrailL.shift();
            if (cs.contrailR.length > 20) cs.contrailR.shift();

            for (let i = 0; i < cs.contrailL.length; i++) {
                cs.contrailL[i].y += 2.6;
                cs.contrailL[i].x += (cs.contrailL[i].x - W * 0.5) * 0.025;
                cs.contrailR[i].y += 2.6;
                cs.contrailR[i].x += (cs.contrailR[i].x - W * 0.5) * 0.025;
            }
        }

        // ── Phase 4切替点 (t === stageStartT): 白緑フラッシュ頂点で次面(11/21面…)を生成！ ──
        if (t === cs.stageStartT && !cs.nextStageStarted) {
            cs.nextStageStarted = true;
            this.loopStage();
            this.map.prevStageTheme = null;
            this.map.prevGrassPattern = null;
            this.player.isDead = false;
            this.player.respawn(W * 0.5, H * 0.76);
            this.player.invulnerable = true;
            this.player.invulnerableTimer = 120;
            this.audio.stopBGM();
            this.audio.startBGM('gameplay');
        }

        // フラッシュが晴れる間（t = stageStartT..totalDuration）も次面の緑の地上を滑らかにスクロール
        if (cs.nextStageStarted) {
            this.scrollY -= this.scrollSpeed;
            this.handleKeyboardInput();
            this.player.update();
        }

        // 演出完了：通常プレイへ完全復帰
        if (t >= cs.totalDuration) {
            this.spaceCutscene = null;
        }
    }

    triggerSpace3DShieldHit(cs) {
        cs.shieldHits++;
        cs.combo = 0;
        cs.shieldInvuln = 85;
        cs.shieldFlash = 22;
        cs.shakeTimer = 14;
        this.audio.playShieldHit();
    }

    getSpaceCutscene3DShipPose(t) {
        const cs = this.spaceCutscene;
        const W = this.virtualWidth;
        const H = this.virtualHeight;

        // 1. Phase 2後半 (188..225): 中央下へ登場
        if (t < cs.playStartT) {
            const p = Math.max(0, (t - 188) / (cs.playStartT - 188));
            return {
                x: W * 0.5,
                y: H * 0.78 - p * 26,
                scale: 1.25 - p * 0.15,
                pitch: -0.08,
                yaw: 0,
                roll: 0,
                rawP: 0,
                diveP: 0
            };
        }

        // 2. Phase 3 (225..1545): プレイヤーが自在に操縦する3D戦闘機！
        if (t < cs.playEndT) {
            const rawP = (t - cs.playStartT) / (cs.playEndT - cs.playStartT);
            const p3 = this.projectSpace3D(cs.shipWX, cs.shipWY, 0.25, cs);
            return {
                x: p3.x,
                y: Math.max(130, Math.min(H - 64, p3.y + 82)),
                scale: 1.06,
                pitch: cs.pitch,
                yaw: cs.yaw,
                roll: cs.roll,
                rawP: rawP,
                diveP: 0
            };
        }

        // 3. Phase 4 (1545..1640): 巨大な緑の惑星へ奥へと飛び込むクライマックスダイブ！
        const diveP = Math.max(0, Math.min(1, (t - cs.playEndT) / (cs.stageStartT - cs.playEndT)));
        const p3 = this.projectSpace3D(cs.shipWX, cs.shipWY, 0.25, cs);
        const startY = Math.max(130, Math.min(H - 64, p3.y + 82));
        return {
            x: p3.x * (1 - diveP) + (W * 0.5) * diveP,
            y: startY * (1 - diveP) + (H * 0.44) * diveP,
            scale: Math.max(0.16, 1.06 * (1 - diveP * 0.84)),
            pitch: cs.pitch,
            yaw: cs.yaw,
            roll: cs.roll,
            rawP: 1.0,
            diveP: diveP
        };
    }

    drawSpaceCutscene() {
        const cs = this.spaceCutscene;
        if (!cs || !cs.active) return;
        const ctx = this.ctx;
        const W = this.virtualWidth;
        const H = this.virtualHeight;
        const t = cs.t;

        ctx.save();
        // 被弾・撃破時のカメラシェイク
        if (cs.shakeTimer > 0) {
            const mag = (cs.shakeTimer / 14) * 5.5;
            ctx.translate((Math.random() - 0.5) * mag * 2, (Math.random() - 0.5) * mag * 2);
        }

        // 1. 深宇宙背景（漆黒＋微細なエメラルド＆コバルト星雲）
        const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
        bgGrad.addColorStop(0.0, '#01030a');
        bgGrad.addColorStop(0.45, '#040a1a');
        bgGrad.addColorStop(1.0, '#020510');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(-10, -10, W + 20, H + 20);

        if (t >= 120) {
            const nebA = Math.min(1, (t - 120) / 80);
            ctx.save();
            ctx.globalAlpha = nebA * 0.42;
            const neb1 = ctx.createRadialGradient(W * 0.28 - cs.camX * 0.25, H * 0.26 + cs.camY * 0.2, 10, W * 0.28, H * 0.26, 210);
            neb1.addColorStop(0, 'rgba(30, 140, 165, 0.45)');
            neb1.addColorStop(0.5, 'rgba(18, 60, 115, 0.20)');
            neb1.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = neb1;
            ctx.fillRect(0, 0, W, H);

            const neb2 = ctx.createRadialGradient(W * 0.76 - cs.camX * 0.25, H * 0.42 + cs.camY * 0.2, 10, W * 0.76, H * 0.42, 220);
            neb2.addColorStop(0, 'rgba(35, 165, 110, 0.36)');
            neb2.addColorStop(0.55, 'rgba(12, 48, 85, 0.16)');
            neb2.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = neb2;
            ctx.fillRect(0, 0, W, H);
            ctx.restore();
        }

        // 2. スターフィールド（視差連動の3D放射スター）
        const vanishX = W * 0.5 - cs.camX * 0.38;
        const vanishY = H * 0.34 + cs.camY * 0.32;
        ctx.save();
        if (t < 165) {
            const streakMult = 1 + Math.min(2.8, t / 45);
            cs.stars.forEach(st => {
                ctx.strokeStyle = st.color;
                ctx.globalAlpha = 0.75;
                ctx.lineWidth = st.size;
                ctx.beginPath();
                ctx.moveTo(st.sx, st.sy);
                ctx.lineTo(st.sx, st.sy - st.spd * streakMult * 0.9);
                ctx.stroke();
            });
        } else {
            const warpFactor = (t >= cs.playEndT) ? 0.15 : 0.065;
            cs.stars.forEach(st => {
                const px = vanishX + st.x / st.z;
                const py = vanishY + st.y / st.z;
                const prevZ = st.z + warpFactor;
                const ox = vanishX + st.x / prevZ;
                const oy = vanishY + st.y / prevZ;
                if (px < -20 || px > W + 20 || py < -20 || py > H + 20) return;

                const bright = Math.max(0.15, Math.min(1, 1.1 - st.z * 0.52));
                ctx.strokeStyle = st.color;
                ctx.globalAlpha = bright;
                ctx.lineWidth = Math.max(0.8, (1.8 - st.z * 0.7) * (st.size * 0.75));
                ctx.beginPath();
                ctx.moveTo(ox, oy);
                ctx.lineTo(px, py);
                ctx.stroke();
            });
        }
        ctx.restore();

        // 3. Phase 1 (t <= 165): 機械要塞の急加速＆外縁突破！
        if (t <= 165 && cs.fortressRimY < H + 90) {
            ctx.save();
            const shake = (t < 140) ? Math.min(2.6, (t / 40) * 2.2) : 0;
            if (shake > 0) {
                ctx.translate((Math.random() - 0.5) * shake * 2, (Math.random() - 0.5) * shake * 2);
            }

            const clipTop = Math.max(0, cs.fortressRimY);
            if (clipTop < H) {
                ctx.save();
                ctx.beginPath();
                ctx.rect(0, clipTop, W, H - clipTop);
                ctx.clip();
                this.map.draw(ctx, cs.fortressScrollY, this.time);

                const blurAlpha = Math.min(0.32, (cs.fortressSpeed / 26) * 0.32);
                ctx.strokeStyle = `rgba(180, 235, 255, ${blurAlpha.toFixed(2)})`;
                ctx.lineWidth = 1.5;
                for (let lx = 24; lx < W; lx += 38) {
                    const ly = ((t * 32 + lx * 13) % (H + 120)) - 60;
                    ctx.beginPath();
                    ctx.moveTo(lx, Math.max(clipTop, ly));
                    ctx.lineTo(lx, Math.max(clipTop, ly + 65));
                    ctx.stroke();
                }
                ctx.restore();
            }

            if (cs.fortressRimY > -35 && cs.fortressRimY < H + 60) {
                const ry = cs.fortressRimY;
                const edgeGrad = ctx.createLinearGradient(0, ry - 14, 0, ry + 26);
                edgeGrad.addColorStop(0.0, 'rgba(0, 235, 220, 0)');
                edgeGrad.addColorStop(0.45, 'rgba(90, 220, 235, 0.35)');
                edgeGrad.addColorStop(0.55, '#5e7391');
                edgeGrad.addColorStop(0.72, '#283344');
                edgeGrad.addColorStop(1.0, '#101620');
                ctx.fillStyle = edgeGrad;
                ctx.fillRect(0, ry - 14, W, 40);

                ctx.fillStyle = '#3b4a61';
                ctx.fillRect(0, ry, W, 10);
                ctx.fillStyle = '#8fa4bf';
                ctx.fillRect(0, ry, W, 2);
                ctx.fillStyle = '#141922';
                ctx.fillRect(0, ry + 10, W, 6);
                ctx.fillStyle = '#b8861e';
                for (let hx = 8; hx < W - 8; hx += 22) {
                    ctx.fillRect(hx, ry + 11, 10, 4);
                }
            }

            cs.rimBlasts.forEach(b => {
                const age = t - b.triggerT;
                if (age >= 0 && age < 26) {
                    const p = age / 26;
                    const bx = b.x;
                    const by = cs.fortressRimY + b.offsetY;
                    if (by > -40 && by < H + 60) {
                        const r = b.maxR * Math.sin(p * Math.PI);
                        ctx.save();
                        ctx.globalCompositeOperation = 'lighter';
                        const bg = ctx.createRadialGradient(bx, by, 1, bx, by, Math.max(2, r));
                        bg.addColorStop(0, `rgba(255, 255, 240, ${(1 - p).toFixed(2)})`);
                        bg.addColorStop(0.4, `rgba(255, 145, 35, ${((1 - p) * 0.9).toFixed(2)})`);
                        bg.addColorStop(1, 'rgba(255, 30, 0, 0)');
                        ctx.fillStyle = bg;
                        ctx.beginPath();
                        ctx.arc(bx, by, Math.max(2, r), 0, Math.PI * 2);
                        ctx.fill();
                        ctx.restore();
                    }
                }
            });
            ctx.restore();
        }

        // 4. Phase 2〜4 (t >= 165): 遠方の緑の惑星（3D球体）が戦闘を通じて着実に大きく迫る！
        if (t >= 165) {
            const pAppear = Math.min(1, (t - 165) / 55);
            const pApproach = Math.max(0, Math.min(1, (t - cs.playStartT) / (cs.playEndT - cs.playStartT)));
            const pDive = Math.max(0, Math.min(1, (t - cs.playEndT) / (cs.stageStartT - cs.playEndT)));

            const radius = 26 + Math.pow(pApproach, 1.35) * 144 + (pDive * pDive) * 340;
            const planetX = W * 0.5 - cs.camX * 0.22;
            const planetY = H * 0.30 + cs.camY * 0.18 + pApproach * (H * 0.08) + pDive * (H * 0.25);

            this.graphics.draw3DGreenPlanet(ctx, planetX, planetY, radius, t, pAppear);
        }

        // 5. Phase 3 (t >= playStartT): 3D空間オブジェクト群をZソート（奥→手前）して立体描画！
        if (t >= cs.playStartT && t < cs.stageStartT) {
            // 5a. 3D照準レティクル（背景＆敵の奥行きガイド）
            if (t < cs.playEndT - 55) {
                const aimWX = cs.shipWX + cs.velX * 5.0;
                const aimWY = cs.shipWY - cs.velY * 4.5 + 14;
                const nearAim = this.projectSpace3D(aimWX, aimWY, 5.2, cs);
                const farAim  = this.projectSpace3D(aimWX, aimWY, 11.5, cs);
                let lockedPos = null;
                if (cs.lockedEnemy) {
                    const lp = this.projectSpace3D(cs.lockedEnemy.wx, cs.lockedEnemy.wy, cs.lockedEnemy.wz, cs);
                    lockedPos = { x: lp.x, y: lp.y, r: Math.max(14, 34 * lp.persp) };
                }
                this.graphics.draw3DAimReticle(ctx, nearAim.x, nearAim.y, farAim.x, farAim.y, lockedPos, t);
            }

            // 5b. 敵機・敵弾・レーザー・爆発を全部まとめて奥から手前へZソート！
            const drawQueue = [];
            cs.enemies3D.forEach(e => drawQueue.push({ kind: 'enemy', z: e.wz, obj: e }));
            cs.enemyShots3D.forEach(s => drawQueue.push({ kind: 'shot', z: s.wz, obj: s }));
            cs.lasers3D.forEach(l => drawQueue.push({ kind: 'laser', z: l.wz, obj: l }));
            cs.explosions3D.forEach(ex => drawQueue.push({ kind: 'exp', z: ex.wz, obj: ex }));
            drawQueue.sort((a, b) => b.z - a.z);

            for (let i = 0; i < drawQueue.length; i++) {
                const item = drawQueue[i];
                if (item.kind === 'enemy') {
                    const e = item.obj;
                    const p = this.projectSpace3D(e.wx, e.wy, e.wz, cs);
                    this.graphics.draw3DSpaceEnemy(ctx, e, p.x, p.y, p.persp, t);
                } else if (item.kind === 'laser') {
                    const l = item.obj;
                    const p1 = this.projectSpace3D(l.prevWX, l.prevWY, l.prevWZ, cs);
                    const p2 = this.projectSpace3D(l.wx, l.wy, l.wz, cs);
                    ctx.save();
                    ctx.globalCompositeOperation = 'lighter';
                    ctx.lineCap = 'round';
                    ctx.strokeStyle = 'rgba(0, 235, 255, 0.85)';
                    ctx.lineWidth = Math.max(2.0, 8.5 * p2.persp);
                    ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
                    ctx.strokeStyle = '#ffffff';
                    ctx.lineWidth = Math.max(1.0, 3.6 * p2.persp);
                    ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
                    ctx.restore();
                } else if (item.kind === 'shot') {
                    const s = item.obj;
                    const p = this.projectSpace3D(s.wx, s.wy, s.wz, cs);
                    const r = Math.max(2.6, 13.5 * p.persp);
                    ctx.save();
                    ctx.globalCompositeOperation = 'lighter';
                    const sg = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r * 2.1);
                    sg.addColorStop(0.0, '#ffffff');
                    sg.addColorStop(0.32, '#ffdd44');
                    sg.addColorStop(0.65, 'rgba(255, 50, 30, 0.85)');
                    sg.addColorStop(1.0, 'rgba(255, 0, 20, 0)');
                    ctx.fillStyle = sg;
                    ctx.beginPath(); ctx.arc(p.x, p.y, r * 2.1, 0, Math.PI * 2); ctx.fill();
                    // 手前に迫るほど警戒リングがくっきり見える（避けやすい立体感！）
                    if (s.wz < 6.5) {
                        ctx.strokeStyle = 'rgba(255, 95, 65, 0.72)';
                        ctx.lineWidth = 1.5;
                        ctx.beginPath(); ctx.arc(p.x, p.y, r * 1.45, 0, Math.PI * 2); ctx.stroke();
                    }
                    ctx.restore();
                } else if (item.kind === 'exp') {
                    const ex = item.obj;
                    const p = this.projectSpace3D(ex.wx, ex.wy, ex.wz, cs);
                    const prog = ex.age / ex.maxAge;
                    const r = Math.max(4, ex.maxR * p.persp * Math.sin(prog * Math.PI * 0.85 + 0.15));
                    const a = Math.max(0, 1 - prog);
                    ctx.save();
                    ctx.globalCompositeOperation = 'lighter';
                    const eg = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r);
                    eg.addColorStop(0.0, `rgba(255, 255, 240, ${a.toFixed(2)})`);
                    eg.addColorStop(0.35, `rgba(255, 175, 45, ${(a * 0.92).toFixed(2)})`);
                    eg.addColorStop(0.75, `rgba(255, 50, 20, ${(a * 0.65).toFixed(2)})`);
                    eg.addColorStop(1.0, 'rgba(255, 0, 0, 0)');
                    ctx.fillStyle = eg;
                    ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.fill();

                    // 衝撃波リング
                    ctx.strokeStyle = `rgba(120, 245, 255, ${(a * 0.75).toFixed(2)})`;
                    ctx.lineWidth = Math.max(1, 2.5 * p.persp);
                    ctx.beginPath(); ctx.arc(p.x, p.y, r * (0.7 + prog * 0.9), 0, Math.PI * 2); ctx.stroke();
                    ctx.restore();

                    // 飛び散る3D破片ポリゴン
                    ex.shards.forEach(sh => {
                        const sx = p.x + sh.ox * p.persp;
                        const sy = p.y + sh.oy * p.persp;
                        const sz = Math.max(1.5, sh.size * p.persp * a);
                        ctx.save();
                        ctx.translate(sx, sy);
                        ctx.rotate(sh.rot);
                        ctx.globalAlpha = a;
                        ctx.fillStyle = sh.color;
                        ctx.fillRect(-sz * 0.5, -sz * 0.35, sz, sz * 0.7);
                        ctx.restore();
                    });
                }
            }
        }

        // 6. 自機描画（Phase 1〜2前半: 2D急加速自機 -> Phase 2後半〜4: 操縦可能な3D立体自機！）
        if (t < 226) {
            const fadeOut2D = (t < 185) ? 1.0 : Math.max(0, 1 - (t - 185) / 41);
            const shipScale2D = 1 + Math.max(0, (t - 155) / 90) * 0.25;
            const sx = cs.shipX;
            const sy = cs.shipY - Math.max(0, (t - 160) * 0.6);

            cs.shockwaves.forEach(sw => {
                ctx.save();
                ctx.strokeStyle = `rgba(140, 245, 255, ${(sw.alpha * fadeOut2D).toFixed(2)})`;
                ctx.lineWidth = 2.2;
                ctx.beginPath();
                ctx.ellipse(sw.x, sw.y, sw.r * 1.4, sw.r * 0.42, 0, 0, Math.PI * 2);
                ctx.stroke();
                ctx.restore();
            });

            ctx.save();
            ctx.globalAlpha = fadeOut2D;
            ctx.globalCompositeOperation = 'lighter';
            const boostPower = Math.min(1, t / 50);
            const flameLen = (55 + boostPower * 95) * (0.9 + 0.16 * Math.sin(t * 1.3));
            const fg = ctx.createLinearGradient(sx, sy + 14, sx, sy + 14 + flameLen);
            fg.addColorStop(0.0, 'rgba(255, 255, 255, 0.98)');
            fg.addColorStop(0.25, 'rgba(60, 240, 255, 0.88)');
            fg.addColorStop(0.65, 'rgba(0, 110, 255, 0.45)');
            fg.addColorStop(1.0, 'rgba(0, 40, 180, 0)');
            ctx.fillStyle = fg;
            ctx.beginPath();
            ctx.moveTo(sx - 12 * shipScale2D, sy + 14);
            ctx.lineTo(sx + 12 * shipScale2D, sy + 14);
            ctx.lineTo(sx, sy + 14 + flameLen);
            ctx.closePath();
            ctx.fill();
            ctx.restore();

            ctx.save();
            ctx.globalAlpha = fadeOut2D;
            ctx.translate(sx, sy);
            ctx.scale(shipScale2D, shipScale2D);
            this.graphics.drawPlayer(ctx, 0, 0, this.player.w, this.player.h, this.time * 0.08);
            ctx.restore();
        }

        if (t >= 188 && t <= cs.stageStartT + 2) {
            const fadeIn3D = Math.min(1, (t - 188) / 32);
            const pose = this.getSpaceCutscene3DShipPose(t);

            // 左右翼端イオン航跡
            const drawContrail = (pts) => {
                if (pts.length < 2) return;
                ctx.save();
                ctx.globalCompositeOperation = 'lighter';
                for (let i = 1; i < pts.length; i++) {
                    const ratio = i / pts.length;
                    ctx.strokeStyle = `rgba(90, 235, 255, ${(ratio * ratio * 0.50 * fadeIn3D).toFixed(2)})`;
                    ctx.lineWidth = Math.max(0.8, ratio * 3.4 * pts[i].scale);
                    ctx.beginPath();
                    ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
                    ctx.lineTo(pts[i].x, pts[i].y);
                    ctx.stroke();
                }
                ctx.restore();
            };
            drawContrail(cs.contrailL);
            drawContrail(cs.contrailR);

            // 無敵点滅中（シールド被弾直後）
            const blinkAlpha = (cs.shieldInvuln > 0 && Math.floor(t / 4) % 2 === 0) ? 0.55 : 1.0;

            this.graphics.draw3DShip(ctx, pose.x, pose.y, {
                scale: pose.scale,
                pitch: pose.pitch,
                yaw: pose.yaw,
                roll: pose.roll,
                time: t,
                thrust: 1.0 + pose.diveP * 0.9,
                planetGlow: 0.25 + pose.rawP * 0.75,
                alpha: fadeIn3D * blinkAlpha
            });

            // シールド被弾時のエネルギー障壁リップル
            if (cs.shieldFlash > 0) {
                const sa = cs.shieldFlash / 22;
                ctx.save();
                ctx.globalCompositeOperation = 'lighter';
                ctx.strokeStyle = `rgba(80, 235, 255, ${sa.toFixed(2)})`;
                ctx.fillStyle = `rgba(255, 65, 90, ${(sa * 0.22).toFixed(2)})`;
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.ellipse(pose.x, pose.y - 6, 62 * pose.scale, 36 * pose.scale, pose.roll, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                ctx.restore();
            }
        }

        // 7. 視点切替時のシアンフラッシュリング
        if (t >= 182 && t <= 220) {
            const p = (t - 182) / 38;
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.strokeStyle = `rgba(110, 248, 255, ${(Math.sin(p * Math.PI) * 0.55).toFixed(2)})`;
            ctx.lineWidth = 3 * (1 - p);
            ctx.beginPath();
            ctx.arc(W * 0.5, H * 0.68, 22 + p * 145, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        // 8. 浮遊スコアポップアップ描画
        this.scoreTexts.forEach(txt => {
            this.graphics.drawScoreText(ctx, txt.x, txt.y, txt.text, txt.color, txt.getProgress());
        });

        // 9. 3D宇宙ステージ専用HUD（開始バナー・惑星到達ゲージ・クリアボーナス表示）
        // 9a. 開始アナウンス (t = 225..340)
        if (t >= 225 && t <= 340) {
            let a = 1.0;
            if (t < 245) a = (t - 225) / 20;
            else if (t > 310) a = (340 - t) / 30;
            ctx.save();
            ctx.globalAlpha = a;
            ctx.textAlign = 'center';
            ctx.lineJoin = 'round';
            ctx.strokeStyle = 'rgba(2, 6, 16, 0.9)';
            ctx.font = 'bold 18px monospace';
            ctx.lineWidth = 4.5;
            ctx.strokeText('3D SPACE INTERCEPT', W * 0.5, 118);
            ctx.fillStyle = '#00f2fe';
            ctx.fillText('3D SPACE INTERCEPT', W * 0.5, 118);

            ctx.font = 'bold 11px monospace';
            ctx.lineWidth = 3;
            ctx.strokeText('STEER TO AIM & DODGE  •  AUTO-FIRE ON', W * 0.5, 138);
            ctx.fillStyle = '#ffffff';
            ctx.fillText('STEER TO AIM & DODGE  •  AUTO-FIRE ON', W * 0.5, 138);
            ctx.restore();
        }

        // 9b. 下部コンパクト進捗バー（緑の惑星への接近度＆撃墜数）
        if (t >= cs.playStartT && t < cs.playEndT - 20) {
            const prog = Math.max(0, Math.min(1, (t - cs.playStartT) / (cs.playEndT - cs.playStartT - 55)));
            const barW = 220;
            const barH = 7;
            const bx = W * 0.5 - barW * 0.5;
            const by = H - 24;

            ctx.save();
            ctx.fillStyle = 'rgba(5, 12, 24, 0.72)';
            ctx.fillRect(bx - 10, by - 18, barW + 20, 32);
            ctx.strokeStyle = 'rgba(80, 235, 210, 0.45)';
            ctx.lineWidth = 1;
            ctx.strokeRect(bx - 10, by - 18, barW + 20, 32);

            ctx.font = 'bold 10px monospace';
            ctx.fillStyle = '#7cf7e4';
            ctx.textAlign = 'left';
            ctx.fillText(`GREEN PLANET`, bx, by - 5);
            ctx.textAlign = 'right';
            ctx.fillStyle = '#ffeb6b';
            ctx.fillText(`KILLS: ${cs.kills}`, bx + barW, by - 5);

            ctx.fillStyle = '#122233';
            ctx.fillRect(bx, by, barW, barH);
            const pg = ctx.createLinearGradient(bx, by, bx + barW, by);
            pg.addColorStop(0, '#00d2ff');
            pg.addColorStop(1, '#58ff9a');
            ctx.fillStyle = pg;
            ctx.fillRect(bx, by, barW * prog, barH);
            ctx.restore();
        }

        // 9c. 3Dステージクリア＆ボーナス表示 (t = playEndT-55 .. stageStartT-20)
        if (cs.bonusAwarded && t < cs.stageStartT - 18) {
            const age = t - (cs.playEndT - 55);
            let a = Math.min(1, age / 18);
            if (t > cs.stageStartT - 42) a = Math.max(0, (cs.stageStartT - 18 - t) / 24);
            ctx.save();
            ctx.globalAlpha = a;
            ctx.textAlign = 'center';
            ctx.lineJoin = 'round';
            ctx.strokeStyle = 'rgba(2, 6, 16, 0.92)';

            ctx.font = 'bold 17px monospace';
            ctx.lineWidth = 4.5;
            ctx.strokeText(`SPACE STAGE CLEAR!`, W * 0.5, H - 94);
            ctx.fillStyle = '#6effa8';
            ctx.fillText(`SPACE STAGE CLEAR!`, W * 0.5, H - 94);

            ctx.font = 'bold 13px monospace';
            ctx.lineWidth = 3.5;
            const perfTxt = (cs.shieldHits === 0) ? '  [NO DAMAGE +5000]' : '';
            ctx.strokeText(`KILLS: ${cs.kills}  BONUS +${cs.bonusPoints}${perfTxt}`, W * 0.5, H - 70);
            ctx.fillStyle = '#ffeb6b';
            ctx.fillText(`KILLS: ${cs.kills}  BONUS +${cs.bonusPoints}${perfTxt}`, W * 0.5, H - 70);

            ctx.font = 'bold 14px monospace';
            ctx.strokeText(`ENTERING STAGE ${cs.nextStageNum}`, W * 0.5, H - 44);
            ctx.fillStyle = '#ffffff';
            ctx.fillText(`ENTERING STAGE ${cs.nextStageNum}`, W * 0.5, H - 44);
            ctx.restore();
        }

        // 10. Phase 4 (t = playEndT..stageStartT): 大気圏突入の雲ストリーク＆白緑フラッシュ
        if (t >= cs.playEndT) {
            const p = Math.min(1, (t - cs.playEndT) / (cs.stageStartT - cs.playEndT));
            ctx.save();
            ctx.globalAlpha = p * 0.55;
            ctx.fillStyle = '#e4fff2';
            for (let i = 0; i < 14; i++) {
                const cx = ((i * 97 + t * 5) % (W + 80)) - 40;
                const cy = ((i * 131 + t * 24) % (H + 120)) - 60;
                ctx.beginPath();
                ctx.ellipse(cx, cy, 26 + (i % 3) * 14, 70 + p * 90, 0, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();

            const flashAlpha = Math.pow(p, 2.0);
            const fg = ctx.createRadialGradient(W * 0.5, H * 0.45, 20, W * 0.5, H * 0.45, H * 0.85);
            fg.addColorStop(0, `rgba(255, 255, 255, ${flashAlpha.toFixed(2)})`);
            fg.addColorStop(0.65, `rgba(205, 255, 228, ${flashAlpha.toFixed(2)})`);
            fg.addColorStop(1, `rgba(140, 240, 190, ${(flashAlpha * 0.96).toFixed(2)})`);
            ctx.fillStyle = fg;
            ctx.fillRect(0, 0, W, H);
        }

        ctx.restore();
    }

    // MAIN RENDER LOOP
    draw() {
        // Clear canvas
        this.ctx.clearRect(0, 0, this.virtualWidth, this.virtualHeight);

        // 0. Stage 10 (10の倍数面) クリア後の宇宙脱出＆立体緑惑星アニメーション描画
        if (this.spaceCutscene && this.spaceCutscene.active && !this.spaceCutscene.nextStageStarted) {
            this.drawSpaceCutscene();
            return;
        }

        // 1. Draw Terrain Map
        this.map.draw(this.ctx, this.scrollY, this.time);

        // 1.5 Draw Ground Blood Splats (Stage 10 Defeat organic blood pools staining the earth)
        if (this.groundBloodSplats && this.groundBloodSplats.length > 0) {
            this.ctx.save();
            this.groundBloodSplats.forEach(b => {
                const screenY = b.worldY - this.scrollY;
                if (screenY > -b.r - 30 && screenY < this.virtualHeight + b.r + 30) {
                    this.ctx.fillStyle = b.color;
                    this.ctx.beginPath();
                    // Draw smooth organic rounded viscous blood puddle with bezier curves (no harsh sharp angular triangles)
                    const pts = 8;
                    const coords = [];
                    for (let i = 0; i < pts; i++) {
                        const ang = (i * Math.PI * 2) / pts;
                        const dist = b.r * (0.85 + 0.22 * Math.sin(b.seed + i * 2.3));
                        coords.push({
                            x: b.x + Math.cos(ang) * dist,
                            y: screenY + Math.sin(ang) * dist * 0.75
                        });
                    }
                    this.ctx.moveTo((coords[0].x + coords[pts - 1].x) / 2, (coords[0].y + coords[pts - 1].y) / 2);
                    for (let i = 0; i < pts; i++) {
                        const curr = coords[i];
                        const next = coords[(i + 1) % pts];
                        this.ctx.quadraticCurveTo(curr.x, curr.y, (curr.x + next.x) / 2, (curr.y + next.y) / 2);
                    }
                    this.ctx.closePath();
                    this.ctx.fill();

                    // Darker clotted coagulated center core
                    this.ctx.fillStyle = b.coreColor;
                    this.ctx.beginPath();
                    this.ctx.ellipse(b.x, screenY, b.r * 0.42, b.r * 0.32, b.seed, 0, Math.PI * 2);
                    this.ctx.fill();
                }
            });
            this.ctx.restore();
        }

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
                    } else if (enemy.type === 'zolgos') {
                        this.graphics.drawZolgos(this.ctx, enemy.x, enemy.screenY, enemy.w, enemy.h, this.time * 0.05, enemy.shieldActive);
                    } else if (enemy.type === 'gilgar') {
                        this.graphics.drawGilgar(this.ctx, enemy.x, enemy.screenY, enemy.w, enemy.h, this.time * 0.05);
                    }
                }
            }
        });

        // 4. Draw Ground Bombs (flying beneath player altitude)
        this.bombs.forEach(bomb => {
            this.graphics.drawBusterBomb(this.ctx, bomb.x, bomb.y, bomb.scale, this.time * 0.05);
        });

        // 5. Draw Stage Boss (Bandoagenesis & Stage Variants)
        if (this.boss && (this.bossActive || this.boss.crashing)) {
            const bx = Math.round(this.boss.x);
            const by = Math.round(this.boss.y);

            // Render boss flashing when hit
            const flashExposed = (this.boss.hitFlash > 0);
            
            // Calculate gradual cleaving progress (0.0 to 1.0) as the crashing hull plummets toward ground
            const cleaveProgress = this.boss.crashing ? Math.min(1.0, ((this.boss.totalCrashTime || 260) - this.boss.crashTimer) / ((this.boss.totalCrashTime || 260) * 0.85)) : 0;

            const currentStageTheme = ((this.difficultyLevel - 1) % 10) + 1;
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
                currentStageTheme,
                cleaveProgress,
                this.player ? this.player.x : null,
                this.player ? this.player.y : null
            );
            
            // Draw burning internal fracture cracks directly on the falling hull
            if (this.boss.crashing && this.boss.crackLines && this.boss.crackLines.length > 0) {
                this.ctx.save();
                this.ctx.translate(bx, by);
                this.ctx.rotate(this.boss.rotation || 0);
                this.ctx.scale(this.boss.scale || 1.0, this.boss.scale || 1.0);

                // Fiery glowing cracks running across the armor
                this.ctx.strokeStyle = '#ff3300';
                this.ctx.lineWidth = 3.5;
                this.ctx.shadowColor = '#ffaa00';
                this.ctx.shadowBlur = 8;
                this.boss.crackLines.forEach(line => {
                    this.ctx.beginPath();
                    this.ctx.moveTo(line.x1, line.y1);
                    this.ctx.quadraticCurveTo(line.bendX, line.bendY, line.x2, line.y2);
                    this.ctx.stroke();
                });

                // Hot white core fracture seam
                this.ctx.strokeStyle = '#ffffaa';
                this.ctx.lineWidth = 1.5;
                this.ctx.shadowBlur = 0;
                this.boss.crackLines.forEach(line => {
                    this.ctx.beginPath();
                    this.ctx.moveTo(line.x1, line.y1);
                    this.ctx.quadraticCurveTo(line.bendX, line.bendY, line.x2, line.y2);
                    this.ctx.stroke();
                });

                this.ctx.restore();
            }

            if (flashExposed) {
                // White fill overlay to simulate flash
                this.ctx.save();
                this.ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
                this.ctx.beginPath();
                this.ctx.arc(bx, by, 22, 0, Math.PI * 2);
                this.ctx.fill();
                this.ctx.restore();
            }
        }

        // 5b. Draw flying broken debris (3D tumbling armor blocks, popped eyeballs & viscera)
        if (this.bossFragments && this.bossFragments.length > 0) {
            this.bossFragments.forEach(frag => {
                this.ctx.save();
                // Apply organic shiver/tremble offset when present
                const renderX = frag.x + (frag.shiverX || 0);
                const renderY = frag.y + (frag.shiverY || 0);
                this.ctx.translate(renderX, renderY);
                if (frag.type === 'giant_eyeball') {
                    // ── GIANT POPPED-OUT EYEBALL (Z-AXIS ROTATION ONLY - NEVER LOOKS THIN!) ──
                    // Trailing severed multi-segment optic nerve cords (drawn in world coords before eye globe)
                    // Significantly thicker, longer and viscous ("目玉の神経をもっと太く長くしてニュルッと飛び出させて")
                    if (frag.nerveSegments && frag.nerveSegments.length > 1) {
                        this.ctx.save();
                        // Reset matrix to world space for drawing nerve cord trail
                        this.ctx.setTransform(1, 0, 0, 1, 0, 0);

                        // Outer fleshy sheath / connective tissue
                        this.ctx.strokeStyle = '#4a0014';
                        this.ctx.lineWidth = 14.0 * frag.scale;
                        this.ctx.lineCap = 'round';
                        this.ctx.lineJoin = 'round';
                        this.ctx.beginPath();
                        this.ctx.moveTo(frag.x, frag.y);
                        for (let s = 0; s < frag.nerveSegments.length; s++) {
                            this.ctx.lineTo(frag.nerveSegments[s].x, frag.nerveSegments[s].y);
                        }
                        this.ctx.stroke();

                        // Main thick fleshy optic trunk
                        this.ctx.strokeStyle = '#99002b';
                        this.ctx.lineWidth = 10.0 * frag.scale;
                        this.ctx.beginPath();
                        this.ctx.moveTo(frag.x, frag.y);
                        for (let s = 0; s < frag.nerveSegments.length; s++) {
                            this.ctx.lineTo(frag.nerveSegments[s].x, frag.nerveSegments[s].y);
                        }
                        this.ctx.stroke();

                        // Inner bloody core vessel
                        this.ctx.strokeStyle = '#ff1744';
                        this.ctx.lineWidth = 4.5 * frag.scale;
                        this.ctx.beginPath();
                        this.ctx.moveTo(frag.x, frag.y);
                        for (let s = 0; s < frag.nerveSegments.length; s++) {
                            this.ctx.lineTo(frag.nerveSegments[s].x, frag.nerveSegments[s].y);
                        }
                        this.ctx.stroke();

                        // Pulsating highlighted nerve fibers
                        this.ctx.strokeStyle = '#ff80ab';
                        this.ctx.lineWidth = 1.8 * frag.scale;
                        this.ctx.beginPath();
                        this.ctx.moveTo(frag.x, frag.y);
                        for (let s = 0; s < frag.nerveSegments.length; s++) {
                            const offset = Math.sin(this.time * 0.15 + s * 0.8) * 2.5 * frag.scale;
                            this.ctx.lineTo(frag.nerveSegments[s].x + offset, frag.nerveSegments[s].y);
                        }
                        this.ctx.stroke();

                        // Secondary branching nerve fiber if present
                        if (frag.nerveBranch && frag.nerveBranch.length > 1) {
                            const root = frag.nerveSegments[4] || frag;
                            this.ctx.strokeStyle = '#b71c1c';
                            this.ctx.lineWidth = 6.0 * frag.scale;
                            this.ctx.beginPath();
                            this.ctx.moveTo(root.x, root.y);
                            for (let b = 0; b < frag.nerveBranch.length; b++) {
                                this.ctx.lineTo(frag.nerveBranch[b].x, frag.nerveBranch[b].y);
                            }
                            this.ctx.stroke();

                            this.ctx.strokeStyle = '#ff5252';
                            this.ctx.lineWidth = 2.5 * frag.scale;
                            this.ctx.beginPath();
                            this.ctx.moveTo(root.x, root.y);
                            for (let b = 0; b < frag.nerveBranch.length; b++) {
                                this.ctx.lineTo(frag.nerveBranch[b].x, frag.nerveBranch[b].y);
                            }
                            this.ctx.stroke();
                        }

                        // Dripping severed nerve end clumps & blood globules
                        for (let s = 2; s < frag.nerveSegments.length; s += 3) {
                            const seg = frag.nerveSegments[s];
                            this.ctx.fillStyle = '#ff1744';
                            this.ctx.beginPath();
                            this.ctx.arc(seg.x, seg.y, (3.5 + Math.sin(this.time * 0.2 + s)) * frag.scale, 0, Math.PI * 2);
                            this.ctx.fill();
                        }

                        const lastSeg = frag.nerveSegments[frag.nerveSegments.length - 1];
                        this.ctx.fillStyle = '#d50000';
                        this.ctx.beginPath();
                        this.ctx.arc(lastSeg.x, lastSeg.y, 6.5 * frag.scale, 0, Math.PI * 2);
                        this.ctx.fill();

                        this.ctx.restore();
                    }

                    // Rotate ONLY on Z-axis with isotropic scale (guarantees perfect spherical globe)
                    this.ctx.rotate(frag.rot);
                    this.ctx.scale(frag.scale, frag.scale);

                    const rad = frag.size;

                    // Sclera globe (3D spherical specular gradient)
                    const eyeGrad = this.ctx.createRadialGradient(-rad * 0.28, -rad * 0.28, 3, 0, 0, rad);
                    eyeGrad.addColorStop(0.0, '#ffffff');
                    eyeGrad.addColorStop(0.60, '#fcedef');
                    eyeGrad.addColorStop(0.85, '#d692a0');
                    eyeGrad.addColorStop(1.0, '#5a0a1e');
                    this.ctx.fillStyle = eyeGrad;
                    this.ctx.strokeStyle = '#22040b';
                    this.ctx.lineWidth = 2.8;
                    this.ctx.beginPath();
                    this.ctx.arc(0, 0, rad, 0, Math.PI * 2);
                    this.ctx.fill(); this.ctx.stroke();

                    // Radiating red bloodshot veins
                    this.ctx.strokeStyle = 'rgba(213, 0, 0, 0.85)';
                    this.ctx.lineWidth = 1.6;
                    for (let va = 0; va < 8; va++) {
                        const a = (va * Math.PI * 2) / 8 + 0.15;
                        this.ctx.beginPath();
                        this.ctx.moveTo(Math.cos(a) * rad * 0.42, Math.sin(a) * rad * 0.42);
                        this.ctx.quadraticCurveTo(
                            Math.cos(a + 0.25) * rad * 0.72, Math.sin(a + 0.25) * rad * 0.72,
                            Math.cos(a - 0.1) * rad * 0.95, Math.sin(a - 0.1) * rad * 0.95
                        );
                        this.ctx.stroke();
                    }

                    // Iris (Crimson bio-ring, tracks player even while severed and twitching on the ground!)
                    let eyeLookX = 0;
                    let eyeLookY = 0;
                    if (this.player) {
                        const wAng = Math.atan2(this.player.y - frag.y, this.player.x - frag.x);
                        const lAng = wAng - frag.rot;
                        const maxLook = rad * 0.28;
                        eyeLookX = Math.cos(lAng) * maxLook;
                        eyeLookY = Math.sin(lAng) * maxLook;
                    }

                    const irisRad = rad * 0.58;
                    const irisGrad = this.ctx.createRadialGradient(eyeLookX, eyeLookY, 2, eyeLookX, eyeLookY, irisRad);
                    irisGrad.addColorStop(0.0, '#ff1744');
                    irisGrad.addColorStop(0.55, '#b71c1c');
                    irisGrad.addColorStop(1.0, '#40020a');
                    this.ctx.fillStyle = irisGrad;
                    this.ctx.beginPath();
                    this.ctx.arc(eyeLookX, eyeLookY, irisRad, 0, Math.PI * 2);
                    this.ctx.fill();

                    // Dilated pupil (Deep black abyss tracking player)
                    this.ctx.fillStyle = '#080002';
                    this.ctx.beginPath();
                    this.ctx.arc(eyeLookX, eyeLookY, irisRad * 0.48, 0, Math.PI * 2);
                    this.ctx.fill();

                    // Glossy corneal reflection highlight
                    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
                    this.ctx.beginPath();
                    this.ctx.arc(-rad * 0.25, -rad * 0.25, rad * 0.18, 0, Math.PI * 2);
                    this.ctx.fill();
                    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
                    this.ctx.beginPath();
                    this.ctx.arc(eyeLookX - 3, eyeLookY - 3, rad * 0.08, 0, Math.PI * 2);
                    this.ctx.fill();

                } else if (frag.type === 'mini_eyeball') {
                    // ── SEVERED MINI-EYEBALL (Z-AXIS ONLY) ──
                    this.ctx.rotate(frag.rot);
                    this.ctx.scale(frag.scale, frag.scale);
                    const mRad = frag.size;
                    const mGrad = this.ctx.createRadialGradient(-mRad * 0.25, -mRad * 0.25, 2, 0, 0, mRad);
                    mGrad.addColorStop(0.0, '#ffffff');
                    mGrad.addColorStop(0.6, '#fcedef');
                    mGrad.addColorStop(1.0, '#661122');
                    this.ctx.fillStyle = mGrad;
                    this.ctx.strokeStyle = '#22040b';
                    this.ctx.lineWidth = 2.0;
                    this.ctx.beginPath();
                    this.ctx.arc(0, 0, mRad, 0, Math.PI * 2);
                    this.ctx.fill(); this.ctx.stroke();

                    // Bloodshot red veins
                    this.ctx.strokeStyle = '#d50000';
                    this.ctx.lineWidth = 1.2;
                    for (let a = 0; a < 4; a++) {
                        const ang = a * Math.PI / 2;
                        this.ctx.beginPath();
                        this.ctx.moveTo(Math.cos(ang) * mRad * 0.4, Math.sin(ang) * mRad * 0.4);
                        this.ctx.lineTo(Math.cos(ang + 0.3) * mRad * 0.9, Math.sin(ang + 0.3) * mRad * 0.9);
                        this.ctx.stroke();
                    }

                    // Iris & Pupil
                    this.ctx.fillStyle = '#ff1744';
                    this.ctx.beginPath();
                    this.ctx.arc(0, 0, mRad * 0.55, 0, Math.PI * 2);
                    this.ctx.fill();
                    this.ctx.fillStyle = '#0a0002';
                    this.ctx.beginPath();
                    this.ctx.arc(0, 0, mRad * 0.28, 0, Math.PI * 2);
                    this.ctx.fill();

                } else if (frag.type === 'severed_brain_lobe') {
                    // ── GIANT SEVERED CEREBRAL HEMISPHERE (MASSIVE GORE CHUNK) ──
                    this.ctx.rotate(frag.rot);
                    this.ctx.scale(frag.scale, frag.scale);
                    const lRad = frag.size;
                    const isLeft = (frag.side === 'left');

                    const lobeGrad = this.ctx.createRadialGradient(isLeft ? -lRad * 0.2 : lRad * 0.2, -lRad * 0.1, 8, 0, 0, lRad);
                    lobeGrad.addColorStop(0.0, '#ff7399');
                    lobeGrad.addColorStop(0.45, '#b52355');
                    lobeGrad.addColorStop(0.85, '#5c0c28');
                    lobeGrad.addColorStop(1.0, '#260410');
                    this.ctx.fillStyle = lobeGrad;
                    this.ctx.strokeStyle = '#18020a';
                    this.ctx.lineWidth = 3.2;

                    this.ctx.beginPath();
                    if (isLeft) {
                        this.ctx.moveTo(0, -lRad * 0.6);
                        this.ctx.bezierCurveTo(-lRad * 0.6, -lRad * 0.7, -lRad * 0.9, -lRad * 0.3, -lRad * 0.9, 0);
                        this.ctx.bezierCurveTo(-lRad * 0.9, lRad * 0.4, -lRad * 0.5, lRad * 0.7, 0, lRad * 0.6);
                    } else {
                        this.ctx.moveTo(0, -lRad * 0.6);
                        this.ctx.bezierCurveTo(lRad * 0.6, -lRad * 0.7, lRad * 0.9, -lRad * 0.3, lRad * 0.9, 0);
                        this.ctx.bezierCurveTo(lRad * 0.9, lRad * 0.4, lRad * 0.5, lRad * 0.7, 0, lRad * 0.6);
                    }
                    this.ctx.closePath();
                    this.ctx.fill(); this.ctx.stroke();

                    // Deep folded cerebral sulci
                    this.ctx.strokeStyle = '#3e0618';
                    this.ctx.lineWidth = 2.4;
                    for (let s = -2; s <= 2; s++) {
                        const sy = s * lRad * 0.18;
                        this.ctx.beginPath();
                        this.ctx.moveTo(0, sy);
                        this.ctx.quadraticCurveTo(isLeft ? -lRad * 0.4 : lRad * 0.4, sy - 8, isLeft ? -lRad * 0.75 : lRad * 0.75, sy + 4);
                        this.ctx.stroke();
                    }

                    // Dripping torn bloody flesh cords at severance margin
                    this.ctx.strokeStyle = '#ff1744';
                    this.ctx.lineWidth = 2.0;
                    for (let c = -3; c <= 3; c++) {
                        const cy = c * lRad * 0.15;
                        this.ctx.beginPath();
                        this.ctx.moveTo(0, cy);
                        this.ctx.lineTo(isLeft ? 8 : -8, cy + 6);
                        this.ctx.stroke();
                    }

                } else if (frag.type === 'intestine_gut') {
                    // ── WRITHING INTESTINE / GUT TENTACLE ──
                    this.ctx.rotate(frag.rot);
                    this.ctx.scale(frag.scale, frag.scale);
                    const iLen = frag.size;
                    this.ctx.strokeStyle = '#d84368';
                    this.ctx.lineWidth = 7.0;
                    this.ctx.lineCap = 'round';
                    this.ctx.beginPath();
                    this.ctx.moveTo(-iLen * 0.5, 0);
                    this.ctx.bezierCurveTo(-iLen * 0.2, -14, 0, 14, iLen * 0.3, -10);
                    this.ctx.quadraticCurveTo(iLen * 0.5, -18, iLen * 0.6, -4);
                    this.ctx.stroke();

                    // Inner bloody vessel trace
                    this.ctx.strokeStyle = '#800c28';
                    this.ctx.lineWidth = 3.2;
                    this.ctx.stroke();
                    this.ctx.strokeStyle = '#ff1744';
                    this.ctx.lineWidth = 1.2;
                    this.ctx.stroke();

                } else if (frag.type === 'brain_clump') {
                    // Pulsating cerebrum clump with folded sulci
                    this.ctx.rotate(frag.rot);
                    this.ctx.scale(frag.scale, frag.scale);
                    const bRad = frag.size * 0.7;
                    this.ctx.fillStyle = frag.color || '#b52355';
                    this.ctx.strokeStyle = '#260410';
                    this.ctx.lineWidth = 2.4;
                    this.ctx.beginPath();
                    this.ctx.arc(-bRad * 0.35, 0, bRad * 0.65, 0, Math.PI * 2);
                    this.ctx.arc(bRad * 0.35, 0, bRad * 0.65, 0, Math.PI * 2);
                    this.ctx.fill(); this.ctx.stroke();

                    // Brain fold lines
                    this.ctx.strokeStyle = '#4a081e';
                    this.ctx.lineWidth = 2.0;
                    this.ctx.beginPath();
                    this.ctx.moveTo(-bRad * 0.4, -bRad * 0.3);
                    this.ctx.lineTo(-bRad * 0.1, bRad * 0.3);
                    this.ctx.moveTo(bRad * 0.4, -bRad * 0.3);
                    this.ctx.lineTo(bRad * 0.1, bRad * 0.3);
                    this.ctx.stroke();

                } else if (frag.type === 'meat_chunk' || frag.type === 'bloody_tendon' || frag.type === 'viscera_organ') {
                    // Pulsating fleshy organ tissue blob
                    this.ctx.rotate(frag.rot);
                    this.ctx.scale(frag.scale, frag.scale);
                    const oRad = frag.size * 0.6;
                    this.ctx.fillStyle = frag.color || '#800c2a';
                    this.ctx.strokeStyle = '#180108';
                    this.ctx.lineWidth = 2.2;
                    this.ctx.beginPath();
                    this.ctx.ellipse(0, 0, oRad * 1.2, oRad * 0.75, 0.4, 0, Math.PI * 2);
                    this.ctx.fill(); this.ctx.stroke();

                    // Wet glistening highlight & blood vein
                    this.ctx.strokeStyle = '#ff1744';
                    this.ctx.lineWidth = 1.5;
                    this.ctx.beginPath();
                    this.ctx.moveTo(-oRad * 0.6, -oRad * 0.2);
                    this.ctx.quadraticCurveTo(0, oRad * 0.3, oRad * 0.6, -oRad * 0.1);
                    this.ctx.stroke();

                    this.ctx.fillStyle = 'rgba(255, 200, 220, 0.6)';
                    this.ctx.beginPath();
                    this.ctx.arc(-oRad * 0.3, -oRad * 0.2, oRad * 0.18, 0, Math.PI * 2);
                    this.ctx.fill();

                } else {
                    this.ctx.rotate(frag.rot);
                    // 3D Perspective tumble transform across X and Y axes for mechanical armor blocks
                    const cosX = Math.cos(frag.rotX || 0);
                    const cosY = Math.cos(frag.rotY || 0);
                    this.ctx.transform(cosY * frag.scale, 0, 0, cosX * frag.scale, 0, 0);
                    // ── 3D TUMBLING MECHANICAL ARMOR BLOCK ──
                    const halfW = frag.size * 0.5;
                    const halfH = frag.size * 0.35;

                    // Beveled lit surface
                    const blockGrad = this.ctx.createLinearGradient(-halfW, -halfH, halfW, halfH);
                    blockGrad.addColorStop(0.0, '#a0adc2');
                    blockGrad.addColorStop(0.5, '#4a5568');
                    blockGrad.addColorStop(1.0, '#1a202c');
                    this.ctx.fillStyle = blockGrad;
                    this.ctx.strokeStyle = '#0a0d14';
                    this.ctx.lineWidth = 2.0;

                    this.ctx.fillRect(-halfW, -halfH, frag.size, halfH * 2);
                    this.ctx.strokeRect(-halfW, -halfH, frag.size, halfH * 2);

                    // Red hot interior fracture side
                    this.ctx.fillStyle = '#ff3b30';
                    this.ctx.fillRect(-halfW, halfH - 2, frag.size, 3);
                }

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
            } else if (enemy.type === 'vortex') {
                this.graphics.drawVortex(this.ctx, enemy.x, enemy.y, enemy.w, enemy.h, t);
            } else if (enemy.type === 'zegroff') {
                this.graphics.drawZegroff(this.ctx, enemy.x, enemy.y, enemy.w, enemy.h, t, enemy.hitFlash > 0);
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
            if (p.shape === 'circle') {
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, (p.size || 4) * 0.5, 0, Math.PI * 2);
                this.ctx.fill();
            } else if (p.shape === 'splat') {
                this.ctx.beginPath();
                const s = p.size || 8;
                this.ctx.ellipse(p.x, p.y, s, s * 0.6, p.life * 0.1, 0, Math.PI * 2);
                this.ctx.fill();
            } else {
                // Default rectangle/diamond particle
                const s = p.size || 4;
                const half = s * 0.5;
                this.ctx.beginPath();
                this.ctx.rect(p.x - half, p.y - half, s, s);
                this.ctx.fill();
            }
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

        // 13. 大気圏突破フラッシュのフェードアウト（次面の緑の地上へ滑らかに着地）
        if (this.spaceCutscene && this.spaceCutscene.active && this.spaceCutscene.nextStageStarted) {
            const cs = this.spaceCutscene;
            const startT = cs.stageStartT || 1640;
            const fadeP = Math.max(0, Math.min(1, (cs.t - startT) / (cs.totalDuration - startT)));
            const alpha = Math.pow(1 - fadeP, 1.5);
            if (alpha > 0.01) {
                this.ctx.save();
                this.ctx.fillStyle = `rgba(232, 255, 240, ${alpha.toFixed(3)})`;
                this.ctx.fillRect(0, 0, this.virtualWidth, this.virtualHeight);
                this.ctx.restore();
            }
        }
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

