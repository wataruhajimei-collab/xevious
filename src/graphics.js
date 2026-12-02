class RetroGraphics {
    constructor() {
        // Metallic color palettes
        this.colors = {
            silverLight: '#ffffff',
            silverMid: '#bcc3d4',
            silverDark: '#626d83',
            silverDeep: '#2b313d',
            redLight: '#ff3b30',
            redDark: '#991100',
            blueLight: '#00f2fe',
            blueDark: '#005f73',
            yellow: '#ffcc00',
            neonRed: '#ff007f',
            hullGrey: '#4e5565',
            shadow: 'rgba(0, 0, 0, 0.45)'
        };
    }

    // Helper to create a linear gradient for metallic surfaces (Top-Left diagonal light source)
    createMetalGradient(ctx, x1, y1, x2, y2, angleOffset = 0, isDarker = false) {
        const grad = ctx.createLinearGradient(x1, y1, x2, y2);
        
        // Simulates high-contrast metallic specular highlights and shadow bands (top-left lit)
        if (!isDarker) {
            grad.addColorStop(0.0, this.colors.silverLight);  // primary specular highlight
            grad.addColorStop(0.18, this.colors.silverMid);
            grad.addColorStop(0.38, this.colors.silverDark);
            grad.addColorStop(0.48, this.colors.silverDeep);  // shadow band
            grad.addColorStop(0.55, this.colors.silverLight); // secondary reflection
            grad.addColorStop(0.78, this.colors.silverMid);
            grad.addColorStop(1.0, this.colors.silverDark);
        } else {
            // Darker shadow side of the metal
            grad.addColorStop(0.0, this.colors.silverMid);
            grad.addColorStop(0.25, this.colors.silverDark);
            grad.addColorStop(0.48, this.colors.silverDeep);
            grad.addColorStop(0.65, this.colors.silverMid);   // dim secondary highlight
            grad.addColorStop(1.0, this.colors.silverDeep);
        }
        return grad;
    }

    // Draw the Player Ship (Sapper)
    drawPlayer(ctx, x, y, w, h, time) {
        ctx.save();
        ctx.translate(x, y);

        // Apply a subtle metallic sparkle
        const sparkleScale = 1 + 0.05 * Math.sin(time * 30);
        
        // 1. Draw wings shadow (offset down and right to simulate flying high above ground)
        ctx.fillStyle = this.colors.shadow;
        ctx.beginPath();
        ctx.moveTo(0, h * 0.4);
        ctx.lineTo(-w * 0.7, h * 0.5);
        ctx.lineTo(-w * 0.2, -h * 0.1);
        ctx.lineTo(0, -h * 0.5);
        ctx.lineTo(w * 0.2, -h * 0.1);
        ctx.lineTo(w * 0.7, h * 0.5);
        ctx.closePath();
        ctx.fill();

        // 2. Engine Exhaust Glow (Pulsing blue flame)
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const flameHeight = h * 0.4 + Math.sin(time * 50) * 8;
        const flameGrad = ctx.createRadialGradient(0, h * 0.4, 2, 0, h * 0.4 + flameHeight/2, w * 0.4);
        flameGrad.addColorStop(0.0, '#ffffff');
        flameGrad.addColorStop(0.3, '#00f2fe');
        flameGrad.addColorStop(0.7, '#005f73');
        flameGrad.addColorStop(1.0, 'rgba(0,0,0,0)');
        ctx.fillStyle = flameGrad;
        ctx.beginPath();
        ctx.arc(0, h * 0.4, w * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // 3. Wings (Metallic Linear Gradients - top-left lit)
        // Left Wing
        const leftWingGrad = this.createMetalGradient(ctx, -w * 0.6, -h * 0.4, -w * 0.1, h * 0.3, 0, true);
        ctx.fillStyle = leftWingGrad;
        ctx.beginPath();
        ctx.moveTo(0, h * 0.3);
        ctx.lineTo(-w * 0.6, h * 0.4);
        ctx.lineTo(-w * 0.2, -h * 0.1);
        ctx.lineTo(0, -h * 0.1);
        ctx.closePath();
        ctx.fill();

        // Right Wing (Brighter highlight side)
        const rightWingGrad = this.createMetalGradient(ctx, 0, -h * 0.4, w * 0.6, h * 0.3, 0, false);
        ctx.fillStyle = rightWingGrad;
        ctx.beginPath();
        ctx.moveTo(0, h * 0.3);
        ctx.lineTo(w * 0.6, h * 0.4);
        ctx.lineTo(w * 0.2, -h * 0.1);
        ctx.lineTo(0, -h * 0.1);
        ctx.closePath();
        ctx.fill();

        // Red trim on wings (Xevious style)
        ctx.fillStyle = this.colors.redLight;
        ctx.beginPath();
        ctx.moveTo(-w * 0.45, h * 0.28);
        ctx.lineTo(-w * 0.5, h * 0.32);
        ctx.lineTo(-w * 0.35, h * 0.15);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(w * 0.45, h * 0.28);
        ctx.lineTo(w * 0.5, h * 0.32);
        ctx.lineTo(w * 0.35, h * 0.15);
        ctx.closePath();
        ctx.fill();

        // 4. Center Fuselage (diagonal top-left gradient)
        const bodyGrad = this.createMetalGradient(ctx, -w * 0.2, -h * 0.5, w * 0.2, h * 0.35);
        ctx.fillStyle = bodyGrad;
        ctx.beginPath();
        ctx.moveTo(0, -h * 0.55); // Sharp nose
        ctx.lineTo(-w * 0.2, -h * 0.2);
        ctx.lineTo(-w * 0.15, h * 0.35);
        ctx.lineTo(w * 0.15, h * 0.35);
        ctx.lineTo(w * 0.2, -h * 0.2);
        ctx.closePath();
        ctx.fill();

        // Nose Tip (Darker metal or red nose)
        ctx.fillStyle = this.colors.redDark;
        ctx.beginPath();
        ctx.moveTo(0, -h * 0.55);
        ctx.lineTo(-w * 0.08, -h * 0.42);
        ctx.lineTo(w * 0.08, -h * 0.42);
        ctx.closePath();
        ctx.fill();

        // 5. Cockpit Canopy (Glass reflection)
        const cockpitGrad = ctx.createRadialGradient(-w * 0.03, -h * 0.1, 1, 0, -h * 0.1, w * 0.15);
        cockpitGrad.addColorStop(0.0, '#a3e8ff');
        cockpitGrad.addColorStop(0.4, '#00b4d8');
        cockpitGrad.addColorStop(0.9, '#0077b6');
        cockpitGrad.addColorStop(1.0, '#001d3d');
        ctx.fillStyle = cockpitGrad;
        ctx.beginPath();
        ctx.ellipse(0, -h * 0.1, w * 0.1, h * 0.18, 0, 0, Math.PI * 2);
        ctx.fill();
        // Highlight stroke
        ctx.strokeStyle = 'rgba(255,255,255,0.7)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // 6. Thruster nozzles
        ctx.fillStyle = this.colors.silverDark;
        ctx.fillRect(-w * 0.12, h * 0.35, w * 0.08, h * 0.08);
        ctx.fillRect(w * 0.04, h * 0.35, w * 0.08, h * 0.08);

        ctx.restore();
    }

    // Draw target reticle ahead of player (air-to-ground target) - Simple red dotted XEVIOS style
    // Lights up, flashes yellow/red, and draws inner solid ring when locked onto a ground target.
    // Outlined in black to remain visible on snow stages.
    drawBusterReticle(ctx, x, y, size, time, isLockedOn = false) {
        ctx.save();
        ctx.translate(x, y);

        // Calculate lock-on colors: alternate between yellow and red rapidly
        const isYellowFrame = isLockedOn && (Math.floor(time * 10) % 2 === 0);
        const reticleColor = isLockedOn ? (isYellowFrame ? '#ffff00' : '#ff3b30') : '#ff3b30';
        const reticleWidth = isLockedOn ? 2.2 : 1.5;

        // 1. Draw outer circle (Black outline first)
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = reticleWidth + 2.0;
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.arc(0, 0, size, 0, Math.PI * 2);
        ctx.stroke();

        // Outer circle (Color)
        ctx.strokeStyle = reticleColor;
        ctx.lineWidth = reticleWidth;
        ctx.beginPath();
        ctx.arc(0, 0, size, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // 2. Draw crosshair center ticks
        ctx.save();
        ctx.translate(x, y);

        // Black outline for ticks
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = reticleWidth + 2.0;
        ctx.beginPath();
        ctx.moveTo(-size * 0.45, 0);
        ctx.lineTo(-size * 0.15, 0);
        ctx.moveTo(size * 0.15, 0);
        ctx.lineTo(size * 0.45, 0);
        ctx.moveTo(0, -size * 0.45);
        ctx.lineTo(0, -size * 0.15);
        ctx.moveTo(0, size * 0.15);
        ctx.lineTo(0, size * 0.45);
        ctx.stroke();

        // Colored ticks
        ctx.strokeStyle = reticleColor;
        ctx.lineWidth = reticleWidth;
        ctx.beginPath();
        ctx.moveTo(-size * 0.45, 0);
        ctx.lineTo(-size * 0.15, 0);
        ctx.moveTo(size * 0.15, 0);
        ctx.lineTo(size * 0.45, 0);
        ctx.moveTo(0, -size * 0.45);
        ctx.lineTo(0, -size * 0.15);
        ctx.moveTo(0, size * 0.15);
        ctx.lineTo(0, size * 0.45);
        ctx.stroke();

        // 3. Draw lock-on inner ring
        if (isLockedOn) {
            ctx.setLineDash([]); // solid line for locked-in sight

            // Black outline
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = reticleWidth + 2.0;
            ctx.beginPath();
            ctx.arc(0, 0, size * 0.45, 0, Math.PI * 2);
            ctx.stroke();

            // Color
            ctx.strokeStyle = reticleColor;
            ctx.lineWidth = reticleWidth;
            ctx.beginPath();
            ctx.arc(0, 0, size * 0.45, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.restore();
    }

    // Draw Sapper Laser (Air-to-Air laser bolt)
    // Outlined in black to ensure visibility on snow stages.
    drawSapper(ctx, x, y, w, h) {
        ctx.save();
        ctx.translate(x, y);

        // 1. Black outer contour (outline)
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -h/2);
        ctx.lineTo(0, h/2);
        ctx.stroke();

        // 2. Cyan/blue glow layer
        ctx.strokeStyle = '#00f2fe';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -h/2);
        ctx.lineTo(0, h/2);
        ctx.stroke();

        // 3. Core white line
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, -h/2);
        ctx.lineTo(0, h/2);
        ctx.stroke();

        ctx.restore();
    }

    // Draw Buster Bomb (Air-to-Ground bomb)
    // Dark body with black borders and a glowing orange center core for snow stage visibility.
    drawBusterBomb(ctx, x, y, scale, time) {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(scale, scale);

        // Slow spin
        ctx.rotate(time * 3);

        // Simple shadow
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath();
        ctx.arc(3, 3, 3, 0, Math.PI * 2);
        ctx.fill();

        // Small dark-grey circle body with thick black border
        ctx.fillStyle = '#2c2c30';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Glowing red/orange center core to make it stand out on snow
        ctx.fillStyle = '#ff5500';
        ctx.beginPath();
        ctx.arc(0, 0, 1.8, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    // --- ENEMY DRAWINGS ---

    // 1. Tonroid (Spinning metal ring enemy)
    drawTonroid(ctx, x, y, w, h, rotation, time) {
        ctx.save();
        ctx.translate(x, y);

        // Ring Shadow
        ctx.fillStyle = this.colors.shadow;
        ctx.beginPath();
        ctx.ellipse(4, 4, w * 0.5, h * 0.3 * Math.abs(Math.sin(rotation)), 0, 0, Math.PI * 2);
        ctx.fill();

        // The spinning ring is rendered as an ellipse whose height varies with rotation
        // We use a dynamic metallic gradient to simulate the metal reflection rotating in the sun
        const spinHeightFactor = Math.sin(rotation); // goes -1 to 1
        
        ctx.scale(1, Math.abs(spinHeightFactor));
        
        // Shifting gradient direction based on rotation angle to make the metal shimmer!
        const gradAngle = rotation + time;
        const dx = Math.cos(gradAngle) * w * 0.5;
        const dy = Math.sin(gradAngle) * h * 0.5;
        
        const grad = ctx.createLinearGradient(-dx, -dy, dx, dy);
        grad.addColorStop(0.0, '#ffffff');
        grad.addColorStop(0.2, '#b0b8c8');
        grad.addColorStop(0.4, '#485060');
        grad.addColorStop(0.5, '#ffffff');
        grad.addColorStop(0.75, '#b0b8c8');
        grad.addColorStop(1.0, '#303848');

        ctx.lineWidth = w * 0.28;
        ctx.strokeStyle = grad;

        ctx.beginPath();
        ctx.arc(0, 0, w * 0.35, 0, Math.PI * 2);
        ctx.stroke();

        // Center hub (core)
        ctx.fillStyle = this.colors.redLight;
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.12, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    // 2. Seeso (Arrowhead flight combatant)
    drawSeeso(ctx, x, y, w, h, angle, time) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);

        // Shadow
        ctx.fillStyle = this.colors.shadow;
        ctx.beginPath();
        ctx.moveTo(5, -h * 0.5 + 5);
        ctx.lineTo(-w * 0.5 + 5, h * 0.5 + 5);
        ctx.lineTo(0, h * 0.2 + 5);
        ctx.lineTo(w * 0.5 + 5, h * 0.5 + 5);
        ctx.closePath();
        ctx.fill();

        // Left Wing
        const leftGrad = this.createMetalGradient(ctx, -w * 0.5, -h * 0.5, 0, h * 0.2, 0, true);
        ctx.fillStyle = leftGrad;
        ctx.beginPath();
        ctx.moveTo(0, -h * 0.5);
        ctx.lineTo(-w * 0.5, h * 0.5);
        ctx.lineTo(0, h * 0.2);
        ctx.closePath();
        ctx.fill();

        // Right Wing
        const rightGrad = this.createMetalGradient(ctx, 0, -h * 0.5, w * 0.5, h * 0.2, 0, false);
        ctx.fillStyle = rightGrad;
        ctx.beginPath();
        ctx.moveTo(0, -h * 0.5);
        ctx.lineTo(w * 0.5, h * 0.5);
        ctx.lineTo(0, h * 0.2);
        ctx.closePath();
        ctx.fill();

        // Glowing center engine block
        const glowPulse = Math.sin(time * 30) > 0;
        ctx.fillStyle = glowPulse ? '#ffaa00' : '#bb4400';
        ctx.fillRect(-w * 0.1, h * 0.05, w * 0.2, h * 0.15);

        ctx.restore();
    }

    // 3. Papara (Metallic spherical dome installation)
    drawPapara(ctx, x, y, w, h) {
        ctx.save();
        ctx.translate(x, y);

        // Base plate (Dark steel)
        ctx.fillStyle = '#1c1f26';
        ctx.beginPath();
        ctx.ellipse(0, 3, w * 0.55, h * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();

        // Dome (Perfect off-center radial gradient creates standard 3D metallic sphere)
        const radialGrad = ctx.createRadialGradient(-w * 0.15, -h * 0.15, 2, 0, 0, w * 0.5);
        radialGrad.addColorStop(0.0, '#ffffff'); // bright shine
        radialGrad.addColorStop(0.3, '#d0d7e5'); // silver highlights
        radialGrad.addColorStop(0.7, '#636c7f'); // grey body
        radialGrad.addColorStop(0.95, '#1e222b'); // dark shadow edge
        radialGrad.addColorStop(1.0, '#0a0b0f');

        ctx.fillStyle = radialGrad;
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.5, 0, Math.PI * 2);
        ctx.fill();

        // Red panel seams (Xevious dome lights)
        ctx.strokeStyle = this.colors.redLight;
        ctx.lineWidth = 2;
        ctx.beginPath();
        // Small horizontal red line on top of the dome
        ctx.arc(0, 0, w * 0.2, 0.2, Math.PI - 0.2);
        ctx.stroke();

        ctx.restore();
    }

    // 4. Solmac (Octagonal scan radar station)
    drawSolmac(ctx, x, y, w, h, rotation) {
        ctx.save();
        ctx.translate(x, y);

        // Draw Octagon Base
        ctx.fillStyle = '#1a1c22';
        ctx.strokeStyle = this.colors.silverMid;
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const angle = (i * Math.PI) / 4;
            const px = Math.cos(angle) * w * 0.5;
            const py = Math.sin(angle) * h * 0.5;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Warning hash marks (yellow/black) on the outer bezel
        ctx.strokeStyle = this.colors.yellow;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.42, 0, Math.PI * 2);
        ctx.stroke();

        // Inner scanning panel (Metallic dish with rotation sweep indicator)
        const innerGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, w * 0.35);
        innerGrad.addColorStop(0, '#505868');
        innerGrad.addColorStop(1, '#202530');
        ctx.fillStyle = innerGrad;
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.35, 0, Math.PI * 2);
        ctx.fill();

        // Scanning beam/line - clean neon stroke
        ctx.strokeStyle = '#00f2fe';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(rotation) * w * 0.32, Math.sin(rotation) * h * 0.32);
        ctx.stroke();

        ctx.restore();
    }

    // Pre-renders the giant Boss base plate once to avoid creating gradients in the draw loop
    getBandoagenesissCanvas(ctx, size) {
        if (this.bossBaseCanvas && this.bossBaseCanvas.width === size) {
            return this.bossBaseCanvas;
        }

        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const bctx = canvas.getContext('2d');
        
        const w = size;
        const h = size;
        const cx = size / 2;
        const cy = size / 2;

        bctx.save();
        bctx.translate(cx, cy);

        // 1. Base Outer Octagon Plate
        bctx.fillStyle = '#1c202a';
        bctx.strokeStyle = '#0f1118';
        bctx.lineWidth = 4;
        bctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const angle = (i * Math.PI) / 4 + Math.PI/8;
            const px = Math.cos(angle) * w * 0.5;
            const py = Math.sin(angle) * h * 0.5;
            if (i === 0) bctx.moveTo(px, py);
            else bctx.lineTo(px, py);
        }
        bctx.closePath();
        bctx.fill();
        bctx.stroke();

        // 2. Render 8 Triangular metallic segments meeting towards the center to simulate solid 3D beveling
        for (let i = 0; i < 8; i++) {
            bctx.save();
            const angle1 = (i * Math.PI) / 4 + Math.PI/8;
            const angle2 = ((i + 1) * Math.PI) / 4 + Math.PI/8;
            
            const p1x = Math.cos(angle1) * w * 0.48;
            const p1y = Math.sin(angle1) * h * 0.48;
            const p2x = Math.cos(angle2) * w * 0.48;
            const p2y = Math.sin(angle2) * h * 0.48;

            // Define segment specific gradient based on sunlight from top-left
            const centerAngle = (angle1 + angle2) / 2;
            const isDark = centerAngle > Math.PI * 0.2 && centerAngle < Math.PI * 1.2;
            const segGrad = this.createMetalGradient(bctx, p1x, p1y, p2x, p2y, 0, isDark);
            
            bctx.fillStyle = segGrad;
            bctx.strokeStyle = '#2d3345';
            bctx.lineWidth = 1.5;

            bctx.beginPath();
            bctx.moveTo(0, 0);
            bctx.lineTo(p1x, p1y);
            bctx.lineTo(p2x, p2y);
            bctx.closePath();
            bctx.fill();
            bctx.stroke();
            bctx.restore();
        }

        // 3. Draw structural greebles/trenches (dark lines)
        bctx.strokeStyle = '#090a0f';
        bctx.lineWidth = 3;
        bctx.beginPath();
        bctx.arc(0, 0, w * 0.28, 0, Math.PI * 2);
        bctx.stroke();

        // 5. Giant central core protection shield plate
        bctx.save();
        bctx.fillStyle = '#181b22';
        bctx.strokeStyle = this.colors.silverMid;
        bctx.lineWidth = 2;
        bctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const angle = (i * Math.PI) / 4 + Math.PI/8;
            bctx.lineTo(Math.cos(angle) * w * 0.15, Math.sin(angle) * h * 0.15);
        }
        bctx.closePath();
        bctx.fill();
        bctx.stroke();
        bctx.restore();

        bctx.restore();

        this.bossBaseCanvas = canvas;
        return canvas;
    }

    // Giant Boss (Stage-Specific Custom Silhouettes, Shapes & 3D Shading)
    drawBandoagenesis(ctx, x, y, size, coreExposed, coreHealth, time, rotation = 0, scale = 1.0, hatches = [], rawStageTheme = 1, cleaveProgress = 0, playerX = null, playerY = null) {
        const stageThemeIndex = (((Number(rawStageTheme) || 1) - 1) % 10) + 1;
        ctx.save();
        ctx.translate(x, y);

        const w = size;
        const h = size;

        // Stage-specific themes & 3D lighting colors
        let hullDark = '#1c202a';
        let hullMid = '#586278';
        let hullLight = '#d0d8e8';
        let trimColor = '#ff3b30';
        let coreProtectedColor = 'rgba(0, 200, 255, ';
        let coreExposedColor = 'rgba(255, 30, 30, ';
        let bossName = 'BANDOAGENESIS';

        if (stageThemeIndex === 2) {
            // Stage 2: Thunder Citadel (Desert / Gold Sand Hexagon with dual angled turbines)
            hullDark = '#382808';
            hullMid = '#8a6e25';
            hullLight = '#f5d57a';
            trimColor = '#ff8800';
            coreProtectedColor = 'rgba(0, 240, 255, ';
            coreExposedColor = 'rgba(255, 110, 0, ';
            bossName = 'THUNDER CITADEL';
        } else if (stageThemeIndex === 3) {
            // Stage 3: Sub-Zero Dread (Snow / Angular Ice-Steel Stealth Diamond)
            hullDark = '#0e1e30';
            hullMid = '#2e5b88';
            hullLight = '#dff0fc';
            trimColor = '#00f2fe';
            coreProtectedColor = 'rgba(0, 160, 255, ';
            coreExposedColor = 'rgba(255, 255, 255, ';
            bossName = 'SUB-ZERO DREAD';
        } else if (stageThemeIndex === 4) {
            // Stage 4: Bio-Command Node (Jungle / Deep Emerald Organo-Metallic Node)
            hullDark = '#08200d';
            hullMid = '#1c5520';
            hullLight = '#5cd062';
            trimColor = '#39ff14';
            coreProtectedColor = 'rgba(190, 0, 255, ';
            coreExposedColor = 'rgba(57, 255, 20, ';
            bossName = 'BIO-COMMAND';
        } else if (stageThemeIndex === 5) {
            // Stage 5: Void Destroyer (Night / Dark Violet X-Wing Star Cruiser)
            hullDark = '#120524';
            hullMid = '#3d165c';
            hullLight = '#a255dd';
            trimColor = '#ff007f';
            coreProtectedColor = 'rgba(0, 242, 254, ';
            coreExposedColor = 'rgba(255, 0, 127, ';
            bossName = 'VOID DESTROYER';
        } else if (stageThemeIndex === 6) {
            // Stage 6: Volcanix Fortress (Magma / Basalt & Obsidian Caldera Fortress)
            hullDark = '#1e0a05';
            hullMid = '#4a1e12';
            hullLight = '#9e462b';
            trimColor = '#ff3300';
            coreProtectedColor = 'rgba(255, 180, 0, ';
            coreExposedColor = 'rgba(255, 30, 0, ';
            bossName = 'VOLCANIX';
        } else if (stageThemeIndex === 7) {
            // Stage 7: Poseidon Leviathan (Abyss / Deep Sea Manta-Wing Stealth Sub-Cruiser)
            hullDark = '#041624';
            hullMid = '#0d3c5e';
            hullLight = '#2ee5d0';
            trimColor = '#00ffff';
            coreProtectedColor = 'rgba(0, 255, 180, ';
            coreExposedColor = 'rgba(0, 140, 255, ';
            bossName = 'LEVIATHAN';
        } else if (stageThemeIndex === 8) {
            // Stage 8: Osiris Apex (Necropolis / Gilded 3-Tier Step Pyramid Fortress)
            hullDark = '#2b2410';
            hullMid = '#706028';
            hullLight = '#ffe070';
            trimColor = '#ffd700';
            coreProtectedColor = 'rgba(100, 220, 255, ';
            coreExposedColor = 'rgba(255, 60, 20, ';
            bossName = 'OSIRIS APEX';
        } else if (stageThemeIndex === 9) {
            // Stage 9: Strato Zephyr (Sky / Swept-Wing White & Cyan Cloud Sovereign)
            hullDark = '#202a3a';
            hullMid = '#60789a';
            hullLight = '#ffffff';
            trimColor = '#00e1ff';
            coreProtectedColor = 'rgba(255, 220, 0, ';
            coreExposedColor = 'rgba(0, 220, 255, ';
            bossName = 'STRATO ZEPHYR';
        } else if (stageThemeIndex === 10) {
            // Stage 10: XEVIOUS BIO-BRAIN (Gradius Stage 3 Style Giant Brain & Eyeball Organism)
            hullDark = '#250512';
            hullMid = '#6e1534';
            hullLight = '#d44368';
            trimColor = '#ff0055';
            coreProtectedColor = 'rgba(100, 255, 220, ';
            coreExposedColor = 'rgba(255, 20, 40, ';
            bossName = 'BIO-BRAIN CORE';
        }

        // 1. Realistic Directional Drop Shadow (Offset Down-Right)
        ctx.save();
        ctx.scale(scale, scale);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
        ctx.beginPath();
        if (stageThemeIndex === 3) {
            // Diamond Shadow
            ctx.moveTo(35, -h * 0.58 + 35);
            ctx.lineTo(w * 0.54 + 35, 35);
            ctx.lineTo(35, h * 0.48 + 35);
            ctx.lineTo(-w * 0.54 + 35, 35);
        } else if (stageThemeIndex === 5) {
            // X-Wing Star Shadow
            ctx.arc(35, 35, w * 0.58, 0, Math.PI * 2);
        } else if (stageThemeIndex === 7) {
            // Manta Wing Shadow
            ctx.ellipse(35, 35, w * 0.58, h * 0.38, 0, 0, Math.PI * 2);
        } else if (stageThemeIndex === 8) {
            // Pyramid Square Shadow
            ctx.rect(-w * 0.42 + 35, -h * 0.42 + 35, w * 0.84, h * 0.84);
        } else if (stageThemeIndex === 9) {
            // Swept Delta Wing Shadow
            ctx.moveTo(35, -h * 0.52 + 35);
            ctx.lineTo(w * 0.58 + 35, h * 0.4 + 35);
            ctx.lineTo(35, h * 0.2 + 35);
            ctx.lineTo(-w * 0.58 + 35, h * 0.4 + 35);
        } else if (stageThemeIndex === 10) {
            // Bio-Brain Organic Dual-Lobe Shadow
            ctx.ellipse(-w * 0.18 + 35, 35, w * 0.32, h * 0.42, -0.15, 0, Math.PI * 2);
            ctx.ellipse(w * 0.18 + 35, 35, w * 0.32, h * 0.42, 0.15, 0, Math.PI * 2);
        } else {
            ctx.arc(35, 35, w * 0.5, 0, Math.PI * 2);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // 2. Rotate and Scale Hull
        ctx.rotate(rotation);
        ctx.scale(scale, scale);

        // Helper for 3D Bevel Linear Gradients (Simulates sun light from top-left: -w*0.5, -h*0.5 to w*0.5, h*0.5)
        const makeFacetGrad = (x1, y1, x2, y2, isLit) => {
            const g = ctx.createLinearGradient(x1, y1, x2, y2);
            if (isLit) {
                g.addColorStop(0.0, hullLight);
                g.addColorStop(0.35, hullMid);
                g.addColorStop(1.0, hullDark);
            } else {
                g.addColorStop(0.0, hullMid);
                g.addColorStop(0.65, hullDark);
                g.addColorStop(1.0, '#05070a');
            }
            return g;
        };

        ctx.strokeStyle = '#07090f';
        ctx.lineWidth = 2.2;

        // Cleave Offset & 3D Tumbling Physics (When breaking apart as it crashes, armor blocks tumble on X/Y/Z axes)
        const cleaveDist = cleaveProgress * 38;

        // 3D Tumble Transformation Helper: Rotates armor blocks independently across unpredictable 3D axes
        const apply3DTumble = (ctx, sectorIndex, dist, maxDist, baseAngle = 0) => {
            if (cleaveProgress <= 0) return;
            const p = cleaveProgress;
            // Drift outward along trajectory with slight curve
            const drift = p * dist;
            ctx.translate(Math.cos(baseAngle) * drift, Math.sin(baseAngle) * drift);

            // Pseudo-random deterministic 3D tumble angles for this sector
            const seed = (sectorIndex * 1.6180339887);
            const rotZ = Math.sin(seed * 3.7 + p * 4.2) * p * 0.45;
            const rotX = Math.cos(seed * 2.3 + p * 3.8) * p * 1.25; // X-axis pitch (scaleY)
            const rotY = Math.sin(seed * 4.1 + p * 3.5) * p * 1.25; // Y-axis yaw (scaleX)

            ctx.rotate(rotZ);
            // 3D perspective distortion via cos(angle) scaling
            const scaleX = Math.cos(rotY);
            const scaleY = Math.cos(rotX);
            // Skew to simulate off-axis roll
            const skewX = Math.sin(rotX * 0.5) * Math.sin(rotY * 0.5) * 0.35;
            ctx.transform(scaleX, skewX, 0, scaleY, 0, 0);
        };

        // ── OVERFLOWING INTERNAL CORE ENERGY & FIRE BURSTING FROM CRACKS ──
        // Fade out in mid-crash (vanishes completely before crash is halfway through)
        if (cleaveProgress > 0.05 && cleaveProgress < 0.45) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            // Fade factor that vanishes smoothly as crash proceeds
            const fadeFactor = 1.0 - (cleaveProgress - 0.05) / 0.40;
            const fireP = Math.min(1.0, cleaveProgress * 1.5);
            const coreFireRad = w * (0.20 + fireP * 0.32);

            // 1. Surging violent plasma blast welling up from within the hull
            const fireGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, coreFireRad);
            fireGrad.addColorStop(0.0, `rgba(255, 255, 240, ${0.95 * fadeFactor})`);
            fireGrad.addColorStop(0.2, `rgba(255, 210, 40, ${0.85 * fadeFactor})`);
            fireGrad.addColorStop(0.55, `rgba(255, 80, 10, ${0.70 * fadeFactor})`);
            fireGrad.addColorStop(0.85, `rgba(220, 20, 0, ${0.40 * fadeFactor})`);
            fireGrad.addColorStop(1.0, 'rgba(160, 0, 0, 0)');
            ctx.fillStyle = fireGrad;
            ctx.beginPath();
            ctx.arc(0, 0, coreFireRad, 0, Math.PI * 2);
            ctx.fill();

            // 2. Fiery solar prominences / energy tendrils erupting outward between plates
            const flareCount = 10;
            for (let f = 0; f < flareCount; f++) {
                const flareAng = (f * Math.PI * 2) / flareCount + time * 1.8;
                const flareLen = coreFireRad * (1.1 + 0.35 * Math.sin(time * 6 + f * 1.7));
                ctx.fillStyle = (f % 2 === 0) ? `rgba(255, 200, 50, ${0.65 * fadeFactor})` : `rgba(255, 70, 10, ${0.55 * fadeFactor})`;
                ctx.beginPath();
                ctx.moveTo(Math.cos(flareAng - 0.15) * (coreFireRad * 0.3), Math.sin(flareAng - 0.15) * (coreFireRad * 0.3));
                ctx.quadraticCurveTo(
                    Math.cos(flareAng + 0.2) * (flareLen * 0.6), Math.sin(flareAng + 0.2) * (flareLen * 0.6),
                    Math.cos(flareAng) * flareLen, Math.sin(flareAng) * flareLen
                );
                ctx.quadraticCurveTo(
                    Math.cos(flareAng - 0.2) * (flareLen * 0.6), Math.sin(flareAng - 0.2) * (flareLen * 0.6),
                    Math.cos(flareAng + 0.15) * (coreFireRad * 0.3), Math.sin(flareAng + 0.15) * (coreFireRad * 0.3)
                );
                ctx.closePath();
                ctx.fill();
            }
            ctx.restore();
        }

        // ── 3D HULL RENDERING PER STAGE ──
        if (stageThemeIndex === 1) {
            // ── STAGE 1: BANDOAGENESIS (3D Beveled Octagon Fortress) ──
            const sides = 8;
            // Outer 8-facet beveled ring
            for (let i = 0; i < sides; i++) {
                const a1 = (i * Math.PI * 2) / sides - Math.PI / 8;
                const a2 = ((i + 1) * Math.PI * 2) / sides - Math.PI / 8;
                const midAngle = (a1 + a2) / 2;

                ctx.save();
                apply3DTumble(ctx, i, 38, 38, midAngle);

                const p1x = Math.cos(a1) * w * 0.5;
                const p1y = Math.sin(a1) * h * 0.5;
                const p2x = Math.cos(a2) * w * 0.5;
                const p2y = Math.sin(a2) * h * 0.5;
                const in1x = Math.cos(a1) * w * 0.32;
                const in1y = Math.sin(a1) * h * 0.32;
                const in2x = Math.cos(a2) * w * 0.32;
                const in2y = Math.sin(a2) * h * 0.32;

                // Facing top-left is illuminated
                const isLit = Math.cos(midAngle + Math.PI * 0.75) > 0;
                ctx.fillStyle = makeFacetGrad(p1x, p1y, in2x, in2y, isLit);

                ctx.beginPath();
                ctx.moveTo(p1x, p1y);
                ctx.lineTo(p2x, p2y);
                ctx.lineTo(in2x, in2y);
                ctx.lineTo(in1x, in1y);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();

                // Specular edge highlight on lit facets
                if (isLit) {
                    ctx.save();
                    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
                    ctx.lineWidth = 1.2;
                    ctx.beginPath();
                    ctx.moveTo(p1x, p1y);
                    ctx.lineTo(p2x, p2y);
                    ctx.stroke();
                    ctx.restore();
                }
                ctx.restore();
            }

            // Recessed Inner Armor Deck (Concentric Octagon)
            const deckGrad = ctx.createRadialGradient(-w * 0.1, -h * 0.1, 5, 0, 0, w * 0.32);
            deckGrad.addColorStop(0.0, hullMid);
            deckGrad.addColorStop(0.7, hullDark);
            deckGrad.addColorStop(1.0, '#0a0d14');
            ctx.fillStyle = deckGrad;
            ctx.beginPath();
            for (let i = 0; i < sides; i++) {
                const a = (i * Math.PI * 2) / sides - Math.PI / 8;
                const px = Math.cos(a) * w * 0.32;
                const py = Math.sin(a) * h * 0.32;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            // Beveled Inner Ring Trench
            ctx.strokeStyle = trimColor;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, w * 0.22, 0, Math.PI * 2);
            ctx.stroke();

        } else if (stageThemeIndex === 2) {
            // ── STAGE 2: THUNDER CITADEL (Hexagon with 6 Symmetrical Jet Turbine Pods) ──
            // Outer Turbine Pods with 3D cylindrical lighting - positioned at the hatch points
            for (let i = 0; i < hatches.length; i++) {
                const hInfo = hatches[i];
                if (!hInfo) continue;
                const ang = Math.atan2(hInfo.ly, hInfo.lx);
                ctx.save();
                const driftX = hInfo.lx + (cleaveDist > 0 ? Math.cos(ang) * cleaveDist : 0);
                const driftY = hInfo.ly + (cleaveDist > 0 ? Math.sin(ang) * cleaveDist : 0);
                ctx.translate(driftX, driftY);
                ctx.rotate(ang + Math.PI / 2);

                // Turbine housing cylinder
                const cylGrad = ctx.createLinearGradient(-18, 0, 18, 0);
                cylGrad.addColorStop(0.0, hullLight);
                cylGrad.addColorStop(0.4, hullMid);
                cylGrad.addColorStop(1.0, hullDark);
                ctx.fillStyle = cylGrad;
                ctx.fillRect(-18, -24, 36, 48);
                ctx.strokeRect(-18, -24, 36, 48);

                // Intake cowl
                ctx.fillStyle = hullLight;
                ctx.beginPath();
                ctx.arc(0, -18, 14, Math.PI, 0);
                ctx.fill();
                ctx.stroke();

                // Turbine core glow
                ctx.fillStyle = trimColor;
                ctx.beginPath();
                ctx.arc(0, 0, 8, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }

            // Hexagon Hull with 6-facet 3D Beveling
            for (let i = 0; i < 6; i++) {
                const a1 = i * Math.PI / 3;
                const a2 = (i + 1) * Math.PI / 3;
                const midAng = (a1 + a2) / 2;

                ctx.save();
                apply3DTumble(ctx, i + 10, 32, 32, midAng);

                const p1x = Math.cos(a1) * w * 0.38;
                const p1y = Math.sin(a1) * h * 0.38;
                const p2x = Math.cos(a2) * w * 0.38;
                const p2y = Math.sin(a2) * h * 0.38;
                const isLit = Math.cos(midAng + Math.PI * 0.75) > 0;
                ctx.fillStyle = makeFacetGrad(p1x, p1y, 0, 0, isLit);

                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(p1x, p1y);
                ctx.lineTo(p2x, p2y);
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                ctx.restore();
            }

            // Center raised citadel disk
            const diskGrad = ctx.createRadialGradient(-w * 0.05, -h * 0.05, 2, 0, 0, w * 0.18);
            diskGrad.addColorStop(0.0, hullLight);
            diskGrad.addColorStop(0.8, hullDark);
            ctx.fillStyle = diskGrad;
            ctx.beginPath();
            ctx.arc(0, 0, w * 0.18, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = trimColor;
            ctx.lineWidth = 2.5;
            ctx.stroke();

        } else if (stageThemeIndex === 3) {
            // ── STAGE 3: SUB-ZERO DREAD (Ice Blue Diamond Arrow Carrier) ──
            // Diamond Hull 4-Facet 3D Wedge Shading (Tumbles across 3D axes along 4 quadrant vectors)
            // Top-Left Facet (Bright)
            ctx.save();
            apply3DTumble(ctx, 21, 35, 35, -Math.PI * 0.75);
            ctx.fillStyle = makeFacetGrad(0, -h * 0.58, -w * 0.54, 0, true);
            ctx.beginPath();
            ctx.moveTo(0, -h * 0.58);
            ctx.lineTo(-w * 0.54, 0);
            ctx.lineTo(0, 0);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.restore();

            // Top-Right Facet (Mid)
            ctx.save();
            apply3DTumble(ctx, 22, 35, 35, -Math.PI * 0.25);
            ctx.fillStyle = makeFacetGrad(0, -h * 0.58, w * 0.54, 0, false);
            ctx.beginPath();
            ctx.moveTo(0, -h * 0.58);
            ctx.lineTo(w * 0.54, 0);
            ctx.lineTo(0, 0);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.restore();

            // Bottom-Left Facet (Mid-Dark)
            ctx.save();
            apply3DTumble(ctx, 23, 30, 30, Math.PI * 0.75);
            ctx.fillStyle = makeFacetGrad(-w * 0.54, 0, 0, h * 0.38, true);
            ctx.beginPath();
            ctx.moveTo(-w * 0.54, 0);
            ctx.lineTo(-w * 0.22, h * 0.42);
            ctx.lineTo(0, h * 0.24);
            ctx.lineTo(0, 0);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.restore();

            // Bottom-Right Facet (Deep Shadow)
            ctx.save();
            apply3DTumble(ctx, 24, 30, 30, Math.PI * 0.25);
            ctx.fillStyle = makeFacetGrad(w * 0.54, 0, 0, h * 0.38, false);
            ctx.beginPath();
            ctx.moveTo(w * 0.54, 0);
            ctx.lineTo(w * 0.22, h * 0.42);
            ctx.lineTo(0, h * 0.24);
            ctx.lineTo(0, 0);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.restore();

            // Ice-crystal swept fins
            const finDriftX = cleaveDist > 0 ? cleaveDist * 0.7 : 0;
            const finDriftY = cleaveDist > 0 ? -cleaveDist * 0.7 : 0;
            ctx.fillStyle = trimColor;
            ctx.beginPath();
            ctx.moveTo(-w * 0.54 - finDriftX, finDriftY); 
            ctx.lineTo(-w * 0.64 - finDriftX, -h * 0.16 + finDriftY); 
            ctx.lineTo(-w * 0.36 - finDriftX, -h * 0.26 + finDriftY); 
            ctx.closePath();
            ctx.moveTo(w * 0.54 + finDriftX, finDriftY);  
            ctx.lineTo(w * 0.64 + finDriftX, -h * 0.16 + finDriftY);  
            ctx.lineTo(w * 0.36 + finDriftX, -h * 0.26 + finDriftY);  
            ctx.closePath();
            ctx.fill(); ctx.stroke();

        } else if (stageThemeIndex === 4) {
            // ── STAGE 4: BIO-COMMAND (Emerald Organo-Metallic Node) ──
            // Bio-tendril conduit pipelines with 3D tube gradient directly connecting center to the 5 bio-pod hatches
            for (let i = 0; i < hatches.length; i++) {
                const hInfo = hatches[i];
                if (!hInfo) continue;
                const ang = Math.atan2(hInfo.ly, hInfo.lx);
                const driftX = hInfo.lx + (cleaveDist > 0 ? Math.cos(ang) * cleaveDist : 0);
                const driftY = hInfo.ly + (cleaveDist > 0 ? Math.sin(ang) * cleaveDist : 0);

                ctx.save();
                ctx.strokeStyle = '#08250f';
                ctx.lineWidth = 8;
                ctx.beginPath();
                ctx.moveTo(0, 0); ctx.lineTo(driftX, driftY);
                ctx.stroke();

                ctx.strokeStyle = trimColor;
                ctx.lineWidth = 3.5;
                ctx.beginPath();
                ctx.moveTo(0, 0); ctx.lineTo(driftX, driftY);
                ctx.stroke();
                ctx.restore();
            }

            // Bio-Pod Spheres with 3D Spherical Shading at each hatch's position (drifting outward)
            for (let i = 0; i < hatches.length; i++) {
                const hInfo = hatches[i];
                if (!hInfo) continue;
                const ang = Math.atan2(hInfo.ly, hInfo.lx);
                const driftX = hInfo.lx + (cleaveDist > 0 ? Math.cos(ang) * cleaveDist : 0);
                const driftY = hInfo.ly + (cleaveDist > 0 ? Math.sin(ang) * cleaveDist : 0);

                ctx.save();
                ctx.translate(driftX, driftY);
                const podGrad = ctx.createRadialGradient(-w * 0.03, -h * 0.03, 2, 0, 0, w * 0.12);
                podGrad.addColorStop(0.0, hullLight);
                podGrad.addColorStop(0.5, hullMid);
                podGrad.addColorStop(1.0, hullDark);
                ctx.fillStyle = podGrad;
                ctx.beginPath();
                ctx.arc(0, 0, w * 0.12, 0, Math.PI * 2);
                ctx.fill(); ctx.stroke();

                ctx.fillStyle = trimColor;
                ctx.beginPath();
                ctx.arc(0, 0, w * 0.045, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }

            // Central Bio-Core Dome (3D Sphere)
            const domeGrad = ctx.createRadialGradient(-w * 0.08, -h * 0.08, 4, 0, 0, w * 0.26);
            domeGrad.addColorStop(0.0, hullLight);
            domeGrad.addColorStop(0.6, hullMid);
            domeGrad.addColorStop(1.0, hullDark);
            ctx.fillStyle = domeGrad;
            ctx.beginPath();
            ctx.arc(0, 0, w * 0.26, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();

        } else if (stageThemeIndex === 5) {
            // ── STAGE 5: VOID DESTROYER (Violet X-Wing Star Fortress) ──
            // 4 Massive Diagonal 3D Beveled Wings (drifting outwards along diagonal pylons)
            for (let i = 0; i < 4; i++) {
                const ang = (i * Math.PI / 2) + Math.PI / 4;
                ctx.save();
                apply3DTumble(ctx, i + 30, 42, 42, ang);
                ctx.rotate(ang);

                // Upper wing bevel (lit)
                const wGradLit = ctx.createLinearGradient(0, -16, w * 0.62, 0);
                wGradLit.addColorStop(0.0, hullLight);
                wGradLit.addColorStop(0.6, hullMid);
                wGradLit.addColorStop(1.0, hullDark);
                ctx.fillStyle = wGradLit;
                ctx.beginPath();
                ctx.moveTo(0, -16);
                ctx.lineTo(w * 0.58, -6);
                ctx.lineTo(w * 0.62, 0);
                ctx.lineTo(0, 0);
                ctx.closePath();
                ctx.fill(); ctx.stroke();

                // Lower wing bevel (shadow)
                const wGradShad = ctx.createLinearGradient(0, 16, w * 0.62, 0);
                wGradShad.addColorStop(0.0, hullDark);
                wGradShad.addColorStop(0.7, '#08020f');
                ctx.fillStyle = wGradShad;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(w * 0.62, 0);
                ctx.lineTo(w * 0.58, 6);
                ctx.lineTo(0, 16);
                ctx.closePath();
                ctx.fill(); ctx.stroke();

                // Wingtip crystal
                ctx.fillStyle = trimColor;
                ctx.beginPath();
                ctx.arc(w * 0.52, 0, 7, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }

            // Central Dark Star Armored Citadel
            const coreDiscGrad = ctx.createRadialGradient(-w * 0.08, -h * 0.08, 4, 0, 0, w * 0.26);
            coreDiscGrad.addColorStop(0.0, hullLight);
            coreDiscGrad.addColorStop(0.7, hullDark);
            coreDiscGrad.addColorStop(1.0, '#0a0212');
            ctx.fillStyle = coreDiscGrad;
            ctx.beginPath();
            ctx.arc(0, 0, w * 0.26, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = trimColor;
            ctx.lineWidth = 3;
            ctx.stroke();

        } else if (stageThemeIndex === 6) {
            // ── STAGE 6: VOLCANIX (Basalt & Obsidian Magma Fortress) ──
            // Heavy jagged basalt outer armor plates (Hexagonal volcanic crag - drifts slightly outward)
            const pts = 6;
            for (let i = 0; i < pts; i++) {
                const a1 = i * Math.PI / 3;
                const a2 = (i + 1) * Math.PI / 3;
                const midAng = (a1 + a2) / 2;
                ctx.save();
                apply3DTumble(ctx, i + 40, 35, 35, midAng);

                const rOuter = (i % 2 === 0) ? w * 0.52 : w * 0.44;
                const rNext = ((i + 1) % 2 === 0) ? w * 0.52 : w * 0.44;
                const p1x = Math.cos(a1) * rOuter;
                const p1y = Math.sin(a1) * rOuter;
                const p2x = Math.cos(a2) * rNext;
                const p2y = Math.sin(a2) * rNext;

                const isLit = Math.cos(midAng + Math.PI * 0.75) > 0;
                ctx.fillStyle = makeFacetGrad(p1x, p1y, 0, 0, isLit);
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(p1x, p1y);
                ctx.lineTo(p2x, p2y);
                ctx.closePath();
                ctx.fill(); ctx.stroke();
                ctx.restore();
            }

            // Glowing magma cooling vents (Red / Orange fissures)
            ctx.strokeStyle = trimColor;
            ctx.lineWidth = 4;
            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
                const ang = i * Math.PI / 3;
                ctx.moveTo(Math.cos(ang) * w * 0.18, Math.sin(ang) * h * 0.18);
                ctx.lineTo(Math.cos(ang) * w * 0.42, Math.sin(ang) * h * 0.42);
            }
            ctx.stroke();

            // Central obsidian caldera ring
            const calderaGrad = ctx.createRadialGradient(-w * 0.05, -h * 0.05, 3, 0, 0, w * 0.22);
            calderaGrad.addColorStop(0.0, '#4a1e12');
            calderaGrad.addColorStop(0.7, '#150603');
            calderaGrad.addColorStop(1.0, '#ff3300');
            ctx.fillStyle = calderaGrad;
            ctx.beginPath();
            ctx.arc(0, 0, w * 0.22, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();

        } else if (stageThemeIndex === 7) {
            // ── STAGE 7: POSEIDON LEVIATHAN (Manta-Wing Deep Sea Abyssal Cruiser) ──
            // Sleek curved organic manta wings with 3D gradient
            const mantaGrad = ctx.createRadialGradient(-w * 0.1, -h * 0.2, 10, 0, 0, w * 0.58);
            mantaGrad.addColorStop(0.0, hullLight);
            mantaGrad.addColorStop(0.5, hullMid);
            mantaGrad.addColorStop(1.0, hullDark);
            ctx.fillStyle = mantaGrad;

            ctx.beginPath();
            ctx.moveTo(0, -h * 0.55); // Streamlined nose
            ctx.bezierCurveTo(w * 0.25, -h * 0.45, w * 0.6, -h * 0.1, w * 0.58 + cleaveDist, h * 0.22); // Right wing tip drifts right
            ctx.bezierCurveTo(w * 0.35, h * 0.15, w * 0.18, h * 0.35, w * 0.08, h * 0.52); // Right tail
            ctx.lineTo(-w * 0.08, h * 0.52); // Center tail cleft
            ctx.bezierCurveTo(-w * 0.18, h * 0.35, -w * 0.35, h * 0.15, -w * 0.58 - cleaveDist, h * 0.22); // Left wing tip drifts left
            ctx.bezierCurveTo(-w * 0.6, -h * 0.1, -w * 0.25, -h * 0.45, 0, -h * 0.55); // Left flank to nose
            ctx.closePath();
            ctx.fill(); ctx.stroke();

            // Bioluminescent gill lines
            ctx.strokeStyle = trimColor;
            ctx.lineWidth = 2.5;
            for (let g = 0; g < 3; g++) {
                const offY = -h * 0.2 + g * 22;
                ctx.beginPath();
                ctx.moveTo(-w * 0.32, offY);
                ctx.quadraticCurveTo(0, offY + 12, w * 0.32, offY);
                ctx.stroke();
            }

            // Central abyssal eye socket
            ctx.fillStyle = hullDark;
            ctx.beginPath();
            ctx.ellipse(0, 0, w * 0.2, h * 0.14, 0, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();

        } else if (stageThemeIndex === 8) {
            // ── STAGE 8: OSIRIS APEX (3-Tier Gilded Step Pyramid Fortress) ──
            // Tier 1 (Base Step - 4 beveled facets, drifting outward along 4 corners)
            const r1 = w * 0.44;
            const r2 = w * 0.30;
            const r3 = w * 0.18;

            const drawSquareFacet = (outerR, innerR, colorLit, colorDark) => {
                const corners = [
                    { x: -outerR, y: -outerR }, { x: outerR, y: -outerR },
                    { x: outerR, y: outerR },   { x: -outerR, y: outerR }
                ];
                const inner = [
                    { x: -innerR, y: -innerR }, { x: innerR, y: -innerR },
                    { x: innerR, y: innerR },   { x: -innerR, y: innerR }
                ];
                for (let i = 0; i < 4; i++) {
                    const next = (i + 1) % 4;
                    const cX = (corners[i].x + corners[next].x) / 2;
                    const cY = (corners[i].y + corners[next].y) / 2;
                    const distLen = Math.sqrt(cX * cX + cY * cY) || 1;

                    ctx.save();
                    apply3DTumble(ctx, i + 50, 34, 34, Math.atan2(cY, cX));
                    ctx.fillStyle = (i === 0 || i === 3) ? colorLit : colorDark;
                    ctx.beginPath();
                    ctx.moveTo(corners[i].x, corners[i].y);
                    ctx.lineTo(corners[next].x, corners[next].y);
                    ctx.lineTo(inner[next].x, inner[next].y);
                    ctx.lineTo(inner[i].x, inner[i].y);
                    ctx.closePath();
                    ctx.fill(); ctx.stroke();
                    ctx.restore();
                }
            };

            // Tier 1 (Dark sandstone & gold trim)
            drawSquareFacet(r1, r2, hullMid, hullDark);
            // Tier 2 (Polished gold step)
            drawSquareFacet(r2, r3, hullLight, hullMid);

            // Tier 3: Golden Apex Capstone (Pyramidion)
            const apexGrad = ctx.createLinearGradient(-r3, -r3, r3, r3);
            apexGrad.addColorStop(0.0, '#fff5a0');
            apexGrad.addColorStop(0.5, '#ffd700');
            apexGrad.addColorStop(1.0, '#8c7010');
            ctx.fillStyle = apexGrad;
            ctx.fillRect(-r3, -r3, r3 * 2, r3 * 2);
            ctx.strokeRect(-r3, -r3, r3 * 2, r3 * 2);

            // Eye of Ra golden bezel
            ctx.strokeStyle = trimColor;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, w * 0.12, 0, Math.PI * 2);
            ctx.stroke();

        } else if (stageThemeIndex === 9) {
            // ── STAGE 9: STRATO ZEPHYR (Swept-Wing White & Cyan Cloud Sovereign) ──
            // Aerodynamic Supersonic Delta Hull - left and right wings split and drift apart
            // Left Wing (Lit specular reflection, tumbling left)
            ctx.save();
            apply3DTumble(ctx, 61, 38, 38, Math.PI);
            const deltaLit = ctx.createLinearGradient(-w * 0.55, 0, 0, 0);
            deltaLit.addColorStop(0.0, '#e8f4fc');
            deltaLit.addColorStop(0.5, hullLight);
            deltaLit.addColorStop(1.0, hullMid);
            ctx.fillStyle = deltaLit;
            ctx.beginPath();
            ctx.moveTo(0, -h * 0.54);
            ctx.lineTo(-w * 0.56, h * 0.36);
            ctx.lineTo(-w * 0.18, h * 0.22);
            ctx.lineTo(0, h * 0.3);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.restore();

            // Right Wing (Shadowed underside, tumbling right)
            ctx.save();
            apply3DTumble(ctx, 62, 38, 38, 0);
            const deltaShad = ctx.createLinearGradient(0, 0, w * 0.55, 0);
            deltaShad.addColorStop(0.0, hullMid);
            deltaShad.addColorStop(0.6, hullDark);
            deltaShad.addColorStop(1.0, '#101622');
            ctx.fillStyle = deltaShad;
            ctx.beginPath();
            ctx.moveTo(0, -h * 0.54);
            ctx.lineTo(w * 0.56, h * 0.36);
            ctx.lineTo(w * 0.18, h * 0.22);
            ctx.lineTo(0, h * 0.3);
            ctx.closePath();
            ctx.fill(); ctx.stroke();
            ctx.restore();

            // Forward Wing Canards
            ctx.fillStyle = trimColor;
            ctx.beginPath();
            ctx.moveTo(0, -h * 0.42);
            ctx.lineTo(-w * 0.32 - cleaveDist * 0.5, -h * 0.18);
            ctx.lineTo(0, -h * 0.22);
            ctx.lineTo(w * 0.32 + cleaveDist * 0.5, -h * 0.18);
            ctx.closePath();
            ctx.fill(); ctx.stroke();

            // Central Aero Fuselage Dome
            const aeroGrad = ctx.createLinearGradient(-w * 0.1, 0, w * 0.1, 0);
            aeroGrad.addColorStop(0.0, '#ffffff');
            aeroGrad.addColorStop(0.5, '#b0c4de');
            aeroGrad.addColorStop(1.0, '#304258');
            ctx.fillStyle = aeroGrad;
            ctx.beginPath();
            ctx.ellipse(0, 0, w * 0.14, h * 0.24, 0, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();

        } else if (stageThemeIndex === 10) {
            // ── STAGE 10: XEVIOUS BIO-BRAIN (Gradius Stage 3 Style Giant Bio-Brain & Eye Boss) ──
            // Organic biological pulsating cerebrum with realistic convulsions, sulci, and giant ocular cavity
            const bioPulse = Math.sin(time * 8) * 0.04;
            const rBase = w * 0.48 * (1.0 + bioPulse);

            // Left & Right Cerebral Hemispheres (When cleaving, they fracture and tumble separately)
            // Left Hemisphere
            ctx.save();
            apply3DTumble(ctx, 101, 40, 40, Math.PI);
            const leftBrainGrad = ctx.createRadialGradient(-w * 0.2, -h * 0.1, 10, -w * 0.15, 0, w * 0.38);
            leftBrainGrad.addColorStop(0.0, '#ff7399');
            leftBrainGrad.addColorStop(0.4, '#b52355');
            leftBrainGrad.addColorStop(0.85, '#5c0c28');
            leftBrainGrad.addColorStop(1.0, '#260410');
            ctx.fillStyle = leftBrainGrad;
            ctx.strokeStyle = '#18020a';
            ctx.lineWidth = 3.0;

            ctx.beginPath();
            ctx.moveTo(-4, -h * 0.44);
            ctx.bezierCurveTo(-w * 0.28, -h * 0.52, -w * 0.52, -h * 0.32, -w * 0.52, -h * 0.05);
            ctx.bezierCurveTo(-w * 0.54, h * 0.22, -w * 0.34, h * 0.48, -w * 0.14, h * 0.48);
            ctx.bezierCurveTo(-w * 0.04, h * 0.48, -4, h * 0.32, -4, 0);
            ctx.closePath();
            ctx.fill(); ctx.stroke();

            // Left Cerebral Sulci (Brain Folds & Convolutions)
            ctx.strokeStyle = '#3e0618';
            ctx.lineWidth = 2.4;
            const sulciLeft = [
                [[-w * 0.12, -h * 0.38], [-w * 0.26, -h * 0.32], [-w * 0.35, -h * 0.22]],
                [[-w * 0.18, -h * 0.20], [-w * 0.38, -h * 0.14], [-w * 0.44, 0]],
                [[-w * 0.16, -h * 0.04], [-w * 0.36, h * 0.06], [-w * 0.42, h * 0.20]],
                [[-w * 0.12, h * 0.14], [-w * 0.28, h * 0.25], [-w * 0.32, h * 0.38]]
            ];
            sulciLeft.forEach(pts => {
                ctx.beginPath();
                ctx.moveTo(pts[0][0], pts[0][1]);
                ctx.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
                ctx.stroke();
            });

            // Glistening organic bio-highlight veins on left lobe
            ctx.strokeStyle = 'rgba(255, 170, 200, 0.45)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(-w * 0.22, -h * 0.36);
            ctx.quadraticCurveTo(-w * 0.38, -h * 0.24, -w * 0.45, -h * 0.05);
            ctx.stroke();
            ctx.restore();

            // Right Hemisphere
            ctx.save();
            apply3DTumble(ctx, 102, 40, 40, 0);
            const rightBrainGrad = ctx.createRadialGradient(w * 0.2, -h * 0.1, 10, w * 0.15, 0, w * 0.38);
            rightBrainGrad.addColorStop(0.0, '#ff7399');
            rightBrainGrad.addColorStop(0.4, '#b52355');
            rightBrainGrad.addColorStop(0.85, '#5c0c28');
            rightBrainGrad.addColorStop(1.0, '#260410');
            ctx.fillStyle = rightBrainGrad;
            ctx.strokeStyle = '#18020a';
            ctx.lineWidth = 3.0;

            ctx.beginPath();
            ctx.moveTo(4, -h * 0.44);
            ctx.bezierCurveTo(w * 0.28, -h * 0.52, w * 0.52, -h * 0.32, w * 0.52, -h * 0.05);
            ctx.bezierCurveTo(w * 0.54, h * 0.22, w * 0.34, h * 0.48, w * 0.14, h * 0.48);
            ctx.bezierCurveTo(w * 0.04, h * 0.48, 4, h * 0.32, 4, 0);
            ctx.closePath();
            ctx.fill(); ctx.stroke();

            // Right Cerebral Sulci (Brain Folds & Convolutions)
            ctx.strokeStyle = '#3e0618';
            ctx.lineWidth = 2.4;
            const sulciRight = [
                [[w * 0.12, -h * 0.38], [w * 0.26, -h * 0.32], [w * 0.35, -h * 0.22]],
                [[w * 0.18, -h * 0.20], [w * 0.38, -h * 0.14], [w * 0.44, 0]],
                [[w * 0.16, -h * 0.04], [w * 0.36, h * 0.06], [w * 0.42, h * 0.20]],
                [[w * 0.12, h * 0.14], [w * 0.28, h * 0.25], [w * 0.32, h * 0.38]]
            ];
            sulciRight.forEach(pts => {
                ctx.beginPath();
                ctx.moveTo(pts[0][0], pts[0][1]);
                ctx.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
                ctx.stroke();
            });

            // Glistening highlight veins on right lobe
            ctx.strokeStyle = 'rgba(255, 170, 200, 0.45)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(w * 0.22, -h * 0.36);
            ctx.quadraticCurveTo(w * 0.38, -h * 0.24, w * 0.45, -h * 0.05);
            ctx.stroke();
            ctx.restore();

            // Central Longitudinal Fissure (Deep pulsating crevice between brain lobes)
            ctx.strokeStyle = '#1a0108';
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.moveTo(0, -h * 0.44);
            ctx.lineTo(0, -h * 0.22);
            ctx.moveTo(0, h * 0.22);
            ctx.lineTo(0, h * 0.48);
            ctx.stroke();

            // Ocular Fleshy Orbit / Socket Ring surrounding the central eye
            const socketGrad = ctx.createRadialGradient(0, 0, w * 0.18, 0, 0, w * 0.26);
            socketGrad.addColorStop(0.0, '#380415');
            socketGrad.addColorStop(0.5, '#7a1435');
            socketGrad.addColorStop(1.0, '#24030d');
            ctx.fillStyle = socketGrad;
            ctx.beginPath();
            ctx.arc(0, 0, w * 0.26, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#180108';
            ctx.lineWidth = 3;
            ctx.stroke();

            // Radial optic nerve anchors binding the ocular socket
            ctx.strokeStyle = 'rgba(255, 60, 100, 0.6)';
            ctx.lineWidth = 2.0;
            for (let i = 0; i < 8; i++) {
                const nAng = (i * Math.PI) / 4;
                ctx.beginPath();
                ctx.moveTo(Math.cos(nAng) * w * 0.20, Math.sin(nAng) * w * 0.20);
                ctx.lineTo(Math.cos(nAng) * w * 0.26, Math.sin(nAng) * w * 0.26);
                ctx.stroke();
            }
        }

        // 3. Draw Gun hatches with 3D Beveled Turret Rings (or Bio-Nerve Pods for Stage 10)
        const hatchRadius = w * 0.058;
        for (let i = 0; i < hatches.length; i++) {
            const hInfo = hatches[i];
            if (!hInfo) continue;

            ctx.save();
            ctx.translate(hInfo.lx, hInfo.ly);

            if (stageThemeIndex === 10) {
                // ── STAGE 10: ORGANIC BIO-EYELET / NERVE PUSTULE PODS ──
                if (!hInfo.destroyed) {
                    // Pulsating fleshy socket
                    const podGrad = ctx.createRadialGradient(-3, -3, 2, 0, 0, hatchRadius);
                    podGrad.addColorStop(0.0, '#ff99b0');
                    podGrad.addColorStop(0.45, '#c42055');
                    podGrad.addColorStop(1.0, '#360515');
                    ctx.fillStyle = podGrad;
                    ctx.strokeStyle = '#1a0208';
                    ctx.lineWidth = 2.0;
                    ctx.beginPath();
                    ctx.arc(0, 0, hatchRadius, 0, Math.PI * 2);
                    ctx.fill(); ctx.stroke();

                    // Mini eyeball lens / targeting pupil
                    ctx.fillStyle = '#ffffff';
                    ctx.beginPath();
                    ctx.arc(0, 0, hatchRadius * 0.55, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#ff0033';
                    ctx.beginPath();
                    ctx.arc(0, 0, hatchRadius * 0.35, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#100004';
                    ctx.beginPath();
                    ctx.arc(0, 0, hatchRadius * 0.18, 0, Math.PI * 2);
                    ctx.fill();
                } else {
                    // Ruptured bio-pod with oozing wound
                    ctx.fillStyle = '#20020a';
                    ctx.strokeStyle = '#5a0a1e';
                    ctx.lineWidth = 2.2;
                    ctx.beginPath();
                    ctx.arc(0, 0, hatchRadius * 0.85, 0, Math.PI * 2);
                    ctx.fill(); ctx.stroke();
                    // Crimson torn flesh slit
                    ctx.strokeStyle = '#990022';
                    ctx.lineWidth = 2.0;
                    ctx.beginPath();
                    ctx.moveTo(-hatchRadius * 0.5, 0);
                    ctx.lineTo(hatchRadius * 0.5, 0);
                    ctx.stroke();
                }
            } else {
                if (!hInfo.destroyed) {
                    // 3D Outer Turret Bezel (Top-left lit gradient)
                    const tGrad = ctx.createLinearGradient(-hatchRadius, -hatchRadius, hatchRadius, hatchRadius);
                    tGrad.addColorStop(0.0, '#f0f3fa');
                    tGrad.addColorStop(0.4, '#80899e');
                    tGrad.addColorStop(1.0, '#1a1d26');
                    ctx.fillStyle = tGrad;
                    ctx.strokeStyle = '#0a0c10';
                    ctx.lineWidth = 1.8;
                    ctx.beginPath();
                    ctx.arc(0, 0, hatchRadius, 0, Math.PI * 2);
                    ctx.fill(); ctx.stroke();

                    // Recessed Gun Well (Dark)
                    ctx.fillStyle = '#080a0f';
                    ctx.beginPath();
                    ctx.arc(0, 0, hatchRadius * 0.62, 0, Math.PI * 2);
                    ctx.fill();

                    // Turret targeting optics / LED indicator
                    ctx.fillStyle = trimColor;
                    ctx.beginPath();
                    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
                    ctx.fill();
                } else {
                    // Destroyed hatch: cratered ruins with scorch marks
                    ctx.fillStyle = '#090a0f';
                    ctx.strokeStyle = '#2b2d38';
                    ctx.lineWidth = 2.4;
                    ctx.beginPath();
                    ctx.arc(0, 0, hatchRadius * 0.9, 0, Math.PI * 2);
                    ctx.fill(); ctx.stroke();

                    // Scorch cross
                    ctx.strokeStyle = '#15151c';
                    ctx.lineWidth = 1.5;
                    ctx.beginPath();
                    ctx.moveTo(-hatchRadius * 0.5, -hatchRadius * 0.5);
                    ctx.lineTo(hatchRadius * 0.5, hatchRadius * 0.5);
                    ctx.moveTo(hatchRadius * 0.5, -hatchRadius * 0.5);
                    ctx.lineTo(-hatchRadius * 0.5, hatchRadius * 0.5);
                    ctx.stroke();
                }
            }
            ctx.restore();
        }

        // 4. Central Power Core / Giant Gradius Bio-Eyeball
        ctx.save();
        const pulse = 0.5 + 0.5 * Math.sin(time * 25);

        if (stageThemeIndex === 10) {
            // ── STAGE 10: GRADIUS STAGE 3 GIANT BIO-EYEBALL CORE ──
            const eyeRad = w * 0.18;

            if (coreHealth <= 0) {
                // ── COMPLETELY RUPTURED HOLLOW BLOODY SOCKET WITH TORN LONG NERVE STUMPS & OOZING BLOOD ──
                const voidGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, eyeRad * 1.15);
                voidGrad.addColorStop(0.0, '#0a0003');
                voidGrad.addColorStop(0.6, '#28000c');
                voidGrad.addColorStop(1.0, '#660a22');
                ctx.fillStyle = voidGrad;
                ctx.beginPath();
                ctx.arc(0, 0, eyeRad * 1.05, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#3d0010';
                ctx.lineWidth = 5;
                ctx.stroke();

                // Torn ragged nerve fiber stumps - significantly thicker, longer & writhing outwards
                for (let n = 0; n < 14; n++) {
                    const ang = (n * Math.PI * 2) / 14 + 0.15;
                    const stumpLen = eyeRad * (0.8 + 0.45 * Math.sin(time * 8 + n * 1.9));
                    const wiggle = Math.sin(time * 12 + n * 2.3) * (eyeRad * 0.35);
                    ctx.strokeStyle = (n % 2 === 0) ? '#d50000' : '#880e4f';
                    ctx.lineWidth = (n % 3 === 0) ? 6.5 : 4.2;
                    ctx.lineCap = 'round';
                    ctx.beginPath();
                    ctx.moveTo(Math.cos(ang) * (eyeRad * 0.85), Math.sin(ang) * (eyeRad * 0.85));
                    ctx.quadraticCurveTo(
                        Math.cos(ang + 0.4) * (eyeRad * 1.1) + wiggle, Math.sin(ang + 0.4) * (eyeRad * 1.1) + wiggle,
                        Math.cos(ang) * (eyeRad * 0.85 + stumpLen), Math.sin(ang) * (eyeRad * 0.85 + stumpLen)
                    );
                    ctx.stroke();

                    // Bulging viscous bloody nodules along nerve stumps
                    ctx.fillStyle = '#ff1744';
                    ctx.beginPath();
                    ctx.arc(Math.cos(ang) * (eyeRad * 0.85 + stumpLen * 0.6), Math.sin(ang) * (eyeRad * 0.85 + stumpLen * 0.6), 3.5, 0, Math.PI * 2);
                    ctx.fill();
                }

                // Dripping viscera & overflowing blood pooling around the hollow cavity
                ctx.fillStyle = 'rgba(183, 28, 28, 0.9)';
                for (let d = 0; d < 10; d++) {
                    const dAng = (d * Math.PI * 2) / 10 + Math.PI / 10;
                    const dDist = eyeRad * (0.95 + 0.25 * Math.sin(time * 14 + d * 1.7));
                    ctx.beginPath();
                    ctx.arc(Math.cos(dAng) * dDist, Math.sin(dAng) * dDist, 6 + 3.5 * Math.sin(d * 1.5), 0, Math.PI * 2);
                    ctx.fill();
                }
            } else {
                // Sclera (Eyeball globe with 3D spherical shading)
                const scleraGrad = ctx.createRadialGradient(-eyeRad * 0.25, -eyeRad * 0.25, 4, 0, 0, eyeRad);
                scleraGrad.addColorStop(0.0, '#ffffff');
                scleraGrad.addColorStop(0.55, '#f4e6e6');
                scleraGrad.addColorStop(0.85, '#d69fa8');
                scleraGrad.addColorStop(1.0, '#661426');
                ctx.fillStyle = scleraGrad;
                ctx.beginPath();
                ctx.arc(0, 0, eyeRad, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = '#22040b';
                ctx.lineWidth = 2.5;
                ctx.stroke();

                // Bloodshot Veins (Arterioles radiating through sclera)
                ctx.strokeStyle = 'rgba(200, 20, 40, 0.75)';
                ctx.lineWidth = 1.4;
                const vAngles = [0.3, 0.9, 1.8, 2.5, 3.4, 4.2, 5.0, 5.8];
                vAngles.forEach(va => {
                    ctx.beginPath();
                    ctx.moveTo(Math.cos(va) * eyeRad * 0.5, Math.sin(va) * eyeRad * 0.5);
                    ctx.quadraticCurveTo(
                        Math.cos(va + 0.2) * eyeRad * 0.75, Math.sin(va + 0.2) * eyeRad * 0.75,
                        Math.cos(va - 0.1) * (eyeRad * 0.95), Math.sin(va - 0.1) * (eyeRad * 0.95)
                    );
                    ctx.stroke();
                });

                // Calculate Pupil & Iris offset tracking the player!
                let lookOffsetX = 0;
                let lookOffsetY = 0;
                if (playerX !== null && playerY !== null) {
                    const worldAngle = Math.atan2(playerY - y, playerX - x);
                    const localAngle = worldAngle - rotation;
                    const maxLookDist = eyeRad * 0.32;
                    lookOffsetX = Math.cos(localAngle) * maxLookDist;
                    lookOffsetY = Math.sin(localAngle) * maxLookDist;
                }

                // Iris (Deep crimson bio-ring with pulsating striated fibers, tracks player)
                const irisRad = eyeRad * 0.62;
                const irisGrad = ctx.createRadialGradient(lookOffsetX, lookOffsetY, 2, lookOffsetX, lookOffsetY, irisRad);
                irisGrad.addColorStop(0.0, '#ff1a35');
                irisGrad.addColorStop(0.5, '#b30018');
                irisGrad.addColorStop(0.85, '#5e000d');
                irisGrad.addColorStop(1.0, '#220005');
                ctx.fillStyle = irisGrad;
                ctx.beginPath();
                ctx.arc(lookOffsetX, lookOffsetY, irisRad, 0, Math.PI * 2);
                ctx.fill();

                // Pupil (Black abyss tracking player, dilates when exposed)
                const pupilRad = coreExposed ? (irisRad * (0.45 + pulse * 0.12)) : (irisRad * 0.32);
                ctx.fillStyle = '#080002';
                ctx.beginPath();
                ctx.ellipse(lookOffsetX, lookOffsetY, pupilRad, pupilRad * 1.15, 0, 0, Math.PI * 2);
                ctx.fill();

                // Cornea Specular Gloss Reflection (Fixed gloss on spherical surface)
                ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
                ctx.beginPath();
                ctx.ellipse(-eyeRad * 0.35, -eyeRad * 0.35, eyeRad * 0.22, eyeRad * 0.12, -Math.PI / 4, 0, Math.PI * 2);
                ctx.fill();

                // Secondary small specular twinkle on pupil
                ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
                ctx.beginPath();
                ctx.arc(lookOffsetX - pupilRad * 0.35, lookOffsetY - pupilRad * 0.35, 2.5, 0, Math.PI * 2);
                ctx.fill();

                if (!coreExposed) {
                    // Protected State: Translucent, iridescent bio-membrane shield stretched across the eye
                    const memGrad = ctx.createRadialGradient(0, 0, eyeRad * 0.2, 0, 0, eyeRad * 1.05);
                    memGrad.addColorStop(0.0, 'rgba(100, 255, 220, 0.45)');
                    memGrad.addColorStop(0.7, 'rgba(0, 200, 180, 0.35)');
                    memGrad.addColorStop(1.0, 'rgba(0, 120, 120, 0.75)');
                    ctx.fillStyle = memGrad;
                    ctx.beginPath();
                    ctx.arc(0, 0, eyeRad * 1.02, 0, Math.PI * 2);
                    ctx.fill();

                    // Membrane organic hexagon mesh
                    ctx.strokeStyle = 'rgba(160, 255, 240, 0.6)';
                    ctx.lineWidth = 1.5;
                    ctx.stroke();
                } else {
                    // Exposed State: Bloodshot rage! Rapidly pulsating crimson aura
                    ctx.save();
                    ctx.globalCompositeOperation = 'lighter';
                    const rageGrad = ctx.createRadialGradient(0, 0, eyeRad * 0.4, 0, 0, eyeRad * 1.35);
                    rageGrad.addColorStop(0.0, 'rgba(255, 30, 60, 0.0)');
                    rageGrad.addColorStop(0.6, `rgba(255, 40, 70, ${0.4 + pulse * 0.3})`);
                    rageGrad.addColorStop(1.0, 'rgba(255, 0, 30, 0.0)');
                    ctx.fillStyle = rageGrad;
                    ctx.beginPath();
                    ctx.arc(0, 0, eyeRad * 1.35, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.restore();
                }
            }
        } else {
            // ── STAGES 1-9: STANDARD MECHANICAL SHIELDED POWER CORES ──
            if (coreHealth <= 0) {
                // Extinguished / Destroyed Core Hole
                ctx.fillStyle = '#05070a';
                ctx.beginPath();
                ctx.arc(0, 0, w * 0.11, 0, Math.PI * 2);
                ctx.fill();
            } else if (coreExposed) {
                // Exposed Core: Intense glowing reactor (Critical Red/Orange)
                const expCore = ctx.createRadialGradient(0, 0, 2, 0, 0, w * 0.15);
                expCore.addColorStop(0.0, '#ffffff');
                expCore.addColorStop(0.3, `${coreExposedColor}1.0)`);
                expCore.addColorStop(0.8, `${coreExposedColor}${0.6 + pulse * 0.4})`);
                expCore.addColorStop(1.0, 'rgba(0,0,0,0)');
                ctx.fillStyle = expCore;
                ctx.beginPath();
                ctx.arc(0, 0, w * 0.15, 0, Math.PI * 2);
                ctx.fill();

                // Inner oscillating energy ring
                ctx.strokeStyle = '#ffffff';
                ctx.lineWidth = 2.2;
                ctx.beginPath();
                ctx.arc(0, 0, w * (0.07 + pulse * 0.02), 0, Math.PI * 2);
                ctx.stroke();
            } else {
                // Shield Protected Core: Force field barrier with hexagonal micro-mesh
                const shieldGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, w * 0.14);
                shieldGrad.addColorStop(0.0, `${coreProtectedColor}0.95)`);
                shieldGrad.addColorStop(0.6, `${coreProtectedColor}${0.5 + pulse * 0.3})`);
                shieldGrad.addColorStop(1.0, `${coreProtectedColor}0.1)`);
                ctx.fillStyle = shieldGrad;
                ctx.beginPath();
                ctx.arc(0, 0, w * 0.14, 0, Math.PI * 2);
                ctx.fill();

                ctx.strokeStyle = `${coreProtectedColor}0.9)`;
                ctx.lineWidth = 2;
                ctx.stroke();
            }
        }
        ctx.restore();

        ctx.restore();
    }

    // --- EFFECT AND PARTICLE DRAWINGS ---

    // --- NEW ENEMY DRAWING METHODS ---

    // Miele (Air: spinning metallic square that dashes)
    drawMiele(ctx, x, y, w, h, rotation) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);
        
        // Shadow
        ctx.fillStyle = this.colors.shadow;
        ctx.fillRect(-w/2 + 4, -h/2 + 4, w, h);

        // Metal body
        const grad = this.createMetalGradient(ctx, -w/2, -h/2, w/2, h/2);
        ctx.fillStyle = grad;
        ctx.strokeStyle = '#1b1d25';
        ctx.lineWidth = 1.5;
        ctx.fillRect(-w/2, -h/2, w, h);
        ctx.strokeRect(-w/2, -h/2, w, h);

        // Inner cross detail
        ctx.strokeStyle = 'rgba(255,255,255,0.4)';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(-w/2, 0); ctx.lineTo(w/2, 0);
        ctx.moveTo(0, -h/2); ctx.lineTo(0, h/2);
        ctx.stroke();

        ctx.restore();
    }

    // Chara (Air: small spinning hexagons)
    drawChara(ctx, x, y, w, h, rotation) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);

        // Shadow
        ctx.fillStyle = this.colors.shadow;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const angle = i * Math.PI / 3;
            const px = Math.cos(angle) * w * 0.5 + 3;
            const py = Math.sin(angle) * h * 0.5 + 3;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();

        // Hexagon body
        const grad = this.createMetalGradient(ctx, -w/2, -h/2, w/2, h/2);
        ctx.fillStyle = grad;
        ctx.strokeStyle = '#1b1d25';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const angle = i * Math.PI / 3;
            ctx.lineTo(Math.cos(angle) * w * 0.5, Math.sin(angle) * h * 0.5);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Yellow glowing center
        ctx.fillStyle = '#ffcc00';
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.15, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    // Inakappe (Air: yellow/red dome UFO diving straight down)
    drawInakappe(ctx, x, y, w, h, angle) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(angle);

        // Shadow
        ctx.fillStyle = this.colors.shadow;
        ctx.beginPath();
        ctx.arc(4, 4, w * 0.5, 0, Math.PI * 2);
        ctx.fill();

        // Outer disc
        const grad = this.createMetalGradient(ctx, -w/2, -h/2, w/2, h/2);
        ctx.fillStyle = grad;
        ctx.strokeStyle = '#1a1c22';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Inner dome (red glowing center dome)
        const rGrad = ctx.createRadialGradient(-w * 0.08, -h * 0.08, 1, 0, 0, w * 0.35);
        rGrad.addColorStop(0.0, '#ff6b6b');
        rGrad.addColorStop(0.5, '#ff0000');
        rGrad.addColorStop(1.0, '#7a0000');
        ctx.fillStyle = rGrad;
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    // Kashi (Air: crescent boomerang blade sliding horizontally)
    drawKashi(ctx, x, y, w, h, rotation) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);

        // Shadow
        ctx.fillStyle = this.colors.shadow;
        ctx.beginPath();
        ctx.arc(4, 4, w * 0.5, 0, Math.PI, true);
        ctx.quadraticCurveTo(4, -h * 0.1 + 4, w * 0.5 + 4, 4);
        ctx.closePath();
        ctx.fill();

        // Boomerang body
        const grad = this.createMetalGradient(ctx, -w/2, -h/2, w/2, h/2);
        ctx.fillStyle = grad;
        ctx.strokeStyle = '#1b1d25';
        ctx.lineWidth = 1.5;

        ctx.beginPath();
        ctx.arc(0, 0, w * 0.5, 0, Math.PI, true);
        ctx.quadraticCurveTo(0, -h * 0.1, w * 0.5, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Small red orb in the inner notch
        ctx.fillStyle = '#ff3b30';
        ctx.beginPath();
        ctx.arc(0, -h * 0.05, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    // Carlbara (Air: heavy armored flying disc)
    drawCarlbara(ctx, x, y, w, h, time, hitFlash) {
        ctx.save();
        ctx.translate(x, y);

        // Shadow
        ctx.fillStyle = this.colors.shadow;
        ctx.beginPath();
        ctx.arc(6, 6, w * 0.5, 0, Math.PI * 2);
        ctx.fill();

        // Outer disc
        let grad = this.createMetalGradient(ctx, -w/2, -h/2, w/2, h/2);
        ctx.fillStyle = hitFlash ? '#ffffff' : grad;
        ctx.strokeStyle = '#111317';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Middle panel line ring
        ctx.strokeStyle = '#2d3345';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.35, 0, Math.PI * 2);
        ctx.stroke();

        // Center yellow dome
        const rGrad = ctx.createRadialGradient(-w * 0.1, -h * 0.1, 1, 0, 0, w * 0.22);
        rGrad.addColorStop(0.0, '#ffea00');
        rGrad.addColorStop(0.6, '#ffaa00');
        rGrad.addColorStop(1.0, '#664400');
        ctx.fillStyle = hitFlash ? '#ffffff' : rGrad;
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.22, 0, Math.PI * 2);
        ctx.fill();

        // Flashing trim lights
        if (Math.floor(time * 8) % 2 === 0) {
            ctx.fillStyle = '#ff0055';
            for (let i = 0; i < 4; i++) {
                const angle = i * Math.PI / 2 + time * 2;
                const px = Math.cos(angle) * w * 0.35;
                const py = Math.sin(angle) * h * 0.35;
                ctx.beginPath();
                ctx.arc(px, py, 2.5, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        ctx.restore();
    }

    // Kurobuta (Ground: track-based moving tank dodging bombs)
    drawKurobuta(ctx, x, y, w, h, direction) {
        ctx.save();
        ctx.translate(x, y);

        // Base shadow
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(-w/2 + 3, -h/2 + 3, w, h);

        // Crawlers/Tracks
        ctx.fillStyle = '#222226';
        ctx.fillRect(-w * 0.5, -h * 0.5, w * 0.2, h);
        ctx.fillRect(w * 0.3, -h * 0.5, w * 0.2, h);

        // Crawler treads
        ctx.strokeStyle = '#111';
        ctx.lineWidth = 1.5;
        for (let ty = -h * 0.4; ty <= h * 0.4; ty += 6) {
            ctx.beginPath();
            ctx.moveTo(-w * 0.5, ty);
            ctx.lineTo(-w * 0.3, ty);
            ctx.moveTo(w * 0.3, ty);
            ctx.lineTo(w * 0.5, ty);
            ctx.stroke();
        }

        // Main body chassis
        const grad = this.createMetalGradient(ctx, -w * 0.3, -h * 0.4, w * 0.3, h * 0.4);
        ctx.fillStyle = grad;
        ctx.strokeStyle = '#1b1d25';
        ctx.lineWidth = 1.5;
        ctx.fillRect(-w * 0.3, -h * 0.4, w * 0.6, h * 0.8);
        ctx.strokeRect(-w * 0.3, -h * 0.4, w * 0.6, h * 0.8);

        // Small Turret
        const rGrad = ctx.createRadialGradient(-w * 0.05, -h * 0.05, 1, 0, 0, w * 0.18);
        rGrad.addColorStop(0, '#ffffff');
        rGrad.addColorStop(0.4, '#bcc3d4');
        rGrad.addColorStop(1, '#2b313d');
        ctx.fillStyle = rGrad;
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Barrel pointing in direction of movement
        ctx.strokeStyle = '#bcc3d4';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        if (direction === 'left') {
            ctx.lineTo(-w * 0.45, 0);
        } else if (direction === 'right') {
            ctx.lineTo(w * 0.45, 0);
        } else if (direction === 'up') {
            ctx.lineTo(0, -h * 0.45);
        } else {
            ctx.lineTo(0, h * 0.45);
        }
        ctx.stroke();

        ctx.restore();
    }

    // Kilogram (Ground: hover tank sliding back and forth along roads)
    drawKilogram(ctx, x, y, w, h, time) {
        ctx.save();
        ctx.translate(x, y);

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.beginPath();
        ctx.ellipse(5, 5, w * 0.52, h * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();

        // Hover dust/glow beneath it
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const glowGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, w * 0.45);
        glowGrad.addColorStop(0.0, 'rgba(0, 242, 254, 0.4)');
        glowGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Engine pods (left & right sides)
        ctx.fillStyle = '#4e5565';
        ctx.strokeStyle = '#2b313d';
        ctx.lineWidth = 1.2;
        ctx.fillRect(-w * 0.55, -h * 0.2, w * 0.15, h * 0.4);
        ctx.strokeRect(-w * 0.55, -h * 0.2, w * 0.15, h * 0.4);
        ctx.fillRect(w * 0.4, -h * 0.2, w * 0.15, h * 0.4);
        ctx.strokeRect(w * 0.4, -h * 0.2, w * 0.15, h * 0.4);

        // Hexagonal main hull
        const grad = this.createMetalGradient(ctx, -w * 0.35, -h * 0.35, w * 0.35, h * 0.35);
        ctx.fillStyle = grad;
        ctx.strokeStyle = '#1b1d25';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-w * 0.2, -h * 0.35);
        ctx.lineTo(w * 0.2, -h * 0.35);
        ctx.lineTo(w * 0.4, 0);
        ctx.lineTo(w * 0.2, h * 0.35);
        ctx.lineTo(-w * 0.2, h * 0.35);
        ctx.lineTo(-w * 0.4, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Red warning scanner eye in center
        ctx.fillStyle = '#ff3b30';
        ctx.fillRect(-w * 0.08, -h * 0.08, w * 0.16, h * 0.16);

        ctx.restore();
    }

    // Atarasis (Ground: pyramid 3-way laser turret)
    drawAtarasis(ctx, x, y, w, h) {
        ctx.save();
        ctx.translate(x, y);

        // Base plate shadow
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.moveTo(-w * 0.55 + 4, h * 0.45 + 4);
        ctx.lineTo(w * 0.55 + 4, h * 0.45 + 4);
        ctx.lineTo(4, -h * 0.55 + 4);
        ctx.closePath();
        ctx.fill();

        // 3D Facets of the Pyramid (top-left lit)
        // Top-left facet (brighter)
        const leftGrad = this.createMetalGradient(ctx, -w * 0.5, h * 0.4, 0, -h * 0.5, 0, false);
        ctx.fillStyle = leftGrad;
        ctx.strokeStyle = '#1b1d25';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, -h * 0.5); 
        ctx.lineTo(-w * 0.5, h * 0.4); 
        ctx.lineTo(0, h * 0.1); 
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Top-right facet (darker)
        const rightGrad = this.createMetalGradient(ctx, 0, -h * 0.5, w * 0.5, h * 0.4, 0, true);
        ctx.fillStyle = rightGrad;
        ctx.beginPath();
        ctx.moveTo(0, -h * 0.5); 
        ctx.lineTo(w * 0.5, h * 0.4); 
        ctx.lineTo(0, h * 0.1); 
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Bottom facet (deep shadow)
        ctx.fillStyle = '#2b313d';
        ctx.beginPath();
        ctx.moveTo(0, h * 0.1); 
        ctx.lineTo(-w * 0.5, h * 0.4); 
        ctx.lineTo(w * 0.5, h * 0.4); 
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Peak laser crystal (cyan gem)
        ctx.fillStyle = '#00f2fe';
        ctx.beginPath();
        ctx.arc(0, -h * 0.5, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    // Bosaraba (Ground: giant armored dome battery)
    drawBosaraba(ctx, x, y, w, h) {
        ctx.save();
        ctx.translate(x, y);

        // Base plate (Dark steel)
        ctx.fillStyle = '#111317';
        ctx.beginPath();
        ctx.ellipse(0, 4, w * 0.56, h * 0.56, 0, 0, Math.PI * 2);
        ctx.fill();

        // Main dome with off-center gradient (top-left lighting)
        const radialGrad = ctx.createRadialGradient(-w * 0.18, -h * 0.18, 3, 0, 0, w * 0.5);
        radialGrad.addColorStop(0.0, '#ffffff'); // specular
        radialGrad.addColorStop(0.2, '#bcc3d4');
        radialGrad.addColorStop(0.5, '#5e687a');
        radialGrad.addColorStop(0.85, '#202530');
        radialGrad.addColorStop(1.0, '#090a0d');
        ctx.fillStyle = radialGrad;
        
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.5, 0, Math.PI * 2);
        ctx.fill();
        
        // Panel lines (crossing dome)
        ctx.strokeStyle = '#1b1d25';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.35, 0, Math.PI * 2);
        ctx.arc(0, 0, w * 0.2, 0, Math.PI * 2);
        ctx.stroke();

        // Firing turret slits (red glow)
        ctx.strokeStyle = '#ff0032';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.2, 0.4, Math.PI - 0.4);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.2, Math.PI + 0.4, Math.PI * 2 - 0.4);
        ctx.stroke();

        ctx.restore();
    }

    // Karezaku (Ground: tracking radar station targeting player)
    drawKarezaku(ctx, x, y, w, h, antennaRotation) {
        ctx.save();
        ctx.translate(x, y);

        // Base shadow
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const angle = i * Math.PI / 4;
            ctx.lineTo(Math.cos(angle) * w * 0.55 + 4, Math.sin(angle) * h * 0.55 + 4);
        }
        ctx.closePath();
        ctx.fill();

        // Octagon Base Plate
        const grad = this.createMetalGradient(ctx, -w * 0.4, -h * 0.4, w * 0.4, h * 0.4);
        ctx.fillStyle = grad;
        ctx.strokeStyle = '#1a1c22';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const angle = i * Math.PI / 4;
            ctx.lineTo(Math.cos(angle) * w * 0.5, Math.sin(angle) * h * 0.5);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Warning hash marks on outer bezel
        ctx.strokeStyle = '#ff5e00';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.4, 0, Math.PI * 2);
        ctx.stroke();

        // Rotating antenna assembly
        ctx.rotate(antennaRotation);

        // Radar Dish Frame
        ctx.strokeStyle = '#bcc3d4';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.26, 0.2, Math.PI - 0.2); 
        ctx.stroke();

        // Center dish rod
        ctx.strokeStyle = '#ff3b30';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -w * 0.28);
        ctx.stroke();

        // Tip antenna bulb
        ctx.fillStyle = '#ff3b30';
        ctx.beginPath();
        ctx.arc(0, -w * 0.28, 3.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    // Draw explosions (Air, Ground, and Player types)
    drawExplosion(ctx, x, y, radius, progress, type = 'air', style = 'both') {
        ctx.save();
        ctx.translate(x, y);

        const currentRadius = radius * progress;
        
        if (type === 'ground') {
            // Xevious style: simple, subdued grey/white smoke puff with expanding cross lines
            ctx.strokeStyle = `rgba(200, 200, 205, ${1 - progress})`;
            ctx.fillStyle = `rgba(130, 130, 135, ${(1 - progress) * 0.45})`;
            ctx.lineWidth = 1.8;
            
            // Draw central smoke circle
            ctx.beginPath();
            ctx.arc(0, 0, currentRadius * 0.7, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            
            // Draw crosshair expand lines
            ctx.beginPath();
            ctx.moveTo(-currentRadius, 0);
            ctx.lineTo(currentRadius, 0);
            ctx.moveTo(0, -currentRadius);
            ctx.lineTo(0, currentRadius);
            ctx.stroke();
        } 
        else if (type === 'player') {
            // Massive player death fireball (high glow)
            const grad = ctx.createRadialGradient(0, 0, currentRadius * 0.1, 0, 0, currentRadius);
            grad.addColorStop(0.0, '#ffffff');
            grad.addColorStop(0.25, '#00f2fe');
            grad.addColorStop(0.55, '#ff3b30');
            grad.addColorStop(0.85, '#881100');
            grad.addColorStop(1.0, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(0, 0, currentRadius, 0, Math.PI * 2);
            ctx.fill();
        } 
        else if (style === 'gasoline' || type === 'gasoline') {
            // ── GASOLINE FIRE BILLOWING ERUPTION ("火のついたガソリンがモワッと出るような演出") ──
            const opacity = Math.max(0, 1 - progress);
            const expandRad = currentRadius * (1.0 + progress * 0.4);

            // 1. Heavy rolling black/sooty smoke plume backdrop
            ctx.fillStyle = `rgba(25, 12, 10, ${opacity * 0.65})`;
            for (let s = 0; s < 7; s++) {
                const sAng = (s * Math.PI * 2) / 7 + progress * 0.8;
                const sDist = expandRad * 0.72;
                const sR = expandRad * 0.52;
                ctx.beginPath();
                ctx.arc(Math.cos(sAng) * sDist, Math.sin(sAng) * sDist - expandRad * 0.15, sR, 0, Math.PI * 2);
                ctx.fill();
            }

            // 2. Heavy dark-crimson billowing flame mantle
            ctx.fillStyle = `rgba(180, 25, 0, ${opacity * 0.82})`;
            for (let f = 0; f < 6; f++) {
                const fAng = (f * Math.PI * 2) / 6 + 0.35 + progress * 0.5;
                const fDist = expandRad * 0.52;
                const fR = expandRad * 0.44;
                ctx.beginPath();
                ctx.arc(Math.cos(fAng) * fDist, Math.sin(fAng) * fDist - expandRad * 0.1, fR, 0, Math.PI * 2);
                ctx.fill();
            }

            // 3. Atomized burning gasoline fiery orange cloud
            const gasGrad = ctx.createRadialGradient(0, -expandRad * 0.1, expandRad * 0.08, 0, 0, expandRad * 0.78);
            gasGrad.addColorStop(0.0, `rgba(255, 255, 220, ${opacity})`);
            gasGrad.addColorStop(0.25, `rgba(255, 200, 30, ${opacity * 0.95})`);
            gasGrad.addColorStop(0.60, `rgba(255, 75, 5, ${opacity * 0.88})`);
            gasGrad.addColorStop(0.90, `rgba(160, 20, 0, ${opacity * 0.50})`);
            gasGrad.addColorStop(1.0, 'rgba(40, 5, 0, 0)');
            ctx.fillStyle = gasGrad;
            ctx.beginPath();
            ctx.arc(0, -expandRad * 0.1, expandRad * 0.78, 0, Math.PI * 2);
            ctx.fill();

            // 4. White-hot ignition flash core at the center (fades fast)
            if (progress < 0.65) {
                const coreOp = (1 - progress / 0.65);
                ctx.fillStyle = `rgba(255, 250, 210, ${coreOp * 0.95})`;
                ctx.beginPath();
                ctx.arc(0, 0, expandRad * 0.38 * (1 - progress * 0.5), 0, Math.PI * 2);
                ctx.fill();
            }
        }
        else {
            // Air enemy types
            if (style === 'fire') {
                // Pure fiery explosion (retro layered concentric fireball expanding and fading)
                const opacity = 1 - progress;
                // Outer ring
                ctx.fillStyle = `rgba(255, 60, 0, ${opacity * 0.7})`;
                ctx.beginPath();
                ctx.arc(0, 0, currentRadius, 0, Math.PI * 2);
                ctx.fill();
                
                // Middle layer
                ctx.fillStyle = `rgba(255, 170, 0, ${opacity * 0.9})`;
                ctx.beginPath();
                ctx.arc(0, 0, currentRadius * 0.7, 0, Math.PI * 2);
                ctx.fill();
                
                // Inner bright core
                ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
                ctx.beginPath();
                ctx.arc(0, 0, currentRadius * 0.4, 0, Math.PI * 2);
                ctx.fill();
            } else {
                // Shatter or Both: draw shattered character pieces
                ctx.restore(); // restore first since we translated at the top
                this.drawShatteredCharacter(ctx, type, x, y, radius, progress, style);
                return;
            }
        }

        ctx.restore();
    }

    // Helper: Draws the original air character shattered into 4 pieces spinning outwards
    drawShatteredCharacter(ctx, type, x, y, radius, progress, style = 'both') {
        // Draw expanding energy circles/smoke in background
        ctx.save();
        ctx.translate(x, y);
        const currentRadius = radius * progress;
        const opacity = 1 - progress;

        // Core explosion flash (only draw if not pure shatter style)
        if (style !== 'shatter') {
            const grad = ctx.createRadialGradient(0, 0, currentRadius * 0.1, 0, 0, currentRadius * 0.8);
            grad.addColorStop(0.0, `rgba(255, 255, 255, ${opacity})`);
            grad.addColorStop(0.4, `rgba(255, 180, 0, ${opacity * 0.8})`);
            grad.addColorStop(0.8, `rgba(255, 50, 0, ${opacity * 0.4})`);
            grad.addColorStop(1.0, 'rgba(0,0,0,0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(0, 0, currentRadius * 0.8, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();

        // Size of the original character bounding box to cut
        // We'll estimate based on enemy type
        let w = 26;
        let h = 26;
        if (type === 'carlbara') { w = 40; h = 40; }
        else if (type === 'giradospario') { w = 20; h = 20; }
        else if (type === 'dolgan') { w = 34; h = 34; }

        const halfW = w / 2;
        const halfH = h / 2;

        // Cut into 4 quadrants, translate them out and rotate
        const quadrants = [
            { dx: -1, dy: -1 }, // Top-Left
            { dx: 1,  dy: -1 }, // Top-Right
            { dx: -1, dy: 1  }, // Bottom-Left
            { dx: 1,  dy: 1  }  // Bottom-Right
        ];

        quadrants.forEach((q, index) => {
            ctx.save();
            // Translate piece center outward
            const dist = progress * radius * 1.3;
            const px = x + q.dx * dist;
            const py = y + q.dy * dist;
            ctx.translate(px, py);
            
            // Spin individual pieces
            const spinDir = (index % 2 === 0) ? 1 : -1;
            ctx.rotate(progress * 4.5 * spinDir);

            // Clip the drawing context to only render this quadrant of the character
            // Quadrant local box limits relative to character center (0,0)
            ctx.beginPath();
            const clipX = q.dx < 0 ? -halfW * 1.5 : 0;
            const clipY = q.dy < 0 ? -halfH * 1.5 : 0;
            ctx.rect(clipX, clipY, halfW * 1.5, halfH * 1.5);
            ctx.clip();

            // Set alpha to fade out
            ctx.globalAlpha = opacity;

            // Draw character at local (0, 0)
            const t = progress * 0.05; // mock time parameter
            if (type === 'tonroid') {
                this.drawTonroid(ctx, 0, 0, w, h, progress * 2, t);
            } else if (type === 'seeso') {
                this.drawSeeso(ctx, 0, 0, w, h, Math.PI, t);
            } else if (type === 'miele') {
                this.drawMiele(ctx, 0, 0, w, h, progress);
            } else if (type === 'chara') {
                this.drawChara(ctx, 0, 0, w, h, progress * 1.5);
            } else if (type === 'inakappe') {
                this.drawInakappe(ctx, 0, 0, w, h, Math.PI);
            } else if (type === 'kashi') {
                this.drawKashi(ctx, 0, 0, w, h, progress * 1.2);
            } else if (type === 'carlbara') {
                this.drawCarlbara(ctx, 0, 0, w, h, t, false);
            } else if (type === 'raidos') {
                this.drawRaidos(ctx, 0, 0, w, h, progress * 0.8);
            } else if (type === 'fleeno') {
                this.drawFleeno(ctx, 0, 0, w, h, progress * 1.4);
            } else if (type === 'gyrol') {
                this.drawGyrol(ctx, 0, 0, w, h, t);
            } else if (type === 'spirox') {
                this.drawSpirox(ctx, 0, 0, w, h, progress * 2);
            } else if (type === 'dolgan') {
                this.drawDolgan(ctx, 0, 0, w, h, t, false);
            } else if (type === 'giradospario') {
                this.drawGiradospario(ctx, 0, 0, w, h, t);
            } else if (type === 'vortex') {
                this.drawVortex(ctx, 0, 0, w, h, t);
            } else if (type === 'zegroff') {
                this.drawZegroff(ctx, 0, 0, w, h, t, false);
            } else if (type === 'zorval') {
                this.drawZorval(ctx, 0, 0, radius * 0.45, t);
            } else {
                // Default: draw simple generic metallic flyer shard
                ctx.fillStyle = '#bcc3d4';
                ctx.fillRect(-halfW * 0.6, -halfH * 0.6, halfW * 1.2, halfH * 1.2);
            }

            ctx.restore();
        });

        // Add 3-5 small sparks/embers flying outwards independently
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = `rgba(255, 180, 0, ${opacity})`;
        for (let i = 0; i < 4; i++) {
            const ang = (i * Math.PI / 2) + progress * 3;
            const dist = progress * radius * 1.6;
            const px = Math.cos(ang) * dist;
            const py = Math.sin(ang) * dist;
            ctx.beginPath();
            ctx.arc(px, py, 2, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    // Draw Valchura (Indestructible flat metal plate — no markings, pure steel)
    drawValchura(ctx, x, y, w, h, rotation) {
        // 水平回転をコサインで厚さ表現（バキュラ風の薄い鉄板）
        const flipScale = Math.cos(rotation);
        const absScale = Math.abs(flipScale);

        // Shadow (only visible when plate is face-on)
        if (absScale > 0.1) {
            ctx.save();
            ctx.translate(x + 10, y + 10);
            ctx.scale(1, absScale);
            ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            ctx.fillRect(-w/2, -h/2, w, h);
            ctx.restore();
        }

        ctx.save();
        ctx.translate(x, y);
        ctx.scale(1, flipScale); // 薄くなる/裏返しの表現

        // 無地の金属板グラデーション（反射ハイライト1本のみ）
        const grad = ctx.createLinearGradient(-w/2, -h/2, w/2, h/2);
        grad.addColorStop(0.0,  '#d8dce6'); // 上左エッジ反射
        grad.addColorStop(0.28, '#8a909e');
        grad.addColorStop(0.45, '#3a3f4a'); // 深い影帯
        grad.addColorStop(0.55, '#c0c5d0'); // 副反射
        grad.addColorStop(1.0,  '#4a5060');

        ctx.fillStyle = grad;
        ctx.strokeStyle = '#1a1c22';
        ctx.lineWidth = 1.5;
        ctx.fillRect(-w/2, -h/2, w, h);
        ctx.strokeRect(-w/2, -h/2, w, h);

        ctx.restore();
    }

    // Sparkle effect (Lens Flare / Metallic Shimmer)
    drawSparkle(ctx, x, y, size, time) {
        ctx.save();
        ctx.translate(x, y);
        
        // Dynamic cross star
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        
        ctx.beginPath();
        ctx.moveTo(-size, 0);
        ctx.lineTo(size, 0);
        ctx.moveTo(0, -size);
        ctx.lineTo(0, size);
        ctx.stroke();

        // Inner glowing core
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, size * 0.4, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    // Draw floating score popups (classic arcade feel)
    drawScoreText(ctx, x, y, text, color, progress) {
        ctx.save();
        ctx.translate(x, y - progress * 30); // float up

        // Fade out
        ctx.globalAlpha = 1 - progress;
        
        // Font
        ctx.font = '700 12px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        
        // Text Shadow
        ctx.fillStyle = '#000000';
        ctx.fillText(text, 1, 1);
        
        // Foreground
        ctx.fillStyle = color;
        ctx.fillText(text, 0, 0);

        ctx.restore();
    }

    // ── 新地上敵 ──────────────────────────────────────────

    // Pirkan (Ground: small metallic pyramid, limestone-grey)
    // 3D square pyramid viewed directly from top-down
    drawPirkan(ctx, x, y, w, h) {
        ctx.save();
        ctx.translate(x, y);

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(-w * 0.45 + 5, -h * 0.45 + 5, w * 0.9, h * 0.9);

        // Vertices of the square pyramid viewed from above:
        // Top-Left: (-w*0.45, -h*0.45), Top-Right: (w*0.45, -h*0.45)
        // Bottom-Left: (-w*0.45, h*0.45), Bottom-Right: (w*0.45, h*0.45)
        // Center Peak: (0, 0)
        const hw = w * 0.45;
        const hh = h * 0.45;

        // Facet lines
        ctx.strokeStyle = '#555c6a';
        ctx.lineWidth = 1;

        // 1. North Facet (Top facet - medium bright)
        ctx.fillStyle = '#b0b7c6';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-hw, -hh);
        ctx.lineTo(hw, -hh);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 2. West Facet (Left facet - brightest, light source is top-left)
        ctx.fillStyle = '#dce1ec';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-hw, -hh);
        ctx.lineTo(-hw, hh);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 3. East Facet (Right facet - darker)
        ctx.fillStyle = '#848b99';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(hw, -hh);
        ctx.lineTo(hw, hh);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 4. South Facet (Bottom facet - darkest)
        ctx.fillStyle = '#5c6270';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-hw, hh);
        ctx.lineTo(hw, hh);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Tip gem (small yellow crystal on peak)
        ctx.fillStyle = '#ffdd44';
        ctx.beginPath();
        ctx.arc(0, 0, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    // Grankan (Ground: GIANT metallic pyramid — dark iron with red lines)
    // 3D giant square pyramid viewed directly from top-down
    drawGrankan(ctx, x, y, w, h) {
        ctx.save();
        ctx.translate(x, y);

        const S = 1.8;
        const W = w * S;
        const H = h * S;
        const hw = W * 0.45;
        const hh = H * 0.45;

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.fillRect(-hw + 8, -hh + 8, W * 0.9, H * 0.9);

        // 1. North Facet (Top - medium dark)
        ctx.fillStyle = '#5c6270';
        ctx.strokeStyle = '#1a1c22';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-hw, -hh);
        ctx.lineTo(hw, -hh);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 2. West Facet (Left - brightest highlight)
        ctx.fillStyle = '#a0a8b8';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-hw, -hh);
        ctx.lineTo(-hw, hh);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 3. East Facet (Right - dark shadow)
        ctx.fillStyle = '#2e3240';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(hw, -hh);
        ctx.lineTo(hw, hh);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 4. South Facet (Bottom - deepest shadow)
        ctx.fillStyle = '#16181e';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-hw, hh);
        ctx.lineTo(hw, hh);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Bold red ridge lines (red neon lines running down the 4 corner edges)
        ctx.strokeStyle = '#ee2200';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(-hw, -hh);
        ctx.moveTo(0, 0); ctx.lineTo(hw, -hh);
        ctx.moveTo(0, 0); ctx.lineTo(-hw, hh);
        ctx.moveTo(0, 0); ctx.lineTo(hw, hh);
        ctx.stroke();

        // Apex — bright red crystal
        ctx.fillStyle = '#ff3300';
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    // New: Draw remains of a destroyed small Pirkan pyramid (keeps shape but damaged/cracked)
    drawDestroyedPirkan(ctx, x, y, w, h, time = 0) {
        ctx.save();
        ctx.translate(x, y);

        const hw = w * 0.45;
        const hh = h * 0.45;

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(-hw + 5, -hh + 5, w * 0.9, h * 0.9);

        // North Facet (Top - slightly weathered limestone)
        ctx.fillStyle = '#9ba3b2';
        ctx.strokeStyle = '#555c6a';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(-hw, -hh); ctx.lineTo(hw, -hh); ctx.closePath();
        ctx.fill(); ctx.stroke();

        // West Facet (Left - brightest, but with cracked details)
        ctx.fillStyle = '#c8cedb';
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(-hw, -hh); ctx.lineTo(-hw, hh); ctx.closePath();
        ctx.fill(); ctx.stroke();

        // East Facet (Right)
        ctx.fillStyle = '#757c8a';
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(hw, -hh); ctx.lineTo(hw, hh); ctx.closePath();
        ctx.fill(); ctx.stroke();

        // South Facet (Bottom)
        ctx.fillStyle = '#505562';
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(-hw, hh); ctx.lineTo(hw, hh); ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Black crater crack lines running from center (broken peak - jagged)
        ctx.strokeStyle = '#202226';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(-hw * 0.25, hh * 0.08); ctx.lineTo(-hw * 0.5, hh * 0.2);
        ctx.moveTo(0, 0); ctx.lineTo(hw * 0.2, -hh * 0.3); ctx.lineTo(hw * 0.4, -hh * 0.6);
        ctx.stroke();

        // Glowing effect along the cracks (character-specific smolder - jagged)
        const glowFactor = 0.55 + 0.35 * Math.sin(time * 5);
        // Small shattered core crater at peak
        ctx.fillStyle = `rgba(255, 60, 0, ${glowFactor * 0.9})`;
        ctx.beginPath();
        ctx.moveTo(-4, -2); ctx.lineTo(3, -5); ctx.lineTo(5, 2); ctx.lineTo(-2, 4); ctx.closePath();
        ctx.fill();

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(-hw * 0.25, hh * 0.08); ctx.lineTo(-hw * 0.5, hh * 0.2);
        ctx.moveTo(0, 0); ctx.lineTo(hw * 0.2, -hh * 0.3); ctx.lineTo(hw * 0.4, -hh * 0.6);
        ctx.lineCap = 'round';
        ctx.strokeStyle = `rgba(255, 60, 0, ${glowFactor * 0.8})`;
        ctx.lineWidth = 2.8;
        ctx.stroke();
        ctx.strokeStyle = `rgba(255, 210, 80, ${glowFactor})`;
        ctx.lineWidth = 1.0;
        ctx.stroke();
        ctx.restore();

        // Subtle soot blast mark around the broken peak
        const blastGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, hw * 0.5);
        blastGrad.addColorStop(0, 'rgba(0,0,0,0.35)');
        blastGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = blastGrad;
        ctx.beginPath();
        ctx.arc(0, 0, hw * 0.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    // New: Draw remains of a destroyed giant Grankan pyramid (keeps pyramid shape visible but heavily cracked/charred)
    drawDestroyedGrankan(ctx, x, y, w, h, time = 0) {
        ctx.save();
        ctx.translate(x, y);

        const S = 1.8;
        const W = w * S;
        const H = h * S;
        const hw = W * 0.45;
        const hh = H * 0.45;

        // Shadow of the remains
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.fillRect(-hw + 8, -hh + 8, W * 0.9, H * 0.9);

        // Draw the 4 facets but with original-like metallic ruins colors (keeps original shape but ruined)
        ctx.strokeStyle = '#101216';
        ctx.lineWidth = 2;

        // 1. North Facet (Top segment - slightly weathered)
        ctx.fillStyle = '#505663';
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(-hw, -hh); ctx.lineTo(hw, -hh); ctx.closePath();
        ctx.fill(); ctx.stroke();

        // 2. West Facet (Left segment - damaged highlight)
        ctx.fillStyle = '#8e96a6';
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(-hw, -hh); ctx.lineTo(-hw, hh); ctx.closePath();
        ctx.fill(); ctx.stroke();

        // 3. East Facet (Right segment - shadow)
        ctx.fillStyle = '#282c38';
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(hw, -hh); ctx.lineTo(hw, hh); ctx.closePath();
        ctx.fill(); ctx.stroke();

        // 4. South Facet (Bottom segment - deepest shadow)
        ctx.fillStyle = '#121419';
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(-hw, hh); ctx.lineTo(hw, hh); ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Cracked and broken red neon ridge lines running down the 4 corner edges (some sections missing)
        ctx.strokeStyle = '#ee2200';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        // Broken edge lines
        ctx.moveTo(0, 0); ctx.lineTo(-hw * 0.6, -hh * 0.6);
        ctx.moveTo(0, 0); ctx.lineTo(hw * 0.8, -hh * 0.8);
        ctx.moveTo(0, 0); ctx.lineTo(-hw * 0.4, hh * 0.4);
        ctx.moveTo(0, 0); ctx.lineTo(hw * 0.7, hh * 0.7);
        ctx.stroke();

        // Deep jagged cracks drawn on the face surfaces
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(-hw * 0.3, -hh * 0.4); ctx.lineTo(hw * 0.1, -hh * 0.1); ctx.lineTo(hw * 0.4, hh * 0.3);
        ctx.moveTo(-hw * 0.7, hh * 0.2); ctx.lineTo(-hw * 0.2, hh * 0.3);
        ctx.stroke();

        // Glowing effect along the cracks (character-specific smolder - jagged)
        const glowFactor = 0.55 + 0.35 * Math.sin(time * 5);
        // Blown out core crater at peak
        ctx.fillStyle = `rgba(255, 60, 0, ${glowFactor * 0.9})`;
        ctx.beginPath();
        ctx.moveTo(-10, -5); ctx.lineTo(8, -12); ctx.lineTo(12, 6); ctx.lineTo(-6, 10); ctx.closePath();
        ctx.fill();

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(-hw * 0.3, -hh * 0.4); ctx.lineTo(-hw * 0.1, -hh * 0.2); ctx.lineTo(hw * 0.1, -hh * 0.1); ctx.lineTo(hw * 0.25, hh * 0.1); ctx.lineTo(hw * 0.4, hh * 0.3);
        ctx.moveTo(-hw * 0.7, hh * 0.2); ctx.lineTo(-hw * 0.4, hh * 0.25); ctx.lineTo(-hw * 0.2, hh * 0.3);
        ctx.lineCap = 'round';
        ctx.strokeStyle = `rgba(255, 60, 0, ${glowFactor * 0.8})`;
        ctx.lineWidth = 3.2;
        ctx.stroke();
        ctx.strokeStyle = `rgba(255, 210, 80, ${glowFactor})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();

        // Central blast crater where the core blew out (cooling embers inside)
        const blastGrad = ctx.createRadialGradient(0, 0, 3, 0, 0, hw * 0.55);
        blastGrad.addColorStop(0, 'rgba(0,0,0,0.45)');
        blastGrad.addColorStop(0.5, 'rgba(38,17,17,0.3)');
        blastGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = blastGrad;
        ctx.beginPath();
        ctx.arc(0, 0, hw * 0.6, 0, Math.PI * 2);
        ctx.fill();

        // Glowing red embers inside the crater
        ctx.fillStyle = '#b31e00';
        for (let i = 0; i < 5; i++) {
            const rx = Math.cos(i * 1.3) * hw * 0.15;
            const ry = Math.sin(i * 1.1) * hh * 0.15;
            ctx.beginPath();
            ctx.arc(rx, ry, 2 + (i % 2), 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }

    // Draws remains for any GroundEnemy type (uses original brightness/colors, overlays cracks/soot, and adds an animated fire/smoke effect)
    drawDestroyedGroundEnemy(ctx, type, x, y, w, h, radarRotation, direction, time) {
        if (type === 'pirkan') {
            this.drawDestroyedPirkan(ctx, x, y, w, h, time);
            // Add smoke animation on top
            this.drawRemainsFireAndSmoke(ctx, x, y, w * 0.35, time);
            return;
        }
        if (type === 'grankan') {
            this.drawDestroyedGrankan(ctx, x, y, w, h, time);
            // Add smoke animation on top
            this.drawRemainsFireAndSmoke(ctx, x, y, w * 0.65, time);
            return;
        }

        // Draw smoldering charcoal-like crater for all other ground enemies
        this.drawSmolderingCrater(ctx, x, y, w, h, time);
    }

    // New: Draw a detailed smoldering charcoal-like crater (炭火クレーター)
    drawSmolderingCrater(ctx, x, y, w, h, time) {
        ctx.save();
        ctx.translate(x, y);

        const r = Math.max(w, h) * 0.5;

        // 1. Charred/burnt earth outer ring shadow / glow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.2, 0, Math.PI * 2);
        ctx.fill();

        // 2. Crater outer rim (charred ground texture)
        const rimGrad = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 1.1);
        rimGrad.addColorStop(0, '#121214'); // inside edge
        rimGrad.addColorStop(0.5, '#2b2b30'); // middle of rim
        rimGrad.addColorStop(0.8, '#44444a'); // outer edge
        rimGrad.addColorStop(1, 'rgba(68, 68, 74, 0)');
        ctx.fillStyle = rimGrad;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.15, 0, Math.PI * 2);
        ctx.fill();

        // 3. Inner deep pit
        const pitGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.7);
        pitGrad.addColorStop(0, '#050505');
        pitGrad.addColorStop(0.8, '#121214');
        pitGrad.addColorStop(1, '#242428');
        ctx.fillStyle = pitGrad;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.7, 0, Math.PI * 2);
        ctx.fill();

        // 4. Jagged crater rim details/lines
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i < 12; i++) {
            const angle = (i * Math.PI) / 6;
            const offset = (Math.sin(angle * 4 + time) * 3);
            const px1 = Math.cos(angle) * (r * 0.75 + offset);
            const py1 = Math.sin(angle) * (r * 0.75 + offset);
            const px2 = Math.cos(angle) * (r * 0.95 + offset);
            const py2 = Math.sin(angle) * (r * 0.95 + offset);
            ctx.moveTo(px1, py1);
            ctx.lineTo(px2, py2);
        }
        ctx.stroke();

        // 5. Smoldering hot coals/charcoal glow (炭火)
        // Pulsing glow factor
        const glowFactor = 0.5 + 0.5 * Math.sin(time * 6);
        
        // Soft red/orange ambient light inside crater
        const ambientGlow = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 0.65);
        ambientGlow.addColorStop(0, `rgba(255, 60, 0, ${0.4 + glowFactor * 0.35})`);
        ambientGlow.addColorStop(0.5, `rgba(200, 30, 0, ${0.2 + glowFactor * 0.2})`);
        ambientGlow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = ambientGlow;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.65, 0, Math.PI * 2);
        ctx.fill();

        // 6. Draw individual glowing charcoal chunks/embers (炭火の塊)
        const emberSeed = [
            { x: -r * 0.2, y: -r * 0.15, size: 3.5 },
            { x: r * 0.15, y: -r * 0.25, size: 2.5 },
            { x: -r * 0.1, y: r * 0.2, size: 4 },
            { x: r * 0.25, y: r * 0.1, size: 3 },
            { x: 0, y: 0, size: 5 }
        ];

        emberSeed.forEach((ember, i) => {
            const localPulse = 0.5 + 0.5 * Math.sin(time * 8 + i * 1.7);
            const size = ember.size * (0.8 + localPulse * 0.4);
            
            // Lightweight outer fire glow
            ctx.fillStyle = `rgba(255, 50, 0, ${0.6 + localPulse * 0.3})`;
            ctx.beginPath();
            ctx.arc(ember.x, ember.y, size * 2.2, 0, Math.PI * 2);
            ctx.fill();

            // Inner hot yellow core
            ctx.fillStyle = '#ffcc00';
            ctx.beginPath();
            ctx.arc(ember.x, ember.y, size * 1.2, 0, Math.PI * 2);
            ctx.fill();
        });

        ctx.restore();

        // 7. Draw smoke animation floating on top
        this.drawRemainsFireAndSmoke(ctx, x, y, r * 0.4, time);
    }

    // Helper: Draw character-specific crack lines with heat glow and inner hot core
    drawSpecificGlowCracks(ctx, type, w, h, time) {
        ctx.save();
        const glowFactor = 0.55 + 0.35 * Math.sin(time * 5);
        const maxRadius = w * 0.55;

        // Path for cracks
        ctx.beginPath();

        if (type === 'papara' || type === 'porosgul') {
            // A single giant crescent-shaped gash splitting the dome, plus one vertical cross-branch
            // Main crescent gash
            ctx.moveTo(-w * 0.4, -h * 0.1);
            ctx.quadraticCurveTo(0, h * 0.3, w * 0.4, -h * 0.1);
            // Branch fault line
            ctx.moveTo(0, h * 0.15);
            ctx.lineTo(-w * 0.1, -h * 0.35);
        }
        else if (type === 'solmac') {
            // One big lightning-bolt spiral gash splitting the octagon from top-right to bottom-left
            ctx.moveTo(w * 0.35, -h * 0.35);
            ctx.lineTo(w * 0.05, -h * 0.1);
            ctx.lineTo(-w * 0.15, h * 0.15);
            ctx.lineTo(-w * 0.35, h * 0.3);
        }
        else if (type === 'kurobuta') {
            // One giant horizontal tear across the center hull, and a vertical slice through the tread
            // Horizontal armor tear
            ctx.moveTo(-w * 0.45, -h * 0.05);
            ctx.lineTo(w * 0.45, h * 0.05);
            // Tread rupture
            ctx.moveTo(-w * 0.15, -h * 0.38);
            ctx.lineTo(-w * 0.2, h * 0.38);
        }
        else if (type === 'kilogram') {
            // An off-center triangular jagged break splitting the hull
            ctx.moveTo(-w * 0.35, -h * 0.25);
            ctx.lineTo(w * 0.1, -h * 0.1);
            ctx.lineTo(-w * 0.05, h * 0.3);
            ctx.closePath();
        }
        else if (type === 'atarasis') {
            // One massive vertical diagonal fault line splitting the pyramid straight down the apex
            ctx.moveTo(0, -h * 0.5);
            ctx.lineTo(-w * 0.05, 0);
            ctx.lineTo(w * 0.1, h * 0.45);
        }
        else if (type === 'bosaraba') {
            // Two massive intersecting jagged fault gashes splitting the giant dome completely apart
            // First gash
            ctx.moveTo(-w * 0.45, -h * 0.35);
            ctx.lineTo(0, h * 0.1);
            ctx.lineTo(w * 0.45, h * 0.35);
            // Second intersecting gash
            ctx.moveTo(w * 0.35, -h * 0.4);
            ctx.lineTo(-w * 0.2, h * 0.25);
        }
        else if (type === 'karezaku') {
            // Heavy jagged V-shaped structural split radiating from the antenna base
            ctx.moveTo(-w * 0.35, -h * 0.3);
            ctx.lineTo(0, -h * 0.1);
            ctx.lineTo(w * 0.35, -h * 0.3);
            ctx.moveTo(0, -h * 0.1);
            ctx.lineTo(-w * 0.05, h * 0.4);
        }
        else {
            // Simple big jagged diagonal crack
            ctx.moveTo(-w * 0.4, -h * 0.4);
            ctx.lineTo(w * 0.1, 0);
            ctx.lineTo(w * 0.4, h * 0.4);
        }

        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        // 1. Draw wide charred black crack backing (very wide, representing a deep rift)
        ctx.strokeStyle = 'rgba(10, 10, 15, 0.9)';
        ctx.lineWidth = 7.5;
        ctx.stroke();

        // 2. Draw soft glowing hot orange-red backing (wide smolder)
        ctx.strokeStyle = `rgba(255, 60, 0, ${glowFactor * 0.85})`;
        ctx.lineWidth = 4.8;
        ctx.stroke();

        // 3. Draw bright white/yellow hot core (inner lava/smolder thread)
        ctx.strokeStyle = `rgba(255, 215, 80, ${glowFactor})`;
        ctx.lineWidth = 1.8;
        ctx.stroke();

        ctx.restore();
    }


    // Helper: Draw rising smoke and small sparks on remains
    drawRemainsFireAndSmoke(ctx, x, y, radius, time) {
        ctx.save();
        ctx.translate(x, y - 2); // position slightly above center of remains

        // 1. Draw puff of rising smoke (semi-transparent looping particle effect)
        const smokeY = -((time * 30) % 24);
        const smokeAlpha = 0.3 * (1.0 - Math.abs(smokeY) / 24);
        const smokeSize = 3.5 + Math.abs(smokeY) * 0.45;
        ctx.fillStyle = `rgba(120, 120, 125, ${smokeAlpha})`;
        ctx.beginPath();
        ctx.arc(Math.sin(time * 6) * 3, smokeY, smokeSize, 0, Math.PI * 2);
        ctx.fill();

        // 2. Draw 2-3 tiny flickering spark hotspots
        ctx.fillStyle = `rgba(255, 180, 0, ${0.4 + 0.4 * Math.sin(time * 18)})`;
        ctx.beginPath();
        ctx.arc(-2, 1, 1.2, 0, Math.PI * 2);
        ctx.arc(2, 3, 0.9, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    // ── ゾルバル（黒い球体）────────────────────────────────

    // Zorval (Boss companion: dark sphere with red ring)
    drawZorval(ctx, x, y, r, time) {
        ctx.save();
        ctx.translate(x, y);

        const pulse = 0.5 + 0.5 * Math.sin(time * 4);

        // Outer glow (simple transparent fill, very fast)
        ctx.fillStyle = `rgba(180, 0, 0, ${0.1 + pulse * 0.08})`;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.5, 0, Math.PI * 2);
        ctx.fill();

        // Dark sphere body
        const sphGrad = ctx.createRadialGradient(-r * 0.25, -r * 0.25, r * 0.05, 0, 0, r);
        sphGrad.addColorStop(0.0, '#3a1010');
        sphGrad.addColorStop(0.4, '#150505');
        sphGrad.addColorStop(1.0, '#000000');
        ctx.fillStyle = sphGrad;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();

        // Red ring - clean double width stroke instead of shadowBlur
        ctx.strokeStyle = `rgba(220, 30, 30, ${0.7 + pulse * 0.3})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.7, 0, Math.PI * 2);
        ctx.stroke();

        // Tiny highlight
        ctx.fillStyle = 'rgba(255,100,100,0.4)';
        ctx.beginPath();
        ctx.arc(-r * 0.28, -r * 0.28, r * 0.18, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    // ── 新空中キャラ5種 ────────────────────────────────────

    // Raidos (Air: V字形の翼、金属菱形)
    drawRaidos(ctx, x, y, w, h, rotation) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);

        ctx.fillStyle = this.colors.shadow;
        ctx.beginPath();
        ctx.moveTo(0, -h * 0.5 + 5);
        ctx.lineTo(-w * 0.55 + 5, h * 0.2 + 5);
        ctx.lineTo(0, 0 + 5);
        ctx.lineTo(w * 0.55 + 5, h * 0.2 + 5);
        ctx.closePath();
        ctx.fill();

        const grad = this.createMetalGradient(ctx, -w * 0.5, -h * 0.5, w * 0.5, h * 0.5, 0, false);
        ctx.fillStyle = grad;
        ctx.strokeStyle = '#252830';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, -h * 0.5);
        ctx.lineTo(-w * 0.55, h * 0.2);
        ctx.lineTo(0, 0);
        ctx.lineTo(w * 0.55, h * 0.2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Center core
        ctx.fillStyle = '#00ccff';
        ctx.beginPath();
        ctx.arc(0, -h * 0.15, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    // Fleeno (Air: 螺旋降下する細長い葉型)
    drawFleeno(ctx, x, y, w, h, rotation) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);

        ctx.fillStyle = this.colors.shadow;
        ctx.beginPath();
        ctx.ellipse(4, 4, w * 0.18, h * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();

        const grad = this.createMetalGradient(ctx, -w * 0.18, -h * 0.5, w * 0.18, h * 0.5, 0, false);
        ctx.fillStyle = grad;
        ctx.strokeStyle = '#1a1c22';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(0, 0, w * 0.18, h * 0.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Wing nubs
        ctx.fillStyle = '#ff6600';
        ctx.fillRect(-w * 0.35, -h * 0.05, w * 0.7, h * 0.1);

        ctx.restore();
    }

    // Gyrol (Air: 大きな弧を描く円盤型)
    drawGyrol(ctx, x, y, w, h, time) {
        ctx.save();
        ctx.translate(x, y);

        // Pulsing outer ring
        const pulse = 0.5 + 0.5 * Math.sin(time * 3);
        ctx.strokeStyle = `rgba(0, 242, 254, ${0.4 + pulse * 0.4})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.5, 0, Math.PI * 2);
        ctx.stroke();

        // Main disc
        ctx.fillStyle = this.colors.shadow;
        ctx.beginPath();
        ctx.arc(5, 5, w * 0.42, 0, Math.PI * 2);
        ctx.fill();

        const dGrad = this.createMetalGradient(ctx, -w * 0.4, -h * 0.4, w * 0.4, h * 0.4, 0, true);
        ctx.fillStyle = dGrad;
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.42, 0, Math.PI * 2);
        ctx.fill();

        // Inner hub
        ctx.fillStyle = '#004488';
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.18, 0, Math.PI * 2);
        ctx.fill();

        // Hub light
        ctx.fillStyle = `rgba(0, 200, 255, ${0.5 + pulse * 0.5})`;
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.1, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    // Spirox (Air: ジグザグ高速の六角シールド形)
    drawSpirox(ctx, x, y, w, h, rotation) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rotation);

        // Shadow
        ctx.fillStyle = this.colors.shadow;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const a = i * Math.PI / 3 + Math.PI / 6;
            ctx.lineTo(Math.cos(a) * w * 0.5 + 4, Math.sin(a) * h * 0.5 + 4);
        }
        ctx.closePath();
        ctx.fill();

        // Body
        const grad = this.createMetalGradient(ctx, -w * 0.5, -h * 0.5, w * 0.5, h * 0.5, 0, false);
        ctx.fillStyle = grad;
        ctx.strokeStyle = '#ff8800';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const a = i * Math.PI / 3 + Math.PI / 6;
            ctx.lineTo(Math.cos(a) * w * 0.5, Math.sin(a) * h * 0.5);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Orange center
        ctx.fillStyle = '#ff6600';
        ctx.beginPath();
        ctx.arc(0, 0, w * 0.18, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    // Dolgan (Air: 重装甲の三角型、耐久2発)
    drawDolgan(ctx, x, y, w, h, time, hitFlash) {
        ctx.save();
        ctx.translate(x, y);

        // Shadow
        ctx.fillStyle = this.colors.shadow;
        ctx.beginPath();
        ctx.moveTo(0 + 5, -h * 0.5 + 5);
        ctx.lineTo(-w * 0.5 + 5, h * 0.5 + 5);
        ctx.lineTo(w * 0.5 + 5, h * 0.5 + 5);
        ctx.closePath();
        ctx.fill();

        const grad = hitFlash ? '#ffffff' : this.createMetalGradient(ctx, -w * 0.5, -h * 0.5, w * 0.5, h * 0.5, 0, true);
        ctx.fillStyle = grad;
        ctx.strokeStyle = '#cc2200';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -h * 0.5);
        ctx.lineTo(-w * 0.5, h * 0.5);
        ctx.lineTo(w * 0.5, h * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Inner triangle detail
        ctx.strokeStyle = 'rgba(255,255,255,0.3)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, -h * 0.2);
        ctx.lineTo(-w * 0.22, h * 0.3);
        ctx.lineTo(w * 0.22, h * 0.3);
        ctx.closePath();
        ctx.stroke();

        // Red nose light
        const nosePulse = 0.5 + 0.5 * Math.sin(time * 5);
        ctx.fillStyle = `rgba(255, 30, 30, ${0.7 + nosePulse * 0.3})`;
        ctx.beginPath();
        ctx.arc(0, -h * 0.4, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    // Giradospario (Air: High-speed energy capsule, red and blue mixed glow)
    drawGiradospario(ctx, x, y, w, h, time) {
        ctx.save();
        ctx.translate(x, y);

        const r = w * 0.5;
        const pulse = 0.8 + 0.25 * Math.sin(time * 30);

        // 1. Outer cyan-blue aura glow
        ctx.fillStyle = `rgba(0, 242, 254, ${0.18 + 0.08 * Math.sin(time * 20)})`;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.6 * pulse, 0, Math.PI * 2);
        ctx.fill();

        // 2. Neon red middle glow
        ctx.fillStyle = `rgba(255, 0, 90, ${0.35 + 0.15 * Math.cos(time * 25)})`;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.25 * pulse, 0, Math.PI * 2);
        ctx.fill();

        // 3. Mixed energy core (radial gradient with white/red core and blue shell)
        const radGrad = ctx.createRadialGradient(-r * 0.1, -r * 0.1, 1, 0, 0, r);
        radGrad.addColorStop(0.0, '#ffffff'); // bright center
        radGrad.addColorStop(0.35, '#ff0055'); // hot neon red
        radGrad.addColorStop(0.75, '#00f2fe'); // deep cyan-blue
        radGrad.addColorStop(1.0, '#002540');
        ctx.fillStyle = radGrad;
        
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();

        // 4. Rotating intersecting rings (one red, one blue)
        ctx.rotate(time * 15);
        ctx.strokeStyle = '#00f2fe';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.9, r * 0.3, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#ff0055';
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.3, r * 0.9, 0, 0, Math.PI * 2);
        ctx.stroke();

        // 5. Center energy spark
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    // Nru (Ground: Hidden tower that grows)
    drawNru(ctx, x, y, size, state, growth) {
        if (state === 'hidden') return;
        
        ctx.save();
        ctx.translate(x, y);
        
        // Thicker and taller Obelisk shape
        const maxH = size * 3; // Taller
        const h = maxH * growth;
        const w = size * 1.5;  // Thicker

        const tipH = h * 0.15; // Pyramidion height at the top
        const bodyH = h - tipH;
        const topW = w * 0.7; // Tapers slightly at the top

        if (h > 1) {
            // Shadow extending to the bottom right
            ctx.fillStyle = this.colors.shadow;
            ctx.beginPath();
            ctx.moveTo(-w/2, 0);
            ctx.lineTo(-topW/2 + h*0.8, bodyH*0.8);
            ctx.lineTo(h*0.9, h*0.9); // tip shadow
            ctx.lineTo(topW/2 + h*0.8, bodyH*0.8);
            ctx.lineTo(w/2, 0);
            ctx.fill();

            // Colors for 3 visible faces to simulate metallic 3D hexagon
            const cLeft = '#666666';
            const cCenter = '#ffffff'; // brightest
            const cRight = '#999999';

            // Left body face
            ctx.fillStyle = cLeft;
            ctx.beginPath();
            ctx.moveTo(-w/2, 0);
            ctx.lineTo(-w/6, 0);
            ctx.lineTo(-topW/6, -bodyH);
            ctx.lineTo(-topW/2, -bodyH);
            ctx.fill();

            // Center body face
            ctx.fillStyle = cCenter;
            ctx.beginPath();
            ctx.moveTo(-w/6, 0);
            ctx.lineTo(w/6, 0);
            ctx.lineTo(topW/6, -bodyH);
            ctx.lineTo(-topW/6, -bodyH);
            ctx.fill();

            // Right body face
            ctx.fillStyle = cRight;
            ctx.beginPath();
            ctx.moveTo(w/6, 0);
            ctx.lineTo(w/2, 0);
            ctx.lineTo(topW/2, -bodyH);
            ctx.lineTo(topW/6, -bodyH);
            ctx.fill();

            // Tip left face
            ctx.fillStyle = '#888888';
            ctx.beginPath();
            ctx.moveTo(-topW/2, -bodyH);
            ctx.lineTo(-topW/6, -bodyH);
            ctx.lineTo(0, -h);
            ctx.fill();

            // Tip center face
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.moveTo(-topW/6, -bodyH);
            ctx.lineTo(topW/6, -bodyH);
            ctx.lineTo(0, -h);
            ctx.fill();

            // Tip right face
            ctx.fillStyle = '#aaaaaa';
            ctx.beginPath();
            ctx.moveTo(topW/6, -bodyH);
            ctx.lineTo(topW/2, -bodyH);
            ctx.lineTo(0, -h);
            ctx.fill();
            
            // Draw subtle lines to define the edges better
            ctx.strokeStyle = '#444444';
            ctx.lineWidth = 0.5;
            
            ctx.beginPath();
            // left inner ridge
            ctx.moveTo(-w/6, 0); ctx.lineTo(-topW/6, -bodyH); ctx.lineTo(0, -h);
            // right inner ridge
            ctx.moveTo(w/6, 0); ctx.lineTo(topW/6, -bodyH); ctx.lineTo(0, -h);
            // horizontal line between body and tip
            ctx.moveTo(-topW/2, -bodyH); ctx.lineTo(topW/2, -bodyH);
            ctx.stroke();
        }

        ctx.restore();
    }

    // ─────────────────────────────────────────────────────────────
    // NEW ORIGINAL ENEMIES (4 TYPES: Vortex, Zegroff, Zolgos, Gilgar)
    // ─────────────────────────────────────────────────────────────

    // 1. Vortex (ヴォルテクス): 青白いプラズマ回転リングドローン (空中)
    drawVortex(ctx, x, y, w, h, time) {
        ctx.save();
        ctx.translate(x, y);

        const r = w * 0.5;

        // Shadow
        ctx.fillStyle = this.colors.shadow;
        ctx.beginPath();
        ctx.arc(8, 8, r * 0.9, 0, Math.PI * 2);
        ctx.fill();

        // Outer Metallic Ring
        ctx.strokeStyle = '#00f2fe';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
        ctx.stroke();

        // Glowing cyan energy ring
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
        ctx.stroke();

        // 3 Orbiting metallic vanes (Spinning)
        const rot = time * 3;
        for (let i = 0; i < 3; i++) {
            const ang = rot + (i * Math.PI * 2 / 3);
            const vx = Math.cos(ang) * (r * 0.7);
            const vy = Math.sin(ang) * (r * 0.7);
            
            ctx.save();
            ctx.translate(vx, vy);
            ctx.rotate(ang + Math.PI / 2);
            
            ctx.fillStyle = '#b0c4de';
            ctx.strokeStyle = '#1b2a4a';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(0, -6);
            ctx.lineTo(4, 4);
            ctx.lineTo(-4, 4);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
        }

        // Center Pulsing Core
        const coreR = 5 + Math.sin(time * 6) * 1.5;
        const grad = ctx.createRadialGradient(0, 0, 1, 0, 0, coreR);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.5, '#00d2ff');
        grad.addColorStop(1, '#0040aa');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, coreR, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    // 2. Zegroff (ゼグロフ): 重装甲ステルス重巡戦闘機 (空中・耐久2)
    drawZegroff(ctx, x, y, w, h, time, hitFlash = false) {
        ctx.save();
        ctx.translate(x, y);

        const halfW = w * 0.55;
        const halfH = h * 0.65;

        // Ground shadow
        ctx.fillStyle = this.colors.shadow;
        ctx.beginPath();
        ctx.moveTo(10, -halfH + 10);
        ctx.lineTo(halfW + 10, halfH + 10);
        ctx.lineTo(0, halfH * 0.6 + 10);
        ctx.lineTo(-halfW + 10, halfH + 10);
        ctx.closePath();
        ctx.fill();

        if (hitFlash) {
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.moveTo(0, -halfH);
            ctx.lineTo(halfW, halfH);
            ctx.lineTo(0, halfH * 0.5);
            ctx.lineTo(-halfW, halfH);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
            return;
        }

        // Angular Arrowhead Jet Silhouette with Xevious Metallic Shading
        // Left Wing / Facet (Light silver highlight)
        ctx.fillStyle = '#d0d8e8';
        ctx.beginPath();
        ctx.moveTo(0, -halfH);
        ctx.lineTo(0, halfH * 0.5);
        ctx.lineTo(-halfW * 0.45, halfH * 0.7);
        ctx.lineTo(-halfW, halfH);
        ctx.lineTo(-halfW * 0.25, 0);
        ctx.closePath();
        ctx.fill();

        // Right Wing / Facet (Shadow side)
        ctx.fillStyle = '#687289';
        ctx.beginPath();
        ctx.moveTo(0, -halfH);
        ctx.lineTo(halfW * 0.25, 0);
        ctx.lineTo(halfW, halfH);
        ctx.lineTo(halfW * 0.45, halfH * 0.7);
        ctx.lineTo(0, halfH * 0.5);
        ctx.closePath();
        ctx.fill();

        // Center spine / cockpit canopy (Red / Gold Xenon visor)
        ctx.fillStyle = '#22252e';
        ctx.beginPath();
        ctx.moveTo(0, -halfH * 0.6);
        ctx.lineTo(4, -halfH * 0.1);
        ctx.lineTo(0, halfH * 0.25);
        ctx.lineTo(-4, -halfH * 0.1);
        ctx.closePath();
        ctx.fill();

        // Pulsing visor glow
        ctx.fillStyle = '#ff3344';
        ctx.beginPath();
        ctx.arc(0, -halfH * 0.1, 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Twin Thrusters
        const thrusterFlame = 4 + Math.sin(time * 15) * 3;
        ctx.fillStyle = '#ffaa00';
        ctx.fillRect(-halfW * 0.35, halfH * 0.65, 3, thrusterFlame);
        ctx.fillRect(halfW * 0.35 - 3, halfH * 0.65, 3, thrusterFlame);

        // Crisp Black Contours
        ctx.strokeStyle = '#121622';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(0, -halfH);
        ctx.lineTo(halfW, halfH);
        ctx.lineTo(0, halfH * 0.5);
        ctx.lineTo(-halfW, halfH);
        ctx.closePath();
        ctx.stroke();

        ctx.restore();
    }

    // 3. Zolgos (ゾルゴス): 六角形重地雷サイロ砲台 (地上・シールド開閉)
    drawZolgos(ctx, x, y, w, h, time, shieldActive = false) {
        ctx.save();
        ctx.translate(x, y);

        const r = w * 0.5;

        // Cast Ground Shadow
        ctx.fillStyle = this.colors.shadow;
        ctx.beginPath();
        ctx.ellipse(8, 8, r * 1.05, r * 0.9, 0, 0, Math.PI * 2);
        ctx.fill();

        // Heavy Concrete / Hexagonal Metallic Base
        ctx.fillStyle = '#4a5263';
        ctx.strokeStyle = '#252934';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const ang = (i * Math.PI / 3) + Math.PI / 6;
            const px = Math.cos(ang) * r;
            const py = Math.sin(ang) * (r * 0.88);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 3D Metallic Bevel Facets
        ctx.fillStyle = '#838e9e';
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const ang = (i * Math.PI / 3) + Math.PI / 6;
            const px = Math.cos(ang) * (r * 0.75);
            const py = Math.sin(ang) * (r * 0.66);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();

        // Center Silo Pit
        ctx.fillStyle = '#161920';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
        ctx.fill();

        // Heavy Plasma Cannon or Shield Emitter in Center
        if (shieldActive) {
            // Hexagonal Shimmering Barrier Shield
            ctx.strokeStyle = 'rgba(0, 240, 255, ' + (0.6 + Math.sin(time * 12) * 0.3) + ')';
            ctx.fillStyle = 'rgba(0, 240, 255, 0.25)';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(0, 0, r * 1.15, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Inner electric spark
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(0, 0, 4, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // Glowing Warning Red Core / Ready to fire
            const pulse = 3 + Math.sin(time * 8) * 1.5;
            ctx.fillStyle = '#ff2233';
            ctx.beginPath();
            ctx.arc(0, 0, pulse, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }

    // 4. Gilgar (ギルガル): ツインキャノンキャタピラ戦車 (地上)
    drawGilgar(ctx, x, y, w, h, time, direction = 'down') {
        ctx.save();
        ctx.translate(x, y);

        const hw = w * 0.5;
        const hh = h * 0.5;

        // Shadow
        ctx.fillStyle = this.colors.shadow;
        ctx.fillRect(-hw + 8, -hh + 8, w, h);

        // Tread 1: Left Crawler Track (Dark Charcoal with moving segments)
        ctx.fillStyle = '#2b2f3a';
        ctx.fillRect(-hw, -hh, hw * 0.45, h);
        // Tread 2: Right Crawler Track
        ctx.fillRect(hw - hw * 0.45, -hh, hw * 0.45, h);

        // Tread rungs (animation based on time)
        ctx.strokeStyle = '#555e70';
        ctx.lineWidth = 1;
        const offset = (time * 20) % 6;
        for (let ty = -hh + offset; ty < hh; ty += 6) {
            ctx.beginPath();
            ctx.moveTo(-hw, ty); ctx.lineTo(-hw + hw * 0.45, ty);
            ctx.moveTo(hw - hw * 0.45, ty); ctx.lineTo(hw, ty);
            ctx.stroke();
        }

        // Main Hull (Xevious Metallic Silver & Dark Grey)
        ctx.fillStyle = '#7a8599';
        ctx.strokeStyle = '#1b1e26';
        ctx.lineWidth = 1.2;
        ctx.fillRect(-hw * 0.55, -hh * 0.8, hw * 1.1, hh * 1.6);
        ctx.strokeRect(-hw * 0.55, -hh * 0.8, hw * 1.1, hh * 1.6);

        // Top Armor Chamfer (Light highlight facet)
        ctx.fillStyle = '#c5cfe0';
        ctx.beginPath();
        ctx.moveTo(-hw * 0.45, -hh * 0.7);
        ctx.lineTo(hw * 0.45, -hh * 0.7);
        ctx.lineTo(hw * 0.3, 0);
        ctx.lineTo(-hw * 0.3, 0);
        ctx.closePath();
        ctx.fill();

        // Twin Cannon Barrels (Pointing downward towards player)
        ctx.fillStyle = '#1e222d';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        // Left barrel
        ctx.fillRect(-6, hh * 0.2, 3.5, hh * 0.9);
        ctx.strokeRect(-6, hh * 0.2, 3.5, hh * 0.9);
        // Right barrel
        ctx.fillRect(2.5, hh * 0.2, 3.5, hh * 0.9);
        ctx.strokeRect(2.5, hh * 0.2, 3.5, hh * 0.9);

        // Turret Center Dome (Bronze/Gold Commander Hatch)
        ctx.fillStyle = '#e5a525';
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    // =========================================================================
    // STAGE 10 (10の倍数面) クリア後: 宇宙脱出＆立体自機・緑の惑星アプローチ演出
    // =========================================================================
    buildGreenPlanetTextures() {
        if (this._greenPlanetCache) return this._greenPlanetCache;

        const W = 360;
        const H = 180;

        // 1. シームレスな緑の惑星・地表テクスチャ（深海＋豊かな緑の大陸＋森林＋極冠）
        const landCanvas = document.createElement('canvas');
        landCanvas.width = W;
        landCanvas.height = H;
        const lg = landCanvas.getContext('2d');

        // 深いエメラルドサファイアの海洋ベース
        const oceanGrad = lg.createLinearGradient(0, 0, 0, H);
        oceanGrad.addColorStop(0.0, '#134e6f');
        oceanGrad.addColorStop(0.25, '#0b3e66');
        oceanGrad.addColorStop(0.5, '#0c5278');
        oceanGrad.addColorStop(0.75, '#0a3a5e');
        oceanGrad.addColorStop(1.0, '#124663');
        lg.fillStyle = oceanGrad;
        lg.fillRect(0, 0, W, H);

        // 浅瀬のターコイズ沿岸光沢＋多層グリーン大陸をシームレス（左右ラップ）描画
        const drawWrappedBlob = (ctx, cx, cy, rx, ry, rot, lobes, color) => {
            ctx.fillStyle = color;
            [-W, 0, W].forEach(ox => {
                ctx.save();
                ctx.translate(cx + ox, cy);
                ctx.rotate(rot);
                ctx.beginPath();
                const steps = 20;
                for (let i = 0; i <= steps; i++) {
                    const a = (i / steps) * Math.PI * 2;
                    const wave = 1
                        + 0.22 * Math.sin(a * 3 + lobes)
                        + 0.14 * Math.cos(a * 5 - lobes * 1.7)
                        + 0.08 * Math.sin(a * 7 + lobes * 0.5);
                    const px = Math.cos(a) * rx * wave;
                    const py = Math.sin(a) * ry * wave;
                    if (i === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                }
                ctx.closePath();
                ctx.fill();
                ctx.restore();
            });
        };

        const continents = [
            { x: 68,  y: 78,  rx: 56, ry: 34, rot: -0.22, seed: 1.1 },
            { x: 145, y: 112, rx: 46, ry: 28, rot:  0.30, seed: 2.4 },
            { x: 215, y: 66,  rx: 62, ry: 32, rot:  0.12, seed: 3.7 },
            { x: 298, y: 104, rx: 52, ry: 30, rot: -0.18, seed: 4.9 },
            { x: 18,  y: 126, rx: 38, ry: 22, rot:  0.25, seed: 5.8 },
            { x: 335, y: 54,  rx: 36, ry: 20, rot: -0.32, seed: 0.6 },
            { x: 118, y: 52,  rx: 28, ry: 16, rot:  0.10, seed: 6.3 }
        ];

        // 浅瀬のターコイズ縁取り
        continents.forEach(c => drawWrappedBlob(lg, c.x, c.y, c.rx * 1.12, c.ry * 1.14, c.rot, c.seed, 'rgba(34, 178, 170, 0.55)'));
        // 沿岸の明るい若草色
        continents.forEach(c => drawWrappedBlob(lg, c.x, c.y, c.rx, c.ry, c.rot, c.seed, '#4ec95b'));
        // 豊かなエメラルド草原
        continents.forEach(c => drawWrappedBlob(lg, c.x - 2, c.y - 1, c.rx * 0.82, c.ry * 0.80, c.rot, c.seed + 0.4, '#2aa34a'));
        // 深い原生林コア
        continents.forEach(c => drawWrappedBlob(lg, c.x + 2, c.y + 1, c.rx * 0.52, c.ry * 0.50, c.rot, c.seed + 1.2, '#176e34'));
        // 太陽光の当たる明るい緑の高地ハイライト
        continents.forEach(c => drawWrappedBlob(lg, c.x - 5, c.y - 4, c.rx * 0.30, c.ry * 0.24, c.rot, c.seed + 2.1, 'rgba(148, 240, 118, 0.62)'));

        // 南北の淡い極冠（氷と高緯度の雲）
        const northCap = lg.createLinearGradient(0, 0, 0, 26);
        northCap.addColorStop(0, 'rgba(225, 252, 245, 0.88)');
        northCap.addColorStop(0.6, 'rgba(180, 240, 225, 0.35)');
        northCap.addColorStop(1, 'rgba(180, 240, 225, 0)');
        lg.fillStyle = northCap;
        lg.fillRect(0, 0, W, 26);

        const southCap = lg.createLinearGradient(0, H - 24, 0, H);
        southCap.addColorStop(0, 'rgba(180, 240, 225, 0)');
        southCap.addColorStop(0.5, 'rgba(180, 240, 225, 0.32)');
        southCap.addColorStop(1, 'rgba(225, 252, 245, 0.85)');
        lg.fillStyle = southCap;
        lg.fillRect(0, H - 24, W, 24);

        // 2. シームレスな大気雲レイヤー
        const cloudCanvas = document.createElement('canvas');
        cloudCanvas.width = W;
        cloudCanvas.height = H;
        const cg = cloudCanvas.getContext('2d');
        const cloudStreaks = [
            { x: 40,  y: 44,  rx: 48, ry: 9,  rot: -0.08, seed: 1.5 },
            { x: 160, y: 38,  rx: 56, ry: 11, rot:  0.06, seed: 2.8 },
            { x: 280, y: 56,  rx: 44, ry: 8,  rot: -0.10, seed: 4.1 },
            { x: 95,  y: 92,  rx: 62, ry: 12, rot:  0.05, seed: 0.9 },
            { x: 230, y: 98,  rx: 52, ry: 10, rot: -0.07, seed: 3.3 },
            { x: 340, y: 86,  rx: 46, ry: 9,  rot:  0.08, seed: 5.2 },
            { x: 60,  y: 136, rx: 58, ry: 11, rot: -0.05, seed: 2.2 },
            { x: 195, y: 142, rx: 50, ry: 10, rot:  0.09, seed: 4.7 },
            { x: 310, y: 132, rx: 42, ry: 8,  rot: -0.06, seed: 1.9 }
        ];
        cloudStreaks.forEach(c => drawWrappedBlob(cg, c.x, c.y, c.rx, c.ry, c.rot, c.seed, 'rgba(240, 255, 250, 0.42)'));
        cloudStreaks.forEach(c => drawWrappedBlob(cg, c.x - 4, c.y - 1, c.rx * 0.62, c.ry * 0.52, c.rot, c.seed + 0.7, 'rgba(255, 255, 255, 0.55)'));

        this._greenPlanetCache = { landCanvas, cloudCanvas, W, H };
        return this._greenPlanetCache;
    }

    draw3DGreenPlanet(ctx, cx, cy, radius, time, alpha = 1.0) {
        if (radius <= 1 || alpha <= 0) return;
        const tex = this.buildGreenPlanetTextures();

        ctx.save();
        ctx.globalAlpha = alpha;

        // 1. 外側の大気レイリー散乱ハロー（エメラルド〜シアン）
        const haloGrad = ctx.createRadialGradient(cx - radius * 0.15, cy - radius * 0.15, radius * 0.85, cx, cy, radius * 1.48);
        haloGrad.addColorStop(0.0, 'rgba(95, 255, 190, 0.42)');
        haloGrad.addColorStop(0.35, 'rgba(40, 215, 175, 0.22)');
        haloGrad.addColorStop(0.7, 'rgba(20, 130, 170, 0.08)');
        haloGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = haloGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, radius * 1.48, 0, Math.PI * 2);
        ctx.fill();

        // 2. 惑星本体クリッピング
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.clip();

        // ベース深海
        ctx.fillStyle = '#093454';
        ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

        // 自転する緑の大陸レイヤー（左右シームレス2枚描画）
        const drawH = radius * 2.02;
        const drawW = drawH * (tex.W / tex.H);
        const landShift = ((time * 0.35) % drawW);
        const topY = cy - drawH * 0.5;
        ctx.drawImage(tex.landCanvas, cx - radius - landShift, topY, drawW, drawH);
        ctx.drawImage(tex.landCanvas, cx - radius - landShift + drawW, topY, drawW, drawH);

        // 少し速く流れる白い雲レイヤー
        const cloudShift = ((time * 0.56) % drawW);
        ctx.save();
        ctx.globalAlpha = alpha * 0.85;
        ctx.drawImage(tex.cloudCanvas, cx - radius - cloudShift, topY, drawW, drawH);
        ctx.drawImage(tex.cloudCanvas, cx - radius - cloudShift + drawW, topY, drawW, drawH);
        ctx.restore();

        // 3. 3D球面太陽光ハイライト（左上光源）
        const sunGrad = ctx.createRadialGradient(
            cx - radius * 0.38, cy - radius * 0.38, radius * 0.05,
            cx - radius * 0.25, cy - radius * 0.25, radius * 0.95
        );
        sunGrad.addColorStop(0.0, 'rgba(235, 255, 220, 0.34)');
        sunGrad.addColorStop(0.45, 'rgba(110, 245, 160, 0.10)');
        sunGrad.addColorStop(1.0, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = sunGrad;
        ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

        // 4. 球面の立体陰影＆夜側ターミネーター（右下に深い宇宙の影）
        const shadowGrad = ctx.createRadialGradient(
            cx - radius * 0.36, cy - radius * 0.34, radius * 0.28,
            cx - radius * 0.10, cy - radius * 0.08, radius * 1.18
        );
        shadowGrad.addColorStop(0.0, 'rgba(0, 0, 0, 0)');
        shadowGrad.addColorStop(0.56, 'rgba(5, 32, 48, 0.18)');
        shadowGrad.addColorStop(0.76, 'rgba(4, 20, 38, 0.62)');
        shadowGrad.addColorStop(0.92, 'rgba(2, 8, 20, 0.90)');
        shadowGrad.addColorStop(1.0, 'rgba(1, 4, 12, 0.96)');
        ctx.fillStyle = shadowGrad;
        ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

        // 5. 大気リム（フレネル発光エッジ）
        const rimGrad = ctx.createRadialGradient(cx, cy, radius * 0.78, cx, cy, radius);
        rimGrad.addColorStop(0.0, 'rgba(0, 0, 0, 0)');
        rimGrad.addColorStop(0.72, 'rgba(60, 240, 195, 0.18)');
        rimGrad.addColorStop(1.0, 'rgba(155, 255, 225, 0.72)');
        ctx.fillStyle = rimGrad;
        ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

        ctx.restore(); // end clip

        // 6. 左上の太陽側三日月リム光（立体感の決め手）
        ctx.save();
        ctx.strokeStyle = 'rgba(195, 255, 230, 0.68)';
        ctx.lineWidth = Math.max(1.2, radius * 0.025);
        ctx.beginPath();
        ctx.arc(cx, cy, radius - 0.5, Math.PI * 0.88, Math.PI * 1.62);
        ctx.stroke();
        ctx.restore();

        ctx.restore();
    }

    // リアルタイム3Dポリゴン投影＆ディレクショナルライティングによる立体自機（ソルバルウ型）描画
    draw3DShip(ctx, screenCx, screenCy, opts = {}) {
        const {
            scale = 1.0,
            pitch = 0,
            yaw = 0,
            roll = 0,
            time = 0,
            thrust = 1.0,
            planetGlow = 0.35,
            alpha = 1.0
        } = opts;

        if (alpha <= 0 || scale <= 0.01) return;

        // 自機3Dメッシュ（+X:右, +Y:上, +Z:機首前方）
        // 頂点定義: 実機（drawPlayer）の流線型シルエット＋赤トリム＋青キャノピー＋双発ノズルを立体化
        const V = [
            /* 0  */ [ 0.00, -0.04,  3.85], // 機首先端 (Sharp Nose)
            /* 1  */ [ 0.00,  0.34,  2.25], // 機首上面リッジ
            /* 2  */ [-0.40,  0.08,  2.15], // 機首左肩
            /* 3  */ [ 0.40,  0.08,  2.15], // 機首右肩
            /* 4  */ [ 0.00, -0.26,  2.10], // 機首下面キール

            /* 5  */ [ 0.00,  0.56,  0.90], // 胴体中央背骨（前）
            /* 6  */ [ 0.00,  0.50, -1.75], // 胴体中央背骨（後）
            /* 7  */ [-0.66,  0.18,  0.85], // 胴体左肩（前）
            /* 8  */ [ 0.66,  0.18,  0.85], // 胴体右肩（前）
            /* 9  */ [-0.74,  0.14, -2.15], // 胴体左肩（後）
            /* 10 */ [ 0.74,  0.14, -2.15], // 胴体右肩（後）
            /* 11 */ [-0.50, -0.30,  0.85], // 胴体左下面（前）
            /* 12 */ [ 0.50, -0.30,  0.85], // 胴体右下面（前）
            /* 13 */ [-0.56, -0.32, -2.15], // 胴体左下面（後）
            /* 14 */ [ 0.56, -0.32, -2.15], // 胴体右下面（後）
            /* 15 */ [ 0.00, -0.44,  0.75], // 下面キール（前）
            /* 16 */ [ 0.00, -0.38, -2.15], // 下面キール（後）
            /* 17 */ [ 0.00,  0.34, -2.28], // 後部テール上端

            // ガラスキャノピー（隆起した立体コックピット）
            /* 18 */ [ 0.00,  0.58,  1.65], // キャノピー前端
            /* 19 */ [-0.34,  0.50,  0.65], // キャノピー左前
            /* 20 */ [ 0.34,  0.50,  0.65], // キャノピー右前
            /* 21 */ [ 0.00,  1.05,  0.35], // キャノピー頂点
            /* 22 */ [-0.31,  0.52, -0.50], // キャノピー左後
            /* 23 */ [ 0.31,  0.52, -0.50], // キャノピー右後
            /* 24 */ [ 0.00,  0.60, -1.05], // キャノピー後端

            // 左主翼（厚み付きデルタ翼）
            /* 25 */ [-0.64,  0.12,  0.45], // 左翼付け根前（上）
            /* 26 */ [-1.62,  0.04, -0.45], // 左翼中折れ（上）
            /* 27 */ [-2.88, -0.18, -1.90], // 左翼端（上）
            /* 28 */ [-0.72,  0.08, -2.02], // 左翼付け根後（上）
            /* 29 */ [-0.60, -0.06,  0.42], // 左翼付け根前（下）
            /* 30 */ [-1.60, -0.08, -0.48], // 左翼中折れ（下）
            /* 31 */ [-2.84, -0.24, -1.90], // 左翼端（下）
            /* 32 */ [-0.68, -0.10, -2.02], // 左翼付け根後（下）

            // 右主翼（厚み付きデルタ翼）
            /* 33 */ [ 0.64,  0.12,  0.45], // 右翼付け根前（上）
            /* 34 */ [ 1.62,  0.04, -0.45], // 右翼中折れ（上）
            /* 35 */ [ 2.88, -0.18, -1.90], // 右翼端（上）
            /* 36 */ [ 0.72,  0.08, -2.02], // 右翼付け根後（上）
            /* 37 */ [ 0.60, -0.06,  0.42], // 右翼付け根前（下）
            /* 38 */ [ 1.60, -0.08, -0.48], // 右翼中折れ（下）
            /* 39 */ [ 2.84, -0.24, -1.90], // 右翼端（下）
            /* 40 */ [ 0.68, -0.10, -2.02], // 右翼付け根後（下）

            // ゼビウス風・主翼の赤トリムストライプ（翼上面にわずかに浮かせた立体装飾）
            /* 41 */ [-1.42,  0.08, -0.60],
            /* 42 */ [-2.35, -0.08, -1.58],
            /* 43 */ [-2.08, -0.06, -1.78],
            /* 44 */ [-1.25,  0.09, -1.10],

            /* 45 */ [ 1.42,  0.08, -0.60],
            /* 46 */ [ 2.35, -0.08, -1.58],
            /* 47 */ [ 2.08, -0.06, -1.78],
            /* 48 */ [ 1.25,  0.09, -1.10],

            // 双発傾斜垂直尾翼フィン（背後視点での立体シルエットを大幅強化）
            /* 49 */ [-0.66,  0.16, -0.85],
            /* 50 */ [-0.88,  0.86, -1.95],
            /* 51 */ [-0.82,  0.76, -2.28],
            /* 52 */ [-0.68,  0.14, -2.12],

            /* 53 */ [ 0.66,  0.16, -0.85],
            /* 54 */ [ 0.88,  0.86, -1.95],
            /* 55 */ [ 0.82,  0.76, -2.28],
            /* 56 */ [ 0.68,  0.14, -2.12]
        ];

        // 面定義: 右手系外向き法線（[indices], rgb色, spec金属度, doubleSided）
        const silverHi   = [218, 228, 242];
        const silverMid  = [178, 192, 212];
        const silverDark = [115, 130, 152];
        const redTrim    = [225, 42, 54];
        const canopyCol  = [32, 185, 238];
        const engineBack = [46, 56, 72];

        const FACES = [
            // 機首レッドコーン（4面）
            { idx: [0, 2, 1],     col: redTrim,    spec: 0.7 },
            { idx: [0, 1, 3],     col: redTrim,    spec: 0.7 },
            { idx: [0, 4, 2],     col: redTrim,    spec: 0.4 },
            { idx: [0, 3, 4],     col: redTrim,    spec: 0.4 },

            // 前部胴体上面・側面・下面
            { idx: [1, 2, 7, 5],  col: silverHi,   spec: 0.85 },
            { idx: [1, 5, 8, 3],  col: silverHi,   spec: 0.85 },
            { idx: [2, 4, 15, 11, 7], col: silverDark, spec: 0.4 },
            { idx: [3, 8, 12, 15, 4], col: silverDark, spec: 0.4 },

            // 中央〜後部胴体（上面・側面・下面・後端パネル）
            { idx: [5, 7, 9, 6],  col: silverHi,   spec: 0.85 },
            { idx: [5, 6, 10, 8], col: silverHi,   spec: 0.85 },
            { idx: [7, 11, 13, 9], col: silverMid, spec: 0.65 },
            { idx: [8, 10, 14, 12], col: silverMid, spec: 0.65 },
            { idx: [11, 15, 16, 13], col: silverDark, spec: 0.3 },
            { idx: [12, 14, 16, 15], col: silverDark, spec: 0.3 },
            // 後端バルクヘッド（カメラに直接向き合う重要面！）
            { idx: [9, 13, 16, 14, 10, 17, 6], col: engineBack, spec: 0.35, doubleSided: true },

            // ガラスキャノピー（6面ドーム）
            { idx: [18, 19, 21],     col: canopyCol, spec: 1.0 },
            { idx: [18, 21, 20],     col: canopyCol, spec: 1.0 },
            { idx: [19, 22, 21],     col: canopyCol, spec: 1.0 },
            { idx: [20, 21, 23],     col: canopyCol, spec: 1.0 },
            { idx: [22, 24, 21],     col: canopyCol, spec: 1.0 },
            { idx: [21, 24, 23],     col: canopyCol, spec: 1.0 },

            // 左主翼（上面・下面・前縁・後縁厚み）
            { idx: [25, 26, 27, 28], col: silverHi,   spec: 0.85 },
            { idx: [28, 27, 31, 32], col: silverDark, spec: 0.55, doubleSided: true }, // 左翼後端厚み
            { idx: [25, 29, 30, 26], col: silverMid,  spec: 0.65 }, // 前縁
            { idx: [26, 30, 31, 27], col: silverMid,  spec: 0.65 }, // 外前縁
            { idx: [32, 31, 30, 29], col: silverDark, spec: 0.30 }, // 下面

            // 右主翼（上面・下面・前縁・後縁厚み）
            { idx: [33, 36, 35, 34], col: silverHi,   spec: 0.85 },
            { idx: [36, 40, 39, 35], col: silverDark, spec: 0.55, doubleSided: true }, // 右翼後端厚み
            { idx: [33, 34, 38, 37], col: silverMid,  spec: 0.65 },
            { idx: [34, 35, 39, 38], col: silverMid,  spec: 0.65 },
            { idx: [37, 38, 39, 40], col: silverDark, spec: 0.30 },

            // 左右翼の赤トリムストライプ
            { idx: [41, 42, 43, 44], col: redTrim, spec: 0.65, doubleSided: true },
            { idx: [45, 48, 47, 46], col: redTrim, spec: 0.65, doubleSided: true },

            // 双発傾斜垂直尾翼（両面描画）
            { idx: [49, 50, 51, 52], col: silverMid, spec: 0.75, doubleSided: true },
            { idx: [53, 56, 55, 54], col: silverMid, spec: 0.75, doubleSided: true }
        ];

        // 3D回転行列（Roll -> Pitch -> Yaw）
        const cr = Math.cos(roll),  sr = Math.sin(roll);
        const cp = Math.cos(pitch), sp = Math.sin(pitch);
        const cy = Math.cos(yaw),   sy = Math.sin(yaw);

        const transformPoint = (p) => {
            // Roll (around Z)
            let x = p[0] * cr - p[1] * sr;
            let y = p[0] * sr + p[1] * cr;
            let z = p[2];
            // Pitch (around X)
            let y2 = y * cp - z * sp;
            let z2 = y * sp + z * cp;
            // Yaw (around Y)
            let x3 = x * cy + z2 * sy;
            let z3 = -x * sy + z2 * cy;
            return [x3, y2, z3];
        };

        const camY = 1.45;
        const camDist = 9.2;
        const fov = 260 * scale;

        const project = (pt) => {
            const dz = Math.max(1.2, pt[2] + camDist);
            const k = fov / dz;
            return {
                x: screenCx + pt[0] * k,
                y: screenCy - (pt[1] - camY) * k,
                z: dz,
                k: k
            };
        };

        const TV = V.map(transformPoint);
        const PV = TV.map(project);

        // 光源方向（左上の太陽光＋正面の緑惑星からの環境反射）
        const L = [-0.52, 0.74, 0.42];
        const lLen = Math.hypot(L[0], L[1], L[2]);
        L[0] /= lLen; L[1] /= lLen; L[2] /= lLen;

        // 可視面を集めてZソート（ファー・トゥ・ニア）
        const renderList = [];
        for (let fi = 0; fi < FACES.length; fi++) {
            const f = FACES[fi];
            const pts3 = f.idx.map(i => TV[i]);
            const pts2 = f.idx.map(i => PV[i]);

            const p0 = pts3[0], p1 = pts3[1], p2 = pts3[2];
            const e1x = p1[0] - p0[0], e1y = p1[1] - p0[1], e1z = p1[2] - p0[2];
            const e2x = p2[0] - p0[0], e2y = p2[1] - p0[1], e2z = p2[2] - p0[2];
            let nx = e1y * e2z - e1z * e2y;
            let ny = e1z * e2x - e1x * e2z;
            let nz = e1x * e2y - e1y * e2x;
            const nLen = Math.hypot(nx, ny, nz) || 1;
            nx /= nLen; ny /= nLen; nz /= nLen;

            // 面中心
            let cx3 = 0, cy3 = 0, cz3 = 0;
            for (let k = 0; k < pts3.length; k++) {
                cx3 += pts3[k][0]; cy3 += pts3[k][1]; cz3 += pts3[k][2];
            }
            cx3 /= pts3.length; cy3 /= pts3.length; cz3 /= pts3.length;

            // 視線ベクトル（面からカメラへ）
            let vx = -cx3, vy = camY - cy3, vz = -camDist - cz3;
            const vLen = Math.hypot(vx, vy, vz) || 1;
            vx /= vLen; vy /= vLen; vz /= vLen;

            const ndotv = nx * vx + ny * vy + nz * vz;
            if (!f.doubleSided && ndotv <= -0.02) continue;
            if (f.doubleSided && ndotv < 0) {
                nx = -nx; ny = -ny; nz = -nz;
            }

            // Lambert拡散光 + Blinn-Phong鏡面ハイライト + 緑惑星からの照り返し
            const diff = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);
            let hx = L[0] + vx, hy = L[1] + vy, hz = L[2] + vz;
            const hLen = Math.hypot(hx, hy, hz) || 1;
            hx /= hLen; hy /= hLen; hz /= hLen;
            const spec = Math.pow(Math.max(0, nx * hx + ny * hy + nz * hz), 18) * (f.spec || 0.5);
            const greenBounce = Math.max(0, nz) * planetGlow * 0.28;

            const shade = 0.28 + diff * 0.72;
            const r = Math.min(255, Math.round(f.col[0] * shade + spec * 155));
            const g = Math.min(255, Math.round(f.col[1] * shade + spec * 165 + greenBounce * 130));
            const b = Math.min(255, Math.round(f.col[2] * shade + spec * 180 + greenBounce * 85));

            let avgZ = 0;
            for (let k = 0; k < pts2.length; k++) avgZ += pts2[k].z;
            avgZ /= pts2.length;

            renderList.push({
                pts2,
                z: avgZ,
                fill: `rgb(${r},${g},${b})`,
                stroke: `rgba(${Math.max(0, r - 42)},${Math.max(0, g - 42)},${Math.max(0, b - 36)},0.85)`
            });
        }

        renderList.sort((a, b) => b.z - a.z);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.lineJoin = 'round';

        // ポリゴン本体描画
        for (let i = 0; i < renderList.length; i++) {
            const item = renderList[i];
            ctx.fillStyle = item.fill;
            ctx.strokeStyle = item.stroke;
            ctx.lineWidth = Math.max(0.7, 1.1 * scale);
            ctx.beginPath();
            ctx.moveTo(item.pts2[0].x, item.pts2[0].y);
            for (let j = 1; j < item.pts2.length; j++) {
                ctx.lineTo(item.pts2[j].x, item.pts2[j].y);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }

        // 双発リアスラスター＆立体アフターバーナー噴射炎（カメラ側なので最後に重ねる）
        const thrusterOffsets = [-0.34, 0.34];
        const flicker = 1.0 + 0.16 * Math.sin(time * 0.95) + 0.08 * Math.cos(time * 1.7);
        const plumeLen = (2.1 + thrust * 1.9) * flicker;

        thrusterOffsets.forEach(tx => {
            const nozzleBase = project(transformPoint([tx, -0.06, -2.24]));
            const plumeMid   = project(transformPoint([tx, -0.06, -2.24 - plumeLen * 0.45]));
            const plumeTip   = project(transformPoint([tx, -0.06, -2.24 - plumeLen]));
            const nr = Math.max(2.2, 0.23 * nozzleBase.k);

            // 金属ノズルリング
            ctx.fillStyle = '#141a24';
            ctx.beginPath();
            ctx.arc(nozzleBase.x, nozzleBase.y, nr * 1.25, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#6f829c';
            ctx.lineWidth = Math.max(0.9, 1.4 * scale);
            ctx.stroke();

            // 加算合成のボリューメトリック・プラズマ噴射コーン
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';

            // 外側シアン炎コーン
            const perpAngle = Math.atan2(plumeTip.y - nozzleBase.y, plumeTip.x - nozzleBase.x) + Math.PI * 0.5;
            const px = Math.cos(perpAngle) * nr * 1.15;
            const py = Math.sin(perpAngle) * nr * 1.15;
            const coneGrad = ctx.createLinearGradient(nozzleBase.x, nozzleBase.y, plumeTip.x, plumeTip.y);
            coneGrad.addColorStop(0.0, 'rgba(255, 255, 255, 0.95)');
            coneGrad.addColorStop(0.28, 'rgba(70, 235, 255, 0.85)');
            coneGrad.addColorStop(0.68, 'rgba(0, 120, 255, 0.42)');
            coneGrad.addColorStop(1.0, 'rgba(0, 40, 180, 0)');
            ctx.fillStyle = coneGrad;
            ctx.beginPath();
            ctx.moveTo(nozzleBase.x - px, nozzleBase.y - py);
            ctx.lineTo(nozzleBase.x + px, nozzleBase.y + py);
            ctx.lineTo(plumeTip.x, plumeTip.y);
            ctx.closePath();
            ctx.fill();

            // 内側ホワイトホットコア炎
            const px2 = Math.cos(perpAngle) * nr * 0.55;
            const py2 = Math.sin(perpAngle) * nr * 0.55;
            ctx.fillStyle = 'rgba(230, 252, 255, 0.92)';
            ctx.beginPath();
            ctx.moveTo(nozzleBase.x - px2, nozzleBase.y - py2);
            ctx.lineTo(nozzleBase.x + px2, nozzleBase.y + py2);
            ctx.lineTo(plumeMid.x, plumeMid.y);
            ctx.closePath();
            ctx.fill();

            // ノズル口ハロー
            const halo = ctx.createRadialGradient(nozzleBase.x, nozzleBase.y, 1, nozzleBase.x, nozzleBase.y, nr * 2.8);
            halo.addColorStop(0.0, 'rgba(255, 255, 255, 0.9)');
            halo.addColorStop(0.35, 'rgba(0, 225, 255, 0.55)');
            halo.addColorStop(1.0, 'rgba(0, 100, 255, 0)');
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(nozzleBase.x, nozzleBase.y, nr * 2.8, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();
        });

        ctx.restore();
    }

    // =========================================================================
    // 3D SPACE SHOOTING STAGE: 立体敵機・3Dデブリ・3D照準レティクル描画
    // =========================================================================
    draw3DSpaceEnemy(ctx, e, sx, sy, persp, time) {
        const sc = Math.max(0.16, persp * 1.85);
        const flash = (e.hitFlash > 0);
        ctx.save();
        ctx.translate(sx, sy);

        if (e.type === 'fighter3d') {
            // 立体エネミー戦闘機（クリムゾン＆ガンメタル・前方スイープ翼）
            ctx.rotate(e.bank || 0);
            ctx.scale(sc, sc);

            // エンジン残光
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            const eng = ctx.createRadialGradient(0, -4, 1, 0, -4, 22);
            eng.addColorStop(0, 'rgba(255, 220, 120, 0.9)');
            eng.addColorStop(0.5, 'rgba(255, 60, 20, 0.45)');
            eng.addColorStop(1, 'rgba(255, 0, 0, 0)');
            ctx.fillStyle = eng;
            ctx.beginPath(); ctx.arc(0, -4, 22, 0, Math.PI * 2); ctx.fill();
            ctx.restore();

            // 左主翼（立体ファセット）
            ctx.fillStyle = flash ? '#ffffff' : '#9c1b2e';
            ctx.beginPath();
            ctx.moveTo(-6, -2); ctx.lineTo(-42, 10); ctx.lineTo(-34, -8); ctx.lineTo(-8, -10);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = flash ? '#ffffff' : '#d9384a';
            ctx.beginPath();
            ctx.moveTo(-6, -2); ctx.lineTo(-34, -8); ctx.lineTo(-8, -10);
            ctx.closePath(); ctx.fill();

            // 右主翼
            ctx.fillStyle = flash ? '#ffffff' : '#6e1020';
            ctx.beginPath();
            ctx.moveTo(6, -2); ctx.lineTo(42, 10); ctx.lineTo(34, -8); ctx.lineTo(8, -10);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = flash ? '#ffffff' : '#b82538';
            ctx.beginPath();
            ctx.moveTo(6, -2); ctx.lineTo(34, -8); ctx.lineTo(8, -10);
            ctx.closePath(); ctx.fill();

            // 上部垂直フィン
            ctx.fillStyle = flash ? '#ffffff' : '#435066';
            ctx.beginPath();
            ctx.moveTo(0, -24); ctx.lineTo(-7, -6); ctx.lineTo(7, -6);
            ctx.closePath(); ctx.fill();

            // 胴体フロントファセット（カメラに向かって迫る3Dシルエット）
            ctx.fillStyle = flash ? '#ffffff' : '#586780';
            ctx.beginPath();
            ctx.moveTo(0, -14); ctx.lineTo(-14, 0); ctx.lineTo(0, 14); ctx.lineTo(14, 0);
            ctx.closePath(); ctx.fill();
            ctx.fillStyle = flash ? '#ffffff' : '#263042';
            ctx.beginPath();
            ctx.moveTo(0, 0); ctx.lineTo(14, 0); ctx.lineTo(0, 14); ctx.lineTo(-14, 0);
            ctx.closePath(); ctx.fill();

            // 発光オレンジキャノピー・センサーアイ
            ctx.fillStyle = flash ? '#ffffff' : '#ffbe30';
            ctx.beginPath();
            ctx.moveTo(0, -6); ctx.lineTo(-7, 1); ctx.lineTo(0, 5); ctx.lineTo(7, 1);
            ctx.closePath(); ctx.fill();

            ctx.strokeStyle = 'rgba(255,255,255,0.32)';
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.moveTo(-42, 10); ctx.lineTo(-8, -10); ctx.lineTo(0, -14);
            ctx.lineTo(8, -10); ctx.lineTo(42, 10);
            ctx.stroke();

        } else if (e.type === 'drone3d') {
            // リアルタイム3D回転・八面体クリスタル戦闘ドローン
            const r = 24 * sc;
            const ay = time * 0.06 + (e.seed || 0);
            const ax = time * 0.04 + (e.seed || 0) * 0.7;
            const cy = Math.cos(ay), sy2 = Math.sin(ay);
            const cx = Math.cos(ax), sx2 = Math.sin(ax);

            const verts = [
                [0, 1, 0], [0, -1, 0],
                [1, 0, 0], [-1, 0, 0],
                [0, 0, 1], [0, 0, -1]
            ].map(([x, y, z]) => {
                // Rotate Y then X
                const x1 = x * cy + z * sy2;
                const z1 = -x * sy2 + z * cy;
                const y2 = y * cx - z1 * sx2;
                const z2 = y * sx2 + z1 * cx;
                return [x1 * r, -y2 * r, z2];
            });

            const tris = [
                [0, 4, 2], [0, 2, 5], [0, 5, 3], [0, 3, 4],
                [1, 2, 4], [1, 5, 2], [1, 3, 5], [1, 4, 3]
            ];
            const faces = [];
            tris.forEach(([a, b, c]) => {
                const p0 = verts[a], p1 = verts[b], p2 = verts[c];
                const crossZ = (p1[0] - p0[0]) * (p2[1] - p0[1]) - (p1[1] - p0[1]) * (p2[0] - p0[0]);
                if (crossZ <= 0) return; // backface cull
                const avgZ = (p0[2] + p1[2] + p2[2]) / 3;
                const shade = Math.max(0.32, Math.min(1.0, 0.55 + (p0[1] + p1[1] + p2[1]) / (-r * 4.5) + avgZ * 0.25));
                faces.push({ p0, p1, p2, avgZ, shade });
            });
            faces.sort((a, b) => a.avgZ - b.avgZ);

            faces.forEach(f => {
                if (flash) {
                    ctx.fillStyle = '#ffffff';
                } else {
                    const rr = Math.round(185 * f.shade + 55);
                    const gg = Math.round(120 * f.shade + 20);
                    const bb = Math.round(230 * f.shade + 25);
                    ctx.fillStyle = `rgb(${Math.min(255, rr)},${Math.min(255, gg)},${Math.min(255, bb)})`;
                }
                ctx.beginPath();
                ctx.moveTo(f.p0[0], f.p0[1]);
                ctx.lineTo(f.p1[0], f.p1[1]);
                ctx.lineTo(f.p2[0], f.p2[1]);
                ctx.closePath();
                ctx.fill();
                ctx.strokeStyle = 'rgba(255, 235, 160, 0.75)';
                ctx.lineWidth = Math.max(0.8, 1.3 * sc);
                ctx.stroke();
            });

            // 中心のエネルギーコア発光
            ctx.fillStyle = flash ? '#ffffff' : '#ffeb6b';
            ctx.beginPath();
            ctx.arc(0, 0, Math.max(2, 5.5 * sc), 0, Math.PI * 2);
            ctx.fill();

        } else if (e.type === 'asteroid3d') {
            // 回転する要塞残骸／立体スペースデブリ
            ctx.rotate(time * (e.rotSpd || 0.04) + (e.seed || 0));
            ctx.scale(sc, sc);

            const pts = [
                [-20, -14], [-4, -24], [18, -16], [24, 4],
                [14, 21], [-8, 22], [-23, 8]
            ];
            ctx.fillStyle = flash ? '#ffffff' : '#3a4252';
            ctx.beginPath();
            pts.forEach(([px, py], i) => {
                if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            });
            ctx.closePath();
            ctx.fill();

            // 光の当たる左上ファセット
            ctx.fillStyle = flash ? '#ffffff' : '#65728a';
            ctx.beginPath();
            ctx.moveTo(-20, -14); ctx.lineTo(-4, -24); ctx.lineTo(18, -16);
            ctx.lineTo(2, -2); ctx.lineTo(-23, 8);
            ctx.closePath();
            ctx.fill();

            // 影の右下ファセット
            ctx.fillStyle = flash ? '#ffffff' : '#1b202b';
            ctx.beginPath();
            ctx.moveTo(2, -2); ctx.lineTo(24, 4); ctx.lineTo(14, 21); ctx.lineTo(-8, 22);
            ctx.closePath();
            ctx.fill();

            // 灼熱の亀裂ライン
            if (!flash) {
                ctx.strokeStyle = '#ff6a22';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(-10, -8); ctx.lineTo(2, -2); ctx.lineTo(10, 9);
                ctx.stroke();
            }

            ctx.strokeStyle = '#111620';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            pts.forEach(([px, py], i) => {
                if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
            });
            ctx.closePath();
            ctx.stroke();

        } else if (e.type === 'cruiser3d') {
            // 3D重装甲エスコート・ガンシップ（中ボス格の立体宇宙巡洋艦！）
            ctx.rotate((e.bank || 0) * 0.5);
            ctx.scale(sc * 1.15, sc * 1.15);

            // 外翼＆大型装甲ナセル
            ctx.fillStyle = flash ? '#ffffff' : '#2a223e';
            ctx.beginPath();
            ctx.moveTo(-64, 4); ctx.lineTo(-42, -16); ctx.lineTo(42, -16); ctx.lineTo(64, 4);
            ctx.lineTo(48, 20); ctx.lineTo(-48, 20);
            ctx.closePath(); ctx.fill();

            // 上部ハイライト装甲甲板
            ctx.fillStyle = flash ? '#ffffff' : '#584b7d';
            ctx.beginPath();
            ctx.moveTo(-48, -6); ctx.lineTo(-28, -22); ctx.lineTo(28, -22); ctx.lineTo(48, -6);
            ctx.lineTo(24, 2); ctx.lineTo(-24, 2);
            ctx.closePath(); ctx.fill();

            // 左右の真紅ウェポンポッド
            [-40, 40].forEach(px => {
                ctx.fillStyle = flash ? '#ffffff' : '#a81e38';
                ctx.fillRect(px - 10, -10, 20, 22);
                ctx.fillStyle = flash ? '#ffffff' : '#ff5268';
                ctx.fillRect(px - 8, -8, 16, 5);
                // 砲口グロー
                ctx.fillStyle = '#ffdf66';
                ctx.beginPath(); ctx.arc(px, 6, 4.2, 0, Math.PI * 2); ctx.fill();
            });

            // 中央艦橋＋脈動コアアイ
            ctx.fillStyle = flash ? '#ffffff' : '#333f57';
            ctx.beginPath();
            ctx.moveTo(0, -28); ctx.lineTo(-18, -6); ctx.lineTo(-14, 16);
            ctx.lineTo(14, 16); ctx.lineTo(18, -6);
            ctx.closePath(); ctx.fill();

            const pulse = 0.7 + 0.3 * Math.sin(time * 0.22);
            ctx.fillStyle = flash ? '#ffffff' : `rgba(255, 70, 95, ${pulse.toFixed(2)})`;
            ctx.beginPath(); ctx.arc(0, 1, 9, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fff5b8';
            ctx.beginPath(); ctx.arc(0, 1, 4.2, 0, Math.PI * 2); ctx.fill();

            // 輪郭エッジ
            ctx.strokeStyle = 'rgba(210, 190, 255, 0.55)';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(-64, 4); ctx.lineTo(-42, -16); ctx.lineTo(-28, -22);
            ctx.lineTo(0, -28); ctx.lineTo(28, -22); ctx.lineTo(42, -16); ctx.lineTo(64, 4);
            ctx.stroke();

            // HPバー（ダメージが入っている時のみ頭上に表示）
            if (e.maxHp > 1 && e.hp < e.maxHp) {
                const bw = 72;
                const ratio = Math.max(0, e.hp / e.maxHp);
                ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
                ctx.fillRect(-bw * 0.5, -38, bw, 6);
                ctx.fillStyle = ratio > 0.4 ? '#00f2fe' : '#ff3b5c';
                ctx.fillRect(-bw * 0.5 + 1, -37, (bw - 2) * ratio, 4);
            }
        }

        ctx.restore();
    }

    // スターフォックス風の2重奥行き3D照準レティクル＋ロックオンマーカー
    draw3DAimReticle(ctx, nearX, nearY, farX, farY, lockedPos, time) {
        ctx.save();

        // 1. 奥行き接続ガイドライン（極薄シアン）
        ctx.strokeStyle = 'rgba(0, 235, 255, 0.22)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(nearX - 20, nearY - 14); ctx.lineTo(farX - 11, farY - 8);
        ctx.moveTo(nearX + 20, nearY - 14); ctx.lineTo(farX + 11, farY - 8);
        ctx.moveTo(nearX - 20, nearY + 14); ctx.lineTo(farX - 11, farY + 8);
        ctx.moveTo(nearX + 20, nearY + 14); ctx.lineTo(farX + 11, farY + 8);
        ctx.stroke();

        // 2. 手前照準ブラケット（大）
        const drawBracket = (x, y, rw, rh, col, lw) => {
            const c = Math.min(rw, rh) * 0.42;
            ctx.strokeStyle = col;
            ctx.lineWidth = lw;
            ctx.beginPath();
            ctx.moveTo(x - rw, y - rh + c); ctx.lineTo(x - rw, y - rh); ctx.lineTo(x - rw + c, y - rh);
            ctx.moveTo(x + rw - c, y - rh); ctx.lineTo(x + rw, y - rh); ctx.lineTo(x + rw, y - rh + c);
            ctx.moveTo(x - rw, y + rh - c); ctx.lineTo(x - rw, y + rh); ctx.lineTo(x - rw + c, y + rh);
            ctx.moveTo(x + rw - c, y + rh); ctx.lineTo(x + rw, y + rh); ctx.lineTo(x + rw, y + rh - c);
            ctx.stroke();
        };

        const isLocked = Boolean(lockedPos);
        drawBracket(nearX, nearY, 22, 16, isLocked ? 'rgba(255, 225, 65, 0.85)' : 'rgba(65, 240, 255, 0.72)', 1.8);
        drawBracket(farX, farY, 12, 9, isLocked ? 'rgba(255, 130, 45, 0.92)' : 'rgba(65, 240, 255, 0.55)', 1.4);

        // 中心点
        ctx.fillStyle = isLocked ? '#ffeb3b' : '#66f6ff';
        ctx.beginPath(); ctx.arc(farX, farY, 2, 0, Math.PI * 2); ctx.fill();

        // 3. ロックオン中の回転ひし形マーカー（敵の上にピタッと吸着！）
        if (lockedPos) {
            ctx.save();
            ctx.translate(lockedPos.x, lockedPos.y);
            ctx.rotate(time * 0.14);
            const r = Math.max(12, lockedPos.r || 18);
            ctx.strokeStyle = (Math.floor(time / 4) % 2 === 0) ? '#ffee44' : '#ff5533';
            ctx.lineWidth = 2.0;
            ctx.strokeRect(-r * 0.7, -r * 0.7, r * 1.4, r * 1.4);
            ctx.restore();
        }

        ctx.restore();
    }
}


