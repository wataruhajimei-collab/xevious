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
        // ステージに応じたマップテーマを設定 (ランダムを完全廃止し、1〜5の順番通りに固定)
        // Stage 1: 南アメリカ (ナスカ) -> Stage 2: 中東 (砂漠) -> Stage 3: ヨーロッパ (雪原) -> Stage 4: 東南アジア (密林) -> Stage 5: 夜景 (サイバー)
        let s = ((stage - 1) % 10) + 1;
        this.currentThemeIndex = s;
        
        if (this.stageTheme && this.stageTheme.grassColor) {
            if (stage > 1) { 
                this.prevStageTheme = Object.assign({}, this.stageTheme); 
            } else { 
                this.prevStageTheme = null; 
                this.prevGrassPattern = null;
            }
        }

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
            // STAGE 10: 最終防衛中枢・機械惑星 (ゼビウス・オメガ紋章・ヘキサコア)
            Object.assign(this.stageTheme, {
                grassColor: '#12161f', grassPatch: '#1c2434',
                sandColor: '#1a1f2c', sandRipple: '#283246',
                riverColor: '#00ffee', riverHighlight: '#ffffff',
                skyTint: 'rgba(0, 255, 230, 0.14)',
                treeType: 'hive_core',
                hasNazca: true,
                nazcaColor: 'rgba(0, 255, 200, 0.70)',
                stageName: 'STAGE 10: XEVIOUS CORE HIVE'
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
}
