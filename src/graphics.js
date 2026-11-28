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

    // Giant Boss (Stage-Specific Custom Silhouettes & Shapes)
    drawBandoagenesis(ctx, x, y, size, coreExposed, coreHealth, time, rotation = 0, scale = 1.0, hatches = [], stageThemeIndex = 1) {
        ctx.save();
        ctx.translate(x, y);

        const w = size;
        const h = size;

        // Stage 1 default: Bandoagenesis (Silver Octagon)
        let hullDark = '#2b313d';
        let hullMid = '#626d83';
        let hullLight = '#bcc3d4';
        let trimColor = '#ff3b30';
        let coreProtectedColor = 'rgba(0, 180, 255, ';
        let coreExposedColor = 'rgba(255, 30, 30, ';

        if (stageThemeIndex === 2) {
            // Stage 2: Thunder Citadel (Gold & Amber Hexagon with 6 Sand Turbine Pods)
            hullDark = '#3d2e0a';
            hullMid = '#8c7028';
            hullLight = '#e8c060';
            trimColor = '#ff6600';
            coreProtectedColor = 'rgba(0, 242, 254, ';
            coreExposedColor = 'rgba(255, 120, 0, ';
        } else if (stageThemeIndex === 3) {
            // Stage 3: Sub-Zero Dread (Ice Blue Steel Elongated Diamond Carrier)
            hullDark = '#142538';
            hullMid = '#3a78aa';
            hullLight = '#dce8f0';
            trimColor = '#00f2fe';
            coreProtectedColor = 'rgba(30, 120, 255, ';
            coreExposedColor = 'rgba(255, 255, 255, ';
        } else if (stageThemeIndex === 4) {
            // Stage 4: Bio-Command Vessel (Emerald Bio-Metal 6-Pod Node)
            hullDark = '#0a260d';
            hullMid = '#22541c';
            hullLight = '#50a838';
            trimColor = '#39ff14';
            coreProtectedColor = 'rgba(180, 0, 255, ';
            coreExposedColor = 'rgba(57, 255, 20, ';
        } else if (stageThemeIndex >= 5) {
            // Stage 5+: Void Destroyer (Dark Purple & Neon Magenta X-Wing Star Fortress)
            hullDark = '#10061e';
            hullMid = '#301440';
            hullLight = '#783890';
            trimColor = '#ff007f';
            coreProtectedColor = 'rgba(0, 242, 254, ';
            coreExposedColor = 'rgba(255, 0, 127, ';
        }

        // 1. Draw Mothership Shadow
        ctx.save();
        ctx.scale(scale, scale);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
        ctx.beginPath();
        if (stageThemeIndex === 3) {
            // Diamond Shadow
            ctx.moveTo(30, -h * 0.58 + 30);
            ctx.lineTo(w * 0.54 + 30, 30);
            ctx.lineTo(30, h * 0.48 + 30);
            ctx.lineTo(-w * 0.54 + 30, 30);
        } else if (stageThemeIndex >= 5) {
            // X-Wing Star Shadow
            ctx.arc(30, 30, w * 0.55, 0, Math.PI * 2);
        } else {
            ctx.arc(30, 30, w * 0.5, 0, Math.PI * 2);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // 2. Rotate and Scale Hull
        ctx.rotate(rotation);
        ctx.scale(scale, scale);

        ctx.strokeStyle = '#050508';
        ctx.lineWidth = 2.5;

        // ── RENDER SPECIFIC SILHOUETTE GEOMETRY PER STAGE ──
        if (stageThemeIndex === 2) {
            // ── STAGE 2: THUNDER CITADEL (Hexagon + 6 Outer Turbine Pods) ──
            // Draw 6 Outer Turbine Pods protruding from vertices
            for (let i = 0; i < 6; i++) {
                const ang = i * Math.PI / 3;
                const px = Math.cos(ang) * w * 0.42;
                const py = Math.sin(ang) * h * 0.42;
                ctx.save();
                ctx.translate(px, py);
                ctx.rotate(ang + Math.PI / 2);
                
                // Jet turbine engine shell
                ctx.fillStyle = hullDark;
                ctx.fillRect(-18, -24, 36, 48);
                ctx.strokeRect(-18, -24, 36, 48);

                ctx.fillStyle = hullLight;
                ctx.beginPath();
                ctx.arc(0, -18, 14, Math.PI, 0);
                ctx.fill(); ctx.stroke();

                // Glowing orange turbine intake
                ctx.fillStyle = trimColor;
                ctx.beginPath();
                ctx.arc(0, 0, 8, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }

            // Central Hexagon Body
            ctx.fillStyle = hullMid;
            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
                const ang = i * Math.PI / 3;
                const px = Math.cos(ang) * w * 0.38;
                const py = Math.sin(ang) * h * 0.38;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill(); ctx.stroke();

            // Inner trim
            ctx.strokeStyle = trimColor;
            ctx.lineWidth = 3;
            ctx.stroke();

        } else if (stageThemeIndex === 3) {
            // ── STAGE 3: SUB-ZERO DREAD (Elongated Diamond Arrow Carrier) ──
            // Main Diamond Hull
            ctx.fillStyle = hullMid;
            ctx.beginPath();
            ctx.moveTo(0, -h * 0.58);          // Sharp Nose Top
            ctx.lineTo(w * 0.54, 0);            // Right Wing
            ctx.lineTo(w * 0.22, h * 0.42);     // Right Tail
            ctx.lineTo(0, h * 0.26);            // Notched Rear Center
            ctx.lineTo(-w * 0.22, h * 0.42);    // Left Tail
            ctx.lineTo(-w * 0.54, 0);           // Left Wing
            ctx.closePath();
            ctx.fill(); ctx.stroke();

            // Facet Lines & Shading
            ctx.fillStyle = hullLight;
            ctx.beginPath();
            ctx.moveTo(0, -h * 0.58);
            ctx.lineTo(-w * 0.54, 0);
            ctx.lineTo(0, 0);
            ctx.closePath();
            ctx.fill(); ctx.stroke();

            ctx.fillStyle = hullDark;
            ctx.beginPath();
            ctx.moveTo(0, -h * 0.58);
            ctx.lineTo(w * 0.54, 0);
            ctx.lineTo(0, 0);
            ctx.closePath();
            ctx.fill(); ctx.stroke();

            // Forward Wing Fins
            ctx.fillStyle = trimColor;
            ctx.beginPath();
            ctx.moveTo(-w * 0.54, 0); ctx.lineTo(-w * 0.62, -h * 0.15); ctx.lineTo(-w * 0.38, -h * 0.25); ctx.closePath();
            ctx.moveTo(w * 0.54, 0);  ctx.lineTo(w * 0.62, -h * 0.15);  ctx.lineTo(w * 0.38, -h * 0.25);  ctx.closePath();
            ctx.fill(); ctx.stroke();

        } else if (stageThemeIndex === 4) {
            // ── STAGE 4: BIO-COMMAND (Central Dome + 6 Bio-Pod Nodes) ──
            // Connective Tendril Conduit Pipes
            ctx.strokeStyle = trimColor;
            ctx.lineWidth = 6;
            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
                const ang = i * Math.PI / 3;
                ctx.moveTo(0, 0);
                ctx.lineTo(Math.cos(ang) * w * 0.44, Math.sin(ang) * h * 0.44);
            }
            ctx.stroke();

            // 6 Bio-Pod Nodes
            for (let i = 0; i < 6; i++) {
                const ang = i * Math.PI / 3;
                const px = Math.cos(ang) * w * 0.44;
                const py = Math.sin(ang) * h * 0.44;
                ctx.save();
                ctx.translate(px, py);
                ctx.fillStyle = hullMid;
                ctx.strokeStyle = hullLight;
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.arc(0, 0, w * 0.12, 0, Math.PI * 2);
                ctx.fill(); ctx.stroke();

                ctx.fillStyle = trimColor;
                ctx.beginPath();
                ctx.arc(0, 0, w * 0.05, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }

            // Central Bio Dome Body
            ctx.fillStyle = hullDark;
            ctx.strokeStyle = hullLight;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, w * 0.28, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();

        } else if (stageThemeIndex >= 5) {
            // ── STAGE 5+: VOID DESTROYER (X-Wing Star Destroyer) ──
            // 4 Massive Diagonal Energy Wing Pylons
            for (let i = 0; i < 4; i++) {
                const ang = (i * Math.PI / 2) + Math.PI / 4; // 45, 135, 225, 315 deg
                ctx.save();
                ctx.rotate(ang);

                // Wing Blade
                ctx.fillStyle = hullMid;
                ctx.beginPath();
                ctx.moveTo(0, -14);
                ctx.lineTo(w * 0.58, -6);
                ctx.lineTo(w * 0.62, 0);
                ctx.lineTo(w * 0.58, 6);
                ctx.lineTo(0, 14);
                ctx.closePath();
                ctx.fill(); ctx.stroke();

                // Wing Energy Crystal Tip
                ctx.fillStyle = trimColor;
                ctx.beginPath();
                ctx.arc(w * 0.52, 0, 7, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }

            // Central Dark Star Body
            ctx.fillStyle = hullDark;
            ctx.strokeStyle = trimColor;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, w * 0.28, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();

        } else {
            // ── STAGE 1: BANDOAGENESIS (Classic Silver Octagon) ──
            const numSides = 8;
            for (let i = 0; i < numSides; i++) {
                const angle = (i * Math.PI * 2) / numSides + Math.PI / numSides;
                const nextAng = ((i + 1) * Math.PI * 2) / numSides + Math.PI / numSides;
                ctx.fillStyle = (i % 2 === 0) ? hullLight : (i % 3 === 0 ? hullMid : hullDark);
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(Math.cos(angle) * w * 0.5, Math.sin(angle) * h * 0.5);
                ctx.lineTo(Math.cos(nextAng) * w * 0.5, Math.sin(nextAng) * h * 0.5);
                ctx.closePath();
                ctx.fill(); ctx.stroke();
            }

            // Inner metallic ring & neon trim
            ctx.fillStyle = '#101218';
            ctx.beginPath();
            ctx.arc(0, 0, w * 0.34, 0, Math.PI * 2);
            ctx.fill(); ctx.stroke();

            ctx.strokeStyle = trimColor;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(0, 0, w * 0.34, 0, Math.PI * 2);
            ctx.stroke();
        }

        // 3. Draw Gun hatches dynamically at their specific layout positions
        const hatchRadius = w * 0.06;
        for (let i = 0; i < hatches.length; i++) {
            const hInfo = hatches[i];
            if (!hInfo) continue;

            ctx.save();
            ctx.translate(hInfo.lx, hInfo.ly);

            if (!hInfo.destroyed) {
                ctx.fillStyle = '#222631';
                ctx.strokeStyle = hullLight;
                ctx.lineWidth = 1.8;
                ctx.beginPath();
                ctx.arc(0, 0, hatchRadius, 0, Math.PI * 2);
                ctx.fill(); ctx.stroke();

                ctx.fillStyle = '#050508';
                ctx.beginPath();
                ctx.arc(0, 0, hatchRadius * 0.6, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = trimColor;
                ctx.beginPath();
                ctx.arc(0, 0, 3, 0, Math.PI * 2);
                ctx.fill();
            } else {
                ctx.fillStyle = '#0a0a0f';
                ctx.strokeStyle = '#3a3a45';
                ctx.lineWidth = 2.5;
                ctx.beginPath();
                ctx.arc(0, 0, hatchRadius * 0.9, 0, Math.PI * 2);
                ctx.fill(); ctx.stroke();

                ctx.strokeStyle = '#111';
                ctx.lineWidth = 1.0;
                ctx.beginPath();
                ctx.moveTo(-hatchRadius * 0.5, -hatchRadius * 0.5);
                ctx.lineTo(hatchRadius * 0.5, hatchRadius * 0.5);
                ctx.moveTo(hatchRadius * 0.5, -hatchRadius * 0.5);
                ctx.lineTo(-hatchRadius * 0.5, hatchRadius * 0.5);
                ctx.stroke();
            }
            ctx.restore();
        }

        // 4. Central core
        ctx.save();
        const pulse = 0.5 + 0.5 * Math.sin(time * 25);
        
        if (coreHealth <= 0) {
            ctx.fillStyle = '#0a0a0d';
            ctx.beginPath();
            ctx.arc(0, 0, w * 0.1, 0, Math.PI * 2);
            ctx.fill();
        } else if (coreExposed) {
            ctx.fillStyle = `${coreExposedColor}${0.8 + pulse * 0.2})`;
            ctx.strokeStyle = `${coreExposedColor}${0.5 + pulse * 0.3})`;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, w * 0.14, 0, Math.PI * 2);
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(0, 0, w * 0.1, 0, Math.PI * 2);
            ctx.fill();
        } else {
            ctx.fillStyle = `${coreProtectedColor}${0.6 + pulse * 0.2})`;
            ctx.strokeStyle = `${coreProtectedColor}${0.4 + pulse * 0.2})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, w * 0.13, 0, Math.PI * 2);
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(0, 0, w * 0.1, 0, Math.PI * 2);
            ctx.fill();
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
}

