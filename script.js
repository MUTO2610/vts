const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Fix canvas size
function resizeCanvas() {
    canvas.width = window.innerWidth - 440;
    canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

let hearts = [], brokenHearts = [];
let score = 0, gameRunning = true;
let mouseX = canvas.width/2, mouseY = canvas.height/2;
let gameSpeed = 1;
let imagesLoaded = false;

// Try to load PNGs (with fallback)
const heartImg = new Image();
const brokenHeartImg = new Image();
heartImg.src = 'heart.png';
brokenHeartImg.src = 'broken_heart.png';

let loadCount = 0;
function checkImagesLoaded() {
    loadCount++;
    if (loadCount >= 2) {
        imagesLoaded = true;
        gameLoop(); // START GAME
    }
}

heartImg.onload = checkImagesLoaded;
brokenHeartImg.onload = checkImagesLoaded;
heartImg.onerror = checkImagesLoaded;
brokenHeartImg.onerror = checkImagesLoaded;

// Mouse controls
canvas.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
});
canvas.addEventListener('touchmove', e => {
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const touch = e.touches[0];
    mouseX = touch.clientX - rect.left;
    mouseY = touch.clientY - rect.top;
});

// CLEAN HEART
class Heart {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = canvas.height + 80;
        this.size = 45 + Math.random() * 15;
        this.speedY = 3.5 * gameSpeed;
    }
    update() {
        this.y -= this.speedY;
        if (this.y < -80) {
            this.y = canvas.height + 80;
            this.x = Math.random() * canvas.width;
        }
    }
    draw() {
        ctx.globalAlpha = 0.9;
        
        if (imagesLoaded && heartImg.complete && heartImg.naturalHeight !== 0) {
            ctx.drawImage(heartImg, this.x - this.size/2, this.y - this.size/2, this.size, this.size);
        } else {
            ctx.fillStyle = '#ff69b4';
            ctx.fillRect(this.x - 22, this.y - 22, 44, 44);
        }
    }
}

// CLEAN BROKEN HEART
class BrokenHeart {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = canvas.height + 80;
        this.size = 50;
        this.speedY = 4 * gameSpeed;
    }
    update() {
        this.y -= this.speedY;
        if (this.y < -80) {
            this.y = canvas.height + 80;
            this.x = Math.random() * canvas.width;
        }
    }
    draw() {
        ctx.globalAlpha = 0.95;
        
        if (imagesLoaded && brokenHeartImg.complete && brokenHeartImg.naturalHeight !== 0) {
            ctx.drawImage(brokenHeartImg, this.x - this.size/2, this.y - this.size/2, this.size, this.size);
        } else {
            ctx.fillStyle = '#b22222';
            ctx.fillRect(this.x - 25, this.y - 25, 50, 50);
        }
    }
}

function distance(x1,y1,x2,y2) {
    const dx = x1-x2, dy = y1-y2;
    return Math.sqrt(dx*dx + dy*dy);
}

function gameLoop() {
    // FIXED: FULLY CLEAR canvas (removes trails)
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Solid background (replaces flowy effect)
    ctx.fillStyle = '#ffe4e1';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    if (gameRunning) {
        gameSpeed += 0.00005;
        
        // LOW SPAWN RATES
        if (Math.random() < 0.06) hearts.push(new Heart());
        if (Math.random() < 0.03) brokenHearts.push(new BrokenHeart());
        
        // Hearts
        for (let i = hearts.length-1; i >= 0; i--) {
            hearts[i].update();
            hearts[i].draw();
            if (distance(mouseX, mouseY, hearts[i].x, hearts[i].y) < 55) {
                score += 1;
                hearts.splice(i, 1);
            }
        }
        
        // Broken hearts
        for (let i = brokenHearts.length-1; i >= 0; i--) {
            brokenHearts[i].update();
            brokenHearts[i].draw();
            if (distance(mouseX, mouseY, brokenHearts[i].x, brokenHearts[i].y) < 55) {
                gameRunning = false;
                document.getElementById('playerScore').textContent = score;
                document.getElementById('gameOver').classList.remove('hidden');
                return;
            }
        }
    }
    
    // PERFECTLY STATIC CURSOR
    ctx.globalAlpha = 1.0;
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.arc(mouseX, mouseY, 25, 0, Math.PI * 2);
    ctx.fill();
    
    document.getElementById('score').textContent = score;
    requestAnimationFrame(gameLoop);
}

function restartGame() {
    gameRunning = true;
    hearts = []; 
    brokenHearts = [];
    score = 0;
    gameSpeed = 1;
    document.getElementById('gameOver').classList.add('hidden');
    gameLoop();
}

// START GAME IMMEDIATELY
setTimeout(() => {
    if (!imagesLoaded) {
        imagesLoaded = true;
        gameLoop();
    }
}, 500);
