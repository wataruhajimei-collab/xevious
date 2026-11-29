// Player entity class
class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.w = 32;
        this.h = 32;
        
        this.lives = 3;
        this.score = 0;
        this.highScore = 20000;
        this.isDead = false;
        
        // Invulnerability after spawn
        this.invulnerable = true;
        this.invulnerableTimer = 120; // 2 seconds at 60FPS
        
        // Auto-firing cooldowns (frames)
        this.sapperCooldownMax = 12; // ~5 shots per sec
        this.sapperCooldown = 0;
        
        this.busterCooldownMax = 50; // ~1.2 bombs per sec
        this.busterCooldown = 0;
    }

    update() {
        if (this.isDead) return;

        // Decrease invulnerability timer
        if (this.invulnerable) {
            this.invulnerableTimer--;
            if (this.invulnerableTimer <= 0) {
                this.invulnerable = false;
            }
        }

        // Decrease weapon cooldowns
        if (this.sapperCooldown > 0) this.sapperCooldown--;
        if (this.busterCooldown > 0) this.busterCooldown--;
    }

    respawn(x, y) {
        this.x = x;
        this.y = y;
        this.isDead = false;
        this.invulnerable = true;
        this.invulnerableTimer = 120;
        this.sapperCooldown = 0;
        this.busterCooldown = 0;
    }
}

// Sapper Laser (Air-to-Air bullet)
class Laser {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.w = 4;
        this.h = 16;
        this.vy = -14;
        this.toRemove = false;
    }

    update() {
        this.y += this.vy;
        if (this.y < -50) {
            this.toRemove = true;
        }
    }
}

// Buster Bomb (Air-to-Ground bomb)
// Trajectory starts at player's position and targets the reticle point.
// Simulates altitude: scales up in size, then scales down on landing.
class Bomb {
    constructor(startX, startY, targetX, targetY) {
        this.startX = startX;
        this.startY = startY;
        this.targetX = targetX;
        this.targetY = targetY;
        
        this.x = startX;
        this.y = startY;
        
        this.totalDuration = 45; // ~0.75 seconds to travel
        this.currentFrame = 0;
        this.scale = 1.0;
        
        this.toRemove = false;
        this.landed = false;

        // Lock-on properties (homing tracking to guarantee hits)
        this.lockedEnemy = null;
        this.lockedBossCore = false;
        this.lockedBossHatchIndex = -1;
    }

    update(boss = null) {
        // Track the locked target dynamically so it always hits
        if (this.lockedEnemy && !this.lockedEnemy.toRemove) {
            this.targetX = this.lockedEnemy.x;
            this.targetY = this.lockedEnemy.screenY;
        } else if (this.lockedBossCore && boss && !boss.destroyed) {
            this.targetX = boss.x;
            this.targetY = boss.y;
        } else if (this.lockedBossHatchIndex !== -1 && boss && !boss.destroyed) {
            const hatch = boss.hatches[this.lockedBossHatchIndex];
            if (hatch && !hatch.destroyed) {
                const rot = boss.rotation || 0;
                const scale = boss.scale || 1.0;
                const rx_hatch = (hatch.lx * Math.cos(rot) - hatch.ly * Math.sin(rot)) * scale;
                const ry_hatch = (hatch.lx * Math.sin(rot) + hatch.ly * Math.cos(rot)) * scale;
                this.targetX = boss.x + rx_hatch;
                this.targetY = boss.y + ry_hatch;
            }
        }

        this.currentFrame++;
        const t = this.currentFrame / this.totalDuration;

        if (t >= 1.0) {
            this.x = this.targetX;
            this.y = this.targetY;
            this.landed = true;
            this.toRemove = true;
        } else {
            // Linear interpolation of coordinate
            this.x = this.startX + (this.targetX - this.startX) * t;
            this.y = this.startY + (this.targetY - this.startY) * t;
            
            // Parabole shape for scale (height simulator)
            const peak = 0.8;
            this.scale = 1.0 + peak * (4 * t * (1 - t));
        }
    }
}

// Air Enemy (Flying, hit by Sapper)
class AirEnemy {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.w = 26;
        this.h = 26;
        this.type = type; // 'tonroid', 'seeso', 'miele', 'chara', 'inakappe', 'kashi', 'carlbara',
                           // 'raidos', 'fleeno', 'gyrol', 'spirox', 'dolgan'
        this.toRemove = false;
        this.health = 1;
        
        // Movement properties
        this.speedY = 2.0;
        this.time = 0;
        this.spawnX = x;
        
        // Tonroid values
        this.rotation = Math.random() * Math.PI * 2;
        this.rotSpeed = 0.08 + Math.random() * 0.05;
        this.wiggleFreq = 0.03;
        this.wiggleAmp = 60 + Math.random() * 40;
        
        // Seeso / State based values
        this.state = 'descend'; 
        this.stateTimer = 40 + Math.random() * 40;
        this.angle = Math.PI; // pointing down
        this.vx = 0;
        this.vy = 2.5;

        // Miele values
        if (type === 'miele') {
            this.state = 'descend';
            this.stateTimer = 45 + Math.random() * 25;
            this.vy = 2.4;
            this.rotSpeed = 0.06;
        }
        // Chara values
        else if (type === 'chara') {
            this.vy = 3.8;
            this.rotSpeed = 0.15;
        }
        // Inakappe values
        else if (type === 'inakappe') {
            this.state = 'float';
            this.vy = 1.2;
            this.angle = Math.PI;
        }
        // Kashi values
        else if (type === 'kashi') {
            this.state = 'glide';
            this.vy = 2.2;
            this.rotSpeed = 0.08;
            this.slideDir = Math.random() < 0.5 ? -1 : 1;
        }
        // Carlbara values
        else if (type === 'carlbara') {
            this.w = 40;
            this.h = 40;
            this.vy = 1.3;
            this.vx = Math.sin(x * 0.05) * 0.6;
            this.health = 3;
            this.hitFlash = 0;
        }
        // Raidos: V字形編隊で降下、把ると扇状に広がる
        else if (type === 'raidos') {
            this.state = 'descend';
            this.stateTimer = 50 + Math.random() * 30;
            this.vy = 2.8;
            this.vx = 0;
            this.rotSpeed = 0.06;
        }
        // Fleeno: 螺旋降下
        else if (type === 'fleeno') {
            this.state = 'spiral';
            this.spiralAngle = Math.random() * Math.PI * 2;
            this.spiralRadius = 30 + Math.random() * 20;
            this.spiralSpeed = 0.07 + Math.random() * 0.04;
            this.vy = 2.0;
            this.rotSpeed = 0.12;
        }
        // Gyrol: 左右交互の大きな弧
        else if (type === 'gyrol') {
            this.arcDir = Math.random() < 0.5 ? 1 : -1;
            this.vy = 1.8;
            this.vx = this.arcDir * 1.2;
        }
        // Spirox: ジグザグ高速
        else if (type === 'spirox') {
            this.state = 'right';
            this.stateTimer = 12 + Math.floor(Math.random() * 10);
            this.vy = 3.2;
            this.vx = 5.0;
            this.rotSpeed = 0.22;
        }
        // Dolgan: 耕卒、3体組、耐久2発
        else if (type === 'dolgan') {
            this.vy = 2.6;
            this.vx = 0;
            this.health = 2;
            this.hitFlash = 0;
        }
        // Giradospario: 高速エネルギー弾キャラクター（赤と青の混合）
        else if (type === 'giradospario') {
            this.w = 20;
            this.h = 20;
            this.vy = 12.4; // doubled vertical speed
            this.vx = (Math.random() * 1.6 - 0.8); // small horizontal drift for diagonal path
            this.health = 1;
        }
        // Vortex (ヴォルテクス): プレイヤー周辺を公転旋回する青白いプラズマリング
        else if (type === 'vortex') {
            this.w = 26;
            this.h = 26;
            this.vy = 2.2;
            this.vx = 0;
            this.orbitAngle = Math.random() * Math.PI * 2;
            this.orbitRadius = 70 + Math.random() * 40;
            this.orbitSpeed = 0.05 * (Math.random() < 0.5 ? 1 : -1);
            this.health = 1;
        }
        // Zegroff (ゼグロフ): 重装甲ステルス重巡（耐久2）、超高速進入後に急制動して離脱
        else if (type === 'zegroff') {
            this.w = 32;
            this.h = 32;
            this.vy = 6.5; // 初期超高速
            this.vx = 0;
            this.state = 'rush';
            this.stateTimer = 40;
            this.health = 2;
            this.hitFlash = 0;
        }

        // Firing behavior
        this.fired = false;
        this.shootDelay = 30 + Math.random() * 40;
    }

    update(playerX, playerY, difficultyLevel = 1) {
        this.time++;
        // 難易度調整: 以前よりマイルドに（11面で約1.5倍、成長勾配を0.15→0.05へ）
        const decay = Math.min(2.0, 1.0 + (difficultyLevel - 1) * 0.05);
        this.shootDelay -= decay;

        if (this.type === 'tonroid') {
            this.rotation += this.rotSpeed;
            // Tonroid flies in a beautiful sine wave pattern down the screen
            this.y += this.speedY;
            this.x = this.spawnX + Math.sin(this.time * this.wiggleFreq) * this.wiggleAmp;
            
            // Fire single shot straight at player if ready
            if (this.shootDelay <= 0 && !this.fired) {
                this.fired = true;
                return true; 
            }
        } 
        else if (this.type === 'seeso') {
            this.x += this.vx;
            this.y += this.vy;

            if (this.state === 'descend') {
                this.stateTimer--;
                if (this.stateTimer <= 0) {
                    this.state = 'hover';
                    this.stateTimer = 50; 
                    this.vx = 0;
                    this.vy = 0.5; 
                }
            } 
            else if (this.state === 'hover') {
                this.stateTimer--;
                this.angle = Math.atan2(playerY - this.y, playerX - this.x);
                
                if (this.shootDelay <= 0 && !this.fired) {
                    this.fired = true;
                    return true;
                }

                if (this.stateTimer <= 0) {
                    this.state = 'exit';
                    const dx = playerX - this.x;
                    const dy = playerY - this.y;
                    const len = Math.sqrt(dx*dx + dy*dy);
                    this.vx = (dx / len) * 4.5;
                    this.vy = Math.max(2.0, (dy / len) * 4.5);
                    this.angle = Math.atan2(this.vy, this.vx);
                }
            }

            if (this.state === 'exit') {
                this.angle = Math.atan2(this.vy, this.vx);
            }
        }
        else if (this.type === 'miele') {
            this.rotation += this.rotSpeed;
            if (this.state === 'descend') {
                this.y += this.vy;
                this.stateTimer--;
                if (this.stateTimer <= 0) {
                    this.state = 'spin';
                    this.stateTimer = 35;
                    this.rotSpeed = 0.35; // spin fast
                    this.vy = 0.2; // slow down
                }
            } else if (this.state === 'spin') {
                this.y += this.vy;
                this.stateTimer--;
                if (this.stateTimer <= 0) {
                    this.state = 'exit';
                    this.rotSpeed = 0.08;
                    // dash fast diagonally away/forward
                    const side = this.x < playerX ? -1 : 1;
                    this.vx = side * 6.5;
                    this.vy = 7.0;
                }
            } else if (this.state === 'exit') {
                this.x += this.vx;
                this.y += this.vy;
            }

            if (this.shootDelay <= 0 && !this.fired && this.state !== 'exit') {
                this.fired = true;
                return true;
            }
        }
        else if (this.type === 'chara') {
            this.rotation += this.rotSpeed;
            this.y += this.vy;
            this.x += this.vx;
            if (this.shootDelay <= 0 && !this.fired) {
                this.fired = true;
                return true;
            }
        }
        else if (this.type === 'inakappe') {
            if (this.state === 'float') {
                this.y += this.vy;
                this.angle = Math.atan2(playerY - this.y, playerX - this.x);
                // sudden dive trigger
                if (this.y > 100 && Math.abs(playerX - this.x) < 120 && Math.random() < 0.02) {
                    this.state = 'dive';
                    const dx = playerX - this.x;
                    const dy = playerY - this.y;
                    const dist = Math.sqrt(dx*dx + dy*dy);
                    this.vx = (dx / dist) * 7.5;
                    this.vy = (dy / dist) * 7.5;
                    this.angle = Math.atan2(this.vy, this.vx);
                }
            } else {
                this.x += this.vx;
                this.y += this.vy;
            }

            if (this.shootDelay <= 0 && !this.fired && this.state === 'float') {
                this.fired = true;
                return true;
            }
        }
        else if (this.type === 'kashi') {
            this.rotation += this.rotSpeed;
            if (this.state === 'glide') {
                this.y += this.vy;
                if (this.y > 160 + Math.random() * 120) {
                    this.state = 'slide';
                    this.vx = this.slideDir * 5.0;
                    this.vy = 0.4;
                }
            } else {
                this.x += this.vx;
                this.y += this.vy;
            }

            if (this.shootDelay <= 0 && !this.fired) {
                this.fired = true;
                return true;
            }
        }
        else if (this.type === 'carlbara') {
            this.y += this.vy;
            this.x += this.vx;
            if (this.hitFlash > 0) this.hitFlash--;
            
            // Multiple fires allowed for mini-boss flying disc
            if (this.shootDelay <= 0) {
                this.shootDelay = 90 + Math.random() * 90;
                return true;
            }
        }
        else if (this.type === 'raidos') {
            this.rotation += this.rotSpeed;
            if (this.state === 'descend') {
                this.y += this.vy;
                this.stateTimer--;
                if (this.stateTimer <= 0) {
                    // 把ると左右に退右
                    this.state = 'spread';
                    this.vx = (this.x < playerX ? -3.5 : 3.5);
                    this.vy = 4.5;
                }
            } else {
                this.x += this.vx;
                this.y += this.vy;
            }
            if (this.shootDelay <= 0 && !this.fired) {
                this.fired = true;
                return true;
            }
        }
        else if (this.type === 'fleeno') {
            this.spiralAngle += this.spiralSpeed;
            this.rotation += this.rotSpeed;
            this.y += this.vy;
            this.x = this.spawnX + Math.cos(this.spiralAngle) * this.spiralRadius;
            if (this.shootDelay <= 0 && !this.fired) {
                this.fired = true;
                return true;
            }
        }
        else if (this.type === 'gyrol') {
            this.y += this.vy;
            this.x += this.vx;
            // 画面端から反転
            if (this.x < 20 || this.x > 430) {
                this.vx *= -1;
                this.arcDir *= -1;
            }
            if (this.shootDelay <= 0 && !this.fired) {
                this.fired = true;
                return true;
            }
        }
        else if (this.type === 'spirox') {
            this.rotation += this.rotSpeed;
            this.y += this.vy;
            this.stateTimer--;
            if (this.stateTimer <= 0) {
                this.state = this.state === 'right' ? 'left' : 'right';
                this.vx = this.state === 'right' ? 5.0 : -5.0;
                this.stateTimer = 10 + Math.floor(Math.random() * 8);
            }
            this.x += this.vx;
            if (this.shootDelay <= 0 && !this.fired) {
                this.fired = true;
                return true;
            }
        }
        else if (this.type === 'dolgan') {
            this.y += this.vy;
            this.x += this.vx;
            if (this.hitFlash > 0) this.hitFlash--;
            if (this.shootDelay <= 0 && !this.fired) {
                this.fired = true;
                return true;
            }
        }
        else if (this.type === 'giradospario') {
            this.y += this.vy;
            // ギラドスパリオは高速直進エネルギー弾（射撃しない）
            this.x += this.vx;
        }
        else if (this.type === 'vortex') {
            // ヴォルテクス: 画面内に入るとプレイヤーの位置を中心として公転旋回
            this.orbitAngle += this.orbitSpeed;
            if (this.y < playerY - 40) {
                this.y += this.vy;
            } else {
                const targetX = playerX + Math.cos(this.orbitAngle) * this.orbitRadius;
                const targetY = (playerY - 80) + Math.sin(this.orbitAngle) * (this.orbitRadius * 0.7);
                this.x += (targetX - this.x) * 0.08;
                this.y += (targetY - this.y) * 0.08;
            }
            if (this.shootDelay <= 0 && !this.fired) {
                this.fired = true;
                return true;
            }
        }
        else if (this.type === 'zegroff') {
            if (this.hitFlash > 0) this.hitFlash--;
            if (this.state === 'rush') {
                this.y += this.vy;
                this.stateTimer--;
                if (this.stateTimer <= 0) {
                    this.state = 'break';
                    this.stateTimer = 50;
                    this.sideDir = (this.x < playerX) ? -1 : 1;
                }
            } else if (this.state === 'break') {
                this.vy *= 0.94;
                this.y += Math.max(0.8, this.vy);
                this.x += this.sideDir * 3.5;
                this.stateTimer--;
                if (this.shootDelay <= 0 && !this.fired) {
                    this.fired = true;
                    return true;
                }
            }
        }

        if (this.y > 650 || this.y < -150 || this.x < -100 || this.x > 550) {
            this.toRemove = true;
        }
        return false;
    }
}

// Ground Enemy (Stationary or crawling, pinned to map Y, hit only by Buster bomb)
class GroundEnemy {
    constructor(x, mapY, type) {
        this.x = x;
        this.mapY = mapY; // coordinates on the full map length
        this.w = 32;
        this.h = 32;
        this.type = type; // 'papara', 'solmac', 'porosgul', 'kurobuta', 'kilogram', 'atarasis', 'bosaraba', 'karezaku', 'pirkan', 'grankan'
        this.toRemove = false;
        this.destroyed = false; // New: remains state for destroyed grankan

        // Define health pools (all ground enemies set to 1-hit kill per user feedback)
        if (type === 'bosaraba') {
            this.w = 48;
            this.h = 48;
            this.health = 1;
            this.shootTimer = 70 + Math.random() * 40;
        } else if (type === 'karezaku') {
            this.health = 1;
            this.radarRotation = Math.random() * Math.PI * 2;
            this.shootTimer = 60 + Math.random() * 40;
        } else if (type === 'kurobuta') {
            this.health = 1;
            this.direction = Math.random() < 0.5 ? 'left' : 'right';
            this.moveSpeed = 0.5;
            this.dodgeCooldown = 0;
        } else if (type === 'kilogram') {
            this.health = 1;
            this.direction = Math.random() < 0.5 ? 1 : -1;
            this.startX = x;
            this.moveSpeed = 0.9;
        } else if (type === 'atarasis') {
            this.health = 1;
            this.shootTimer = 100 + Math.random() * 50;
        } else if (type === 'pirkan') {
            // 小ピラミッド
            this.w = 28; this.h = 28;
            this.health = 1;
            this.shootTimer = 110 + Math.random() * 60;
        } else if (type === 'grankan') {
            // 大ピラミッド — 明らかに大きい
            this.w = 70; this.h = 70;
            this.health = 1;
            this.shootTimer = 75 + Math.random() * 40;
        } else if (type === 'nru') {
            this.w = 28; this.h = 28;
            this.health = 1;
            this.nruState = 'hidden'; // 'hidden', 'growing', 'revealed'
            this.growth = 0;
            this.shootTimer = Infinity; // Does not shoot
        } else if (type === 'zolgos') {
            // ゾルゴス: 六角形重地雷サイロ砲台（ボム接近でシールド展開）
            this.w = 36; this.h = 36;
            this.health = 1;
            this.shieldActive = false;
            this.shootTimer = 80 + Math.random() * 40;
        } else if (type === 'gilgar') {
            // ギルガル: ツインキャノンキャタピラ戦車（地上前進連射）
            this.w = 34; this.h = 34;
            this.health = 1;
            this.shootTimer = 70 + Math.random() * 35;
            this.moveSpeed = 0.6;
        } else {
            this.health = 1;
            this.shootTimer = 90 + Math.random() * 60;
        }

        // Animation rotation for radars
        this.radarRotation = Math.random() * Math.PI * 2;
    }

    update(scrollY, playerX, playerY, bombs = [], difficultyLevel = 1) {
        // Calculate screen y position based on scroll offset
        this.screenY = this.mapY - scrollY;

        // Scrolled off bottom of screen
        if (this.screenY > 650) {
            this.toRemove = true;
            return null;
        }

        // If destroyed (as remains), it does not move, rotate radar or fire
        if (this.destroyed) {
            return null;
        }

        // Radar rotations
        if (this.type === 'solmac') {
            this.radarRotation += 0.04;
        } else if (this.type === 'karezaku') {
            // Track antennas towards player position
            const targetAng = Math.atan2(playerY - this.screenY, playerX - this.x);
            const diff = targetAng - this.radarRotation;
            this.radarRotation += Math.sign(diff) * Math.min(Math.abs(diff), 0.04);
        }

        // Kurobuta: Moving tank that dodges bomb reticles
        if (this.type === 'kurobuta') {
            if (this.dodgeCooldown > 0) this.dodgeCooldown--;

            let dodgeDirX = 0;
            let dodgeDirY = 0;
            let bombNearby = false;

            bombs.forEach(b => {
                const dx = b.targetX - this.x;
                const dy = b.targetY - this.screenY; 
                const dist = Math.sqrt(dx*dx + dy*dy);
                if (dist < 50) {
                    bombNearby = true;
                    dodgeDirX = dx < 0 ? 1 : -1;
                    dodgeDirY = dy < 0 ? 0.6 : -0.6; // move back or forward relative to bomb
                }
            });

            if (bombNearby && this.dodgeCooldown === 0) {
                this.x += dodgeDirX * 3.2;
                this.mapY += dodgeDirY * 3.2; // shift map y coordinate
                this.dodgeCooldown = 45;
                this.x = Math.max(40, Math.min(410, this.x));
            } else {
                // Standard slow horizontal crawl
                if (this.direction === 'left') {
                    this.x -= this.moveSpeed;
                    if (this.x < 45) this.direction = 'right';
                } else {
                    this.x += this.moveSpeed;
                    if (this.x > 405) this.direction = 'left';
                }
            }
        }

        // Kilogram: slides along road coordinates
        if (this.type === 'kilogram') {
            this.x += this.direction * this.moveSpeed;
            if (Math.abs(this.x - this.startX) > 80) {
                this.direction *= -1;
            }
            this.x = Math.max(40, Math.min(410, this.x));
        }

        // Nru Growth Update
        if (this.type === 'nru' && this.nruState === 'growing') {
            this.growth += 0.01; // Slower growth (approx 1.6 seconds to full size at 60fps)
            if (this.growth >= 1.0) {
                this.growth = 1.0;
                this.nruState = 'revealed';
            }
        }

        // Zolgos: Detect incoming bombs and raise electric hexagonal shield
        if (this.type === 'zolgos') {
            let bombThreat = false;
            bombs.forEach(b => {
                if (b.progress > 0.4 && b.progress < 0.95) {
                    const dist = Math.hypot(this.x - b.targetX, this.screenY - b.targetY);
                    if (dist < 45) bombThreat = true;
                }
            });
            this.shieldActive = bombThreat;
        }

        // Gilgar: crawls slowly forward (downward)
        if (this.type === 'gilgar') {
            this.mapY += this.moveSpeed; // slowly crawls forward
            // slight zigzag
            this.x += Math.sin(this.mapY * 0.03) * 0.4;
            this.x = Math.max(50, Math.min(400, this.x));
        }

        // Firing routines (only for firing ground units on-screen)
        // Note: Pyramids (pirkan, grankan) do not attack anymore.
        if (this.screenY > 20 && this.screenY < 480) {
            // 難易度調整: 以前よりマイルドに（成長勾配を0.15→0.05へ）
            const decay = Math.min(2.0, 1.0 + (difficultyLevel - 1) * 0.05);
            this.shootTimer -= decay;
            if (this.shootTimer <= 0) {
                if (this.type === 'papara') {
                    this.shootTimer = 100 + Math.random() * 50;
                    return 'single';
                } else if (this.type === 'porosgul') {
                    this.shootTimer = 120 + Math.random() * 50;
                    return 'burst'; // sequence of 3 rapid shots
                } else if (this.type === 'atarasis') {
                    this.shootTimer = 135 + Math.random() * 55;
                    return '3way';
                } else if (this.type === 'bosaraba') {
                    this.shootTimer = 140 + Math.random() * 60;
                    return 'radial5'; // 5-way wide radial fan
                } else if (this.type === 'karezaku') {
                    this.shootTimer = 85 + Math.random() * 35;
                    return 'fast';
                } else if (this.type === 'zolgos') {
                    this.shootTimer = 90 + Math.random() * 40;
                    return 'burst';
                } else if (this.type === 'gilgar') {
                    this.shootTimer = 75 + Math.random() * 35;
                    return 'twin';
                }
            }
        }
        return null;
    }
}

// Enemy Bullet (Targeted at player)
class EnemyBullet {
    constructor(x, y, targetX, targetY, angle = null, speed = 3.6) {
        this.x = x;
        this.y = y;
        this.w = 6;
        this.h = 6;
        this.toRemove = false;
        
        if (angle !== null) {
            this.vx = Math.cos(angle) * speed;
            this.vy = Math.sin(angle) * speed;
        } else {
            const dx = targetX - x;
            const dy = targetY - y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            
            this.vx = (dx / dist) * speed;
            this.vy = (dy / dist) * speed;
        }
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        
        // Check bounds
        if (this.y > 650 || this.y < -50 || this.x < -50 || this.x > 500) {
            this.toRemove = true;
        }
    }
}

// Explosion Effect
class Explosion {
    constructor(x, y, size, type = 'air', style = 'both') {
        this.x = x;
        this.y = y;
        this.size = size;
        this.type = type;
        this.style = style;
        
        this.maxFrames = type === 'player' ? 70 : (type === 'gasoline' || style === 'gasoline' ? 55 : (type === 'ground' ? 40 : (type === 'carlbara' ? 35 : 25)));
        this.currentFrame = 0;
        this.toRemove = false;
    }

    update() {
        this.currentFrame++;
        if (this.currentFrame >= this.maxFrames) {
            this.toRemove = true;
        }
    }

    getProgress() {
        return this.currentFrame / this.maxFrames;
    }
}

// Metallic Sparks / Particle Debris
class Particle {
    constructor(x, y, color, size = 4, shape = 'rect') {
        this.x = x;
        this.y = y;
        this.vx = (Math.random() * 2.5 - 1.25) * 2;
        this.vy = (Math.random() * 2.5 - 1.25) * 2;
        this.color = color || '#ffffff';
        this.size = size;
        this.shape = shape; // 'rect', 'circle', 'splat'
        
        this.life = 0;
        this.maxLife = 20 + Math.random() * 20;
        this.toRemove = false;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        
        // slow down slightly
        this.vx *= 0.96;
        this.vy *= 0.96;
        
        this.life++;
        if (this.life >= this.maxLife) {
            this.toRemove = true;
        }
    }

    getAlpha() {
        return 1.0 - (this.life / this.maxLife);
    }
}

// Floating Score Popups
class ScoreText {
    constructor(x, y, text, color = '#ffffff') {
        this.x = x;
        this.y = y;
        this.text = text;
        this.color = color;
        
        this.life = 0;
        this.maxLife = 45;
        this.toRemove = false;
    }

    update() {
        this.life++;
        if (this.life >= this.maxLife) {
            this.toRemove = true;
        }
    }

    getProgress() {
        return this.life / this.maxLife;
    }
}

// Valchura (Indestructible spinning steel shield)
class Valchura {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.w = 38;
        this.h = 38;
        this.toRemove = false;
        
        // Moves down slightly faster than screen scroll speed
        this.vy = 2.3;
        
        // Rotation variable to drive horizontal plate spinning
        this.rotation = Math.random() * Math.PI;
        this.spinSpeed = 0.05 + Math.random() * 0.02;
    }

    update(scrollSpeed = 1.0) {
        this.y += this.vy;

        // 地面に対する相対移動速度
        const relativeSpeed = this.vy - scrollSpeed;
        
        // 縦回転しながら地面を転がる（フリップする）ように見せるための回転速度計算
        // 板の長さ(高さ)が38なので、半回転(PI)で38ピクセル進む計算
        this.spinSpeed = relativeSpeed * (Math.PI / 38);
        this.rotation += this.spinSpeed;

        // Scrolled off screen bottom
        if (this.y > 650) {
            this.toRemove = true;
        }
    }
}

// Zorval (ボス戰伴・黒い球体)
class Zorval {
    constructor(x, y, targetX, targetY) {
        this.x = x;
        this.y = y;
        this.r = 12;
        this.toRemove = false;
        this.health = 1;

        // Smooth orbit properties
        this.targetRadius = 112;
        this.orbitSpeed = (Math.random() > 0.5 ? 0.015 : -0.015);
        this.orbitAngle = Math.atan2(y - targetY, x - targetX);
        this.currentRadius = Math.hypot(x - targetX, y - targetY);
        this.mode = 'approach'; // 'approach' -> 'orbit'

        this.shootTimer = 90 + Math.random() * 60;
    }

    update(playerX, playerY, bossX, bossY) {
        const targetX = bossX;
        const targetY = bossY;

        if (this.mode === 'approach') {
            const dx = targetX - this.x;
            const dy = targetY - this.y;
            const dist = Math.hypot(dx, dy);

            // Continuously track polar angle from boss center
            const curAngle = Math.atan2(this.y - targetY, this.x - targetX);
            this.orbitAngle = curAngle;
            this.currentRadius = dist;

            // When entering orbit proximity, transition seamlessly with ZERO jump!
            if (dist <= this.targetRadius + 6) {
                this.mode = 'orbit';
            } else {
                // Fly inward with curved trajectory that naturally aligns with tangential orbit
                const speed = 2.4;
                const toCenterVx = (dx / dist) * speed;
                const toCenterVy = (dy / dist) * speed;
                const tangDir = (this.orbitSpeed > 0 ? 1 : -1);
                const tangVx = -Math.sin(curAngle) * tangDir * 1.4;
                const tangVy = Math.cos(curAngle) * tangDir * 1.4;

                this.x += toCenterVx * 0.72 + tangVx * 0.28;
                this.y += toCenterVy * 0.72 + tangVy * 0.28;
            }
        }

        if (this.mode === 'orbit') {
            // Smoothly settle radius into exact target radius (no sudden snap)
            this.currentRadius += (this.targetRadius - this.currentRadius) * 0.06;
            this.orbitAngle += this.orbitSpeed;
            this.x = targetX + Math.cos(this.orbitAngle) * this.currentRadius;
            this.y = targetY + Math.sin(this.orbitAngle) * this.currentRadius;
        }

        this.shootTimer--;
        if (this.shootTimer <= 0) {
            this.shootTimer = 100 + Math.random() * 80;
            return true; // 発射シグナル
        }

        // 画面外に出たら削除
        if (this.y > 700 || this.y < -200 || this.x < -150 || this.x > 600) {
            this.toRemove = true;
        }
        return false;
    }
}
