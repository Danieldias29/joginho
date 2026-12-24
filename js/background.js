export class BackgroundManager {
    constructor(canvasWidth, canvasHeight) {
        this.width = canvasWidth;
        this.height = canvasHeight;
        
        // Camada 1 e 2: Estrelas próximas e distantes (Parallax)
        this.stars = [];
        for (let i = 0; i < 70; i++) {
            const isClose = i % 3 === 0;
            this.stars.push({
                x: Math.random() * canvasWidth,
                y: Math.random() * canvasHeight,
                size: isClose ? 2.5 : 1.2,
                speed: isClose ? 2.8 : 0.9,
                alpha: isClose ? 0.9 : 0.4
            });
        }

        // Camada 3: Elementos gigantes do cenário (Planetas, Nebulosas, Rochas de fundo)
        this.sceneryObjects = [];
        this.currentTheme = '';
        this.setTheme('orbit');
    }

    resize(width, height) {
        this.width = width;
        this.height = height;
    }

    setTheme(theme) {
        if (this.currentTheme === theme) return;
        this.currentTheme = theme;
        this.sceneryObjects = [];

        if (theme === 'asteroids') {
            // Fase 2: Planeta com anéis + rochas gigantes desfocadas ao fundo
            this.sceneryObjects.push({
                type: 'ringedPlanet',
                x: this.width * 0.75,
                y: -120,
                radius: 75,
                speed: 0.35,
                color: '#d4a373',
                ringColor: 'rgba(255, 214, 165, 0.35)'
            });
            for (let i = 0; i < 6; i++) {
                this.sceneryObjects.push({
                    type: 'bgRock',
                    x: Math.random() * this.width,
                    y: Math.random() * this.height,
                    radius: Math.random() * 18 + 10,
                    speed: Math.random() * 0.6 + 0.5,
                    rotation: Math.random() * Math.PI
                });
            }
        } else if (theme === 'nebula') {
            // Fase 3: Nuvens de nebulosa vermelha/magenta + estrela anã
            this.sceneryObjects.push({
                type: 'nebulaCloud',
                x: this.width * 0.3,
                y: this.height * 0.25,
                radius: 180,
                speed: 0.2,
                color: 'rgba(255, 42, 85, 0.14)'
            });
            this.sceneryObjects.push({
                type: 'nebulaCloud',
                x: this.width * 0.75,
                y: this.height * 0.7,
                radius: 210,
                speed: 0.25,
                color: 'rgba(155, 93, 229, 0.12)'
            });
        } else if (theme === 'alien') {
            // Fase 4: Portal/Buraco negro esmeralda no fundo
            this.sceneryObjects.push({
                type: 'nebulaCloud',
                x: this.width * 0.5,
                y: this.height * 0.3,
                radius: 220,
                speed: 0.15,
                color: 'rgba(0, 245, 212, 0.12)'
            });
            this.sceneryObjects.push({
                type: 'planet',
                x: this.width * 0.25,
                y: -100,
                radius: 65,
                speed: 0.3,
                color: '#0a9396',
                glow: 'rgba(0, 245, 212, 0.25)'
            });
        } else {
            // Fase 1 ('orbit'): Planeta azul estilo Terra/Netuno + pequena lua
            this.sceneryObjects.push({
                type: 'planet',
                x: this.width * 0.28,
                y: 140,
                radius: 85,
                speed: 0.25,
                color: '#1d4ed8',
                glow: 'rgba(56, 189, 248, 0.25)'
            });
            this.sceneryObjects.push({
                type: 'planet',
                x: this.width * 0.8,
                y: -150,
                radius: 24,
                speed: 0.45,
                color: '#94a3b8',
                glow: 'rgba(255, 255, 255, 0.1)'
            });
        }
    }

    updateAndDraw(ctx, bgColor, isPaused = false) {
        // 1. Fundo base da fase
        ctx.fillStyle = bgColor;
        ctx.fillRect(0, 0, this.width, this.height);

        // 2. Desenha e move planetas/nebulosas de fundo
        this.sceneryObjects.forEach(obj => {
            if (!isPaused) {
                obj.y += obj.speed;
                if (obj.y - (obj.radius * 2) > this.height) {
                    obj.y = -obj.radius * 2;
                    obj.x = Math.random() * this.width;
                }
            }

            ctx.save();
            if (obj.type === 'nebulaCloud') {
                const grad = ctx.createRadialGradient(obj.x, obj.y, 10, obj.x, obj.y, obj.radius);
                grad.addColorStop(0, obj.color);
                grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.arc(obj.x, obj.y, obj.radius, 0, Math.PI * 2);
                ctx.fill();

            } else if (obj.type === 'planet') {
                // Brilho atmosférico
                const grad = ctx.createRadialGradient(obj.x, obj.y, obj.radius * 0.8, obj.x, obj.y, obj.radius * 1.35);
                grad.addColorStop(0, obj.glow);
                grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
                ctx.fillStyle = grad;
                ctx.beginPath();
                ctx.arc(obj.x, obj.y, obj.radius * 1.35, 0, Math.PI * 2);
                ctx.fill();

                // Corpo do planeta com sombra
                ctx.fillStyle = obj.color;
                ctx.beginPath();
                ctx.arc(obj.x, obj.y, obj.radius, 0, Math.PI * 2);
                ctx.fill();

                // Sombra crescente
                ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
                ctx.beginPath();
                ctx.arc(obj.x + obj.radius * 0.25, obj.y + obj.radius * 0.2, obj.radius * 0.95, 0, Math.PI * 2);
                ctx.fill();

            } else if (obj.type === 'ringedPlanet') {
                // Planeta
                ctx.fillStyle = obj.color;
                ctx.beginPath();
                ctx.arc(obj.x, obj.y, obj.radius, 0, Math.PI * 2);
                ctx.fill();

                // Anel inclinado
                ctx.strokeStyle = obj.ringColor;
                ctx.lineWidth = 12;
                ctx.beginPath();
                ctx.ellipse(obj.x, obj.y, obj.radius * 1.9, obj.radius * 0.45, -0.35, 0, Math.PI * 2);
                ctx.stroke();

            } else if (obj.type === 'bgRock') {
                // Asteroides distantes escuros
                ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
                ctx.beginPath();
                ctx.arc(obj.x, obj.y, obj.radius, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        });

        // 3. Desenha e move estrelas em duas velocidades
        ctx.fillStyle = '#ffffff';
        this.stars.forEach(star => {
            if (!isPaused) {
                star.y += star.speed;
                if (star.y > this.height) {
                    star.y = 0;
                    star.x = Math.random() * this.width;
                }
            }
            ctx.globalAlpha = star.alpha;
            ctx.fillRect(star.x, star.y, star.size, star.size);
        });
        ctx.globalAlpha = 1;
    }
}
