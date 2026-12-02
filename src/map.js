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

        // Stage 10 (and multiples of 10): Mechanical Fortress dedicated structures
        this.mechTrenches = [];
        this.mechPipes = [];
        this.mechGantries = [];
        this.mechModules = [];
        this.mechDeckBays = [];
        this.mechSideWalls = [];
        this.mechBossCore = null;
        this.mechSprites = null;
        this.grassPatternHeight = 16;
        this.prevGrassPatternHeight = 16;

        // ステージ別カラーテーマ
        this.stageTheme = {
            grassColor: '#5c9c24',
            grassPatch: '#3d6e15',
            sandColor: '#d6b270',
            sandRipple: '#b89250',
            riverColor: '#1c6299',
            riverHighlight: '#2888cf',
            skyTint: null,
            isMechFortress: false
        };
        
        this.initTextures();
        this.generateMap(1);
    }

    generateMap(stage = 1) {
        // Save previous pattern for seamless textured transition between stages
        this.prevGrassPattern = this.grassPattern;
        this.prevGrassPatternHeight = this.grassPatternHeight || 16;
        this.grassPattern = null; // Invalidate textures for theme re-build
        // ステージに応じたマップテーマを設定 (1〜10のサイクル。10の倍数は完全な機械要塞)
        let s = ((stage - 1) % 10) + 1;
        this.currentThemeIndex = s;
        
        if (this.stageTheme && this.stageTheme.grassColor) {
            if (stage > 1) { 
                this.prevStageTheme = Object.assign({}, this.stageTheme); 
            } else { 
                this.prevStageTheme = null; 
                this.prevGrassPattern = null;
                this.prevGrassPatternHeight = 16;
            }
        }

        // Reset mechanical fortress flag by default for stages 1-9
        this.stageTheme.isMechFortress = false;

        if (s <= 1) {
            // STAGE 1: 南アメリカ (ナスカ・アマゾン)
            Object.assign(this.stageTheme, {
                grassColor: '#589b25', grassPatch: '#386b16',
                sandColor: '#d4ae6e', sandRipple: '#b08848',
                riverColor: '#1b5f9e', riverHighlight: '#2a82cc',
                skyTint: null,
                treeType: 'temperate',
                hasNazca: true,
                nazcaColor: 'rgba(242, 235, 218, 0.50)',
                stageName: 'STAGE 1: SOUTH AMERICA'
            });
            this.desertStartY = 2400; this.desertEndY = 5800; // 砂漠地帯（ボスエリア y <= 2000 は美しい緑の草原・森林地帯）
        } else if (s === 2) {
            // STAGE 2: サハラ砂漠 (エジプト・古代太陽神話)
            Object.assign(this.stageTheme, {
                grassColor: '#e0b85c', grassPatch: '#c49638',
                sandColor: '#e0b85c', sandRipple: '#c49638',
                riverColor: '#2868a8', riverHighlight: '#3c8cd8',
                skyTint: 'rgba(220, 140, 30, 0.15)',
                treeType: 'palm',
                hasNazca: true,
                nazcaColor: 'rgba(120, 75, 20, 0.55)',
                stageName: 'STAGE 2: SAHARA DESERT'
            });
            this.desertStartY = -9999; this.desertEndY = -9999;
        } else if (s === 3) {
            // STAGE 3: シベリア雪原 (ルーン・氷晶魔方陣)
            Object.assign(this.stageTheme, {
                grassColor: '#e8f2f8', grassPatch: '#c4d8e8',
                sandColor: '#d8e6f0', sandRipple: '#b8cedf',
                riverColor: '#1e4870', riverHighlight: '#4080b0',
                skyTint: 'rgba(140, 190, 240, 0.20)',
                treeType: 'snow_pine',
                hasNazca: true,
                nazcaColor: 'rgba(60, 130, 220, 0.60)',
                stageName: 'STAGE 3: SIBERIA SNOW'
            });
            this.desertStartY = -9999; this.desertEndY = -9999;
        } else if (s === 4) {
            // STAGE 4: 太古密林 (マヤ・インカ石刻線画)
            Object.assign(this.stageTheme, {
                grassColor: '#0e420c', grassPatch: '#062604',
                sandColor: '#224818', sandRipple: '#14300e',
                riverColor: '#183828', riverHighlight: '#22583e',
                skyTint: 'rgba(0, 40, 10, 0.22)',
                treeType: 'jungle',
                hasNazca: true,
                nazcaColor: 'rgba(80, 240, 100, 0.55)',
                stageName: 'STAGE 4: JUNGLE'
            });
            this.desertStartY = -9999; this.desertEndY = -9999;
        } else if (s === 5) {
            // STAGE 5: サイバー・ナイトシティ (電子基板・光回路トレース)
            Object.assign(this.stageTheme, {
                grassColor: '#0c1018', grassPatch: '#182030',
                sandColor: '#181226', sandRipple: '#2a1a40',
                riverColor: '#2a0850', riverHighlight: '#5e0aa8',
                skyTint: 'rgba(20, 0, 50, 0.45)',
                treeType: 'cyber',
                hasNazca: true,
                nazcaColor: 'rgba(255, 0, 130, 0.65)',
                stageName: 'STAGE 5: CYBER NIGHT'
            });
            this.desertStartY = -9999; this.desertEndY = -9999;
        } else if (s === 6) {
            // STAGE 6: 溶岩カルデラ (マグマ亀裂・火龍の紋章)
            Object.assign(this.stageTheme, {
                grassColor: '#1c1412', grassPatch: '#381610',
                sandColor: '#301814', sandRipple: '#482018',
                riverColor: '#d63412', riverHighlight: '#ff8820',
                skyTint: 'rgba(180, 40, 10, 0.22)',
                treeType: 'volcanic',
                hasNazca: true,
                nazcaColor: 'rgba(255, 100, 20, 0.65)',
                stageName: 'STAGE 6: MAGMA CALDERA'
            });
            this.desertStartY = -9999; this.desertEndY = -9999;
        } else if (s === 7) {
            // STAGE 7: 深海海溝 (発光海流・古代深海生物紋様)
            Object.assign(this.stageTheme, {
                grassColor: '#081a2e', grassPatch: '#0d2844',
                sandColor: '#0f3256', sandRipple: '#164878',
                riverColor: '#040d1a', riverHighlight: '#0a88aa',
                skyTint: 'rgba(0, 80, 140, 0.26)',
                treeType: 'coral',
                hasNazca: true,
                nazcaColor: 'rgba(0, 255, 230, 0.65)',
                stageName: 'STAGE 7: ABYSSAL TRENCH'
            });
            this.desertStartY = -9999; this.desertEndY = -9999;
        } else if (s === 8) {
            // STAGE 8: 黄金古代遺跡 (ホルスの目・アンク・黄金象形文字)
            Object.assign(this.stageTheme, {
                grassColor: '#d8c494', grassPatch: '#bfa46e',
                sandColor: '#f2e8cc', sandRipple: '#dfcf9f',
                riverColor: '#185068', riverHighlight: '#40a0b8',
                skyTint: 'rgba(230, 200, 100, 0.16)',
                treeType: 'olive_ruin',
                hasNazca: true,
                nazcaColor: 'rgba(170, 130, 25, 0.65)',
                stageName: 'STAGE 8: GILDED NECROPOLIS'
            });
            this.desertStartY = -9999; this.desertEndY = -9999;
        } else if (s === 9) {
            // STAGE 9: 浮遊天空島・雲海 (風と翼・天馬ペガサス紋章)
            Object.assign(this.stageTheme, {
                grassColor: '#e4f4fc', grassPatch: '#bce4f8',
                sandColor: '#d0ecfa', sandRipple: '#a4dcf6',
                riverColor: '#2888d8', riverHighlight: '#68c8ff',
                skyTint: 'rgba(100, 200, 255, 0.18)',
                treeType: 'sky_tree',
                hasNazca: true,
                nazcaColor: 'rgba(30, 130, 220, 0.55)',
                stageName: 'STAGE 9: SKY SANCTUARY'
            });
            this.desertStartY = -9999; this.desertEndY = -9999;
        } else {
            // STAGE 10 (10の倍数面): 完全機械要塞 (装甲デッキ・多層配管網・冷却溝・巨大機械群)
            Object.assign(this.stageTheme, {
                grassColor: '#1b222e', grassPatch: '#11161f',
                sandColor: '#232c3b', sandRipple: '#151b24',
                riverColor: '#00c8c0', riverHighlight: '#70ffee',
                skyTint: null,
                treeType: 'hive_core',
                hasNazca: false,
                isMechFortress: true,
                nazcaColor: 'rgba(0, 230, 210, 0.55)',
                stageName: `STAGE ${stage}: MECHANICAL FORTRESS`
            });
            this.desertStartY = -9999; this.desertEndY = -9999;
        }

        // Clear old data
        this.riverSegments = [];
        this.roads = [];
        this.forests = [];
        this.bridges = [];
        this.groundPlats = [];
        this.groundEnemySpawns = [];
        this.nazcaDrawings = [];
        this.mechTrenches = [];
        this.mechPipes = [];
        this.mechGantries = [];
        this.mechModules = [];
        this.mechDeckBays = [];
        this.mechSideWalls = [];
        this.mechBossCore = null;

        // 10面および10の倍数の面は、他の面とは完全に異なる機械要塞マップを生成
        if (s === 10) {
            this.generateMechFortress(stage);
            return;
        }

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

            // In deep desert, trees only gather sparsely around water/oasis
            const inDeepDesert = (y >= this.desertStartY + 200 && y <= this.desertEndY - 200);
            if (s === 2 && inDeepDesert && Math.random() > 0.35) {
                continue; // Highly sparse in desert
            }

            const countMultiplier = (s === 2) ? 0.6 : (s === 4 ? 1.4 : 1.0);
            const numTrees = Math.max(3, Math.floor((4 + Math.random() * 5) * countMultiplier));
            const trees = [];
            for (let i = 0; i < numTrees; i++) {
                trees.push({
                    dx: (Math.random() * 52 - 26),
                    dy: (Math.random() * 52 - 26),
                    r: 16 + Math.random() * 9,
                    light: 0.5 + Math.random() * 0.5
                });
            }
            this.forests.push({ x: centerX, y: y, trees: trees });
        }

        // 4. 地上敵スポーン（ステージテーマ別の出現テーブル：各面5〜7種の多彩な敵を配備）
        const groundTables = {
            1: ['papara', 'solmac', 'kilogram', 'pirkan', 'papara', 'solmac'], // 面1: 南米ナスカ
            2: ['pirkan', 'grankan', 'kurobuta', 'papara', 'gilgar', 'solmac'], // 面2: 砂漠
            3: ['porosgul', 'atarasis', 'kurobuta', 'kilogram', 'pirkan', 'porosgul'], // 面3: 雪原
            4: ['papara', 'porosgul', 'atarasis', 'kilogram', 'gilgar', 'solmac'], // 面4: 密林
            5: ['karezaku', 'bosaraba', 'zolgos', 'atarasis', 'porosgul', 'karezaku'], // 面5: 夜景
            6: ['bosaraba', 'atarasis', 'kurobuta', 'gilgar', 'karezaku', 'grankan'], // 面6: 溶岩
            7: ['solmac', 'porosgul', 'zolgos', 'kilogram', 'bosaraba', 'porosgul'], // 面7: 深海
            8: ['grankan', 'pirkan', 'atarasis', 'bosaraba', 'zolgos', 'gilgar'], // 面8: 黄金
            9: ['karezaku', 'bosaraba', 'porosgul', 'kurobuta', 'gilgar', 'zolgos'], // 面9: 天空
            10: ['papara', 'porosgul', 'kurobuta', 'atarasis', 'zolgos', 'solmac'] // 面10: 10面調整（11面より体感簡単になるよう地上弾幕をマイルド化）
        };
        const spawnTypes = groundTables[s] || groundTables[1];
        for (let y = 1600; y < this.mapLength - 1400; y += 450) {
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
                     'karezaku', 'pirkan', 'grankan', 'zolgos'].includes(type)) {
                    const platSize = (type === 'bosaraba' || type === 'grankan') ? 60 : 48;
                    this.groundPlats.push({
                        x: sx, y: y + (c * 100), w: platSize, h: platSize
                    });
                }
            }
        }
        this.groundEnemySpawns.sort((a, b) => b.y - a.y);

        // 5. ステージ別の専用地上絵（各面のテーマに即した象徴的な地上絵を生成）
        if (s <= 1) {
            // STAGE 1: 南米ナスカ（コンドル・ハチドリ・クモ・サル・滑走路など原作忠実＋ナスカ地上絵）
            this.nazcaDrawings = [
                { type: 'spiral', x: 130, y: 2500 },
                { type: 'squid', x: 320, y: 2800, scale: 1.2 },
                { type: 'dog', x: 120, y: 3100, scale: 1.1 },
                { type: 'runway', x: 230, y: 3400, points: [{x: -80, y: -90}, {x: 80, y: -90}, {x: 120, y: 90}, {x: -120, y: 90}] },
                { type: 'tree', x: 340, y: 3800, scale: 1.3 },
                { type: 'star', x: 120, y: 4200, scale: 1.5 },
                { type: 'moon', x: 340, y: 4600, scale: 1.3 },
                { type: 'monkey', x: 140, y: 5000, scale: 1.2 },
                { type: 'hummingbird', x: 280, y: 5400, scale: 0.95 },
                { type: 'octopus', x: 150, y: 5700, scale: 1.2 },
                { type: 'ufo', x: 300, y: 6100, scale: 1.4 },
                { type: 'condor', x: 220, y: 6300, scale: 1.4 },
                { type: 'spider', x: 130, y: 6500, scale: 0.85 },
                { type: 'whale', x: 280, y: 6600, scale: 1.2 }
            ];
        } else if (s === 2) {
            // STAGE 2: 黄金砂漠（ピラミッド・スフィンクス・黄金のサソリ・太陽神ラー）
            this.nazcaDrawings = [
                { type: 'sun_ra', x: 220, y: 1400, scale: 1.3 },
                { type: 'scorpion', x: 120, y: 2200, scale: 1.2 },
                { type: 'pyramid_geo', x: 320, y: 3000, scale: 1.4 },
                { type: 'scarab', x: 140, y: 3800, scale: 1.2 },
                { type: 'ankh', x: 300, y: 4600, scale: 1.3 },
                { type: 'sphinx_geo', x: 130, y: 5400, scale: 1.3 },
                { type: 'sun_ra', x: 310, y: 6200, scale: 1.2 }
            ];
        } else if (s === 3) {
            // STAGE 3: 極寒雪原（氷晶スノーフレーク・ルーン魔方陣・マンモス）
            this.nazcaDrawings = [
                { type: 'snowflake', x: 130, y: 1300, scale: 1.4 },
                { type: 'ice_rune', x: 320, y: 2100, scale: 1.3 },
                { type: 'mammoth', x: 140, y: 2900, scale: 1.2 },
                { type: 'snowflake', x: 300, y: 3700, scale: 1.5 },
                { type: 'frost_dragon', x: 220, y: 4600, scale: 1.3 },
                { type: 'ice_rune', x: 130, y: 5400, scale: 1.4 },
                { type: 'snowflake', x: 310, y: 6200, scale: 1.3 }
            ];
        } else if (s === 4) {
            // STAGE 4: 太古密林（マヤの蛇羽神ケツァルコアトル・ジャガー・古代トーテム）
            this.nazcaDrawings = [
                { type: 'feathered_serpent', x: 230, y: 1400, scale: 1.4 },
                { type: 'jaguar', x: 120, y: 2200, scale: 1.2 },
                { type: 'maya_totem', x: 330, y: 3100, scale: 1.3 },
                { type: 'jungle_lizard', x: 140, y: 4000, scale: 1.2 },
                { type: 'feathered_serpent', x: 310, y: 4900, scale: 1.3 },
                { type: 'maya_totem', x: 130, y: 5800, scale: 1.4 },
                { type: 'jaguar', x: 280, y: 6400, scale: 1.2 }
            ];
        } else if (s === 5) {
            // STAGE 5: 宵闇サイバー（電脳マイクロチップ・光サーキット・デジタルグリッド）
            this.nazcaDrawings = [
                { type: 'cpu_chip', x: 220, y: 1300, scale: 1.4 },
                { type: 'circuit_tree', x: 120, y: 2100, scale: 1.3 },
                { type: 'cyber_reticle', x: 320, y: 3000, scale: 1.4 },
                { type: 'cpu_chip', x: 140, y: 3900, scale: 1.3 },
                { type: 'circuit_tree', x: 310, y: 4800, scale: 1.4 },
                { type: 'cyber_reticle', x: 130, y: 5600, scale: 1.3 },
                { type: 'cpu_chip', x: 300, y: 6300, scale: 1.4 }
            ];
        } else if (s === 6) {
            // STAGE 6: 溶岩カルデラ（火龍フェニックス・マグマ亀裂眼・溶岩スパイラル）
            this.nazcaDrawings = [
                { type: 'phoenix', x: 230, y: 1400, scale: 1.4 },
                { type: 'magma_eye', x: 120, y: 2300, scale: 1.3 },
                { type: 'volcano_crack', x: 320, y: 3200, scale: 1.5 },
                { type: 'phoenix', x: 140, y: 4100, scale: 1.3 },
                { type: 'magma_eye', x: 300, y: 5000, scale: 1.4 },
                { type: 'volcano_crack', x: 130, y: 5800, scale: 1.4 },
                { type: 'phoenix', x: 280, y: 6400, scale: 1.3 }
            ];
        } else if (s === 7) {
            // STAGE 7: 深海海溝（古代クジラ・オウムガイ・発光クラゲ・巨大アンモナイト）
            this.nazcaDrawings = [
                { type: 'ammonite', x: 130, y: 1400, scale: 1.3 },
                { type: 'deep_manta', x: 320, y: 2200, scale: 1.4 },
                { type: 'jellyfish', x: 140, y: 3100, scale: 1.3 },
                { type: 'ammonite', x: 300, y: 4000, scale: 1.4 },
                { type: 'deep_manta', x: 120, y: 4900, scale: 1.3 },
                { type: 'jellyfish', x: 320, y: 5700, scale: 1.3 },
                { type: 'ammonite', x: 210, y: 6300, scale: 1.4 }
            ];
        } else if (s === 8) {
            // STAGE 8: 黄金古代遺跡（ホルスの目・アンク十字・黄金スカラベ・ファラオ冠）
            this.nazcaDrawings = [
                { type: 'eye_of_horus', x: 220, y: 1300, scale: 1.4 },
                { type: 'ankh', x: 120, y: 2200, scale: 1.4 },
                { type: 'winged_sun', x: 320, y: 3100, scale: 1.4 },
                { type: 'eye_of_horus', x: 140, y: 4000, scale: 1.3 },
                { type: 'ankh', x: 300, y: 4900, scale: 1.3 },
                { type: 'winged_sun', x: 130, y: 5700, scale: 1.4 },
                { type: 'eye_of_horus', x: 310, y: 6300, scale: 1.4 }
            ];
        } else if (s === 9) {
            // STAGE 9: 浮遊天空島（天馬ペガサス・天使の翼・気流コンパス・天空の星）
            this.nazcaDrawings = [
                { type: 'pegasus', x: 230, y: 1400, scale: 1.4 },
                { type: 'sky_wings', x: 120, y: 2200, scale: 1.4 },
                { type: 'wind_compass', x: 320, y: 3100, scale: 1.3 },
                { type: 'pegasus', x: 140, y: 4000, scale: 1.3 },
                { type: 'sky_wings', x: 300, y: 4900, scale: 1.4 },
                { type: 'wind_compass', x: 130, y: 5700, scale: 1.4 },
                { type: 'pegasus', x: 280, y: 6400, scale: 1.3 }
            ];
        } else {
            // STAGE 10: ゼビウス防衛中枢（ゼビウス超文明紋章・オメガシタデル・ヘキサグリッド）
            this.nazcaDrawings = [
                { type: 'xevious_emblem', x: 220, y: 1300, scale: 1.5 },
                { type: 'hexa_circuit', x: 120, y: 2100, scale: 1.4 },
                { type: 'omega_glyph', x: 320, y: 3000, scale: 1.5 },
                { type: 'xevious_emblem', x: 140, y: 3900, scale: 1.4 },
                { type: 'hexa_circuit', x: 310, y: 4800, scale: 1.4 },
                { type: 'omega_glyph', x: 130, y: 5600, scale: 1.5 },
                { type: 'xevious_emblem', x: 280, y: 6300, scale: 1.5 }
            ];
        }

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
            if (d.y < 1500) return; // Keep boss arena completely clear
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
            if (b.y < 1500) return; // Keep boss arena completely clear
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

    // =========================================================================
    // STAGE 10 (10の倍数面): 完全機械要塞マップ生成
    // 自然地形を一切排除し、装甲デッキ・冷却溝・多層配管網・巨大機械群・中枢炉を構築
    // =========================================================================
    generateMechFortress(stage = 10) {
        const W = this.width;
        const L = this.mapLength;

        // 決定論的な擬似乱数 (シードにステージ番号を含めることで10面/20面/30面で微妙に変化しつつ構造美を維持)
        let seed = (stage * 2654435761) >>> 0;
        const rand = () => {
            seed = (seed * 1664525 + 1013904223) >>> 0;
            return seed / 4294967296;
        };

        // 1. 機械要塞の深い冷却溝・エネルギー海溝（川ではなく直角・45度の幾何学構造）
        this.mechTrenches = [
            {
                y1: 1520, y2: 3080, width: 62,
                points: [
                    { x: 332, y: 1520 },
                    { x: 332, y: 2060 },
                    { x: 132, y: 2340 },
                    { x: 132, y: 3080 }
                ]
            },
            {
                y1: 3360, y2: 5180, width: 66,
                points: [
                    { x: 124, y: 3360 },
                    { x: 124, y: 3960 },
                    { x: 326, y: 4260 },
                    { x: 326, y: 5180 }
                ]
            },
            {
                y1: 5480, y2: 7180, width: 62,
                points: [
                    { x: 328, y: 5480 },
                    { x: 328, y: 6120 },
                    { x: 138, y: 6420 },
                    { x: 138, y: 7180 }
                ]
            }
        ];

        // 2. ボス中枢コア（y = 820, x = W/2）の巨大円形炉心アリーナ
        this.mechBossCore = {
            x: W * 0.5,
            y: 820,
            outerR: 185,
            pitR: 54
        };

        // 3. 左右の要塞装甲外壁バットレス（画面両端を重厚な機械壁で囲む）
        for (let y = 0; y < L; y += 120) {
            const thickLeft = ((Math.floor(y / 120)) % 2 === 0) ? 34 : 24;
            const thickRight = ((Math.floor(y / 120) + 1) % 2 === 0) ? 34 : 24;
            this.mechSideWalls.push({
                y: y,
                h: 120,
                leftW: thickLeft,
                rightW: thickRight,
                hasVent: (Math.floor(y / 120) % 3 === 0),
                hasLight: (Math.floor(y / 120) % 2 === 0)
            });
        }

        // 4. マクロ装甲デッキベイ（大きな装甲区画・セクター番号ステンシルで単調さを完全に排除）
        let secNum = 1;
        for (let y = 1480; y < L - 120; y += 260) {
            const trenchX = this.getTrenchXAt(y + 90);
            const bayOnLeft = trenchX > W * 0.5;
            const bx = bayOnLeft ? 54 : 230;
            const bw = 166;
            const bh = 180 + Math.floor(rand() * 40);
            this.mechDeckBays.push({
                x: bx,
                y: y,
                w: bw,
                h: bh,
                label: `SEC-${String(secNum).padStart(2, '0')}`,
                hasHazard: (secNum % 2 === 0),
                recessed: (secNum % 3 === 0)
            });
            secNum++;
        }

        // 5. 地上敵スポーン（10面テーブルをそのまま維持し、冷却溝と重ならないよう配置）
        const spawnTypes = ['papara', 'porosgul', 'kurobuta', 'atarasis', 'zolgos', 'solmac'];
        for (let y = 1600; y < L - 1400; y += 450) {
            const count = Math.random() < 0.4 ? 2 : 1;
            for (let c = 0; c < count; c++) {
                const sy = y + (c * 100);
                let sx = Math.random() * (W - 150) + 75;
                // 斜め冷却溝の縁とも干渉しないよう前後36pxを含めて回避判定
                const trenchSamples = [this.getTrenchXAt(sy - 36), this.getTrenchXAt(sy), this.getTrenchXAt(sy + 36)]
                    .filter(tx => tx !== null);
                for (let ti = 0; ti < trenchSamples.length; ti++) {
                    const tx = trenchSamples[ti];
                    if (Math.abs(sx - tx) < 84) {
                        sx = (tx > W * 0.5) ? Math.max(72, tx - 92) : Math.min(W - 72, tx + 92);
                    }
                }
                sx = Math.max(70, Math.min(W - 70, sx));
                const type = spawnTypes[Math.floor(Math.random() * spawnTypes.length)];
                this.groundEnemySpawns.push({ x: sx, y: sy, type: type });
                if (['papara', 'solmac', 'porosgul', 'atarasis', 'bosaraba',
                     'karezaku', 'pirkan', 'grankan', 'zolgos'].includes(type)) {
                    const platSize = (type === 'bosaraba' || type === 'grankan') ? 60 : 50;
                    this.groundPlats.push({ x: sx, y: sy, w: platSize, h: platSize });
                }
            }
        }

        // 6. 高架スチール・ガントリー＆トラス橋（全幅横断 + 冷却溝を跨ぐ連絡橋）
        for (let y = 1680; y < L - 250; y += 680) {
            this.mechGantries.push({
                x1: 24,
                x2: W - 24,
                y: y,
                h: 36,
                fullWidth: true
            });
        }
        // 冷却溝の上にも短い連絡トラス橋を追加
        const trenchBridgeYs = [1900, 2680, 3720, 4680, 5860, 6780];
        trenchBridgeYs.forEach(by => {
            const tx = this.getTrenchXAt(by);
            if (tx !== null) {
                this.mechGantries.push({
                    x1: Math.max(36, tx - 56),
                    x2: Math.min(W - 36, tx + 56),
                    y: by,
                    h: 32,
                    fullWidth: false
                });
            }
        });

        // 7. 多層配管ネットワーク（要塞全体を縦横に這い回る太・中・細の配管束）
        const addPipe = (points, radius, style, layer = 'upper', hasFlanges = true, valves = []) => {
            let minY = Infinity, maxY = -Infinity;
            points.forEach(p => {
                if (p.y < minY) minY = p.y;
                if (p.y > maxY) maxY = p.y;
            });
            this.mechPipes.push({
                points, radius, style, layer, hasFlanges, valves, minY, maxY
            });
        };

        // 7a. 左右の縦貫メイン幹線パイプ束（全長0〜7500を600px刻みで分割してカリング高速化）
        for (let y = 0; y < L; y += 600) {
            const yEnd = Math.min(L, y + 600);
            // 左メイン束 (鋼鉄太管 + 銅管 + 油圧細管)
            addPipe([{ x: 40, y }, { x: 40, y: yEnd }], 7.5, 'steel', 'upper', true,
                (y % 1200 === 0) ? [{ x: 40, y: y + 240, color: '#b83228' }] : []);
            addPipe([{ x: 54, y }, { x: 54, y: yEnd }], 4.5, 'copper', 'lower', true, []);
            addPipe([{ x: 64, y }, { x: 64, y: yEnd }], 3.0, 'hydraulic', 'lower', false, []);

            // 右メイン束 (ミラー配置)
            addPipe([{ x: W - 40, y }, { x: W - 40, y: yEnd }], 7.5, 'steel', 'upper', true,
                (y % 1200 === 600) ? [{ x: W - 40, y: y + 300, color: '#c28d30' }] : []);
            addPipe([{ x: W - 54, y }, { x: W - 54, y: yEnd }], 4.5, 'copper', 'lower', true, []);
            addPipe([{ x: W - 64, y }, { x: W - 64, y: yEnd }], 3.0, 'hydraulic', 'lower', false, []);
        }

        // 7b. 中央エリアを縦横に走る下層・上層クランク配管群（1450〜7450を緻密にカバー）
        const styles = ['steel', 'copper', 'hydraulic', 'armored'];
        for (let y = 1480; y < L - 60; y += 165) {
            const patternType = Math.floor(rand() * 4);
            const st1 = styles[Math.floor(rand() * styles.length)];
            const st2 = styles[(Math.floor(rand() * styles.length) + 1) % styles.length];

            if (patternType === 0) {
                // 全幅横断の2連クランク配管（90度ベンド付き）
                const bendX = 140 + Math.floor(rand() * 170);
                const jogY = (rand() < 0.5 ? 1 : -1) * (34 + Math.floor(rand() * 28));
                const ptsA = [
                    { x: 34, y: y },
                    { x: bendX, y: y },
                    { x: bendX, y: y + jogY },
                    { x: W - 34, y: y + jogY }
                ];
                addPipe(ptsA, 6.5, st1, 'upper', true,
                    [{ x: bendX, y: y + jogY * 0.5, color: '#b83228' }]);
                // 平行サブ配管
                const ptsB = [
                    { x: 34, y: y + 14 },
                    { x: bendX - 14, y: y + 14 },
                    { x: bendX - 14, y: y + jogY + 14 },
                    { x: W - 34, y: y + jogY + 14 }
                ];
                addPipe(ptsB, 3.8, st2, 'lower', true, []);
            } else if (patternType === 1) {
                // 左右それぞれから伸びて縦に折れるL字/コの字配管束
                const midL = 110 + Math.floor(rand() * 95);
                const lenY = 90 + Math.floor(rand() * 65);
                addPipe([
                    { x: 34, y: y },
                    { x: midL, y: y },
                    { x: midL, y: y + lenY },
                    { x: 34, y: y + lenY }
                ], 5.5, st1, 'lower', true, [{ x: midL, y: y + lenY * 0.5, color: '#c28d30' }]);

                const midR = W - (110 + Math.floor(rand() * 95));
                addPipe([
                    { x: W - 34, y: y + 26 },
                    { x: midR, y: y + 26 },
                    { x: midR, y: y + lenY - 10 },
                    { x: W - 34, y: y + lenY - 10 }
                ], 5.0, st2, 'upper', true, []);
            } else if (patternType === 2) {
                // 3連の太い水平マニホールド横断配管（冷却溝の上を堂々とまたぐ）
                for (let k = 0; k < 3; k++) {
                    const py = y + k * 13;
                    const rad = (k === 1) ? 6.5 : 4.0;
                    const st = (k === 1) ? 'armored' : (k === 0 ? 'copper' : 'hydraulic');
                    addPipe([{ x: 36, y: py }, { x: W - 36, y: py }], rad, st, k === 1 ? 'upper' : 'lower', true,
                        (k === 1 && rand() < 0.65) ? [{ x: 115 + Math.floor(rand() * 220), y: py, color: '#b83228' }] : []);
                }
            } else {
                // 縦方向の中央サプライ配管（下層）＋水平分岐枝管
                const cx = 150 + Math.floor(rand() * 150);
                addPipe([
                    { x: cx, y: y - 30 },
                    { x: cx, y: y + 125 }
                ], 7.0, 'steel', 'lower', true, [{ x: cx, y: y + 48, color: '#c28d30' }]);
                addPipe([
                    { x: cx + 15, y: y - 30 },
                    { x: cx + 15, y: y + 125 }
                ], 4.0, 'copper', 'lower', true, []);
                // 水平接続枝管
                addPipe([
                    { x: 40, y: y + 48 },
                    { x: cx, y: y + 48 }
                ], 4.5, 'hydraulic', 'upper', true, []);
            }
        }

        // 7c. ボスアリーナ周辺（y = 120〜1460）の放射状エネルギー供給配管（中央炉心シャフトを塞がず外周リングへ接続）
        const bcx = this.mechBossCore.x;
        const bcy = this.mechBossCore.y;
        const rim = this.mechBossCore.pitR + 18;
        const bossPipeTargets = [
            [{ x: bcx, y: bcy - rim }, { x: bcx, y: 120 }],
            [{ x: bcx - 20, y: bcy - rim }, { x: bcx - 20, y: 120 }],
            [{ x: bcx + 20, y: bcy - rim }, { x: bcx + 20, y: 120 }],
            [{ x: bcx, y: bcy + rim }, { x: bcx, y: 1460 }],
            [{ x: bcx - 22, y: bcy + rim }, { x: bcx - 22, y: 1460 }],
            [{ x: bcx + 22, y: bcy + rim }, { x: bcx + 22, y: 1460 }],
            [{ x: bcx - rim, y: bcy }, { x: 36, y: bcy }],
            [{ x: bcx + rim, y: bcy }, { x: W - 36, y: bcy }],
            [{ x: bcx - 102, y: bcy - 102 }, { x: 40, y: bcy - 102 }, { x: 40, y: bcy - 260 }],
            [{ x: bcx + 102, y: bcy - 102 }, { x: W - 40, y: bcy - 102 }, { x: W - 40, y: bcy - 260 }],
            [{ x: bcx - 102, y: bcy + 102 }, { x: 40, y: bcy + 102 }, { x: 40, y: bcy + 260 }],
            [{ x: bcx + 102, y: bcy + 102 }, { x: W - 40, y: bcy + 102 }, { x: W - 40, y: bcy + 260 }]
        ];
        bossPipeTargets.forEach((pts, idx) => {
            const st = (idx % 3 === 0) ? 'armored' : ((idx % 3 === 1) ? 'copper' : 'hydraulic');
            addPipe(pts, (idx % 3 === 0) ? 7.5 : 5.0, st, 'lower', true, []);
        });

        // 8. 密集した大型機械モジュール群（タービンファン・貯蔵サイロ・ヒートシンク・発電ブロック・キャパシタハブ）
        const moduleTypes = ['turbine', 'silo', 'heatsink', 'generator', 'capacitor'];
        const slotsX = [94, 178, 272, 356];

        for (let y = 1520; y < L - 60; y += 118) {
            for (let si = 0; si < slotsX.length; si++) {
                // 高い充填率で地上を機械で埋め尽くす
                if (rand() > 0.78) continue;

                const mx = slotsX[si] + Math.floor((rand() - 0.5) * 18);
                const my = y + Math.floor((rand() - 0.5) * 26);

                // 冷却溝の真上は避ける
                const trenchX = this.getTrenchXAt(my);
                if (trenchX !== null && Math.abs(mx - trenchX) < 62) continue;

                // 地上敵タレット台座との重なりを避ける
                let overlapsPlat = false;
                for (let pi = 0; pi < this.groundPlats.length; pi++) {
                    const p = this.groundPlats[pi];
                    if (Math.abs(p.x - mx) < 58 && Math.abs(p.y - my) < 58) {
                        overlapsPlat = true;
                        break;
                    }
                }
                if (overlapsPlat) continue;

                const mType = moduleTypes[Math.floor(rand() * moduleTypes.length)];
                this.mechModules.push({
                    x: mx,
                    y: my,
                    type: mType,
                    scale: 0.84 + rand() * 0.24,
                    spinDir: rand() < 0.5 ? 1 : -1,
                    spinSpeed: 0.03 + rand() * 0.04,
                    phase: rand() * Math.PI * 2
                });
            }
        }

        // ボスアリーナ四隅の大型冷却タービン＆キャパシタタワー
        const bossCornerModules = [
            { x: 82, y: 540, type: 'turbine', scale: 1.05, spinDir: 1, spinSpeed: 0.045, phase: 0 },
            { x: W - 82, y: 540, type: 'turbine', scale: 1.05, spinDir: -1, spinSpeed: 0.045, phase: 1.5 },
            { x: 82, y: 1100, type: 'turbine', scale: 1.05, spinDir: -1, spinSpeed: 0.045, phase: 3.1 },
            { x: W - 82, y: 1100, type: 'turbine', scale: 1.05, spinDir: 1, spinSpeed: 0.045, phase: 4.7 },
            { x: 84, y: 690, type: 'capacitor', scale: 0.95, spinDir: 1, spinSpeed: 0.03, phase: 0.5 },
            { x: W - 84, y: 690, type: 'capacitor', scale: 0.95, spinDir: 1, spinSpeed: 0.03, phase: 2.0 },
            { x: 84, y: 950, type: 'silo', scale: 0.95, spinDir: 1, spinSpeed: 0.03, phase: 1.0 },
            { x: W - 84, y: 950, type: 'silo', scale: 0.95, spinDir: 1, spinSpeed: 0.03, phase: 2.5 },
            { x: 140, y: 340, type: 'heatsink', scale: 1.0, spinDir: 1, spinSpeed: 0.03, phase: 0 },
            { x: W - 140, y: 340, type: 'heatsink', scale: 1.0, spinDir: 1, spinSpeed: 0.03, phase: 1.2 },
            { x: 135, y: 1310, type: 'generator', scale: 1.0, spinDir: 1, spinSpeed: 0.03, phase: 0.4 },
            { x: W - 135, y: 1310, type: 'generator', scale: 1.0, spinDir: 1, spinSpeed: 0.03, phase: 1.8 }
        ];
        bossCornerModules.forEach(m => this.mechModules.push(m));

        // 9. 隠しキャラ「ンル (Nru)」を要塞ガントリー橋やキャパシタ付近に配置（他面と同等の配置数）
        this.mechGantries.forEach(g => {
            if (g.y < 1600) return;
            if (Math.random() > 0.35) {
                const nx = Math.max(60, Math.min(W - 60, (g.x1 + g.x2) * 0.5 + (Math.random() < 0.5 ? 55 : -55)));
                const ny = g.y - 110;
                this.groundEnemySpawns.push({ x: nx, y: ny, type: 'nru' });
            }
        });

        this.groundEnemySpawns.sort((a, b) => b.y - a.y);
    }

    getTrenchXAt(y) {
        for (let i = 0; i < this.mechTrenches.length; i++) {
            const tr = this.mechTrenches[i];
            if (y >= tr.y1 && y <= tr.y2) {
                const pts = tr.points;
                for (let j = 0; j < pts.length - 1; j++) {
                    const p1 = pts[j];
                    const p2 = pts[j + 1];
                    if (y >= p1.y && y <= p2.y) {
                        const denom = (p2.y - p1.y) || 1;
                        const ratio = (y - p1.y) / denom;
                        return p1.x + (p2.x - p1.x) * ratio;
                    }
                }
                return pts[pts.length - 1].x;
            }
        }
        return null;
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

        // Stage 10 (10の倍数面): 機械要塞専用の150x150装甲デッキパターン＆大型機械スプライトを生成
        if (T.isMechFortress) {
            this.buildMechFortressAssets(ctx);
            return;
        }

        this.grassPatternHeight = 16;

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

        // 3. Stage-Specific Pre-rendered Tree Sprites
        // Authentic leafy contours, micro-leaf clusters, and stage-adapted flora (Temperate, Palm, Snow, Jungle, Cyber)
        const size = 64;
        const tCanvas = document.createElement('canvas');
        tCanvas.width = size;
        tCanvas.height = size;
        const tCtx = tCanvas.getContext('2d');
        const cx = 28;
        const cy = 26;
        const treeType = T.treeType || 'temperate';

        if (treeType === 'palm') {
            // --- STAGE 2 (Middle East): Desert Oasis Palm Tree (ヤシの木・砂漠の植生) ---
            // A. Ground shadow of palm fronds
            tCtx.fillStyle = 'rgba(40, 25, 10, 0.45)';
            tCtx.beginPath();
            tCtx.ellipse(cx + 10, cy + 14, 18, 9, 0.2, 0, Math.PI * 2);
            tCtx.fill();

            // B. Slender bent trunk
            tCtx.strokeStyle = '#5a3818';
            tCtx.lineWidth = 4;
            tCtx.beginPath();
            tCtx.moveTo(cx, cy + 18);
            tCtx.quadraticCurveTo(cx - 6, cy + 4, cx, cy - 6);
            tCtx.stroke();
            // Trunk rings
            tCtx.strokeStyle = '#8a5c28';
            tCtx.lineWidth = 1.5;
            tCtx.stroke();

            // C. Radiating palm fronds with sunlit highlights
            const angles = [0, 0.7, 1.4, 2.1, 2.8, 3.5, 4.2, 4.9, 5.6];
            angles.forEach((ang, i) => {
                const len = 16 + (i % 2) * 5;
                const fx = cx + Math.cos(ang) * len;
                const fy = cy - 6 + Math.sin(ang) * (len * 0.65) + 3;

                // Dark underside
                tCtx.strokeStyle = '#2c4a12';
                tCtx.lineWidth = 3.5;
                tCtx.beginPath();
                tCtx.moveTo(cx, cy - 6);
                tCtx.quadraticCurveTo((cx + fx) / 2, (cy - 6 + fy) / 2 - 3, fx, fy);
                tCtx.stroke();

                // Bright top leaflet
                tCtx.strokeStyle = (ang > Math.PI) ? '#9ad838' : '#68a820';
                tCtx.lineWidth = 2;
                tCtx.beginPath();
                tCtx.moveTo(cx, cy - 6);
                tCtx.quadraticCurveTo((cx + fx) / 2, (cy - 6 + fy) / 2 - 4, fx, fy - 1);
                tCtx.stroke();
            });

            // Center coconuts / crown
            tCtx.fillStyle = '#3a200a';
            tCtx.beginPath();
            tCtx.arc(cx, cy - 6, 3, 0, Math.PI * 2);
            tCtx.fill();

        } else if (treeType === 'snow_pine') {
            // --- STAGE 3 (Snow/Europe): Snow-Capped Conifer / Pine (雪を冠したモミの木) ---
            const r = 20;
            // A. Cold blue-tinted drop shadow on snow
            tCtx.fillStyle = 'rgba(80, 110, 150, 0.40)';
            tCtx.beginPath();
            tCtx.arc(cx + 8, cy + 10, r * 0.95, 0, Math.PI * 2);
            tCtx.fill();

            // B. Dark trunk stump
            tCtx.fillStyle = '#261b18';
            tCtx.fillRect(cx - 3, cy + r * 0.45, 6, r * 0.65);

            // Helper for jagged pine tier
            const drawPineTier = (tx, ty, rad, baseCol, shadowCol, snowCol) => {
                // Irregular jagged perimeter (foliage needles)
                tCtx.fillStyle = shadowCol;
                tCtx.beginPath();
                const points = 12;
                for (let p = 0; p < points; p++) {
                    const ang = (p / points) * Math.PI * 2;
                    const dist = rad * (0.85 + ((p * 7) % 5) * 0.05);
                    const px = tx + Math.cos(ang) * dist;
                    const py = ty + Math.sin(ang) * dist;
                    if (p === 0) tCtx.moveTo(px, py);
                    else tCtx.lineTo(px, py);
                }
                tCtx.closePath();
                tCtx.fill();

                // Dark pine body
                tCtx.fillStyle = baseCol;
                tCtx.beginPath();
                tCtx.arc(tx - 1, ty - 1, rad * 0.82, 0, Math.PI * 2);
                tCtx.fill();

                // Snow-cover layer on top/left (厚く積もった雪)
                tCtx.fillStyle = snowCol;
                tCtx.beginPath();
                tCtx.arc(tx - 3, ty - 3, rad * 0.58, 0, Math.PI * 2);
                tCtx.fill();

                // Pure white glistening snow crown
                tCtx.fillStyle = '#ffffff';
                tCtx.beginPath();
                tCtx.arc(tx - 5, ty - 5, rad * 0.30, 0, Math.PI * 2);
                tCtx.fill();
            };

            // 3-tiered pine branches
            drawPineTier(cx + 2, cy + 4, r * 0.85, '#204030', '#102218', '#d0e8f4');
            drawPineTier(cx - 3, cy - 2, r * 0.70, '#285038', '#142a1e', '#e4f2fa');
            drawPineTier(cx - 1, cy - 6, r * 0.50, '#306040', '#1a3424', '#f8fcff');

        } else if (treeType === 'jungle') {
            // --- STAGE 4 (Southeast Asia): Dense Tropical Giant Canopy (鬱蒼とした熱帯雨林・巨木) ---
            const r = 22;
            // Massive deep cast shadow
            tCtx.fillStyle = 'rgba(4, 16, 4, 0.65)';
            tCtx.beginPath();
            tCtx.ellipse(cx + 9, cy + 11, r, r * 0.9, 0, 0, Math.PI * 2);
            tCtx.fill();

            // Broad buttress root trunk
            tCtx.fillStyle = '#1c1006';
            tCtx.fillRect(cx - 4, cy + r * 0.35, 8, r * 0.7);

            // Bumpy leafy cluster lobes (モコモコした複数の葉塊)
            const subLobes = [
                { dx: -6, dy: -6, rad: 13 },
                { dx: 7,  dy: -5, rad: 12 },
                { dx: 6,  dy: 5,  rad: 13 },
                { dx: -6, dy: 6,  rad: 12 },
                { dx: 0,  dy: -1, rad: 14 }
            ];

            // 1. Dark silhouette boundary
            tCtx.fillStyle = '#062006';
            subLobes.forEach(l => {
                tCtx.beginPath();
                tCtx.arc(cx + l.dx, cy + l.dy, l.rad + 2, 0, Math.PI * 2);
                tCtx.fill();
            });

            // 2. Deep jungle green body
            tCtx.fillStyle = '#124410';
            subLobes.forEach(l => {
                tCtx.beginPath();
                tCtx.arc(cx + l.dx - 1, cy + l.dy - 1, l.rad, 0, Math.PI * 2);
                tCtx.fill();
            });

            // 3. Middle tropical green highlights
            tCtx.fillStyle = '#227818';
            subLobes.forEach(l => {
                tCtx.beginPath();
                tCtx.arc(cx + l.dx - 3, cy + l.dy - 3, l.rad * 0.65, 0, Math.PI * 2);
                tCtx.fill();
            });

            // 4. Bright yellow-green canopy glints
            tCtx.fillStyle = '#64c820';
            subLobes.forEach(l => {
                tCtx.beginPath();
                tCtx.arc(cx + l.dx - 4, cy + l.dy - 4, l.rad * 0.32, 0, Math.PI * 2);
                tCtx.fill();
            });

        } else if (treeType === 'cyber') {
            // --- STAGE 5 (Night City): Bio-Mechanical Pod / Neon Crystal Spire (ネオン樹) ---
            const r = 18;
            tCtx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            tCtx.beginPath();
            tCtx.arc(cx + 6, cy + 8, r * 0.9, 0, Math.PI * 2);
            tCtx.fill();

            tCtx.fillStyle = '#1a1824';
            tCtx.fillRect(cx - 3, cy - 8, 6, 28);

            tCtx.fillStyle = '#00f2fe';
            tCtx.beginPath();
            tCtx.arc(cx, cy - 4, 8, 0, Math.PI * 2);
            tCtx.fill();

            tCtx.fillStyle = '#ffffff';
            tCtx.beginPath();
            tCtx.arc(cx - 2, cy - 6, 3.5, 0, Math.PI * 2);
            tCtx.fill();

        } else if (treeType === 'volcanic') {
            // --- STAGE 6 (Magma): Charred Basalt Column & Glowing Magma Tree (炭化樹・玄武岩) ---
            const r = 18;
            tCtx.fillStyle = 'rgba(20, 0, 0, 0.65)';
            tCtx.beginPath();
            tCtx.arc(cx + 6, cy + 8, r * 0.9, 0, Math.PI * 2);
            tCtx.fill();

            tCtx.fillStyle = '#120c0a';
            tCtx.fillRect(cx - 5, cy - 10, 10, 32);

            tCtx.fillStyle = '#ff3300';
            tCtx.beginPath();
            tCtx.arc(cx - 1, cy - 2, 6, 0, Math.PI * 2);
            tCtx.fill();
            tCtx.fillStyle = '#ffcc00';
            tCtx.beginPath();
            tCtx.arc(cx - 2, cy - 3, 3, 0, Math.PI * 2);
            tCtx.fill();

        } else if (treeType === 'coral') {
            // --- STAGE 7 (Abyssal): Deep-Sea Bioluminescent Giant Coral (深海巨大サンゴ) ---
            tCtx.fillStyle = 'rgba(2, 8, 20, 0.6)';
            tCtx.beginPath();
            tCtx.ellipse(cx + 6, cy + 8, 18, 12, 0, 0, Math.PI * 2);
            tCtx.fill();

            const coralColors = ['#0a3860', '#12689c', '#18a8d8', '#78f0ff'];
            for (let i = 0; i < 4; i++) {
                tCtx.fillStyle = coralColors[i];
                const cr = 16 - i * 3.5;
                tCtx.beginPath();
                tCtx.arc(cx - 6 + i * 4, cy - 4 - i * 2, cr, 0, Math.PI * 2);
                tCtx.fill();
            }

        } else if (treeType === 'olive_ruin') {
            // --- STAGE 8 (Gilded Necropolis): Ancient Sacred Olive Tree & Ruin Column (聖樹) ---
            const r = 19;
            tCtx.fillStyle = 'rgba(40, 30, 10, 0.45)';
            tCtx.beginPath();
            tCtx.arc(cx + 7, cy + 9, r * 0.95, 0, Math.PI * 2);
            tCtx.fill();

            tCtx.fillStyle = '#e8dec4';
            tCtx.fillRect(cx - 4, cy + 4, 8, 16);

            tCtx.fillStyle = '#4a5438';
            tCtx.beginPath();
            tCtx.arc(cx, cy - 4, r * 0.85, 0, Math.PI * 2);
            tCtx.fill();
            tCtx.fillStyle = '#7a8c58';
            tCtx.beginPath();
            tCtx.arc(cx - 2, cy - 6, r * 0.65, 0, Math.PI * 2);
            tCtx.fill();
            tCtx.fillStyle = '#c4d898';
            tCtx.beginPath();
            tCtx.arc(cx - 4, cy - 8, r * 0.35, 0, Math.PI * 2);
            tCtx.fill();

        } else if (treeType === 'sky_tree') {
            // --- STAGE 9 (Sky Sanctuary): Cloud Peak Floating Tree (天空樹) ---
            const r = 18;
            tCtx.fillStyle = 'rgba(60, 120, 180, 0.25)';
            tCtx.beginPath();
            tCtx.arc(cx + 6, cy + 8, r, 0, Math.PI * 2);
            tCtx.fill();

            tCtx.fillStyle = '#8ab4ce';
            tCtx.fillRect(cx - 3, cy + 4, 6, 16);

            tCtx.fillStyle = '#4898c8';
            tCtx.beginPath();
            tCtx.arc(cx, cy - 4, r * 0.85, 0, Math.PI * 2);
            tCtx.fill();
            tCtx.fillStyle = '#88d0f8';
            tCtx.beginPath();
            tCtx.arc(cx - 2, cy - 6, r * 0.65, 0, Math.PI * 2);
            tCtx.fill();
            tCtx.fillStyle = '#ffffff';
            tCtx.beginPath();
            tCtx.arc(cx - 4, cy - 8, r * 0.32, 0, Math.PI * 2);
            tCtx.fill();

        } else if (treeType === 'hive_core') {
            // --- STAGE 10 (Xevious Hive Core): Power Generator Tower (中枢冷却タワー) ---
            tCtx.fillStyle = 'rgba(0, 0, 0, 0.75)';
            tCtx.beginPath();
            tCtx.arc(cx + 6, cy + 8, 16, 0, Math.PI * 2);
            tCtx.fill();

            tCtx.fillStyle = '#1c2432';
            tCtx.fillRect(cx - 8, cy - 8, 16, 24);

            tCtx.fillStyle = '#00ffee';
            tCtx.beginPath();
            tCtx.arc(cx, cy - 2, 7, 0, Math.PI * 2);
            tCtx.fill();
            tCtx.fillStyle = '#ffffff';
            tCtx.beginPath();
            tCtx.arc(cx - 1, cy - 3, 3, 0, Math.PI * 2);
            tCtx.fill();

        } else {
            // --- STAGE 1 (South America): Authentic Namco Xevious Micro-Leaf Tree Cluster ---
            // 本物ゼビウスの「ツルンとしない、モコモコした葉の塊」を再現
            const r = 20;

            // A. Deep Xevious Cast Ground Shadow (offset bottom-right)
            tCtx.fillStyle = 'rgba(6, 18, 6, 0.58)';
            tCtx.beginPath();
            tCtx.arc(cx + 8, cy + 10, r * 0.96, 0, Math.PI * 2);
            tCtx.fill();

            // B. Trunk stump
            tCtx.fillStyle = '#180c04';
            tCtx.fillRect(cx - 3, cy + r * 0.45, 6, r * 0.65);

            // C. 5-lobed authentic Xevious fluffy leaf cloud (モコモコした5つの小葉塊)
            const foliageLobes = [
                { ox: -6, oy: -5, rad: 12.5 },
                { ox: 6,  oy: -4, rad: 11.5 },
                { ox: 5,  oy: 5,  rad: 12.0 },
                { ox: -5, oy: 6,  rad: 11.0 },
                { ox: 0,  oy: 0,  rad: 13.5 }
            ];

            // 1. Darkest outline border
            tCtx.fillStyle = '#122808';
            foliageLobes.forEach(l => {
                tCtx.beginPath();
                tCtx.arc(cx + l.ox, cy + l.oy, l.rad + 1.8, 0, Math.PI * 2);
                tCtx.fill();
            });

            // 2. Deep shade crescent (bottom-right of each lobe)
            tCtx.fillStyle = '#285210';
            foliageLobes.forEach(l => {
                tCtx.beginPath();
                tCtx.arc(cx + l.ox + 1, cy + l.oy + 1, l.rad, 0, Math.PI * 2);
                tCtx.fill();
            });

            // 3. Authentic Xevious green body
            tCtx.fillStyle = '#4c8c1e';
            foliageLobes.forEach(l => {
                tCtx.beginPath();
                tCtx.arc(cx + l.ox - 1.5, cy + l.oy - 1.5, l.rad * 0.82, 0, Math.PI * 2);
                tCtx.fill();
            });

            // 4. Bright sunlit leaf highlight (yellow-green)
            tCtx.fillStyle = '#7ac828';
            foliageLobes.forEach(l => {
                tCtx.beginPath();
                tCtx.arc(cx + l.ox - 3.5, cy + l.oy - 3.5, l.rad * 0.52, 0, Math.PI * 2);
                tCtx.fill();
            });

            // 5. Specular crown dot
            tCtx.fillStyle = '#bdf448';
            foliageLobes.forEach(l => {
                tCtx.beginPath();
                tCtx.arc(cx + l.ox - 5, cy + l.oy - 5, l.rad * 0.25, 0, Math.PI * 2);
                tCtx.fill();
            });
        }

        this.treeSpriteCanvas = tCanvas;
    }

    // =========================================================================
    // STAGE 10 (10の倍数面): 機械要塞テクスチャ＆大型機械スプライト事前生成
    // =========================================================================
    buildMechFortressAssets(ctx) {
        // 1. 150x150 シームレス装甲デッキベースタイル (width=450を3等分する完全整列タイル)
        const S = 150;
        const gCanvas = document.createElement('canvas');
        gCanvas.width = S;
        gCanvas.height = S;
        const g = gCanvas.getContext('2d');

        // 深い構造スリット（パネル同士の隙間・暗部）
        g.fillStyle = '#090d14';
        g.fillRect(0, 0, S, S);

        // ヘルパー: 3Dベベル付き装甲鋼板＋四隅リベット描画
        const drawArmorPlate = (x, y, w, h, baseCol, hiCol = '#475770', shCol = '#111722') => {
            g.fillStyle = baseCol;
            g.fillRect(x, y, w, h);
            // 金属ヘアライン微細グラデ
            const grad = g.createLinearGradient(x, y, x + w, y + h);
            grad.addColorStop(0, 'rgba(255,255,255,0.06)');
            grad.addColorStop(0.5, 'rgba(0,0,0,0)');
            grad.addColorStop(1, 'rgba(0,0,0,0.14)');
            g.fillStyle = grad;
            g.fillRect(x, y, w, h);
            // 上・左ベベルハイライト
            g.fillStyle = hiCol;
            g.fillRect(x, y, w, 1.5);
            g.fillRect(x, y, 1.5, h);
            // 下・右ベベルシャドウ
            g.fillStyle = shCol;
            g.fillRect(x, y + h - 2, w, 2);
            g.fillRect(x + w - 2, y, 2, h);
            // 四隅のリベット
            const rivets = [[x + 5, y + 5], [x + w - 7, y + 5], [x + 5, y + h - 7], [x + w - 7, y + h - 7]];
            rivets.forEach(([rx, ry]) => {
                g.fillStyle = '#0c1018';
                g.fillRect(rx + 1, ry + 1, 2, 2);
                g.fillStyle = '#5c6f8a';
                g.fillRect(rx, ry, 2, 2);
            });
        };

        // (A) 左上プレート: 装甲ハッチ＋斜め補強リブ
        drawArmorPlate(2, 2, 70, 52, '#222b3a');
        g.strokeStyle = '#141b26';
        g.lineWidth = 1.5;
        g.strokeRect(11, 10, 52, 34);
        g.fillStyle = '#18202c';
        g.fillRect(14, 13, 46, 28);
        g.fillStyle = '#38465c';
        g.fillRect(16, 15, 42, 2);
        // 微細な計器LED（弾と誤認しない極小・低輝度）
        g.fillStyle = '#1b6d75';
        g.fillRect(52, 34, 4, 2);
        g.fillStyle = '#7a5c18';
        g.fillRect(45, 34, 4, 2);

        // (B) 右上プレート: 大型冷却ルーバー（換気スリット）＋ボルト留めサブプレート
        drawArmorPlate(76, 2, 54, 70, '#1d2533');
        // 換気ルーバー枠
        g.fillStyle = '#0d121b';
        g.fillRect(83, 10, 40, 32);
        for (let ly = 12; ly < 40; ly += 5) {
            g.fillStyle = '#364459';
            g.fillRect(85, ly, 36, 2);
            g.fillStyle = '#070a10';
            g.fillRect(85, ly + 2, 36, 2);
        }
        // 下部サブボックス
        drawArmorPlate(83, 47, 40, 18, '#283344', '#4d5f78', '#0f141d');

        // (C) 左中ピット: 床下グレーチング窓（格子の奥に床下配管が透けて見える！）
        g.fillStyle = '#070a10';
        g.fillRect(2, 58, 70, 42);
        // 床下の横配管（銅管 + 鋼鉄管）
        const drawSubPipe = (py, h, dark, mid, hi) => {
            g.fillStyle = dark;
            g.fillRect(2, py, 70, h);
            g.fillStyle = mid;
            g.fillRect(2, py + 1, 70, h - 3);
            g.fillStyle = hi;
            g.fillRect(2, py + 1.5, 70, 1.5);
            // パイプバンド
            g.fillStyle = '#1a2230';
            g.fillRect(18, py - 1, 4, h + 2);
            g.fillRect(50, py - 1, 4, h + 2);
        };
        drawSubPipe(64, 9, '#2b180e', '#6e4326', '#ad7446');
        drawSubPipe(80, 11, '#121c26', '#2e4a5c', '#5c8aa3');
        // 上から被さるスチール格子（グレーチングバー）
        for (let gx = 8; gx < 70; gx += 10) {
            g.fillStyle = 'rgba(0,0,0,0.6)';
            g.fillRect(gx + 2, 58, 3, 42);
            g.fillStyle = '#2c3748';
            g.fillRect(gx, 58, 3, 42);
            g.fillStyle = '#4e5f7a';
            g.fillRect(gx, 58, 1, 42);
        }
        // ピット外枠ベベル
        g.strokeStyle = '#3b4a61';
        g.lineWidth = 1.5;
        g.strokeRect(2.5, 58.5, 69, 41);

        // (D) 左下プレート: X補強メンテナンスハッチ
        drawArmorPlate(2, 104, 70, 44, '#252f40');
        g.strokeStyle = '#141a24';
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(10, 112); g.lineTo(64, 140);
        g.moveTo(64, 112); g.lineTo(10, 140);
        g.stroke();
        g.strokeStyle = '#3c4b62';
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(10, 111); g.lineTo(64, 139);
        g.moveTo(64, 111); g.lineTo(10, 139);
        g.stroke();
        drawArmorPlate(26, 118, 22, 16, '#2d3a4e', '#566882', '#10151e');

        // (E) 右下プレート: 結合パネル＋丸型バルブポート＋微小警戒ストライプ
        drawArmorPlate(76, 76, 54, 72, '#202938');
        drawArmorPlate(83, 84, 40, 40, '#2a3547', '#4e607a', '#111620');
        // 丸型アクセスカバー
        g.fillStyle = '#141b26';
        g.beginPath();
        g.arc(103, 104, 12, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = '#4e607a';
        g.lineWidth = 1.5;
        g.stroke();
        g.strokeStyle = '#10151f';
        g.beginPath();
        g.moveTo(94, 104); g.lineTo(112, 104);
        g.moveTo(103, 95); g.lineTo(103, 113);
        g.stroke();
        // 下部の控えめな工業用ハザードマーク
        g.fillStyle = '#161b24';
        g.fillRect(83, 130, 40, 10);
        g.fillStyle = '#7d5f1c';
        for (let hx = 85; hx < 120; hx += 8) {
            g.beginPath();
            g.moveTo(hx, 140); g.lineTo(hx + 4, 140);
            g.lineTo(hx + 7, 130); g.lineTo(hx + 3, 130);
            g.closePath();
            g.fill();
        }

        // (F) 右端縦貫の埋め込みコンジット溝（x = 132..149, y = 0..150 完全シームレス縦連結！）
        g.fillStyle = '#090d14';
        g.fillRect(132, 0, 18, S);
        // 埋め込み縦配管2本
        g.fillStyle = '#1d2736';
        g.fillRect(134, 0, 7, S);
        g.fillStyle = '#465872';
        g.fillRect(135, 0, 3, S);
        g.fillStyle = '#7b8fa8';
        g.fillRect(135.5, 0, 1, S);

        g.fillStyle = '#2d1c10';
        g.fillRect(143, 0, 5, S);
        g.fillStyle = '#734828';
        g.fillRect(144, 0, 2, S);
        // 定期クランプ金具
        for (let cy = 12; cy < S; cy += 30) {
            g.fillStyle = '#131822';
            g.fillRect(133, cy, 16, 5);
            g.fillStyle = '#53657f';
            g.fillRect(133, cy, 16, 2);
        }

        this.grassPattern = ctx.createPattern(gCanvas, 'repeat');
        this.grassPatternHeight = S;
        this.sandPattern = this.grassPattern;

        // 2. 大型機械モジュール用オフスクリーンスプライト群 (高速drawImageブリット用)
        const makeCanvas = (w, h) => {
            const c = document.createElement('canvas');
            c.width = w; c.height = h;
            return { c, g: c.getContext('2d') };
        };

        // --- (1) 巨大排気タービン・冷却ファン外枠ハウジング (88x88) ---
        const turb = makeCanvas(88, 88);
        {
            const tg = turb.g;
            const cx = 44, cy = 44;
            // ドロップシャドウ
            tg.fillStyle = 'rgba(0, 0, 0, 0.55)';
            tg.beginPath();
            for (let i = 0; i < 8; i++) {
                const a = (i * Math.PI / 4) + Math.PI / 8;
                const px = cx + 5 + Math.cos(a) * 38;
                const py = cy + 6 + Math.sin(a) * 38;
                if (i === 0) tg.moveTo(px, py); else tg.lineTo(px, py);
            }
            tg.closePath();
            tg.fill();

            // 八角形装甲ハウジング
            const octGrad = tg.createLinearGradient(10, 10, 78, 78);
            octGrad.addColorStop(0, '#4f607a');
            octGrad.addColorStop(0.45, '#2b3648');
            octGrad.addColorStop(1, '#151b26');
            tg.fillStyle = octGrad;
            tg.beginPath();
            for (let i = 0; i < 8; i++) {
                const a = (i * Math.PI / 4) + Math.PI / 8;
                const px = cx + Math.cos(a) * 37;
                const py = cy + Math.sin(a) * 37;
                if (i === 0) tg.moveTo(px, py); else tg.lineTo(px, py);
            }
            tg.closePath();
            tg.fill();
            tg.strokeStyle = '#0c1018';
            tg.lineWidth = 2;
            tg.stroke();

            // 内側ベベルリング
            tg.fillStyle = '#1e2736';
            tg.beginPath();
            tg.arc(cx, cy, 30, 0, Math.PI * 2);
            tg.fill();
            tg.strokeStyle = '#5c708c';
            tg.lineWidth = 1.5;
            tg.stroke();

            // 深い円形排気シャフト（回転ファンブレードが上に描画される）
            tg.fillStyle = '#05080e';
            tg.beginPath();
            tg.arc(cx, cy, 24, 0, Math.PI * 2);
            tg.fill();
            tg.strokeStyle = '#121824';
            tg.lineWidth = 3;
            tg.stroke();

            // 外周の8箇所六角ボルト
            for (let i = 0; i < 8; i++) {
                const a = (i * Math.PI / 4) + Math.PI / 8;
                const bx = cx + Math.cos(a) * 31.5;
                const by = cy + Math.sin(a) * 31.5;
                tg.fillStyle = '#0d111a';
                tg.beginPath(); tg.arc(bx + 0.8, by + 0.8, 2.5, 0, Math.PI * 2); tg.fill();
                tg.fillStyle = '#7d92ad';
                tg.beginPath(); tg.arc(bx, by, 2.2, 0, Math.PI * 2); tg.fill();
            }
        }

        // --- (2) 双連加圧リアクターサイロ・貯蔵タンク (92x76) ---
        const silo = makeCanvas(92, 76);
        {
            const sg = silo.g;
            // 台座シャドウ
            sg.fillStyle = 'rgba(0, 0, 0, 0.52)';
            sg.fillRect(10, 12, 78, 58);
            // ベース装甲台座
            sg.fillStyle = '#242e3d';
            sg.fillRect(6, 8, 78, 56);
            sg.strokeStyle = '#0b0f16';
            sg.lineWidth = 2;
            sg.strokeRect(6, 8, 78, 56);
            sg.fillStyle = '#4c5e78';
            sg.fillRect(7, 9, 76, 2);
            sg.fillRect(7, 9, 2, 54);

            // 左右の円筒ドームサイロ
            [27, 63].forEach((sx) => {
                const sy = 36;
                // タンク影
                sg.fillStyle = 'rgba(0,0,0,0.55)';
                sg.beginPath(); sg.arc(sx + 4, sy + 5, 18, 0, Math.PI * 2); sg.fill();
                // メタリックドーム本体
                const radG = sg.createRadialGradient(sx - 6, sy - 6, 2, sx, sy, 18);
                radG.addColorStop(0, '#9eb2cc');
                radG.addColorStop(0.4, '#4b5c75');
                radG.addColorStop(0.85, '#202938');
                radG.addColorStop(1, '#10151e');
                sg.fillStyle = radG;
                sg.beginPath(); sg.arc(sx, sy, 17.5, 0, Math.PI * 2); sg.fill();
                sg.strokeStyle = '#0b0f16';
                sg.lineWidth = 1.6;
                sg.stroke();
                // ボルトリング
                sg.strokeStyle = 'rgba(180, 200, 225, 0.35)';
                sg.lineWidth = 1;
                sg.beginPath(); sg.arc(sx, sy, 12, 0, Math.PI * 2); sg.stroke();
                // 中央加圧キャップ
                sg.fillStyle = '#334054';
                sg.beginPath(); sg.arc(sx, sy, 6, 0, Math.PI * 2); sg.fill();
                sg.fillStyle = '#a37528';
                sg.beginPath(); sg.arc(sx, sy, 3, 0, Math.PI * 2); sg.fill();
            });

            // 2基のサイロを繋ぐ銅製ブリッジ配管
            sg.fillStyle = '#180e08';
            sg.fillRect(27, 31, 36, 10);
            sg.fillStyle = '#85532f';
            sg.fillRect(27, 32.5, 36, 6);
            sg.fillStyle = '#cf925d';
            sg.fillRect(27, 33, 36, 2);
            // 中央フランジ
            sg.fillStyle = '#3d4c63';
            sg.fillRect(42, 29, 6, 14);
            sg.fillStyle = '#8ba0ba';
            sg.fillRect(43, 30, 2, 12);
        }

        // --- (3) 重装甲ヒートシンク＆大型変圧フィンユニット (96x68) ---
        const hs = makeCanvas(96, 68);
        {
            const hg = hs.g;
            hg.fillStyle = 'rgba(0,0,0,0.52)';
            hg.fillRect(10, 10, 82, 54);
            // 外枠
            hg.fillStyle = '#253042';
            hg.fillRect(6, 6, 82, 54);
            hg.strokeStyle = '#0b0f17';
            hg.lineWidth = 2;
            hg.strokeRect(6, 6, 82, 54);
            hg.fillStyle = '#4e607a';
            hg.fillRect(7, 7, 80, 2);
            hg.fillRect(7, 7, 2, 52);

            // 内部の暗い放熱チャンバー
            hg.fillStyle = '#080b12';
            hg.fillRect(12, 12, 70, 42);

            // 10枚の金属冷却フィン
            for (let fx = 14; fx <= 77; fx += 7) {
                hg.fillStyle = '#38465c';
                hg.fillRect(fx, 13, 4, 40);
                hg.fillStyle = '#7d92ad';
                hg.fillRect(fx, 13, 1.5, 40);
            }

            // フィンを貫通する2本の銅バスバー
            [20, 42].forEach(by => {
                hg.fillStyle = '#1a0f08';
                hg.fillRect(9, by, 76, 7);
                hg.fillStyle = '#875430';
                hg.fillRect(9, by + 1, 76, 4.5);
                hg.fillStyle = '#d49660';
                hg.fillRect(9, by + 1.5, 76, 1.5);
            });

            // コーナー警戒ブラケット
            hg.fillStyle = '#99711c';
            hg.fillRect(7, 7, 10, 3); hg.fillRect(7, 7, 3, 10);
            hg.fillRect(77, 56, 10, 3); hg.fillRect(84, 49, 3, 10);
        }

        // --- (4) 階層型要塞機械ブロック・油圧ピストン機関 (88x88) ---
        const gen = makeCanvas(88, 88);
        {
            const gg = gen.g;
            gg.fillStyle = 'rgba(0,0,0,0.52)';
            gg.fillRect(12, 12, 70, 70);
            // 下段ベース
            gg.fillStyle = '#212a38';
            gg.fillRect(8, 8, 70, 70);
            gg.strokeStyle = '#0a0e16';
            gg.lineWidth = 2;
            gg.strokeRect(8, 8, 70, 70);
            gg.fillStyle = '#475870';
            gg.fillRect(9, 9, 68, 2);
            gg.fillRect(9, 9, 2, 68);

            // 左ベイ: 油圧ピストン2連
            gg.fillStyle = '#0d121c';
            gg.fillRect(14, 15, 26, 56);
            [26, 52].forEach(py => {
                // シリンダー本体
                gg.fillStyle = '#2d3b4f';
                gg.fillRect(16, py - 6, 14, 12);
                gg.fillStyle = '#6b7f9c';
                gg.fillRect(16, py - 5, 14, 3);
                // クロームピストンロッド
                gg.fillStyle = '#8da1bc';
                gg.fillRect(30, py - 3, 9, 6);
                gg.fillStyle = '#d0dfef';
                gg.fillRect(30, py - 2, 9, 2);
            });

            // 右ベイ: 隆起ユニット＋排気ルーバー＋警戒縞
            gg.fillStyle = 'rgba(0,0,0,0.45)';
            gg.fillRect(46, 18, 28, 54);
            gg.fillStyle = '#2e3b4e';
            gg.fillRect(43, 15, 28, 54);
            gg.fillStyle = '#5e728e';
            gg.fillRect(43, 15, 28, 2);
            gg.fillRect(43, 15, 2, 54);
            // ルーバー
            for (let ly = 21; ly <= 41; ly += 5) {
                gg.fillStyle = '#0c1018';
                gg.fillRect(47, ly, 20, 3);
                gg.fillStyle = '#4b5d78';
                gg.fillRect(47, ly, 20, 1);
            }
            // 控えめハザードバー
            gg.fillStyle = '#151922';
            gg.fillRect(45, 55, 24, 10);
            gg.fillStyle = '#8f691b';
            for (let hx = 46; hx < 67; hx += 7) {
                gg.fillRect(hx, 56, 3.5, 8);
            }
        }

        // --- (5) 六角配電キャパシタハブ (84x84) ---
        const cap = makeCanvas(84, 84);
        {
            const cg = cap.g;
            const cx = 42, cy = 42;
            // 4方向の配管接続ソケット
            cg.fillStyle = '#1d2634';
            cg.fillRect(cx - 8, 4, 16, 76);
            cg.fillRect(4, cy - 8, 76, 16);
            cg.fillStyle = '#536580';
            cg.fillRect(cx - 6, 4, 4, 76);
            cg.fillRect(4, cy - 6, 76, 4);
            // ソケットフランジ
            [[cx - 10, 6, 20, 5], [cx - 10, 73, 20, 5], [6, cy - 10, 5, 20], [73, cy - 10, 5, 20]].forEach(([x, y, w, h]) => {
                cg.fillStyle = '#3b4a61';
                cg.fillRect(x, y, w, h);
                cg.strokeStyle = '#0c1018';
                cg.lineWidth = 1;
                cg.strokeRect(x, y, w, h);
            });

            // ドロップシャドウ
            cg.fillStyle = 'rgba(0,0,0,0.55)';
            cg.beginPath();
            for (let i = 0; i < 6; i++) {
                const a = (i * Math.PI / 3);
                const px = cx + 4 + Math.cos(a) * 30;
                const py = cy + 5 + Math.sin(a) * 30;
                if (i === 0) cg.moveTo(px, py); else cg.lineTo(px, py);
            }
            cg.closePath();
            cg.fill();

            // 六角形装甲ボディ
            const hexGrad = cg.createLinearGradient(14, 14, 70, 70);
            hexGrad.addColorStop(0, '#546682');
            hexGrad.addColorStop(0.5, '#2b3648');
            hexGrad.addColorStop(1, '#141a24');
            cg.fillStyle = hexGrad;
            cg.beginPath();
            for (let i = 0; i < 6; i++) {
                const a = (i * Math.PI / 3);
                const px = cx + Math.cos(a) * 29;
                const py = cy + Math.sin(a) * 29;
                if (i === 0) cg.moveTo(px, py); else cg.lineTo(px, py);
            }
            cg.closePath();
            cg.fill();
            cg.strokeStyle = '#0b0f17';
            cg.lineWidth = 2;
            cg.stroke();

            // 中央リアクター収容口（稼働パルスはライブ描画）
            cg.fillStyle = '#061117';
            cg.beginPath();
            cg.arc(cx, cy, 15, 0, Math.PI * 2);
            cg.fill();
            cg.strokeStyle = '#485b75';
            cg.lineWidth = 2;
            cg.stroke();
        }

        this.mechSprites = {
            turbine: turb.c,
            silo: silo.c,
            heatsink: hs.c,
            generator: gen.c,
            capacitor: cap.c
        };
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

    draw(ctx, scrollY, time = 0) {
        const screenYStart = scrollY;
        const screenYEnd = scrollY + this.height;
        const T = this.stageTheme;

        // Build patterns if not yet initialized
        if (!this.grassPattern) {
            this.buildPatterns(ctx);
        }

        // Stage 10 (10の倍数面): 完全機械要塞レンダラーに分岐
        if (T.isMechFortress) {
            this.drawMechFortress(ctx, scrollY, time);
            return;
        }

        // 1. Authentic Xevious Grass Background (Synchronized World-Space Scrolling)
        const patH = this.grassPatternHeight || 16;
        const patternOffsetY = ((-scrollY) % patH + patH) % patH;
        ctx.save();
        ctx.translate(0, patternOffsetY);
        ctx.fillStyle = this.grassPattern || T.grassColor;
        ctx.fillRect(0, -patternOffsetY, this.width, this.height + patH);
        ctx.restore();

        // 履歴ステージの色オーバーレイ
        if (T.skyTint) {
            ctx.fillStyle = T.skyTint;
            ctx.fillRect(0, 0, this.width, this.height);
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

        // 前のステージからのテクスチャ付きトランジション（ベタ塗り排除）
        if (this.prevStageTheme) {
            const transEndY = this.mapLength - this.height; // 境界線
            const transStartY = transEndY - 600; // 600px幅のテクスチャクロスフェード
            const prevPattern = this.prevGrassPattern || this.grassPattern;
            const prevPatH = this.prevGrassPatternHeight || 16;
            const prevOffsetY = ((-scrollY) % prevPatH + prevPatH) % prevPatH;

            // 境界線より下は完全に前のステージのテクスチャ
            if (screenYEnd > transEndY) {
                const drawY1 = Math.max(0, transEndY - scrollY);
                const drawY2 = this.height;
                
                ctx.save();
                ctx.beginPath();
                ctx.rect(0, drawY1, this.width, drawY2 - drawY1);
                ctx.clip();
                ctx.translate(0, prevOffsetY);
                ctx.fillStyle = prevPattern || this.prevStageTheme.grassColor;
                ctx.fillRect(0, drawY1 - prevOffsetY, this.width, (drawY2 - drawY1) + prevPatH);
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
                        ctx.translate(0, prevOffsetY);
                        ctx.fillStyle = prevPattern;
                        ctx.fillRect(0, stepY - prevOffsetY, this.width, stepH + prevPatH);
                        ctx.restore();
                    }
                    ctx.restore();
                }
            }
        }

        // 4. Draw Nazca drawings (STAGE 1 南アメリカ限定)
        if (T.hasNazca && this.nazcaDrawings.length > 0) {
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
                // --- STAGE 2: DESERT GEOGLYPHS ---
                else if (d.type === 'sun_ra') {
                    // 太陽神ラーの光輪地上絵
                    const r = 24 * d.scale;
                    ctx.beginPath();
                    ctx.arc(drawX, drawY, r, 0, Math.PI * 2);
                    ctx.moveTo(drawX + r * 0.5, drawY);
                    ctx.arc(drawX, drawY, r * 0.5, 0, Math.PI * 2);
                    // 12本の放射線
                    for (let a = 0; a < 12; a++) {
                        const ang = a * Math.PI / 6;
                        const p1x = drawX + Math.cos(ang) * (r + 4);
                        const p1y = drawY + Math.sin(ang) * (r + 4);
                        const p2x = drawX + Math.cos(ang) * (r + (a % 2 === 0 ? 22 : 12) * d.scale);
                        const p2y = drawY + Math.sin(ang) * (r + (a % 2 === 0 ? 22 : 12) * d.scale);
                        ctx.moveTo(p1x, p1y);
                        ctx.lineTo(p2x, p2y);
                    }
                    ctx.stroke();
                }
                else if (d.type === 'scorpion') {
                    // 黄金のサソリ地上絵
                    const s = d.scale;
                    ctx.beginPath();
                    // 胴体
                    ctx.ellipse(drawX, drawY, 14 * s, 22 * s, 0, 0, Math.PI * 2);
                    // 鋏 (両腕)
                    ctx.moveTo(drawX - 8 * s, drawY - 18 * s);
                    ctx.lineTo(drawX - 25 * s, drawY - 32 * s);
                    ctx.lineTo(drawX - 35 * s, drawY - 24 * s);
                    ctx.moveTo(drawX - 25 * s, drawY - 32 * s);
                    ctx.lineTo(drawX - 20 * s, drawY - 42 * s);
                    ctx.moveTo(drawX + 8 * s, drawY - 18 * s);
                    ctx.lineTo(drawX + 25 * s, drawY - 32 * s);
                    ctx.lineTo(drawX + 35 * s, drawY - 24 * s);
                    ctx.moveTo(drawX + 25 * s, drawY - 32 * s);
                    ctx.lineTo(drawX + 20 * s, drawY - 42 * s);
                    // 尾と毒針（螺旋状）
                    ctx.moveTo(drawX, drawY + 22 * s);
                    ctx.quadraticCurveTo(drawX - 22 * s, drawY + 45 * s, drawX, drawY + 58 * s);
                    ctx.quadraticCurveTo(drawX + 24 * s, drawY + 52 * s, drawX + 16 * s, drawY + 34 * s);
                    // 脚
                    for (let l = 0; l < 4; l++) {
                        const ly = drawY - 8 * s + l * 8 * s;
                        ctx.moveTo(drawX - 12 * s, ly);
                        ctx.lineTo(drawX - 30 * s, ly + 6 * s);
                        ctx.moveTo(drawX + 12 * s, ly);
                        ctx.lineTo(drawX + 30 * s, ly + 6 * s);
                    }
                    ctx.stroke();
                }
                else if (d.type === 'pyramid_geo') {
                    // ピラミッド上空投影幾何学図形
                    const s = d.scale * 36;
                    ctx.beginPath();
                    // 四角形ベース
                    ctx.rect(drawX - s, drawY - s, s * 2, s * 2);
                    // 頂点対角線
                    ctx.moveTo(drawX - s, drawY - s); ctx.lineTo(drawX + s, drawY + s);
                    ctx.moveTo(drawX + s, drawY - s); ctx.lineTo(drawX - s, drawY + s);
                    // 内接同心四角
                    ctx.rect(drawX - s * 0.45, drawY - s * 0.45, s * 0.9, s * 0.9);
                    ctx.stroke();
                }
                else if (d.type === 'scarab') {
                    // スカラベ（聖甲虫）地上絵
                    const s = d.scale;
                    ctx.beginPath();
                    ctx.arc(drawX, drawY, 18 * s, 0, Math.PI * 2);
                    ctx.moveTo(drawX, drawY - 18 * s); ctx.lineTo(drawX, drawY + 18 * s);
                    ctx.moveTo(drawX - 18 * s, drawY); ctx.lineTo(drawX + 18 * s, drawY);
                    // 太陽球
                    ctx.moveTo(drawX + 8 * s, drawY - 28 * s);
                    ctx.arc(drawX, drawY - 28 * s, 8 * s, 0, Math.PI * 2);
                    // 脚
                    for (let a = -1; a <= 1; a += 2) {
                        ctx.moveTo(drawX + a * 16 * s, drawY - 10 * s);
                        ctx.lineTo(drawX + a * 30 * s, drawY - 22 * s);
                        ctx.moveTo(drawX + a * 18 * s, drawY);
                        ctx.lineTo(drawX + a * 34 * s, drawY);
                        ctx.moveTo(drawX + a * 16 * s, drawY + 10 * s);
                        ctx.lineTo(drawX + a * 30 * s, drawY + 22 * s);
                    }
                    ctx.stroke();
                }
                else if (d.type === 'sphinx_geo') {
                    // スフィンクス横貌の地上絵
                    const s = d.scale;
                    ctx.beginPath();
                    ctx.moveTo(drawX - 40 * s, drawY + 20 * s);
                    ctx.lineTo(drawX + 30 * s, drawY + 20 * s); // 前足
                    ctx.lineTo(drawX + 45 * s, drawY + 20 * s);
                    ctx.lineTo(drawX + 30 * s, drawY + 5 * s);
                    ctx.lineTo(drawX + 22 * s, drawY - 25 * s); // 頭部
                    ctx.lineTo(drawX + 8 * s, drawY - 28 * s);
                    ctx.lineTo(drawX - 10 * s, drawY - 10 * s); // 背中
                    ctx.lineTo(drawX - 35 * s, drawY);
                    ctx.lineTo(drawX - 40 * s, drawY + 20 * s);
                    ctx.stroke();
                }
                // --- STAGE 3: SNOW RUNE & FROST GEOGLYPHS ---
                else if (d.type === 'snowflake') {
                    // 6花弁の雪晶地上絵
                    const s = d.scale * 32;
                    ctx.beginPath();
                    for (let i = 0; i < 6; i++) {
                        const ang = i * Math.PI / 3;
                        const ex = drawX + Math.cos(ang) * s;
                        const ey = drawY + Math.sin(ang) * s;
                        ctx.moveTo(drawX, drawY);
                        ctx.lineTo(ex, ey);
                        // 小枝
                        const bx = drawX + Math.cos(ang) * s * 0.6;
                        const by = drawY + Math.sin(ang) * s * 0.6;
                        ctx.moveTo(bx, by);
                        ctx.lineTo(bx + Math.cos(ang + Math.PI/4) * s * 0.35, by + Math.sin(ang + Math.PI/4) * s * 0.35);
                        ctx.moveTo(bx, by);
                        ctx.lineTo(bx + Math.cos(ang - Math.PI/4) * s * 0.35, by + Math.sin(ang - Math.PI/4) * s * 0.35);
                    }
                    ctx.stroke();
                }
                else if (d.type === 'ice_rune') {
                    // 北欧古代ルーン魔方陣
                    const s = d.scale * 28;
                    ctx.beginPath();
                    ctx.arc(drawX, drawY, s, 0, Math.PI * 2);
                    ctx.arc(drawX, drawY, s * 0.7, 0, Math.PI * 2);
                    // 8芒星
                    for (let i = 0; i < 8; i++) {
                        const a1 = i * Math.PI / 4;
                        const a2 = (i + 3) * Math.PI / 4;
                        ctx.moveTo(drawX + Math.cos(a1) * s * 0.7, drawY + Math.sin(a1) * s * 0.7);
                        ctx.lineTo(drawX + Math.cos(a2) * s * 0.7, drawY + Math.sin(a2) * s * 0.7);
                    }
                    ctx.stroke();
                }
                else if (d.type === 'mammoth') {
                    // 氷河期マンモス地上絵
                    const s = d.scale;
                    ctx.beginPath();
                    ctx.moveTo(drawX - 35 * s, drawY + 22 * s);
                    ctx.lineTo(drawX - 25 * s, drawY); // 後脚
                    ctx.lineTo(drawX - 30 * s, drawY - 20 * s); // 丸い背中
                    ctx.lineTo(drawX, drawY - 30 * s); // 巨大な肩コブ
                    ctx.lineTo(drawX + 25 * s, drawY - 22 * s); // 頭部
                    ctx.lineTo(drawX + 32 * s, drawY + 15 * s); // 鼻
                    ctx.lineTo(drawX + 22 * s, drawY + 12 * s);
                    ctx.lineTo(drawX + 18 * s, drawY - 5 * s);
                    ctx.lineTo(drawX + 10 * s, drawY + 22 * s); // 前脚
                    ctx.lineTo(drawX - 10 * s, drawY + 8 * s);
                    ctx.lineTo(drawX - 20 * s, drawY + 22 * s);
                    ctx.closePath();
                    // 巨大な湾曲した牙
                    ctx.moveTo(drawX + 20 * s, drawY - 8 * s);
                    ctx.quadraticCurveTo(drawX + 45 * s, drawY + 5 * s, drawX + 38 * s, drawY - 25 * s);
                    ctx.stroke();
                }
                else if (d.type === 'frost_dragon') {
                    // 氷龍の頭部紋章
                    const s = d.scale;
                    ctx.beginPath();
                    ctx.moveTo(drawX + 40 * s, drawY);
                    ctx.lineTo(drawX + 10 * s, drawY - 15 * s);
                    ctx.lineTo(drawX - 20 * s, drawY - 35 * s); // 龍角
                    ctx.lineTo(drawX - 10 * s, drawY - 10 * s);
                    ctx.lineTo(drawX - 35 * s, drawY - 20 * s); // 第2角
                    ctx.lineTo(drawX - 15 * s, drawY);
                    ctx.lineTo(drawX - 30 * s, drawY + 20 * s);
                    ctx.lineTo(drawX, drawY + 12 * s);
                    ctx.lineTo(drawX + 30 * s, drawY + 8 * s);
                    ctx.closePath();
                    ctx.stroke();
                }
                // --- STAGE 4: JUNGLE & MAYAN GEOGLYPHS ---
                else if (d.type === 'feathered_serpent') {
                    // 羽毛ある蛇（ケツァルコアトル）地上絵
                    const s = d.scale;
                    ctx.beginPath();
                    ctx.moveTo(drawX + 35 * s, drawY - 20 * s);
                    ctx.quadraticCurveTo(drawX + 10 * s, drawY - 40 * s, drawX - 15 * s, drawY - 20 * s);
                    ctx.quadraticCurveTo(drawX - 40 * s, drawY, drawX - 15 * s, drawY + 20 * s);
                    ctx.quadraticCurveTo(drawX + 10 * s, drawY + 40 * s, drawX + 35 * s, drawY + 20 * s);
                    // 蛇頭
                    ctx.moveTo(drawX + 35 * s, drawY - 20 * s);
                    ctx.lineTo(drawX + 50 * s, drawY - 25 * s);
                    ctx.lineTo(drawX + 45 * s, drawY - 12 * s);
                    // 羽根
                    for (let f = -1; f <= 1; f++) {
                        ctx.moveTo(drawX - 15 * s, drawY + f * 18 * s);
                        ctx.lineTo(drawX - 42 * s, drawY + f * 26 * s);
                    }
                    ctx.stroke();
                }
                else if (d.type === 'jaguar') {
                    // マヤの聖獣ジャガー地上絵
                    const s = d.scale;
                    ctx.beginPath();
                    ctx.moveTo(drawX - 35 * s, drawY);
                    ctx.lineTo(drawX - 10 * s, drawY - 12 * s);
                    ctx.lineTo(drawX + 20 * s, drawY - 12 * s);
                    ctx.lineTo(drawX + 32 * s, drawY - 24 * s); // 頭
                    ctx.lineTo(drawX + 40 * s, drawY - 10 * s); // 顎
                    ctx.lineTo(drawX + 25 * s, drawY + 18 * s); // 前脚
                    ctx.lineTo(drawX + 12 * s, drawY + 5 * s);
                    ctx.lineTo(drawX - 15 * s, drawY + 5 * s);
                    ctx.lineTo(drawX - 25 * s, drawY + 18 * s); // 後脚
                    ctx.lineTo(drawX - 35 * s, drawY);
                    // 上向きの長い尾
                    ctx.quadraticCurveTo(drawX - 45 * s, drawY - 15 * s, drawX - 38 * s, drawY - 28 * s);
                    ctx.stroke();
                }
                else if (d.type === 'maya_totem') {
                    // マヤ・トーテムフェイス
                    const s = d.scale * 24;
                    ctx.beginPath();
                    ctx.rect(drawX - s, drawY - s * 1.3, s * 2, s * 2.6);
                    // 巨大な目と口の幾何学彫刻
                    ctx.rect(drawX - s * 0.7, drawY - s * 0.6, s * 0.5, s * 0.4);
                    ctx.rect(drawX + s * 0.2, drawY - s * 0.6, s * 0.5, s * 0.4);
                    ctx.rect(drawX - s * 0.6, drawY + s * 0.3, s * 1.2, s * 0.5);
                    ctx.stroke();
                }
                else if (d.type === 'jungle_lizard') {
                    // トカゲの地上絵
                    const s = d.scale;
                    ctx.beginPath();
                    ctx.ellipse(drawX, drawY, 8 * s, 26 * s, 0, 0, Math.PI * 2);
                    ctx.moveTo(drawX, drawY - 26 * s); ctx.lineTo(drawX, drawY - 40 * s); // 頭
                    ctx.moveTo(drawX, drawY + 26 * s);
                    ctx.quadraticCurveTo(drawX + 25 * s, drawY + 45 * s, drawX, drawY + 60 * s); // 尾
                    // 4本足
                    ctx.moveTo(drawX - 6 * s, drawY - 14 * s); ctx.lineTo(drawX - 28 * s, drawY - 24 * s);
                    ctx.moveTo(drawX + 6 * s, drawY - 14 * s); ctx.lineTo(drawX + 28 * s, drawY - 24 * s);
                    ctx.moveTo(drawX - 6 * s, drawY + 14 * s); ctx.lineTo(drawX - 28 * s, drawY + 24 * s);
                    ctx.moveTo(drawX + 6 * s, drawY + 14 * s); ctx.lineTo(drawX + 28 * s, drawY + 24 * s);
                    ctx.stroke();
                }
                // --- STAGE 5: CYBER DIGITAL GEOGLYPHS ---
                else if (d.type === 'cpu_chip') {
                    // マイクロプロセッサ・回路地上絵
                    const s = d.scale * 24;
                    ctx.beginPath();
                    ctx.rect(drawX - s, drawY - s, s * 2, s * 2);
                    ctx.rect(drawX - s * 0.5, drawY - s * 0.5, s, s);
                    // 4辺のピン配線
                    for (let p = -2; p <= 2; p++) {
                        const off = p * s * 0.35;
                        ctx.moveTo(drawX + off, drawY - s); ctx.lineTo(drawX + off, drawY - s - 14 * d.scale);
                        ctx.moveTo(drawX + off, drawY + s); ctx.lineTo(drawX + off, drawY + s + 14 * d.scale);
                        ctx.moveTo(drawX - s, drawY + off); ctx.lineTo(drawX - s - 14 * d.scale, drawY + off);
                        ctx.moveTo(drawX + s, drawY + off); ctx.lineTo(drawX + s + 14 * d.scale, drawY + off);
                    }
                    ctx.stroke();
                }
                else if (d.type === 'circuit_tree') {
                    // 電脳基板ツリー
                    const s = d.scale;
                    ctx.beginPath();
                    ctx.moveTo(drawX, drawY + 45 * s);
                    ctx.lineTo(drawX, drawY - 15 * s);
                    // 45度分岐
                    ctx.lineTo(drawX - 28 * s, drawY - 42 * s);
                    ctx.moveTo(drawX, drawY - 15 * s);
                    ctx.lineTo(drawX + 28 * s, drawY - 42 * s);
                    // 末端ノード丸
                    ctx.moveTo(drawX - 24 * s, drawY - 42 * s);
                    ctx.arc(drawX - 28 * s, drawY - 42 * s, 4 * s, 0, Math.PI * 2);
                    ctx.moveTo(drawX + 32 * s, drawY - 42 * s);
                    ctx.arc(drawX + 28 * s, drawY - 42 * s, 4 * s, 0, Math.PI * 2);
                    ctx.stroke();
                }
                else if (d.type === 'cyber_reticle') {
                    // サイバーターゲティング照準サークル
                    const s = d.scale * 32;
                    ctx.beginPath();
                    ctx.arc(drawX, drawY, s, 0, Math.PI * 2);
                    ctx.arc(drawX, drawY, s * 0.5, 0, Math.PI * 2);
                    ctx.moveTo(drawX - s * 1.3, drawY); ctx.lineTo(drawX + s * 1.3, drawY);
                    ctx.moveTo(drawX, drawY - s * 1.3); ctx.lineTo(drawX, drawY + s * 1.3);
                    ctx.stroke();
                }
                // --- STAGE 6: VOLCANO & MAGMA GEOGLYPHS ---
                else if (d.type === 'phoenix') {
                    // 火の鳥フェニックスの地上絵
                    const s = d.scale;
                    ctx.beginPath();
                    ctx.moveTo(drawX, drawY - 35 * s); // 嘴頭
                    ctx.lineTo(drawX, drawY + 25 * s); // 胴体
                    // 雄大な火焔翼
                    ctx.moveTo(drawX, drawY - 15 * s);
                    ctx.quadraticCurveTo(drawX + 50 * s, drawY - 40 * s, drawX + 70 * s, drawY - 10 * s);
                    ctx.lineTo(drawX + 45 * s, drawY);
                    ctx.lineTo(drawX + 60 * s, drawY + 15 * s);
                    ctx.lineTo(drawX + 30 * s, drawY + 12 * s);
                    ctx.lineTo(drawX, drawY + 10 * s);
                    // 左翼
                    ctx.moveTo(drawX, drawY - 15 * s);
                    ctx.quadraticCurveTo(drawX - 50 * s, drawY - 40 * s, drawX - 70 * s, drawY - 10 * s);
                    ctx.lineTo(drawX - 45 * s, drawY);
                    ctx.lineTo(drawX - 60 * s, drawY + 15 * s);
                    ctx.lineTo(drawX - 30 * s, drawY + 12 * s);
                    ctx.lineTo(drawX, drawY + 10 * s);
                    // 炎の尾羽
                    ctx.moveTo(drawX, drawY + 25 * s);
                    ctx.lineTo(drawX - 18 * s, drawY + 55 * s);
                    ctx.moveTo(drawX, drawY + 25 * s);
                    ctx.lineTo(drawX, drawY + 62 * s);
                    ctx.moveTo(drawX, drawY + 25 * s);
                    ctx.lineTo(drawX + 18 * s, drawY + 55 * s);
                    ctx.stroke();
                }
                else if (d.type === 'magma_eye') {
                    // 溶岩の大目玉・カルデラ眼
                    const s = d.scale;
                    ctx.beginPath();
                    ctx.moveTo(drawX - 45 * s, drawY);
                    ctx.quadraticCurveTo(drawX, drawY - 30 * s, drawX + 45 * s, drawY);
                    ctx.quadraticCurveTo(drawX, drawY + 30 * s, drawX - 45 * s, drawY);
                    ctx.moveTo(drawX + 16 * s, drawY);
                    ctx.arc(drawX, drawY, 16 * s, 0, Math.PI * 2);
                    ctx.stroke();
                }
                else if (d.type === 'volcano_crack') {
                    // ジグザグに広がるマグマ亀裂紋
                    const s = d.scale;
                    ctx.beginPath();
                    ctx.moveTo(drawX, drawY - 50 * s);
                    ctx.lineTo(drawX - 25 * s, drawY - 20 * s);
                    ctx.lineTo(drawX + 15 * s, drawY);
                    ctx.lineTo(drawX - 30 * s, drawY + 30 * s);
                    ctx.lineTo(drawX + 5 * s, drawY + 60 * s);
                    // 枝亀裂
                    ctx.moveTo(drawX - 25 * s, drawY - 20 * s);
                    ctx.lineTo(drawX - 50 * s, drawY - 10 * s);
                    ctx.moveTo(drawX + 15 * s, drawY);
                    ctx.lineTo(drawX + 45 * s, drawY + 10 * s);
                    ctx.stroke();
                }
                // --- STAGE 7: ABYSS & OCEAN GEOGLYPHS ---
                else if (d.type === 'ammonite') {
                    // 巨大アンモナイト・オウムガイ螺旋
                    const s = d.scale;
                    ctx.beginPath();
                    for (let a = 0; a < Math.PI * 8; a += 0.15) {
                        const r = a * 1.8 * s;
                        const px = drawX + Math.cos(a) * r;
                        const py = drawY + Math.sin(a) * r;
                        if (a === 0) ctx.moveTo(px, py);
                        else ctx.lineTo(px, py);
                    }
                    // 放射状の殻仕切り線
                    for (let a = 0; a < 8; a++) {
                        const ang = a * Math.PI / 4;
                        ctx.moveTo(drawX + Math.cos(ang) * 15 * s, drawY + Math.sin(ang) * 15 * s);
                        ctx.lineTo(drawX + Math.cos(ang) * 42 * s, drawY + Math.sin(ang) * 42 * s);
                    }
                    ctx.stroke();
                }
                else if (d.type === 'deep_manta') {
                    // 深海マンタ（オニイトマキエイ）地上絵
                    const s = d.scale;
                    ctx.beginPath();
                    ctx.moveTo(drawX, drawY - 30 * s);
                    ctx.quadraticCurveTo(drawX + 55 * s, drawY - 15 * s, drawX + 65 * s, drawY + 10 * s);
                    ctx.quadraticCurveTo(drawX + 25 * s, drawY + 15 * s, drawX, drawY + 30 * s);
                    ctx.quadraticCurveTo(drawX - 25 * s, drawY + 15 * s, drawX - 65 * s, drawY + 10 * s);
                    ctx.quadraticCurveTo(drawX - 55 * s, drawY - 15 * s, drawX, drawY - 30 * s);
                    // 尾
                    ctx.moveTo(drawX, drawY + 30 * s);
                    ctx.lineTo(drawX, drawY + 65 * s);
                    ctx.stroke();
                }
                else if (d.type === 'jellyfish') {
                    // 発光クラゲ地上絵
                    const s = d.scale;
                    ctx.beginPath();
                    ctx.arc(drawX, drawY - 10 * s, 26 * s, Math.PI, 0);
                    ctx.lineTo(drawX + 26 * s, drawY - 10 * s);
                    ctx.lineTo(drawX - 26 * s, drawY - 10 * s);
                    // 触手
                    for (let t = -3; t <= 3; t++) {
                        const tx = drawX + t * 7 * s;
                        ctx.moveTo(tx, drawY - 10 * s);
                        ctx.quadraticCurveTo(tx + Math.sin(t) * 12 * s, drawY + 15 * s, tx, drawY + 45 * s);
                    }
                    ctx.stroke();
                }
                // --- STAGE 8: GILDED NECROPOLIS GEOGLYPHS ---
                else if (d.type === 'eye_of_horus') {
                    // ホルスの目（神聖ウジャトの目）地上絵
                    const s = d.scale;
                    ctx.beginPath();
                    // 上瞼・下瞼
                    ctx.moveTo(drawX - 45 * s, drawY);
                    ctx.quadraticCurveTo(drawX, drawY - 26 * s, drawX + 45 * s, drawY);
                    ctx.quadraticCurveTo(drawX, drawY + 22 * s, drawX - 45 * s, drawY);
                    // 眉毛
                    ctx.moveTo(drawX - 40 * s, drawY - 25 * s);
                    ctx.quadraticCurveTo(drawX, drawY - 38 * s, drawX + 42 * s, drawY - 20 * s);
                    // 瞳
                    ctx.moveTo(drawX + 12 * s, drawY);
                    ctx.arc(drawX, drawY, 12 * s, 0, Math.PI * 2);
                    // 涙腺マーク（下部の巻尾）
                    ctx.moveTo(drawX + 5 * s, drawY + 22 * s);
                    ctx.lineTo(drawX + 5 * s, drawY + 45 * s);
                    ctx.moveTo(drawX - 8 * s, drawY + 22 * s);
                    ctx.quadraticCurveTo(drawX - 22 * s, drawY + 38 * s, drawX - 35 * s, drawY + 34 * s);
                    ctx.stroke();
                }
                else if (d.type === 'ankh') {
                    // 古代エジプト聖十字アンク
                    const s = d.scale;
                    ctx.beginPath();
                    // 上部ループ
                    ctx.ellipse(drawX, drawY - 22 * s, 14 * s, 18 * s, 0, 0, Math.PI * 2);
                    // 横棒
                    ctx.moveTo(drawX - 26 * s, drawY - 4 * s);
                    ctx.lineTo(drawX + 26 * s, drawY - 4 * s);
                    // 縦柱
                    ctx.moveTo(drawX, drawY - 4 * s);
                    ctx.lineTo(drawX, drawY + 42 * s);
                    ctx.stroke();
                }
                else if (d.type === 'winged_sun') {
                    // 有翼の太陽円盤
                    const s = d.scale;
                    ctx.beginPath();
                    ctx.arc(drawX, drawY, 16 * s, 0, Math.PI * 2);
                    // 左右の翼
                    ctx.moveTo(drawX + 16 * s, drawY - 5 * s);
                    ctx.quadraticCurveTo(drawX + 45 * s, drawY - 22 * s, drawX + 65 * s, drawY - 12 * s);
                    ctx.lineTo(drawX + 52 * s, drawY + 6 * s);
                    ctx.lineTo(drawX + 16 * s, drawY + 6 * s);
                    ctx.moveTo(drawX - 16 * s, drawY - 5 * s);
                    ctx.quadraticCurveTo(drawX - 45 * s, drawY - 22 * s, drawX - 65 * s, drawY - 12 * s);
                    ctx.lineTo(drawX - 52 * s, drawY + 6 * s);
                    ctx.lineTo(drawX - 16 * s, drawY + 6 * s);
                    ctx.stroke();
                }
                // --- STAGE 9: SKY SANCTUARY GEOGLYPHS ---
                else if (d.type === 'pegasus') {
                    // 天馬ペガサス地上絵
                    const s = d.scale;
                    ctx.beginPath();
                    // 馬体
                    ctx.moveTo(drawX - 30 * s, drawY + 5 * s);
                    ctx.lineTo(drawX - 15 * s, drawY);
                    ctx.lineTo(drawX + 15 * s, drawY - 5 * s);
                    ctx.lineTo(drawX + 25 * s, drawY - 25 * s); // 首
                    ctx.lineTo(drawX + 35 * s, drawY - 22 * s); // 頭
                    ctx.lineTo(drawX + 22 * s, drawY - 10 * s);
                    ctx.lineTo(drawX + 15 * s, drawY + 15 * s); // 前足
                    ctx.lineTo(drawX + 8 * s, drawY + 5 * s);
                    ctx.lineTo(drawX - 18 * s, drawY + 5 * s);
                    ctx.lineTo(drawX - 25 * s, drawY + 18 * s); // 後足
                    ctx.lineTo(drawX - 30 * s, drawY + 5 * s);
                    // 天空の翼
                    ctx.moveTo(drawX, drawY - 5 * s);
                    ctx.quadraticCurveTo(drawX - 10 * s, drawY - 45 * s, drawX + 35 * s, drawY - 50 * s);
                    ctx.lineTo(drawX + 20 * s, drawY - 25 * s);
                    ctx.lineTo(drawX + 32 * s, drawY - 28 * s);
                    ctx.lineTo(drawX + 10 * s, drawY - 12 * s);
                    ctx.stroke();
                }
                else if (d.type === 'sky_wings') {
                    // 大天使の双翼地上絵
                    const s = d.scale;
                    ctx.beginPath();
                    for (let side = -1; side <= 1; side += 2) {
                        ctx.moveTo(drawX, drawY + 15 * s);
                        ctx.quadraticCurveTo(drawX + side * 45 * s, drawY - 15 * s, drawX + side * 68 * s, drawY - 42 * s);
                        ctx.lineTo(drawX + side * 50 * s, drawY - 15 * s);
                        ctx.lineTo(drawX + side * 60 * s, drawY - 10 * s);
                        ctx.lineTo(drawX + side * 40 * s, drawY + 5 * s);
                        ctx.lineTo(drawX, drawY + 15 * s);
                    }
                    ctx.stroke();
                }
                else if (d.type === 'wind_compass') {
                    // 気流コンパス・八方位羅針図
                    const s = d.scale * 32;
                    ctx.beginPath();
                    ctx.arc(drawX, drawY, s, 0, Math.PI * 2);
                    for (let i = 0; i < 8; i++) {
                        const a = i * Math.PI / 4;
                        const len = (i % 2 === 0) ? s * 1.3 : s * 0.75;
                        ctx.moveTo(drawX, drawY);
                        ctx.lineTo(drawX + Math.cos(a) * len, drawY + Math.sin(a) * len);
                    }
                    ctx.stroke();
                }
                // --- STAGE 10: XEVIOUS CORE HIVE GEOGLYPHS ---
                else if (d.type === 'xevious_emblem') {
                    // ゼビウス超文明オメガシンボル
                    const s = d.scale * 30;
                    ctx.beginPath();
                    ctx.arc(drawX, drawY, s, 0, Math.PI * 2);
                    ctx.arc(drawX, drawY, s * 0.6, 0, Math.PI * 2);
                    // ゼビウス文字風の幾何学スリット
                    for (let i = 0; i < 4; i++) {
                        const ang = (i * Math.PI / 2) + Math.PI / 4;
                        ctx.moveTo(drawX + Math.cos(ang) * s * 0.3, drawY + Math.sin(ang) * s * 0.3);
                        ctx.lineTo(drawX + Math.cos(ang) * s * 1.25, drawY + Math.sin(ang) * s * 1.25);
                    }
                    // 中心核
                    ctx.moveTo(drawX + s * 0.25, drawY);
                    ctx.arc(drawX, drawY, s * 0.25, 0, Math.PI * 2);
                    ctx.stroke();
                }
                else if (d.type === 'hexa_circuit') {
                    // 六角形電脳グリッドマトリクス
                    const s = d.scale * 28;
                    ctx.beginPath();
                    for (let i = 0; i < 6; i++) {
                        const a1 = i * Math.PI / 3;
                        const a2 = (i + 1) * Math.PI / 3;
                        ctx.moveTo(drawX + Math.cos(a1) * s, drawY + Math.sin(a1) * s);
                        ctx.lineTo(drawX + Math.cos(a2) * s, drawY + Math.sin(a2) * s);
                        // 中心接続
                        ctx.moveTo(drawX, drawY);
                        ctx.lineTo(drawX + Math.cos(a1) * s, drawY + Math.sin(a1) * s);
                    }
                    ctx.stroke();
                }
                else if (d.type === 'omega_glyph') {
                    // オメガ古代宇宙文字
                    const s = d.scale;
                    ctx.beginPath();
                    // オメガ弧
                    ctx.arc(drawX, drawY - 8 * s, 26 * s, Math.PI * 0.75, Math.PI * 0.25, false);
                    ctx.lineTo(drawX + 38 * s, drawY + 18 * s);
                    ctx.moveTo(drawX - 18 * s, drawY + 10 * s);
                    ctx.lineTo(drawX - 38 * s, drawY + 18 * s);
                    // 内包ピラミッドアイ
                    ctx.moveTo(drawX, drawY - 24 * s);
                    ctx.lineTo(drawX + 16 * s, drawY + 4 * s);
                    ctx.lineTo(drawX - 16 * s, drawY + 4 * s);
                    ctx.closePath();
                    ctx.stroke();
                }
            }
        });
        ctx.restore();
        }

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

    // =========================================================================
    // STAGE 10 (10の倍数面): 完全機械要塞レンダラー
    // =========================================================================
    drawMechFortress(ctx, scrollY, time = 0) {
        const screenYStart = scrollY;
        const screenYEnd = scrollY + this.height;
        const W = this.width;
        const H = this.height;

        // 1. 150x150 シームレス装甲鋼板＆床下グレーチングベースデッキ
        const patH = this.grassPatternHeight || 150;
        const patternOffsetY = ((-scrollY) % patH + patH) % patH;
        ctx.save();
        ctx.translate(0, patternOffsetY);
        ctx.fillStyle = this.grassPattern || '#1b222e';
        ctx.fillRect(0, -patternOffsetY, W, H + patH);
        ctx.restore();

        // 2. マクロ装甲デッキベイ（大型装甲区画・セクター表記・ハザード帯）
        this.mechDeckBays.forEach(bay => {
            if (bay.y + bay.h >= screenYStart - 20 && bay.y <= screenYEnd + 20) {
                const by = bay.y - scrollY;
                ctx.save();
                ctx.fillStyle = bay.recessed ? 'rgba(8, 12, 20, 0.42)' : 'rgba(38, 49, 68, 0.34)';
                ctx.fillRect(bay.x, by, bay.w, bay.h);

                // 外枠の重厚ベベル
                ctx.strokeStyle = '#0a0e16';
                ctx.lineWidth = 2.5;
                ctx.strokeRect(bay.x, by, bay.w, bay.h);
                ctx.strokeStyle = bay.recessed ? '#2c3a4f' : '#50627d';
                ctx.lineWidth = 1;
                ctx.strokeRect(bay.x + 1.5, by + 1.5, bay.w - 3, bay.h - 3);

                // 工業ハザードエッジ（控えめな彩度）
                if (bay.hasHazard) {
                    ctx.fillStyle = '#141922';
                    ctx.fillRect(bay.x + 4, by + 4, bay.w - 8, 7);
                    ctx.fillStyle = 'rgba(165, 124, 30, 0.72)';
                    for (let hx = bay.x + 6; hx < bay.x + bay.w - 10; hx += 12) {
                        ctx.beginPath();
                        ctx.moveTo(hx, by + 11);
                        ctx.lineTo(hx + 5, by + 11);
                        ctx.lineTo(hx + 8, by + 4);
                        ctx.lineTo(hx + 3, by + 4);
                        ctx.closePath();
                        ctx.fill();
                    }
                }

                // 装甲ステンシル番号
                ctx.fillStyle = 'rgba(130, 155, 185, 0.28)';
                ctx.font = 'bold 10px monospace';
                ctx.fillText(bay.label, bay.x + 8, by + bay.h - 8);
                ctx.restore();
            }
        });

        // 3. ボス中枢コア・巨大円形炉心アリーナ（y < 1450）
        if (this.mechBossCore && (this.mechBossCore.y + 240 >= screenYStart && this.mechBossCore.y - 240 <= screenYEnd)) {
            this.drawMechBossCore(ctx, this.mechBossCore, scrollY, time);
        }

        // 4. 深い冷却溝・エネルギー海溝（直角＆45度の幾何学トレンチ）
        this.mechTrenches.forEach(tr => {
            if (tr.y2 >= screenYStart - 80 && tr.y1 <= screenYEnd + 80) {
                this.drawMechTrench(ctx, tr, scrollY, time);
            }
        });

        // 5. 下層配管ネットワーク（デッキ密着パイプ束）
        this.mechPipes.forEach(pipe => {
            if (pipe.layer === 'lower' && pipe.maxY >= screenYStart - 40 && pipe.minY <= screenYEnd + 40) {
                this.drawMechPipe(ctx, pipe, scrollY, false);
            }
        });

        // 6. 密集した大型機械モジュール群（事前レンダリングスプライト＋ライブ回転ファン＆パルス）
        if (this.mechSprites) {
            this.mechModules.forEach(m => {
                if (m.y + 70 >= screenYStart && m.y - 70 <= screenYEnd) {
                    const mx = m.x;
                    const my = m.y - scrollY;
                    const sprite = this.mechSprites[m.type];
                    if (!sprite) return;
                    const dw = sprite.width * m.scale;
                    const dh = sprite.height * m.scale;
                    ctx.drawImage(sprite, mx - dw * 0.5, my - dh * 0.5, dw, dh);

                    // ライブ稼働ギミック
                    if (m.type === 'turbine') {
                        // 回転する大型冷却ファンブレード＋保護クロスガード
                        const r = 22 * m.scale;
                        const ang = time * m.spinSpeed * m.spinDir + m.phase;
                        ctx.save();
                        ctx.translate(mx, my);
                        ctx.save();
                        ctx.rotate(ang);
                        for (let b = 0; b < 6; b++) {
                            ctx.rotate(Math.PI / 3);
                            ctx.fillStyle = '#3c4b62';
                            ctx.beginPath();
                            ctx.moveTo(0, -2.5 * m.scale);
                            ctx.lineTo(r, -5.5 * m.scale);
                            ctx.lineTo(r * 0.94, 2.5 * m.scale);
                            ctx.lineTo(0, 2.5 * m.scale);
                            ctx.closePath();
                            ctx.fill();
                            ctx.fillStyle = '#6d82a0';
                            ctx.fillRect(3 * m.scale, -3.5 * m.scale, r * 0.8, 1.5 * m.scale);
                        }
                        // ファン中央ハブ
                        ctx.fillStyle = '#242e3e';
                        ctx.beginPath();
                        ctx.arc(0, 0, 6.5 * m.scale, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.strokeStyle = '#7388a6';
                        ctx.lineWidth = 1.2;
                        ctx.stroke();
                        ctx.restore();

                        // 固定の保護クロスバー格子（ファンの手前）
                        ctx.strokeStyle = '#18202c';
                        ctx.lineWidth = 3 * m.scale;
                        ctx.beginPath();
                        ctx.moveTo(-r - 2, 0); ctx.lineTo(r + 2, 0);
                        ctx.moveTo(0, -r - 2); ctx.lineTo(0, r + 2);
                        ctx.stroke();
                        ctx.strokeStyle = '#4e607a';
                        ctx.lineWidth = 1.1 * m.scale;
                        ctx.beginPath();
                        ctx.moveTo(-r - 2, -0.6); ctx.lineTo(r + 2, -0.6);
                        ctx.moveTo(-0.6, -r - 2); ctx.lineTo(-0.6, r + 2);
                        ctx.stroke();
                        ctx.restore();
                    } else if (m.type === 'capacitor') {
                        // 低輝度の脈動する収容エネルギーリング（弾の視認性を邪魔しない落ち着いた青緑）
                        const pulse = 0.42 + 0.25 * Math.sin(time * 0.07 + m.phase);
                        const r = 11 * m.scale;
                        ctx.save();
                        ctx.strokeStyle = `rgba(0, 215, 200, ${pulse.toFixed(2)})`;
                        ctx.lineWidth = 2.4 * m.scale;
                        ctx.beginPath();
                        ctx.arc(mx, my, r, 0, Math.PI * 2);
                        ctx.stroke();

                        ctx.fillStyle = `rgba(110, 245, 235, ${(pulse * 0.55).toFixed(2)})`;
                        ctx.beginPath();
                        ctx.arc(mx, my, 4.2 * m.scale, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.restore();
                    }
                }
            });
        }

        // 7. 上層配管ネットワーク（機械や冷却溝の上を堂々と渡る立体配管＋バルブハンドル）
        this.mechPipes.forEach(pipe => {
            if (pipe.layer === 'upper' && pipe.maxY >= screenYStart - 40 && pipe.minY <= screenYEnd + 40) {
                this.drawMechPipe(ctx, pipe, scrollY, true);
            }
        });

        // 8. 高架スチール・ガントリー＆トラス橋
        this.mechGantries.forEach(g => {
            if (g.y + g.h >= screenYStart - 20 && g.y - g.h <= screenYEnd + 20) {
                this.drawMechGantry(ctx, g, scrollY);
            }
        });

        // 9. 左右の要塞装甲外壁バットレス（画面両端の重厚フレーム）
        this.mechSideWalls.forEach(sw => {
            if (sw.y + sw.h >= screenYStart - 10 && sw.y <= screenYEnd + 10) {
                const sy = sw.y - scrollY;
                const drawWallBlock = (x, w, isLeft) => {
                    // 壁のドロップシャドウ
                    ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
                    ctx.fillRect(isLeft ? x + w : x - 7, sy, 7, sw.h);

                    // 装甲外壁本体
                    const wg = ctx.createLinearGradient(x, sy, x + w, sy);
                    if (isLeft) {
                        wg.addColorStop(0, '#161c26');
                        wg.addColorStop(0.7, '#2d394c');
                        wg.addColorStop(1, '#4c5e78');
                    } else {
                        wg.addColorStop(0, '#4c5e78');
                        wg.addColorStop(0.3, '#2d394c');
                        wg.addColorStop(1, '#161c26');
                    }
                    ctx.fillStyle = wg;
                    ctx.fillRect(x, sy, w, sw.h);

                    // 装甲継ぎ目＆横リブ
                    ctx.fillStyle = '#090d14';
                    ctx.fillRect(x, sy, w, 2.5);
                    ctx.fillStyle = '#5c708c';
                    ctx.fillRect(x, sy + 2.5, w, 1.5);
                    ctx.fillStyle = '#0a0e16';
                    ctx.fillRect(isLeft ? x + w - 2 : x, sy, 2, sw.h);

                    // 換気スリット
                    if (sw.hasVent) {
                        const vx = isLeft ? x + 5 : x + 6;
                        const vw = Math.max(8, w - 12);
                        for (let ly = sy + 24; ly < sy + sw.h - 24; ly += 8) {
                            ctx.fillStyle = '#080b12';
                            ctx.fillRect(vx, ly, vw, 4);
                            ctx.fillStyle = '#475973';
                            ctx.fillRect(vx, ly, vw, 1.2);
                        }
                    }

                    // 控えめな点滅ステータス灯
                    if (sw.hasLight) {
                        const blink = ((Math.floor(time / 35) + Math.floor(sw.y / 120)) % 2 === 0);
                        ctx.fillStyle = blink ? 'rgba(0, 210, 195, 0.7)' : 'rgba(20, 60, 65, 0.6)';
                        ctx.fillRect(isLeft ? x + w - 8 : x + 4, sy + sw.h * 0.5 - 3, 4, 6);
                    }
                };

                drawWallBlock(0, sw.leftW, true);
                drawWallBlock(W - sw.rightW, sw.rightW, false);
            }
        });

        // 10. 地上敵用の重装甲八角タレット台座
        this.groundPlats.forEach(p => {
            if (p.y + p.h >= screenYStart - 20 && p.y - p.h <= screenYEnd + 20) {
                const drawY = p.y - scrollY;
                const r = p.w * 0.56;

                ctx.save();
                // 4方向の接続供給管スタブ
                ctx.fillStyle = '#1b2433';
                ctx.fillRect(p.x - 5, drawY - r - 6, 10, (r + 6) * 2);
                ctx.fillRect(p.x - r - 6, drawY - 5, (r + 6) * 2, 10);
                ctx.fillStyle = '#4c5e78';
                ctx.fillRect(p.x - 3, drawY - r - 6, 3, (r + 6) * 2);
                ctx.fillRect(p.x - r - 6, drawY - 3, (r + 6) * 2, 3);

                // 台座ドロップシャドウ
                ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
                ctx.beginPath();
                for (let i = 0; i < 8; i++) {
                    const a = i * Math.PI / 4 + Math.PI / 8;
                    const px = p.x + 4 + Math.cos(a) * r;
                    const py = drawY + 5 + Math.sin(a) * r;
                    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
                }
                ctx.closePath();
                ctx.fill();

                // 八角装甲ベース
                ctx.fillStyle = '#334054';
                ctx.strokeStyle = '#0d111a';
                ctx.lineWidth = 2;
                ctx.beginPath();
                for (let i = 0; i < 8; i++) {
                    const a = i * Math.PI / 4 + Math.PI / 8;
                    const px = p.x + Math.cos(a) * r;
                    const py = drawY + Math.sin(a) * r;
                    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
                }
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                // 内側ターレット旋回リング
                ctx.fillStyle = '#1c2432';
                ctx.beginPath();
                ctx.arc(p.x, drawY, r * 0.72, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#607491';
                ctx.lineWidth = 1.5;
                ctx.stroke();

                // 控えめハザードマーク（上下2箇所）
                ctx.fillStyle = '#9e741c';
                ctx.fillRect(p.x - 6, drawY - r + 2, 12, 3);
                ctx.fillRect(p.x - 6, drawY + r - 5, 12, 3);
                ctx.restore();
            }
        });

        // 11. 前のステージ（9面・天空など）からの滑らかなステージ移行クロスフェード
        if (this.prevStageTheme) {
            const transEndY = this.mapLength - this.height;
            const transStartY = transEndY - 600;
            const prevPattern = this.prevGrassPattern || this.grassPattern;
            const prevPatH = this.prevGrassPatternHeight || 16;
            const prevOffsetY = ((-scrollY) % prevPatH + prevPatH) % prevPatH;

            if (screenYEnd > transEndY) {
                const drawY1 = Math.max(0, transEndY - scrollY);
                const drawY2 = this.height;
                ctx.save();
                ctx.beginPath();
                ctx.rect(0, drawY1, W, drawY2 - drawY1);
                ctx.clip();
                ctx.translate(0, prevOffsetY);
                ctx.fillStyle = prevPattern || this.prevStageTheme.grassColor;
                ctx.fillRect(0, drawY1 - prevOffsetY, W, (drawY2 - drawY1) + prevPatH);
                ctx.restore();
            }

            if (screenYStart < transEndY && screenYEnd > transStartY) {
                const drawY1 = Math.max(0, transStartY - scrollY);
                const drawY2 = Math.min(this.height, transEndY - scrollY);
                if (drawY2 > drawY1 && prevPattern) {
                    ctx.save();
                    for (let stepY = drawY1; stepY < drawY2; stepY += 24) {
                        const stepH = Math.min(24, drawY2 - stepY);
                        const worldY = scrollY + stepY;
                        const progress = Math.max(0, Math.min(1, (worldY - transStartY) / 600));
                        ctx.save();
                        ctx.globalAlpha = progress;
                        ctx.beginPath();
                        ctx.rect(0, stepY, W, stepH);
                        ctx.clip();
                        ctx.translate(0, prevOffsetY);
                        ctx.fillStyle = prevPattern;
                        ctx.fillRect(0, stepY - prevOffsetY, W, stepH + prevPatH);
                        ctx.restore();
                    }
                    ctx.restore();
                }
            }
        }
    }

    // 機械要塞: 深い冷却溝・エネルギー海溝の描画
    drawMechTrench(ctx, tr, scrollY, time) {
        const pts = tr.points;
        const tw = tr.width || 62;
        const tracePath = (ox = 0, oy = 0) => {
            ctx.beginPath();
            pts.forEach((p, idx) => {
                const px = p.x + ox;
                const py = p.y - scrollY + oy;
                if (idx === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            });
        };

        ctx.save();
        ctx.lineJoin = 'miter';
        ctx.lineCap = 'square';

        // 1. 外周の装甲縁取りリム
        tracePath();
        ctx.strokeStyle = '#3d4c63';
        ctx.lineWidth = tw + 14;
        ctx.stroke();

        tracePath();
        ctx.strokeStyle = '#121822';
        ctx.lineWidth = tw + 8;
        ctx.stroke();

        // 2. 溝の深い闇（底面）
        tracePath();
        ctx.strokeStyle = '#05080e';
        ctx.lineWidth = tw;
        ctx.stroke();

        // 3. 右・下側の内側壁面リム光（立体的な深さ表現）
        tracePath(3, 3);
        ctx.strokeStyle = 'rgba(70, 95, 125, 0.32)';
        ctx.lineWidth = tw - 6;
        ctx.stroke();

        // 再び中央の深い闇をくり抜く
        tracePath(-2, -2);
        ctx.strokeStyle = '#060a12';
        ctx.lineWidth = tw - 12;
        ctx.stroke();

        // 4. 溝の底を走る2本の深層冷却コンジット配管
        tracePath(-12, 0);
        ctx.strokeStyle = '#1a2c38';
        ctx.lineWidth = 7;
        ctx.stroke();
        tracePath(-13, 0);
        ctx.strokeStyle = '#365e73';
        ctx.lineWidth = 2;
        ctx.stroke();

        tracePath(12, 0);
        ctx.strokeStyle = '#2e1d12';
        ctx.lineWidth = 7;
        ctx.stroke();
        tracePath(11, 0);
        ctx.strokeStyle = '#784c2c';
        ctx.lineWidth = 2;
        ctx.stroke();

        // 5. 中央のエネルギー導管（落ち着いた青緑の流れるパルス）
        tracePath();
        ctx.strokeStyle = 'rgba(0, 185, 180, 0.30)';
        ctx.lineWidth = 8;
        ctx.stroke();

        tracePath();
        ctx.strokeStyle = 'rgba(80, 240, 230, 0.55)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([14, 22]);
        ctx.lineDashOffset = (time * 1.4) % 36;
        ctx.stroke();
        ctx.setLineDash([]);

        // 6. 溝を横断する鉄骨Iビーム補強梁（約54px間隔）
        for (let i = 0; i < pts.length - 1; i++) {
            const p1 = pts[i];
            const p2 = pts[i + 1];
            const dx = p2.x - p1.x;
            const dy = p2.y - p1.y;
            const segLen = Math.hypot(dx, dy);
            if (segLen < 1) continue;
            const nx = -dy / segLen;
            const ny = dx / segLen;
            const steps = Math.floor(segLen / 54);
            for (let k = 1; k < steps; k++) {
                const t = k / steps;
                const sx = p1.x + dx * t;
                const sy = p1.y + dy * t - scrollY;
                if (sy < -40 || sy > this.height + 40) continue;

                const half = tw * 0.52;
                ctx.strokeStyle = 'rgba(0, 0, 0, 0.65)';
                ctx.lineWidth = 7;
                ctx.beginPath();
                ctx.moveTo(sx - nx * half + 3, sy - ny * half + 4);
                ctx.lineTo(sx + nx * half + 3, sy + ny * half + 4);
                ctx.stroke();

                ctx.strokeStyle = '#2b3648';
                ctx.lineWidth = 6;
                ctx.beginPath();
                ctx.moveTo(sx - nx * half, sy - ny * half);
                ctx.lineTo(sx + nx * half, sy + ny * half);
                ctx.stroke();

                ctx.strokeStyle = '#5a6e8a';
                ctx.lineWidth = 1.5;
                ctx.beginPath();
                ctx.moveTo(sx - nx * half, sy - ny * half - 1.5);
                ctx.lineTo(sx + nx * half, sy + ny * half - 1.5);
                ctx.stroke();
            }
        }
        ctx.restore();
    }

    // 機械要塞: 円筒3Dメタリック配管＋フランジ継手＋バルブハンドルの描画
    drawMechPipe(ctx, pipe, scrollY, isUpper) {
        const palettes = {
            steel:     { outline: '#090d14', dark: '#212a38', mid: '#45546b', light: '#7b8fa8', spec: '#b8cae0', collar: '#5e708a' },
            copper:    { outline: '#120a05', dark: '#382012', mid: '#784a2a', light: '#b37648', spec: '#e3ad7d', collar: '#966138' },
            hydraulic: { outline: '#071015', dark: '#132833', mid: '#295363', light: '#4d879c', spec: '#8cc7db', collar: '#3c6f82' },
            armored:   { outline: '#090c12', dark: '#1a212e', mid: '#323d50', light: '#566780', spec: '#8da1bc', collar: '#a67a20' }
        };
        const pal = palettes[pipe.style] || palettes.steel;
        const r = pipe.radius || 5;
        const pts = pipe.points;
        if (!pts || pts.length < 2) return;

        const trace = (ox = 0, oy = 0) => {
            ctx.beginPath();
            pts.forEach((p, i) => {
                const px = p.x + ox;
                const py = p.y - scrollY + oy;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            });
        };

        ctx.save();
        ctx.lineJoin = 'round';
        ctx.lineCap = 'butt';

        // 1. 立体ドロップシャドウ（上層配管ほど影を深くして高さを表現）
        const shOff = isUpper ? 6 : 3.5;
        trace(shOff, shOff + 1);
        ctx.strokeStyle = isUpper ? 'rgba(0, 0, 0, 0.56)' : 'rgba(0, 0, 0, 0.42)';
        ctx.lineWidth = r * 2 + 2;
        ctx.stroke();

        // 2. 外周ダークアウトライン
        trace();
        ctx.strokeStyle = pal.outline;
        ctx.lineWidth = r * 2 + 2;
        ctx.stroke();

        // 3. 円筒ベース暗部 -> 中間色 -> 左上ハイライト -> 鏡面ハイライト線
        trace();
        ctx.strokeStyle = pal.dark;
        ctx.lineWidth = r * 2;
        ctx.stroke();

        trace(-r * 0.16, -r * 0.16);
        ctx.strokeStyle = pal.mid;
        ctx.lineWidth = r * 1.45;
        ctx.stroke();

        trace(-r * 0.30, -r * 0.30);
        ctx.strokeStyle = pal.light;
        ctx.lineWidth = r * 0.72;
        ctx.stroke();

        trace(-r * 0.40, -r * 0.40);
        ctx.strokeStyle = pal.spec;
        ctx.lineWidth = Math.max(1.1, r * 0.28);
        ctx.stroke();

        // 4. ボルト締めフランジカラー＆90度エルボ継手
        if (pipe.hasFlanges) {
            const collarSpan = r * 2 + 5;
            for (let i = 0; i < pts.length - 1; i++) {
                const p1 = pts[i];
                const p2 = pts[i + 1];
                const dx = p2.x - p1.x;
                const dy = p2.y - p1.y;
                const len = Math.hypot(dx, dy);
                if (len < 24) continue;
                const ux = dx / len;
                const uy = dy / len;
                const nx = -uy;
                const ny = ux;

                const step = Math.max(36, r * 6.5);
                for (let d = 22; d < len - 18; d += step) {
                    const fx = p1.x + ux * d;
                    const fy = p1.y + uy * d - scrollY;
                    if (fy < -20 || fy > this.height + 20) continue;

                    ctx.strokeStyle = pal.outline;
                    ctx.lineWidth = 5;
                    ctx.beginPath();
                    ctx.moveTo(fx - nx * (collarSpan * 0.5), fy - ny * (collarSpan * 0.5));
                    ctx.lineTo(fx + nx * (collarSpan * 0.5), fy + ny * (collarSpan * 0.5));
                    ctx.stroke();

                    ctx.strokeStyle = pal.collar;
                    ctx.lineWidth = 3;
                    ctx.beginPath();
                    ctx.moveTo(fx - nx * (collarSpan * 0.46), fy - ny * (collarSpan * 0.46));
                    ctx.lineTo(fx + nx * (collarSpan * 0.46), fy + ny * (collarSpan * 0.46));
                    ctx.stroke();

                    ctx.strokeStyle = pal.spec;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(fx - nx * (collarSpan * 0.35), fy - ny * (collarSpan * 0.35) - 0.8);
                    ctx.lineTo(fx + nx * (collarSpan * 0.10), fy + ny * (collarSpan * 0.10) - 0.8);
                    ctx.stroke();
                }
            }

            // 屈曲点（エルボ）に重厚な継手ボックスを描画
            for (let i = 1; i < pts.length - 1; i++) {
                const ex = pts[i].x;
                const ey = pts[i].y - scrollY;
                if (ey < -24 || ey > this.height + 24) continue;
                const box = r + 3.5;
                ctx.fillStyle = pal.outline;
                ctx.fillRect(ex - box - 1, ey - box - 1, (box + 1) * 2, (box + 1) * 2);
                ctx.fillStyle = pal.collar;
                ctx.fillRect(ex - box, ey - box, box * 2, box * 2);
                ctx.fillStyle = pal.spec;
                ctx.fillRect(ex - box + 1, ey - box + 1, box * 2 - 2, 2);
            }
        }

        // 5. 配管上の工業用バルブハンドル（赤鉄／真鍮の丸ハンドル）
        if (pipe.valves && pipe.valves.length > 0) {
            pipe.valves.forEach(v => {
                const vx = v.x;
                const vy = v.y - scrollY;
                if (vy < -20 || vy > this.height + 20) return;
                const vr = Math.max(7, r + 2.5);

                // バルブ影
                ctx.fillStyle = 'rgba(0,0,0,0.5)';
                ctx.beginPath(); ctx.arc(vx + 2, vy + 3, vr, 0, Math.PI * 2); ctx.fill();

                // バルブリング本体
                ctx.strokeStyle = '#0d0a0a';
                ctx.lineWidth = 4.2;
                ctx.beginPath(); ctx.arc(vx, vy, vr, 0, Math.PI * 2); ctx.stroke();

                ctx.strokeStyle = v.color || '#b83228';
                ctx.lineWidth = 2.4;
                ctx.beginPath(); ctx.arc(vx, vy, vr, 0, Math.PI * 2); ctx.stroke();

                // 十字スポーク
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                ctx.moveTo(vx - vr, vy); ctx.lineTo(vx + vr, vy);
                ctx.moveTo(vx, vy - vr); ctx.lineTo(vx, vy + vr);
                ctx.stroke();

                // 中心ナット
                ctx.fillStyle = '#a0b2c8';
                ctx.beginPath(); ctx.arc(vx, vy, 2.3, 0, Math.PI * 2); ctx.fill();
            });
        }

        ctx.restore();
    }

    // 機械要塞: 高架スチール・ガントリー＆トラス連絡橋の描画
    drawMechGantry(ctx, g, scrollY) {
        const y = g.y - scrollY;
        const h = g.h || 34;
        const w = g.x2 - g.x1;
        const top = y - h * 0.5;

        ctx.save();
        // 深いドロップシャドウ（下層構造との高低差を強調）
        ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
        ctx.fillRect(g.x1 + 5, top + 8, w, h);

        // 暗部の穴あき歩廊デッキ
        ctx.fillStyle = '#1b2330';
        ctx.fillRect(g.x1, top, w, h);

        // X字トラス鋼材
        ctx.strokeStyle = '#3a4960';
        ctx.lineWidth = 2.2;
        const step = 28;
        ctx.beginPath();
        for (let x = g.x1; x < g.x2 - 4; x += step) {
            const nx = Math.min(g.x2, x + step);
            ctx.moveTo(x, top + 5); ctx.lineTo(nx, top + h - 5);
            ctx.moveTo(nx, top + 5); ctx.lineTo(x, top + h - 5);
            ctx.moveTo(x, top + 5); ctx.lineTo(x, top + h - 5);
        }
        ctx.stroke();

        // 中央のグレーチング通路ライン
        ctx.fillStyle = 'rgba(65, 82, 108, 0.45)';
        ctx.fillRect(g.x1, y - 5, w, 10);
        ctx.fillStyle = '#0d121a';
        for (let gx = g.x1 + 6; gx < g.x2 - 6; gx += 10) {
            ctx.fillRect(gx, y - 3, 4, 6);
        }

        // 上下の重厚Iビーム側桁レール
        [top, top + h - 5].forEach(ry => {
            ctx.fillStyle = '#0b0f17';
            ctx.fillRect(g.x1, ry, w, 5);
            ctx.fillStyle = '#4e607a';
            ctx.fillRect(g.x1, ry + 1, w, 3);
            ctx.fillStyle = '#8095b3';
            ctx.fillRect(g.x1, ry + 1, w, 1.2);
        });

        // 両端のアンカーパイロン＋警戒ストライプ
        [g.x1, g.x2 - 14].forEach(px => {
            ctx.fillStyle = '#2b3648';
            ctx.fillRect(px, top - 3, 14, h + 6);
            ctx.strokeStyle = '#0a0e16';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(px, top - 3, 14, h + 6);
            ctx.fillStyle = '#99711c';
            ctx.fillRect(px + 2, top + 2, 10, 4);
            ctx.fillRect(px + 2, top + h - 6, 10, 4);
        });

        ctx.restore();
    }

    // 機械要塞: ボスアリーナ中枢炉心フロア（BIO-BRAIN CORE直下の巨大リアクターシャフト）
    drawMechBossCore(ctx, core, scrollY, time) {
        const cx = core.x;
        const cy = core.y - scrollY;
        const outerR = core.outerR;
        const pitR = core.pitR;

        ctx.save();

        // 1. 外周八角形ブラストフレーム
        ctx.fillStyle = '#151c27';
        ctx.strokeStyle = '#465770';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const a = i * Math.PI / 4 + Math.PI / 8;
            const px = cx + Math.cos(a) * outerR;
            const py = cy + Math.sin(a) * outerR;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 2. 同心円装甲リング＆放射線セクタースリット
        const rings = [156, 122, 86];
        rings.forEach((r, idx) => {
            ctx.fillStyle = (idx % 2 === 0) ? '#212b3b' : '#18202e';
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = (idx === 0) ? '#556884' : '#3a4a61';
            ctx.lineWidth = 2;
            ctx.stroke();
        });

        // 8本の放射エネルギー導管（炉心へ向かって脈動が流れ込む）
        for (let i = 0; i < 8; i++) {
            const ang = i * Math.PI / 4;
            const x1 = cx + Math.cos(ang) * pitR;
            const y1 = cy + Math.sin(ang) * pitR;
            const x2 = cx + Math.cos(ang) * (outerR - 6);
            const y2 = cy + Math.sin(ang) * (outerR - 6);

            ctx.strokeStyle = '#090d14';
            ctx.lineWidth = 12;
            ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

            ctx.strokeStyle = '#334257';
            ctx.lineWidth = 8;
            ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();

            ctx.strokeStyle = 'rgba(0, 210, 200, 0.45)';
            ctx.lineWidth = 2.2;
            ctx.setLineDash([10, 14]);
            ctx.lineDashOffset = (time * 1.2) % 24;
            ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
            ctx.setLineDash([]);
        }

        // 3. ゆっくり回転する炉心ロックギアリング
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(time * 0.006);
        ctx.strokeStyle = '#4e627e';
        ctx.lineWidth = 5;
        ctx.setLineDash([16, 12]);
        ctx.beginPath();
        ctx.arc(0, 0, 72, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();

        // 4. 中央の深淵リアクターシャフト
        ctx.fillStyle = '#04070d';
        ctx.beginPath();
        ctx.arc(cx, cy, pitR, 0, Math.PI * 2);
        ctx.fill();

        const pulse = 0.25 + 0.16 * Math.sin(time * 0.05);
        const pitGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, pitR);
        pitGrad.addColorStop(0, `rgba(0, 220, 205, ${(pulse * 1.1).toFixed(2)})`);
        pitGrad.addColorStop(0.55, `rgba(0, 95, 115, ${(pulse * 0.6).toFixed(2)})`);
        pitGrad.addColorStop(1, 'rgba(4, 7, 13, 0)');
        ctx.fillStyle = pitGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, pitR, 0, Math.PI * 2);
        ctx.fill();

        // シャフト外縁の装甲ベベル
        ctx.strokeStyle = '#5e7391';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(cx, cy, pitR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.restore();
    }
}
