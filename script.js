// Geometry Dash Simples - script.js

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score-value');
const finalScoreElement = document.getElementById('final-score');
const gameOverScreen = document.getElementById('game-over');
const restartBtn = document.getElementById('restart-btn');

// Configurações do jogo
const GRAVITY = 0.6;
const JUMP_FORCE = -12;
const GROUND_Y = canvas.height - 50;
const PLAYER_SIZE = 30;
const OBSTACLE_WIDTH = 25;
const OBSTACLE_HEIGHT = 40;
const OBSTACLE_SPEED = 5;
const OBSTACLE_SPAWN_INTERVAL = 1500; // ms

// Estado do jogo
let player = {
  x: 100,
  y: GROUND_Y - PLAYER_SIZE,
  width: PLAYER_SIZE,
  height: PLAYER_SIZE,
  velocityY: 0,
  isJumping: false,
  rotation: 0
};

let obstacles = [];
let score = 0;
let gameRunning = true;
let lastObstacleTime = 0;
let animationId;

// Função para desenhar o jogador (cubo rotacionado)
function drawPlayer() {
  ctx.save();
  ctx.translate(player.x + player.width/2, player.y + player.height/2);
  ctx.rotate(player.rotation * Math.PI / 180);
  
  // Corpo do cubo
  ctx.fillStyle = '#00ff88';
  ctx.fillRect(-player.width/2, -player.height/2, player.width, player.height);
  
  // Borda brilhante
  ctx.strokeStyle = '#00cc6a';
  ctx.lineWidth = 3;
  ctx.strokeRect(-player.width/2, -player.height/2, player.width, player.height);
  
  // Olhos (estilo cartoon)
  ctx.fillStyle = '#000';
  ctx.fillRect(-10, -5, 6, 6);
  ctx.fillRect(4, -5, 6, 6);
  
  ctx.restore();
}

// Função para desenhar obstáculos (espinhos)
function drawObstacle(obs) {
  ctx.fillStyle = '#e94560';
  
  // Desenhar triângulo (espinho)
  ctx.beginPath();
  ctx.moveTo(obs.x, GROUND_Y);
  ctx.lineTo(obs.x + OBSTACLE_WIDTH/2, obs.y);
  ctx.lineTo(obs.x + OBSTACLE_WIDTH, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  
  // Brilho
  ctx.strokeStyle = '#ff6b6b';
  ctx.lineWidth = 2;
  ctx.stroke();
}

// Função para desenhar o chão
function drawGround() {
  ctx.fillStyle = '#1a1a2e';
  ctx.fillRect(0, GROUND_Y, canvas.width, canvas.height - GROUND_Y);
  
  // Linha decorativa
  ctx.strokeStyle = '#e94560';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.lineTo(canvas.width, GROUND_Y);
  ctx.stroke();
}

// Função para gerar novos obstáculos
function spawnObstacle(timestamp) {
  if (timestamp - lastObstacleTime > OBSTACLE_SPAWN_INTERVAL + Math.random() * 1000) {
    obstacles.push({
      x: canvas.width,
      y: GROUND_Y - OBSTACLE_HEIGHT,
      width: OBSTACLE_WIDTH,
      height: OBSTACLE_HEIGHT,
      passed: false
    });
    lastObstacleTime = timestamp;
  }
}

// Função para verificar colisões
function checkCollision() {
  for (let obs of obstacles) {
    if (
      player.x < obs.x + obs.width &&
      player.x + player.width > obs.x &&
      player.y < obs.y + obs.height &&
      player.y + player.height > obs.y
    ) {
      return true;
    }
  }
  return false;
}

// Função principal de atualização do jogo
function update(timestamp) {
  if (!gameRunning) return;

  // Limpar canvas
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  
  // Aplicar gravidade ao jogador
  player.velocityY += GRAVITY;
  player.y += player.velocityY;
  
  // Rotação do cubo durante o pulo
  if (player.isJumping) {
    player.rotation += 5;
  } else {
    // Alinhar rotação ao chão
    player.rotation = Math.round(player.rotation / 90) * 90;
  }
  
  // Colisão com o chão
  if (player.y + player.height > GROUND_Y) {
    player.y = GROUND_Y - player.height;
    player.velocityY = 0;
    player.isJumping = false;
    player.rotation = Math.round(player.rotation / 90) * 90;
  }
  
  // Gerar obstáculos
  spawnObstacle(timestamp);
  
  // Atualizar e desenhar obstáculos
  for (let i = obstacles.length - 1; i >= 0; i--) {
    let obs = obstacles[i];
    obs.x -= OBSTACLE_SPEED;
    
    // Pontuação ao passar obstáculo
    if (!obs.passed && obs.x + obs.width < player.x) {
      score++;
      scoreElement.textContent = score;
      obs.passed = true;
    }
    
    // Remover obstáculos fora da tela
    if (obs.x + obs.width < 0) {
      obstacles.splice(i, 1);
      continue;
    }
    
    drawObstacle(obs);
  }
  
  // Desenhar elementos
  drawGround();
  drawPlayer();
  
  // Verificar colisão
  if (checkCollision()) {
    gameOver();
    return;
  }
  
  // Continuar loop
  animationId = requestAnimationFrame(update);
}

// Função de pulo
function jump() {
  if (!player.isJumping && gameRunning) {
    player.velocityY = JUMP_FORCE;
    player.isJumping = true;
  }
}

// Função de game over
function gameOver() {
  gameRunning = false;
  cancelAnimationFrame(animationId);
  finalScoreElement.textContent = score;
  gameOverScreen.classList.remove('hidden');
}

// Função de reinício
function restart() {
  player = {
    x: 100,
    y: GROUND_Y - PLAYER_SIZE,
    width: PLAYER_SIZE,
    height: PLAYER_SIZE,
    velocityY: 0,
    isJumping: false,
    rotation: 0
  };
  
  obstacles = [];
  score = 0;
  scoreElement.textContent = '0';
  gameRunning = true;
  lastObstacleTime = 0;
  gameOverScreen.classList.add('hidden');
  
  update(0);
}

// Event listeners
document.addEventListener('keydown', (e) => {
  if (e.code === 'Space') {
    e.preventDefault();
    if (gameRunning) {
      jump();
    } else {
      restart();
    }
  }
});

canvas.addEventListener('click', () => {
  if (gameRunning) {
    jump();
  } else {
    restart();
  }
});

restartBtn.addEventListener('click', restart);

// Iniciar jogo
update(0);
