// Game configuration
const config = {
    mode: 'ai',
    difficulty: 'easy',
    scoreLimit: 11,
    player1Color: '#00ffff',
    player2Color: '#ff00ff'
};

// Menu elements
const menu = document.getElementById('menu');
const gameContainer = document.getElementById('gameContainer');
const startBtn = document.getElementById('startBtn');
const backBtn = document.getElementById('backBtn');
const playAgainBtn = document.getElementById('playAgainBtn');
const difficultySection = document.getElementById('difficultySection');
const player2Controls = document.getElementById('player2Controls');
const scoreDisplay = document.getElementById('score');
const winnerMessage = document.getElementById('winnerMessage');
const pauseOverlay = document.getElementById('pauseOverlay');

// Canvas setup
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game state
let gameState = {
    paused: false,
    animationId: null,
    keys: {},
    soundEnabled: true
};

// Game objects
const ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    radius: 8,
    speedX: 5,
    speedY: 5,
    maxSpeed: 12,
    trail: []
};

const paddle = {
    width: 12,
    height: 100,
    speed: 7
};

const player1 = {
    x: 20,
    y: canvas.height / 2 - paddle.height / 2,
    width: paddle.width,
    height: paddle.height,
    score: 0,
    moveUp: false,
    moveDown: false
};

const player2 = {
    x: canvas.width - 20 - paddle.width,
    y: canvas.height / 2 - paddle.height / 2,
    width: paddle.width,
    height: paddle.height,
    score: 0,
    moveUp: false,
    moveDown: false
};

// AI configuration
const aiSettings = {
    easy: { speed: 0.5, reactionDelay: 0.3, errorMargin: 40, predictionAccuracy: 0.3 },
    medium: { speed: 0.7, reactionDelay: 0.15, errorMargin: 20, predictionAccuracy: 0.6 },
    hard: { speed: 0.9, reactionDelay: 0.05, errorMargin: 10, predictionAccuracy: 0.85 },
    extreme: { speed: 1, reactionDelay: 0, errorMargin: 0, predictionAccuracy: 1 }
};

// Particle system
class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    createParticles(x, y, count, color) {
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 6,
                vy: (Math.random() - 0.5) * 6,
                life: 1,
                decay: Math.random() * 0.02 + 0.01,
                size: Math.random() * 3 + 2,
                color: color
            });
        }
    }

    update() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.life -= p.decay;
            p.vx *= 0.98;
            p.vy *= 0.98;

            if (p.life <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    draw(ctx) {
        this.particles.forEach(p => {
            ctx.globalAlpha = p.life;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
        });
        ctx.globalAlpha = 1;
    }
}

const particleSystem = new ParticleSystem();

// Event Listeners - Mode buttons
document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        config.mode = btn.dataset.mode;
        
        difficultySection.style.display = config.mode === 'ai' ? 'block' : 'none';
    });
});

// Event Listeners - Difficulty buttons
document.querySelectorAll('.difficulty-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        config.difficulty = btn.dataset.difficulty;
    });
});

// Event Listeners - Score limit input
document.getElementById('scoreLimit').addEventListener('change', (e) => {
    let value = parseInt(e.target.value);
    if (value < 1) value = 1;
    if (value > 20) value = 20;
    e.target.value = value;
    config.scoreLimit = value;
});

// Event Listeners - Color pickers
document.getElementById('player1Color').addEventListener('change', (e) => {
    config.player1Color = e.target.value;
});

document.getElementById('player2Color').addEventListener('change', (e) => {
    config.player2Color = e.target.value;
});

// Event Listeners - Start game
startBtn.addEventListener('click', () => {
    menu.style.display = 'none';
    gameContainer.style.display = 'block';
    
    player2Controls.textContent = config.mode === 'ai' 
        ? `Player 2: AI (${config.difficulty.toUpperCase()})` 
        : 'Player 2: ↑ (up) / ↓ (down)';
    
    startGame();
});

// Event Listeners - Back to menu
backBtn.addEventListener('click', () => {
    gameContainer.style.display = 'none';
    menu.style.display = 'block';
    stopGame();
});

// Event Listeners - Play again
playAgainBtn.addEventListener('click', () => {
    winnerMessage.style.display = 'none';
    startGame();
});

// Keyboard controls
document.addEventListener('keydown', (e) => {
    gameState.keys[e.key] = true;
    
    // Pause/unpause with spacebar
    if (e.key === ' ' && gameContainer.style.display === 'block') {
        e.preventDefault();
        togglePause();
    }
});

document.addEventListener('keyup', (e) => {
    gameState.keys[e.key] = false;
});

// Toggle pause
function togglePause() {
    gameState.paused = !gameState.paused;
    pauseOverlay.style.display = gameState.paused ? 'flex' : 'none';
}

// Reset ball with animation
function resetBall() {
    // Create particle burst at current position
    particleSystem.createParticles(ball.x, ball.y, 20, '#ffffff');
    
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.trail = [];
    
    // Random angle between -30 and 30 degrees
    const angle = (Math.random() * Math.PI / 3) - Math.PI / 6;
    const direction = Math.random() < 0.5 ? 1 : -1;
    const speed = 5;
    
    ball.speedX = Math.cos(angle) * speed * direction;
    ball.speedY = Math.sin(angle) * speed;
    
    // Brief pause before ball starts moving
    const originalSpeedX = ball.speedX;
    const originalSpeedY = ball.speedY;
    ball.speedX = 0;
    ball.speedY = 0;
    
    setTimeout(() => {
        ball.speedX = originalSpeedX;
        ball.speedY = originalSpeedY;
    }, 1000);
}

// Update paddles
function updatePaddles() {
    if (gameState.paused) return;

    // Player 1 controls
    if (gameState.keys['w'] || gameState.keys['W']) {
        player1.y -= paddle.speed;
    }
    if (gameState.keys['s'] || gameState.keys['S']) {
        player1.y += paddle.speed;
    }

    // Player 2 controls
    if (config.mode === '2player') {
        if (gameState.keys['ArrowUp']) {
            player2.y -= paddle.speed;
        }
        if (gameState.keys['ArrowDown']) {
            player2.y += paddle.speed;
        }
    } else {
        updateAI();
    }

    // Keep paddles in bounds
    player1.y = Math.max(0, Math.min(canvas.height - player1.height, player1.y));
    player2.y = Math.max(0, Math.min(canvas.height - player2.height, player2.y));
}

// AI logic with prediction
function updateAI() {
    const ai = aiSettings[config.difficulty];
    const paddleCenter = player2.y + player2.height / 2;
    
    // Predict where the ball will be
    let targetY = ball.y;
    
    if (ball.speedX > 0 && ai.predictionAccuracy > Math.random()) {
        // Predict ball position when it reaches the AI paddle
        const timeToReach = (player2.x - ball.x) / ball.speedX;
        targetY = ball.y + ball.speedY * timeToReach;
        
        // Account for wall bounces
        while (targetY < 0 || targetY > canvas.height) {
            if (targetY < 0) targetY = -targetY;
            if (targetY > canvas.height) targetY = 2 * canvas.height - targetY;
        }
    }
    
    // Add error margin for lower difficulties
    targetY += (Math.random() - 0.5) * ai.errorMargin;
    
    if (ball.speedX > 0) { // Ball moving towards AI
        const distance = Math.abs(paddleCenter - targetY);
        
        if (distance > ai.reactionDelay * 100) {
            if (paddleCenter < targetY) {
                player2.y += paddle.speed * ai.speed;
            } else {
                player2.y -= paddle.speed * ai.speed;
            }
        }
    } else {
        // Return to center when ball is moving away
        const centerY = canvas.height / 2 - player2.height / 2;
        if (Math.abs(player2.y - centerY) > 5) {
            player2.y += (centerY - player2.y) * 0.05;
        }
    }
}

// Update ball
function updateBall() {
    if (gameState.paused) return;

    // Store previous position for trail
    ball.trail.push({ x: ball.x, y: ball.y });
    if (ball.trail.length > 10) {
        ball.trail.shift();
    }

    ball.x += ball.speedX;
    ball.y += ball.speedY;

    // Top and bottom collision
    if (ball.y - ball.radius <= 0 || ball.y + ball.radius >= canvas.height) {
        ball.speedY = -ball.speedY;
        ball.y = Math.max(ball.radius, Math.min(canvas.height - ball.radius, ball.y));
        particleSystem.createParticles(ball.x, ball.y, 10, '#ffffff');
    }

    // Paddle collision
    if (checkPaddleCollision(player1)) {
        handlePaddleHit(player1, config.player1Color);
    } else if (checkPaddleCollision(player2)) {
        handlePaddleHit(player2, config.player2Color);
    }

    // Score
    if (ball.x - ball.radius <= 0) {
        player2.score++;
        updateScore();
        particleSystem.createParticles(ball.x, ball.y, 30, config.player2Color);
        animateScoreUpdate();
        resetBall();
    } else if (ball.x + ball.radius >= canvas.width) {
        player1.score++;
        updateScore();
        particleSystem.createParticles(ball.x, ball.y, 30, config.player1Color);
        animateScoreUpdate();
        resetBall();
    }
}

// Check paddle collision
function checkPaddleCollision(paddle) {
    return ball.x - ball.radius <= paddle.x + paddle.width &&
           ball.x + ball.radius >= paddle.x &&
           ball.y + ball.radius >= paddle.y &&
           ball.y - ball.radius <= paddle.y + paddle.height;
}

// Handle paddle hit with enhanced physics
function handlePaddleHit(paddle, color) {
    const relativeIntersectY = (paddle.y + paddle.height / 2) - ball.y;
    const normalizedIntersect = relativeIntersectY / (paddle.height / 2);
    const bounceAngle = normalizedIntersect * (Math.PI / 3);
    
    const direction = paddle === player1 ? 1 : -1;
    const speed = Math.sqrt(ball.speedX * ball.speedX + ball.speedY * ball.speedY);
    
    ball.speedX = direction * speed * Math.cos(bounceAngle) * 1.05;
    ball.speedY = -speed * Math.sin(bounceAngle) * 1.05;
    
    // Limit max speed
    ball.speedX = Math.max(-ball.maxSpeed, Math.min(ball.maxSpeed, ball.speedX));
    ball.speedY = Math.max(-ball.maxSpeed, Math.min(ball.maxSpeed, ball.speedY));
    
    // Ensure ball doesn't get stuck in paddle
    if (paddle === player1) {
        ball.x = paddle.x + paddle.width + ball.radius;
    } else {
        ball.x = paddle.x - ball.radius;
    }
    
    // Create particles on hit
    particleSystem.createParticles(ball.x, ball.y, 15, color);
}

// Draw game elements
function draw() {
    // Clear canvas
    ctx.fillStyle = '#0a0a0a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw center line
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw ball trail
    ball.trail.forEach((pos, index) => {
        const alpha = (index + 1) / ball.trail.length * 0.3;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, ball.radius, 0, Math.PI * 2);
        ctx.fill();
    });
    ctx.globalAlpha = 1;

    // Draw paddles with glow effect
    drawPaddleWithGlow(player1, config.player1Color);
    drawPaddleWithGlow(player2, config.player2Color);

    // Draw ball with glow
    drawBallWithGlow();

    // Draw particles
    particleSystem.draw(ctx);
}

// Draw paddle with glow effect
function drawPaddleWithGlow(paddle, color) {
    // Glow
    ctx.shadowBlur = 20;
    ctx.shadowColor = color;
    
    // Paddle
    ctx.fillStyle = color;
    ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
    
    // Reset shadow
    ctx.shadowBlur = 0;
}

// Draw ball with glow effect
function drawBallWithGlow() {
    // Outer glow
    const gradient = ctx.createRadialGradient(ball.x, ball.y, 0, ball.x, ball.y, ball.radius * 2);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.5)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius * 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Ball
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();
}

// Update score display
function updateScore() {
    scoreDisplay.textContent = `${player1.score} - ${player2.score}`;
    
    if (player1.score >= config.scoreLimit || player2.score >= config.scoreLimit) {
        endGame();
    }
}

// Animate score update
function animateScoreUpdate() {
    scoreDisplay.style.animation = 'none';
    setTimeout(() => {
        scoreDisplay.style.animation = 'scoreUpdate 0.3s ease-out';
    }, 10);
}

// End game
function endGame() {
    stopGame();
    
    const winner = player1.score > player2.score ? 'Player 1' : 
                  (config.mode === 'ai' ? 'AI' : 'Player 2');
    
    document.getElementById('winnerText').textContent = `${winner} Wins! 🎉`;
    document.getElementById('finalScore').textContent = 
        `Final Score: ${player1.score} - ${player2.score}`;
    
    // Create celebration particles
    for (let i = 0; i < 50; i++) {
        setTimeout(() => {
            const x = Math.random() * canvas.width;
            const y = Math.random() * canvas.height;
            const color = player1.score > player2.score ? config.player1Color : config.player2Color;
            particleSystem.createParticles(x, y, 5, color);
        }, i * 50);
    }
    
    winnerMessage.style.display = 'block';
}

// Game loop
function gameLoop() {
    updatePaddles();
    updateBall();
    particleSystem.update();
    draw();
    gameState.animationId = requestAnimationFrame(gameLoop);
}

// Start game
function startGame() {
    player1.score = 0;
    player2.score = 0;
    player1.y = canvas.height / 2 - paddle.height / 2;
    player2.y = canvas.height / 2 - paddle.height / 2;
    gameState.paused = false;
    pauseOverlay.style.display = 'none';
    updateScore();
    resetBall();
    gameLoop();
}

// Stop game
function stopGame() {
    if (gameState.animationId) {
        cancelAnimationFrame(gameState.animationId);
        gameState.animationId = null;
    }
}

// Initialize
console.log('🏓 Enhanced Pong Game Loaded!');
console.log('Ready to play! Select your settings and click Start Game.');
