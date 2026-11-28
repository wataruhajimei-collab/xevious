class GameMap {
    constructor(width, height) {
        this.width = width;
        this.height = height;
        this.mapLength = 7500;
        
        this.desertStartY = 1500;
        this.desertEndY = 6200;
        
        this.riverSegments = [];
        this.roads = [];
        this.forests = [];
        this.bridges = [];
        this.groundPlats = [];
        this.groundEnemySpawns = [];
        this.nazcaDrawings = [];

        // ステージ別カラーテーマ
        this.stageTheme = {
            grassColor: '#5c9c24',
            grassPatch: '#3d6e15',
            sandColor: '#d6b270',
            sandRipple: '#b89250',
            riverColor: '#1c6299',
            riverHighlight: '#2888cf',
            skyTint: null
        };
        
        this.initTextures();
        this.generateMap(1);
    }

    generateMap(stage = 1) {
        // Save previous pattern for seamless textured transition between stages
        this.prevGrassPattern = this.grassPattern;
        this.grassPattern = null; // Invalidate textures for theme re-build
        // ステージに応じたマップテーマを設定
        let s = stage;
        if (stage > 1) {
            // 2面以降は全テーマ(1〜5)からランダムに選択（同じテーマが連続しないようにする）
            const lastTheme = this.currentThemeIndex || 1;
            const possibleThemes = [1, 2, 3, 4, 5].filter(idx => idx !== lastTheme);
            this.currentThemeIndex = possibleThemes[Math.floor(Math.random() * possibleThemes.length)];
            s = this.currentThemeIndex;
        } else {
            this.currentThemeIndex = 1;
            s = 1;
        }
        
        if (this.stageTheme && this.stageTheme.grassColor) {
            if (stage > 1) { 
                this.prevStageTheme = Object.assign({}, this.stageTheme); 
            } else { 
                this.prevStageTheme = null; 
                this.prevGrassPattern = null;
            }
        }

        if (s <= 1) {
            // ステージ１: 南アメリカ (ナスカ・アマゾン) — 現行テーマ
            Object.assign(this.stageTheme, {
                grassColor: '#589b25', grassPatch: '#386b16',
                sandColor: '#d4ae6e', sandRipple: '#b08848',
                riverColor: '#1b5f9e', riverHighlight: '#2a82cc',
                skyTint: null,
                nazcaColor: 'rgba(242, 235, 218, 0.48)',
                stageName: 'SOUTH AMERICA'
            });
            this.desertStartY = 1500; this.desertEndY = 6200;
        } else if (s === 2) {
            // ステージ２: 中東・サハラ砂漠 — 砂漠が広大、緑がわずか
            Object.assign(this.stageTheme, {
                grassColor: '#8b7340', grassPatch: '#7a6030',
                sandColor: '#e8c060', sandRipple: '#d4a030',
                riverColor: '#3060a0', riverHighlight: '#4080c0',
                skyTint: 'rgba(220,140,40,0.12)',
                nazcaColor: 'rgba(255, 240, 200, 0.45)',
                stageName: 'MIDDLE EAST'
            });
            this.desertStartY = 600; this.desertEndY = 5800;
        } else if (s === 3) {
            // ステージ３: ヨーロッパ・雪原 — 白と薄青
            Object.assign(this.stageTheme, {
                grassColor: '#dce8f0', grassPatch: '#c0d8e8',
                sandColor: '#f0f4f8', sandRipple: '#d8e8f4',
                riverColor: '#4488bb', riverHighlight: '#66aadd',
                skyTint: 'rgba(160,200,240,0.25)',
                nazcaColor: 'rgba(120, 140, 160, 0.55)',
                stageName: 'EUROPE / SNOW'
            });
            this.desertStartY = 800; this.desertEndY = 5800;
        } else if (s === 4) {
            // ステージ４: 東南アジア・ジャングル — 濃い緑
            Object.assign(this.stageTheme, {
                grassColor: '#1a5c18', grassPatch: '#0e4010',
                sandColor: '#3a6020', sandRipple: '#2a4818',
                riverColor: '#1a5040', riverHighlight: '#208050',
                skyTint: 'rgba(0,40,10,0.2)',
                nazcaColor: 'rgba(140, 180, 100, 0.4)',
                stageName: 'SOUTHEAST ASIA'
            });
            this.desertStartY = 2500; this.desertEndY = 5000;
        } else {
            // ステージ５+: 夜の都市 — 暗黒・紫とネオン
            Object.assign(this.stageTheme, {
                grassColor: '#101820', grassPatch: '#0a1018',
                sandColor: '#1a1228', sandRipple: '#281838',
                riverColor: '#200840', riverHighlight: '#380868',
                skyTint: 'rgba(0,0,40,0.5)',
                nazcaColor: 'rgba(180, 120, 220, 0.45)',
                stageName: 'NIGHT CITY'
            });
            this.desertStartY = 600; this.desertEndY = 5800;
        }

        // Clear old data
        this.riverSegments = [];
        this.roads = [];
        this.forests = [];
        this.bridges = [];
        this.groundPlats = [];
        this.groundEnemySpawns = [];
        this.nazcaDrawings = [];

        // 川の蛇行幅: 面が進むほど大きくなる
        const wiggleMult = 1 + (s - 1) * 0.35;

        // 1. 川セグメント
        const pts1 = [];
        for (let y = 600; y <= 2400; y += 100) {
            const t = (y - 600) / 1800;
            const baseX = -60 + (this.width + 120) * t;
            const wiggle = Math.sin(y * 0.005) * 80 * wiggleMult;
            pts1.push({ x: baseX + wiggle, y: y });
        }
        this.riverSegments.push({ y1: 600, y2: 2400, points: pts1 });

        const pts2 = [];
        for (let y = 3000; y <= 5400; y += 100) {
            const t = (y - 3000) / 2400;
            const baseX = (this.width + 60) - (this.width + 120) * t;
            const wiggle = Math.cos(y * 0.004) * 90 * wiggleMult;
            pts2.push({ x: baseX + wiggle, y: y });
        }
        this.riverSegments.push({ y1: 3000, y2: 5400, points: pts2 });

        const pts3 = [];
        for (let y = 5800; y <= 6600; y += 100) {
            const t = (y - 5800) / 800;
            const baseX = -60 + (this.width + 120) * t;
            const wiggle = Math.sin(y * 0.006) * 60 * wiggleMult;
            pts3.push({ x: baseX + wiggle, y: y });
        }
        this.riverSegments.push({ y1: 5800, y2: 6600, points: pts3 });

        // 2. 道路＆橋
        for (let y = 1000; y < this.mapLength - 800; y += 1400) {
            const y2 = y + (Math.random() * 120 - 60);
            this.roads.push({
                x1: 0, y1: y,
                x2: this.width, y2: y2
            });
            this.riverSegments.forEach(seg => {
                if (y >= seg.y1 && y <= seg.y2) {
                    let rivX = this.getRiverXAt(y);
                    let bridgeY = y + (y2 - y) * (rivX / this.width);
                    // 反復で精度を上げる（斜めの川と斜めの道路の交点）
                    rivX = this.getRiverXAt(bridgeY);
                    bridgeY = y + (y2 - y) * (rivX / this.width);
                    
                    this.bridges.push({ x: rivX, y: bridgeY, w: 60, h: 40 });
                }
            });
        }

        // 3. 森: 面が進むほど減少
        const forestDensity = Math.max(150, 380 - s * 50);
        for (let y = 600; y < this.mapLength - 1000; y += forestDensity) {
            const side = Math.random();
            let centerX = 0;
            if (side < 0.35) {
                centerX = Math.random() * 80 + 40;
            } else if (side < 0.7) {
                centerX = this.width - (Math.random() * 80 + 40);
            } else {
                centerX = Math.random() * (this.width - 160) + 80;
                const rivX = this.getRiverXAt(y);
                if (Math.abs(centerX - rivX) < 80) {
                    centerX += (centerX > rivX) ? 80 : -80;
                }
            }

            const numTrees = 5 + Math.floor(Math.random() * 5);
            const trees = [];
            for (let i = 0; i < numTrees; i++) {
                trees.push({
                    dx: (Math.random() * 45 - 22.5),
                    dy: (Math.random() * 45 - 22.5),
                    r: 16 + Math.random() * 10,
                    // 木ごとの栗色変化（重なりを見せる）
                    light: 0.5 + Math.random() * 0.5
                });
            }
            this.forests.push({ x: centerX, y: y, trees: trees });
        }

        // 4. 地上敵スポーン
        const spawnTypes = ['papara', 'solmac', 'porosgul', 'kurobuta', 'kilogram',
                            'atarasis', 'bosaraba', 'karezaku', 'pirkan', 'grankan'];
        for (let y = 600; y < this.mapLength - 1400; y += 450) {
            const count = Math.random() < 0.4 ? 2 : 1;
            for (let c = 0; c < count; c++) {
                let sx = Math.random() * (this.width - 120) + 60;
                const rivX = this.getRiverXAt(y);
                if (Math.abs(sx - rivX) < 70) {
                    sx += (sx > rivX) ? 75 : -75;
                }
                sx = Math.max(50, Math.min(this.width - 50, sx));
                const type = spawnTypes[Math.floor(Math.random() * spawnTypes.length)];
                this.groundEnemySpawns.push({
                    x: sx, y: y + (c * 100), type: type
                });
                if (['papara', 'solmac', 'porosgul', 'atarasis', 'bosaraba',
                     'karezaku', 'pirkan', 'grankan'].includes(type)) {
                    const platSize = (type === 'bosaraba' || type === 'grankan') ? 60 : 48;
                    this.groundPlats.push({
                        x: sx, y: y + (c * 100), w: platSize, h: platSize
                    });
                }
            }
        }
        this.groundEnemySpawns.sort((a, b) => b.y - a.y);

        // 5. ナスカ線画 (様々なキャラクターを追加)
        this.nazcaDrawings = [
            { type: 'spiral', x: 130, y: 1200 },
            { type: 'squid', x: 320, y: 1800, scale: 1.2 },
            { type: 'dog', x: 120, y: 2400, scale: 1.1 },
            { type: 'runway', x: 230, y: 3000, points: [{x: -80, y: -90}, {x: 80, y: -90}, {x: 120, y: 90}, {x: -120, y: 90}] },
            { type: 'tree', x: 340, y: 3500, scale: 1.3 },
            { type: 'star', x: 120, y: 4000, scale: 1.5 },
            { type: 'moon', x: 340, y: 4500, scale: 1.3 },
            { type: 'monkey', x: 140, y: 5100, scale: 1.2 },
            { type: 'hummingbird', x: 280, y: 5700, scale: 0.95 },
            { type: 'octopus', x: 150, y: 6200, scale: 1.2 },
            { type: 'ufo', x: 300, y: 6300, scale: 1.4 },
            { type: 'condor', x: 220, y: 6400, scale: 1.4 },
            { type: 'spider', x: 130, y: 6550, scale: 0.85 },
            { type: 'whale', x: 280, y: 6600, scale: 1.2 }
        ];

        // 位置調整: 川と重ならないように地上絵をシフト
        this.nazcaDrawings.forEach(d => {
            const rivX = this.getRiverXAt(d.y);
            const safeDist = 90 * (d.scale || 1.0);
            if (Math.abs(d.x - rivX) < safeDist) {
                // 川の中心から近い場合、左右の空いている方にずらす
                if (d.x > rivX) {
                    d.x = Math.min(this.width - 60, rivX + safeDist);
                } else {
                    d.x = Math.max(60, rivX - safeDist);
                }
            }
        });

        // 6. 隠しキャラ「ンル (Nru)」の配置
        // 地上絵の近く
        this.nazcaDrawings.forEach(d => {
            if (Math.random() > 0.3) {
                const nx = d.x + (Math.random() < 0.5 ? 80 : -80);
                const ny = d.y + (Math.random() * 60 - 30);
                if (nx > 40 && nx < this.width - 40) {
                    this.groundEnemySpawns.push({ x: nx, y: ny, type: 'nru' });
                }
            }
        });
        
        // 橋を渡った少し先
        this.bridges.forEach(b => {
            if (Math.random() > 0.4) {
                const nx = b.x + (Math.random() < 0.5 ? 40 : -40);
                const ny = b.y - 120; // 橋の向こう側
                if (nx > 40 && nx < this.width - 40) {
                    this.groundEnemySpawns.push({ x: nx, y: ny, type: 'nru' });
                }
            }
        });

        // sort again just in case
        this.groundEnemySpawns.sort((a, b) => b.y - a.y);
    }

    getRiverXAt(y) {
        for (let s = 0; s < this.riverSegments.length; s++) {
            const seg = this.riverSegments[s];
            if (y >= seg.y1 && y <= seg.y2) {
                const pts = seg.points;
                for (let i = 0; i < pts.length - 1; i++) {
                    const p1 = pts[i];
                    const p2 = pts[i + 1];
                    if (y >= p1.y && y <= p2.y) {
                        const ratio = (y - p1.y) / (p2.y - p1.y);
                        return p1.x + (p2.x - p1.x) * ratio;
                    }
                }
                return pts[pts.length - 1].x;
            }
        }
        return this.width * 0.5;
    }


    // Pre-render pixel-accurate Xevious terrain patterns & tree sprites onto offscreen canvases
    // Extremely fast: 0 per-frame overhead, pure GPU texture fills
    initTextures() {
        this.grassPattern = null;
        this.sandPattern = null;
        this.treeSpriteCanvas = null;
    }

    buildPatterns(ctx) {
        if (!ctx) return;
        const T = this.stageTheme;

        // 1. Authentic Xevious Grass Texture (16x16 pixel micro-tessellation)
        // High-contrast 4-color authentic Namco Xevious checker/dot matrix
        const gCanvas = document.createElement('canvas');
        gCanvas.width = 16;
        gCanvas.height = 16;
        const gCtx = gCanvas.getContext('2d');

        // Fill base mid-tone grass
        gCtx.fillStyle = T.grassColor || '#589b25';
        gCtx.fillRect(0, 0, 16, 16);

        // Dark grass dither dots (2x2 pixel blocks matching arcade screen resolution)
        gCtx.fillStyle = T.grassPatch || '#386b16';
        const darkBlocks = [
            [0,0], [4,0], [8,2], [12,2],
            [2,4], [6,4], [10,6], [14,6],
            [0,8], [4,8], [8,10], [12,10],
            [2,12], [6,12], [10,14], [14,14]
        ];
        darkBlocks.forEach(([x, y]) => {
            gCtx.fillRect(x, y, 2, 2);
        });

        // Bright sunlight glints on lawn
        gCtx.fillStyle = this.lightenColor(T.grassColor || '#589b25', 28);
        const lightGlints = [
            [2,0], [8,0], [0,4], [10,4],
            [2,8], [8,8], [0,12], [10,12]
        ];
        lightGlints.forEach(([x, y]) => {
            gCtx.fillRect(x, y, 1, 2);
        });

        this.grassPattern = ctx.createPattern(gCanvas, 'repeat');

        // 2. Authentic Xevious Desert/Sand Texture (16x16 pixel sand ripples)
        const sCanvas = document.createElement('canvas');
        sCanvas.width = 16;
        sCanvas.height = 16;
        const sCtx = sCanvas.getContext('2d');

        sCtx.fillStyle = T.sandColor || '#d4ae6e';
        sCtx.fillRect(0, 0, 16, 16);

        sCtx.fillStyle = T.sandRipple || '#b08848';
        const sandBands = [
            [0,2], [4,1], [8,3], [12,2],
            [2,6], [6,7], [10,6], [14,7],
            [0,10], [4,11], [8,10], [12,11],
            [2,14], [6,15], [10,14], [14,15]
        ];
        sandBands.forEach(([x, y]) => {
            sCtx.fillRect(x, y, 3, 1);
        });

        sCtx.fillStyle = this.lightenColor(T.sandColor || '#d4ae6e', 24);
        const sandGlints = [[1,1], [7,2], [3,5], [11,6], [2,10], [9,11]];
        sandGlints.forEach(([x, y]) => {
            sCtx.fillRect(x, y, 2, 1);
        });

        this.sandPattern = ctx.createPattern(sCanvas, 'repeat');

        // 3. Authentic Xevious Pre-rendered Tree Sprite (Multi-tiered spherical foliage + drop shadow)
        const size = 64;
        const tCanvas = document.createElement('canvas');
        tCanvas.width = size;
        tCanvas.height = size;
        const tCtx = tCanvas.getContext('2d');

        const cx = 26;
        const cy = 26;
        const r = 20;

        // A. True Xevious Deep Cast Shadow on ground (offset to bottom-right: +8, +10)
        tCtx.fillStyle = 'rgba(8, 20, 8, 0.55)';
        tCtx.beginPath();
        tCtx.arc(cx + 8, cy + 10, r * 0.95, 0, Math.PI * 2);
        tCtx.fill();

        // B. Trunk (dark wooden stump peeking out at bottom)
        tCtx.fillStyle = '#1c1006';
        tCtx.fillRect(cx - 3, cy + r * 0.45, 6, r * 0.65);

        // C. Outer edge / darkest foliage silhouette
        tCtx.fillStyle = '#1e3c0c';
        tCtx.beginPath();
        tCtx.arc(cx, cy, r, 0, Math.PI * 2);
        tCtx.fill();

        // D. Lower-right shadow crescent (deep green)
        tCtx.fillStyle = '#2f5a13';
        tCtx.beginPath();
        tCtx.arc(cx + 1, cy + 1, r * 0.88, 0, Math.PI * 2);
        tCtx.fill();

        // E. Main foliage body (Xevious authentic green)
        tCtx.fillStyle = '#589b25';
        tCtx.beginPath();
        tCtx.arc(cx - 2, cy - 2, r * 0.75, 0, Math.PI * 2);
        tCtx.fill();

        // F. Top-left light specular tier (bright sunlit yellow-green)
        tCtx.fillStyle = '#8bd632';
        tCtx.beginPath();
        tCtx.arc(cx - 5, cy - 5, r * 0.52, 0, Math.PI * 2);
        tCtx.fill();

        // G. Brightest specular crown highlight
        tCtx.fillStyle = '#d6ff66';
        tCtx.beginPath();
        tCtx.arc(cx - 7, cy - 7, r * 0.28, 0, Math.PI * 2);
        tCtx.fill();

        this.treeSpriteCanvas = tCanvas;
    }

    lightenColor(col, percent) {
        if (!col || !col.startsWith('#')) return col;
        let num = parseInt(col.slice(1), 16);
        let r = (num >> 16) + percent;
        let g = ((num >> 8) & 0x00FF) + percent;
        let b = (num & 0x0000FF) + percent;
        r = Math.min(255, Math.max(0, r));
        g = Math.min(255, Math.max(0, g));
        b = Math.min(255, Math.max(0, b));
        return '#' + (0x1000000 + (r << 16) + (g << 8) + b).toString(16).slice(1);
    }

    darkenColor(col, percent) {
        return this.lightenColor(col, -percent);
    }

    draw(ctx, scrollY) {
        const screenYStart = scrollY;
        const screenYEnd = scrollY + this.height;
        const T = this.stageTheme;

        // Build patterns if not yet initialized
        if (!this.grassPattern) {
            this.buildPatterns(ctx);
        }

        // 1. Authentic Xevious Grass Background (Synchronized World-Space Scrolling)
        const patternOffsetY = (-scrollY) % 16;
        ctx.save();
        ctx.translate(0, patternOffsetY);
        ctx.fillStyle = this.grassPattern || T.grassColor;
        ctx.fillRect(0, -patternOffsetY, this.width, this.height + 16);
        ctx.restore();

        // 履歴ステージの色オーバーレイ
        if (T.skyTint) {
            ctx.fillStyle = T.skyTint;
            ctx.fillRect(0, 0, this.width, this.height);
        }

        // 前のステージからのテクスチャ付きトランジション（ベタ塗り排除）
        if (this.prevStageTheme) {
            const transEndY = this.mapLength - this.height; // 境界線
            const transStartY = transEndY - 600; // 600px幅のテクスチャクロスフェード
            const prevPattern = this.prevGrassPattern || this.grassPattern;

            // 境界線より下は完全に前のステージのテクスチャ
            if (screenYEnd > transEndY) {
                const drawY1 = Math.max(0, transEndY - scrollY);
                const drawY2 = this.height;
                
                ctx.save();
                ctx.translate(0, patternOffsetY);
                ctx.fillStyle = prevPattern || this.prevStageTheme.grassColor;
                ctx.fillRect(0, drawY1 - patternOffsetY, this.width, (drawY2 - drawY1) + 16);
                ctx.restore();
            }
            
            // 境界線付近は、テクスチャ同士を滑らかにクロスフェード（アルファブレンド）
            if (screenYStart < transEndY && screenYEnd > transStartY) {
                const drawY1 = Math.max(0, transStartY - scrollY);
                const drawY2 = Math.min(this.height, transEndY - scrollY);
                const overlapH = drawY2 - drawY1;
                
                if (overlapH > 0 && prevPattern) {
                    ctx.save();
                    for (let stepY = drawY1; stepY < drawY2; stepY += 24) {
                        const stepH = Math.min(24, drawY2 - stepY);
                        const worldY = scrollY + stepY;
                        const progress = Math.max(0, Math.min(1, (worldY - transStartY) / 600));
                        
                        ctx.save();
                        ctx.globalAlpha = progress;
                        ctx.beginPath();
                        ctx.rect(0, stepY, this.width, stepH);
                        ctx.clip();
                        ctx.translate(0, patternOffsetY);
                        ctx.fillStyle = prevPattern;
                        ctx.fillRect(0, stepY - patternOffsetY, this.width, stepH + 16);
                        ctx.restore();
                    }
                    ctx.restore();
                }
            }
        }

        // 2. 砂漠マップ対応
        const dY1 = this.desertStartY;
        const dY2 = this.desertEndY;
        const fadeLen = 300;

        if (dY1 < screenYEnd && dY2 > screenYStart) {
            const drawY1 = Math.max(0, dY1 - scrollY);
            const drawY2 = Math.min(this.height, dY2 - scrollY);
            
            ctx.save();
            ctx.beginPath();
            ctx.rect(0, drawY1, this.width, drawY2 - drawY1);
            ctx.clip(); // Clip to desert area
            
            ctx.translate(0, patternOffsetY);
            ctx.fillStyle = this.sandPattern || T.sandColor;
            ctx.fillRect(0, drawY1 - patternOffsetY, this.width, (drawY2 - drawY1) + 16);
            ctx.restore();

            // Authentic desert embankment border line
            ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
            ctx.fillRect(0, drawY1, this.width, 3);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.20)';
            ctx.fillRect(0, drawY2 - 3, this.width, 3);
        }

        // 草地→砂漠のテクスチャクロスフェード（ベタ塗りを完全排除）
        if (dY1 - fadeLen < screenYEnd && dY1 > screenYStart) {
            const startY = Math.max(0, dY1 - fadeLen - scrollY);
            const endY = Math.min(this.height, dY1 - scrollY);
            if (endY > startY) {
                for (let sy = startY; sy < endY; sy += 24) {
                    const sh = Math.min(24, endY - sy);
                    const worldY = scrollY + sy;
                    const progress = Math.max(0, Math.min(1, (worldY - (dY1 - fadeLen)) / fadeLen));
                    ctx.save();
                    ctx.globalAlpha = progress;
                    ctx.beginPath();
                    ctx.rect(0, sy, this.width, sh);
                    ctx.clip();
                    ctx.translate(0, patternOffsetY);
                    ctx.fillStyle = this.sandPattern || T.sandColor;
                    ctx.fillRect(0, sy - patternOffsetY, this.width, sh + 16);
                    ctx.restore();
                }
            }
        }

        // 砂漠→草地のテクスチャクロスフェード（ベタ塗りを完全排除）
        if (dY2 < screenYEnd && dY2 + fadeLen > screenYStart) {
            const startY = Math.max(0, dY2 - scrollY);
            const endY = Math.min(this.height, dY2 + fadeLen - scrollY);
            if (endY > startY) {
                for (let sy = startY; sy < endY; sy += 24) {
                    const sh = Math.min(24, endY - sy);
                    const worldY = scrollY + sy;
                    const progress = Math.max(0, Math.min(1, (worldY - dY2) / fadeLen));
                    ctx.save();
                    ctx.globalAlpha = 1.0 - progress;
                    ctx.beginPath();
                    ctx.rect(0, sy, this.width, sh);
                    ctx.clip();
                    ctx.translate(0, patternOffsetY);
                    ctx.fillStyle = this.sandPattern || T.sandColor;
                    ctx.fillRect(0, sy - patternOffsetY, this.width, sh + 16);
                    ctx.restore();
                }
            }
        }

        // 3. 地形は単色ベース（シンプルで軽量）
        // テクスチャは森・川・道路・橋が担当するため省略

        // 4. Draw Nazca drawings (carved lines in desert)
        ctx.save();
        ctx.strokeStyle = T.nazcaColor || 'rgba(242, 235, 218, 0.48)'; 
        ctx.lineWidth = 2.0;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        this.nazcaDrawings.forEach(d => {
            if (d.y + 150 >= screenYStart && d.y - 150 <= screenYEnd) {
                const drawX = d.x;
                const drawY = d.y - scrollY;

                ctx.beginPath();
                if (d.type === 'spiral') {
                    for (let a = 0; a < Math.PI * 8; a += 0.15) {
                        const r = a * 2.2;
                        const px = drawX + Math.cos(a) * r;
                        const py = drawY + Math.sin(a) * r;
                        if (a === 0) ctx.moveTo(px, py);
                        else ctx.lineTo(px, py);
                    }
                    ctx.stroke();
                } 
                else if (d.type === 'runway') {
                    ctx.moveTo(drawX + d.points[0].x, drawY + d.points[0].y);
                    for (let i = 1; i < d.points.length; i++) {
                        ctx.lineTo(drawX + d.points[i].x, drawY + d.points[i].y);
                    }
                    ctx.closePath();
                    ctx.stroke();
                    
                    ctx.save();
                    ctx.setLineDash([6, 10]);
                    ctx.beginPath();
                    ctx.moveTo(drawX, drawY - 80);
                    ctx.lineTo(drawX, drawY + 80);
                    ctx.stroke();
                    ctx.restore();
                } 
                else if (d.type === 'hummingbird') {
                    const bird = [
                        {x: 0, y: -45}, {x: 6, y: -25}, {x: 45, y: -25}, {x: 10, y: -15},
                        {x: 55, y: 5}, {x: 12, y: 12}, {x: 25, y: 50}, {x: 0, y: 25},
                        {x: -25, y: 50}, {x: -12, y: 12}, {x: -55, y: 5}, {x: -10, y: -15},
                        {x: -45, y: -25}, {x: -6, y: -25}, {x: 0, y: -45}
                    ];
                    ctx.moveTo(drawX + bird[0].x * d.scale, drawY + bird[0].y * d.scale);
                    for (let i = 1; i < bird.length; i++) {
                        ctx.lineTo(drawX + bird[i].x * d.scale, drawY + bird[i].y * d.scale);
                    }
                    ctx.closePath();
                    ctx.stroke();
                } 
                else if (d.type === 'spider') {
                    ctx.ellipse(drawX, drawY, 12 * d.scale, 20 * d.scale, 0, 0, Math.PI * 2);
                    ctx.moveTo(drawX + 6 * d.scale, drawY - 25 * d.scale);
                    ctx.arc(drawX, drawY - 25 * d.scale, 6 * d.scale, 0, Math.PI * 2);
                    for (let l = -2; l <= 2; l++) {
                        if (l === 0) continue;
                        const side = l > 0 ? 1 : -1;
                        const ly = drawY + l * 8 * d.scale;
                        ctx.moveTo(drawX + side * 10 * d.scale, ly);
                        ctx.lineTo(drawX + side * 35 * d.scale, ly - 5 * d.scale);
                        ctx.lineTo(drawX + side * 45 * d.scale, ly + 15 * d.scale);
                    }
                    ctx.stroke();
                }
                else if (d.type === 'squid') {
                    ctx.moveTo(drawX, drawY - 40 * d.scale);
                    ctx.lineTo(drawX + 20 * d.scale, drawY - 10 * d.scale);
                    ctx.lineTo(drawX + 10 * d.scale, drawY + 20 * d.scale);
                    ctx.lineTo(drawX - 10 * d.scale, drawY + 20 * d.scale);
                    ctx.lineTo(drawX - 20 * d.scale, drawY - 10 * d.scale);
                    ctx.closePath();
                    for(let i = -1; i <= 1; i += 0.5) {
                        ctx.moveTo(drawX + i * 10 * d.scale, drawY + 20 * d.scale);
                        ctx.lineTo(drawX + i * 15 * d.scale, drawY + 50 * d.scale);
                        ctx.lineTo(drawX + i * 8 * d.scale, drawY + 70 * d.scale);
                    }
                    ctx.stroke();
                }
                else if (d.type === 'octopus') {
                    ctx.arc(drawX, drawY - 20 * d.scale, 25 * d.scale, Math.PI, 0);
                    ctx.lineTo(drawX + 25 * d.scale, drawY);
                    ctx.lineTo(drawX - 25 * d.scale, drawY);
                    ctx.closePath();
                    for(let i = 0; i < 8; i++) {
                        let tx = drawX - 21 * d.scale + i * 6 * d.scale;
                        ctx.moveTo(tx, drawY);
                        ctx.lineTo(tx - 5 * d.scale + Math.sin(i)*10*d.scale, drawY + 30 * d.scale);
                        ctx.lineTo(tx, drawY + 50 * d.scale);
                    }
                    ctx.stroke();
                }
                else if (d.type === 'star') {
                    for(let i = 0; i < 5; i++) {
                        const a = -Math.PI/2 + i * Math.PI * 0.8;
                        const r = 40 * d.scale;
                        const px = drawX + Math.cos(a) * r;
                        const py = drawY + Math.sin(a) * r;
                        if(i === 0) ctx.moveTo(px, py);
                        else ctx.lineTo(px, py);
                    }
                    ctx.closePath();
                    ctx.stroke();
                }
                else if (d.type === 'moon') {
                    ctx.beginPath();
                    ctx.arc(drawX, drawY, 30 * d.scale, -Math.PI/2, Math.PI/2, false);
                    ctx.quadraticCurveTo(drawX - 20 * d.scale, drawY, drawX, drawY - 30 * d.scale);
                    ctx.stroke();
                }
                else if (d.type === 'condor') {
                    ctx.moveTo(drawX, drawY - 40 * d.scale);
                    ctx.lineTo(drawX, drawY + 50 * d.scale);
                    ctx.lineTo(drawX + 15 * d.scale, drawY + 70 * d.scale);
                    ctx.lineTo(drawX - 15 * d.scale, drawY + 70 * d.scale);
                    ctx.lineTo(drawX, drawY + 50 * d.scale);
                    ctx.moveTo(drawX, drawY - 10 * d.scale);
                    ctx.lineTo(drawX + 80 * d.scale, drawY - 20 * d.scale);
                    ctx.lineTo(drawX + 80 * d.scale, drawY);
                    ctx.lineTo(drawX, drawY + 10 * d.scale);
                    ctx.moveTo(drawX, drawY - 10 * d.scale);
                    ctx.lineTo(drawX - 80 * d.scale, drawY - 20 * d.scale);
                    ctx.lineTo(drawX - 80 * d.scale, drawY);
                    ctx.lineTo(drawX, drawY + 10 * d.scale);
                    ctx.stroke();
                }
                else if (d.type === 'monkey') {
                    ctx.beginPath();
                    ctx.arc(drawX, drawY - 20 * d.scale, 10 * d.scale, 0, Math.PI * 2);
                    ctx.moveTo(drawX, drawY - 10 * d.scale);
                    ctx.lineTo(drawX, drawY + 20 * d.scale);
                    ctx.moveTo(drawX - 20 * d.scale, drawY - 10 * d.scale);
                    ctx.lineTo(drawX + 20 * d.scale, drawY - 10 * d.scale);
                    ctx.moveTo(drawX, drawY + 20 * d.scale);
                    ctx.lineTo(drawX - 15 * d.scale, drawY + 40 * d.scale);
                    ctx.moveTo(drawX, drawY + 20 * d.scale);
                    ctx.lineTo(drawX + 15 * d.scale, drawY + 40 * d.scale);
                    for (let a = 0; a < Math.PI * 6; a += 0.2) {
                        const r = a * 1.5 * d.scale;
                        const px = drawX + 25 * d.scale + Math.cos(a) * r;
                        const py = drawY + 25 * d.scale + Math.sin(a) * r;
                        if (a === 0) ctx.moveTo(px, py);
                        else ctx.lineTo(px, py);
                    }
                    ctx.stroke();
                }
                else if (d.type === 'dog') {
                    ctx.moveTo(drawX - 20 * d.scale, drawY);
                    ctx.lineTo(drawX + 20 * d.scale, drawY);
                    ctx.lineTo(drawX + 30 * d.scale, drawY - 15 * d.scale);
                    ctx.lineTo(drawX + 40 * d.scale, drawY - 5 * d.scale);
                    for(let i=0; i<4; i++) {
                        let lx = drawX - 15 * d.scale + i * 10 * d.scale;
                        ctx.moveTo(lx, drawY);
                        ctx.lineTo(lx, drawY + 20 * d.scale);
                    }
                    ctx.moveTo(drawX - 20 * d.scale, drawY);
                    ctx.lineTo(drawX - 35 * d.scale, drawY - 10 * d.scale);
                    ctx.stroke();
                }
                else if (d.type === 'tree') {
                    ctx.moveTo(drawX, drawY + 40 * d.scale);
                    ctx.lineTo(drawX, drawY - 20 * d.scale);
                    for(let i=0; i<3; i++) {
                        let by = drawY + 10 * d.scale - i * 15 * d.scale;
                        ctx.moveTo(drawX, by);
                        ctx.lineTo(drawX - 30 * d.scale, by - 20 * d.scale);
                        ctx.moveTo(drawX, by);
                        ctx.lineTo(drawX + 30 * d.scale, by - 20 * d.scale);
                    }
                    ctx.stroke();
                }
                else if (d.type === 'ufo') {
                    ctx.beginPath();
                    ctx.arc(drawX, drawY - 5 * d.scale, 15 * d.scale, Math.PI, 0);
                    ctx.moveTo(drawX - 40 * d.scale, drawY);
                    ctx.ellipse(drawX, drawY, 40 * d.scale, 10 * d.scale, 0, 0, Math.PI * 2);
                    ctx.stroke();
                }
                else if (d.type === 'whale') {
                    ctx.beginPath();
                    ctx.moveTo(drawX - 40 * d.scale, drawY);
                    ctx.quadraticCurveTo(drawX, drawY - 30 * d.scale, drawX + 40 * d.scale, drawY);
                    ctx.quadraticCurveTo(drawX, drawY + 30 * d.scale, drawX - 40 * d.scale, drawY);
                    ctx.moveTo(drawX - 40 * d.scale, drawY);
                    ctx.lineTo(drawX - 60 * d.scale, drawY - 20 * d.scale);
                    ctx.moveTo(drawX - 40 * d.scale, drawY);
                    ctx.lineTo(drawX - 60 * d.scale, drawY + 20 * d.scale);
                    ctx.moveTo(drawX + 10 * d.scale, drawY + 13 * d.scale);
                    ctx.lineTo(drawX - 10 * d.scale, drawY + 30 * d.scale);
                    ctx.stroke();
                }
            }
        });
        ctx.restore();

        // 5. Draw Roads
        ctx.strokeStyle = '#4e5052'; 
        ctx.lineWidth = 14;
        ctx.lineCap = 'round';
        this.roads.forEach(road => {
            if (road.y1 + 50 >= screenYStart && road.y1 - 50 <= screenYEnd) {
                ctx.beginPath();
                ctx.moveTo(road.x1, road.y1 - scrollY);
                ctx.lineTo(road.x2, road.y2 - scrollY);
                ctx.stroke();

                ctx.save();
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 1;
                ctx.setLineDash([8, 12]);
                ctx.beginPath();
                ctx.moveTo(road.x1, road.y1 - scrollY);
                ctx.lineTo(road.x2, road.y2 - scrollY);
                ctx.stroke();
                ctx.restore();
            }
        });

        // 6. 川山まわりの緑の岡ボーダー
        ctx.save();
        ctx.strokeStyle = T.grassColor;
        ctx.lineWidth = 82;
        ctx.lineJoin = 'round';
        this.riverSegments.forEach(seg => {
            ctx.beginPath();
            let started = false;
            seg.points.forEach(p => {
                if (p.y >= screenYStart - 100 && p.y <= screenYEnd + 100) {
                    if (p.y >= dY1 - 200 && p.y <= dY2 + 200) {
                        const drawY = p.y - scrollY;
                        if (!started) { ctx.moveTo(p.x, drawY); started = true; }
                        else ctx.lineTo(p.x, drawY);
                    }
                }
            });
            if (started) ctx.stroke();
        });
        ctx.restore();

        // 7. 川の水
        this.riverSegments.forEach(seg => {
            const pts = seg.points;
            if (seg.y2 >= screenYStart - 100 && seg.y1 <= screenYEnd + 100) {
                ctx.save();
                // Shadow
                ctx.strokeStyle = 'rgba(0,0,0,0.15)';
                ctx.lineWidth = 42;
                ctx.beginPath();
                let started = false;
                pts.forEach(p => {
                    if (p.y >= screenYStart - 100 && p.y <= screenYEnd + 100) {
                        const drawY = p.y - scrollY;
                        if (!started) { ctx.moveTo(p.x + 8, drawY); started = true; }
                        else ctx.lineTo(p.x + 8, drawY);
                    }
                });
                if (started) ctx.stroke();

                // River body
                ctx.strokeStyle = T.riverColor;
                ctx.lineWidth = 36;
                ctx.lineJoin = 'round';
                ctx.beginPath();
                started = false;
                pts.forEach(p => {
                    if (p.y >= screenYStart - 100 && p.y <= screenYEnd + 100) {
                        const drawY = p.y - scrollY;
                        if (!started) { ctx.moveTo(p.x, drawY); started = true; }
                        else ctx.lineTo(p.x, drawY);
                    }
                });
                if (started) ctx.stroke();

                // Inner highlight
                ctx.strokeStyle = T.riverHighlight;
                ctx.lineWidth = 12;
                ctx.beginPath();
                started = false;
                pts.forEach(p => {
                    if (p.y >= screenYStart - 100 && p.y <= screenYEnd + 100) {
                        const drawY = p.y - scrollY;
                        if (!started) { ctx.moveTo(p.x, drawY); started = true; }
                        else ctx.lineTo(p.x, drawY);
                    }
                });
                if (started) ctx.stroke();
                ctx.restore();
            }
        });

        // 8. Draw Bridges
        this.bridges.forEach(b => {
            if (b.y + 40 >= screenYStart && b.y - 40 <= screenYEnd) {
                const drawY = b.y - scrollY;
                ctx.fillStyle = 'rgba(0,0,0,0.4)';
                ctx.fillRect(b.x - b.w/2 + 6, drawY - b.h/2 + 6, b.w, b.h);

                ctx.fillStyle = '#8e9296';
                ctx.fillRect(b.x - b.w/2, drawY - b.h/2, b.w, b.h);

                const grad = ctx.createLinearGradient(b.x - b.w/2, 0, b.x + b.w/2, 0);
                grad.addColorStop(0, '#555');
                grad.addColorStop(0.5, '#bbb');
                grad.addColorStop(1, '#555');
                ctx.fillStyle = grad;
                ctx.fillRect(b.x - b.w/2, drawY - b.h/2, b.w, 4);
                ctx.fillRect(b.x - b.w/2, drawY + b.h/2 - 4, b.w, 4);

                ctx.fillStyle = '#333';
                for (let gx = b.x - b.w/2 + 8; gx < b.x + b.w/2; gx += 12) {
                    ctx.fillRect(gx, drawY - b.h/2, 3, b.h);
                }
            }
        });

        // 9. Draw Platforms
        this.groundPlats.forEach(p => {
            if (p.y + p.h >= screenYStart && p.y - p.h <= screenYEnd) {
                const drawY = p.y - scrollY;
                ctx.fillStyle = 'rgba(0,0,0,0.3)';
                ctx.fillRect(p.x - p.w/2 + 4, drawY - p.h/2 + 4, p.w, p.h);

                ctx.fillStyle = '#5c6370';
                ctx.strokeStyle = '#3a3e47';
                ctx.lineWidth = 2;
                ctx.fillRect(p.x - p.w/2, drawY - p.h/2, p.w, p.h);
                ctx.strokeRect(p.x - p.w/2, drawY - p.h/2, p.w, p.h);

                ctx.strokeStyle = '#22252a';
                ctx.beginPath();
                ctx.arc(p.x, drawY, p.w * 0.35, 0, Math.PI * 2);
                ctx.stroke();
            }
        });

        // 10. Authentic Xevious Forest & Tree Rendering (Pre-rendered GPU sprite blitting)
        this.forests.forEach(forest => {
            if (forest.y + 100 >= screenYStart && forest.y - 100 <= screenYEnd) {
                const drawX = forest.x;
                const drawY = forest.y - scrollY;

                // Oasis pond in desert
                if (forest.y >= dY1 && forest.y <= dY2) {
                    ctx.save();
                    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
                    ctx.beginPath();
                    ctx.ellipse(drawX + 5, drawY + 5, 34, 24, 0, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = T.riverColor;
                    ctx.strokeStyle = this.grassPattern || T.grassColor;
                    ctx.lineWidth = 5;
                    ctx.beginPath();
                    ctx.ellipse(drawX, drawY, 34, 24, 0, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();
                    ctx.restore();
                }

                // Blit pre-rendered tree sprite with ultra-fast drawImage
                if (this.treeSpriteCanvas) {
                    forest.trees.forEach(t => {
                        const scale = (t.r * 2) / 36;
                        const w = 64 * scale;
                        const h = 64 * scale;
                        const tx = drawX + t.dx - (26 * scale);
                        const ty = drawY + t.dy - (26 * scale);
                        ctx.drawImage(this.treeSpriteCanvas, tx, ty, w, h);
                    });
                }
            }
        });
    }
}
