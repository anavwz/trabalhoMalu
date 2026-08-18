const modal = document.getElementById("game-modal");
const title = document.getElementById("game-title");
const content = document.getElementById("game-content");
const bestElement = document.getElementById("best-score");

let bestScore = Number(localStorage.getItem("superMundoBest") || 0);
let activeTimer = null;
let gameCleanup = null;

bestElement.textContent = bestScore;

document.querySelectorAll(".play-btn").forEach((button) => {
  button.addEventListener("click", () => openGame(button.dataset.game));
});

document.getElementById("close-game").addEventListener("click", closeGame);

modal.addEventListener("click", (event) => {
  if (event.target === modal) closeGame();
});

function updateBest(score) {
  score = Number(score) || 0;
  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem("superMundoBest", bestScore);
    bestElement.textContent = bestScore;
  }
}

function openGame(game) {
  clearInterval(activeTimer);
  if (gameCleanup) gameCleanup();
  gameCleanup = null;
  modal.classList.add("active");

  const games = {
    stars: ["🌟 Caça às Estrelas", starsGame],
    memory: ["🧠 Memória Mágica", memoryGame],
    quiz: ["🦊 Quiz dos Animais", quizGame],
    harvest: ["🍎 Colheita Maluca", harvestGame],
    frog: ["🐸 Pulo do Sapo", frogGame],
    balloons: ["🎈 Estoure os Balões", balloonsGame]
  };

  title.textContent = games[game][0];
  games[game][1]();
}

function closeGame() {
  clearInterval(activeTimer);
  if (gameCleanup) gameCleanup();
  gameCleanup = null;
  modal.classList.remove("active");
}

function starsGame() {
  content.innerHTML = `
    <div class="result">⏱️ Tempo: <span id="stars-time">30</span>s · ⭐ Pontos: <span id="stars-score">0</span></div>
    <div id="star-area"><button class="target" id="star-target">⭐</button></div>
  `;

  const area = document.getElementById("star-area");
  const target = document.getElementById("star-target");
  let time = 30;
  let score = 0;

  function moveStar() {
    target.style.left = Math.random() * Math.max(0, area.clientWidth - 75) + "px";
    target.style.top = Math.random() * Math.max(0, area.clientHeight - 75) + "px";
    target.style.display = "block";
  }

  target.addEventListener("click", () => {
    score++;
    document.getElementById("stars-score").textContent = score;
    moveStar();
  });

  moveStar();

  activeTimer = setInterval(() => {
    time--;
    document.getElementById("stars-time").textContent = time;

    if (time <= 0) {
      clearInterval(activeTimer);
      target.style.display = "none";
      updateBest(score);
      content.insertAdjacentHTML(
        "beforeend",
        `<div class="result">🎉 Fim! Você fez ${score} pontos!</div>
         <button class="action-btn" onclick="openGame('stars')">Jogar de novo</button>`
      );
    }
  }, 1000);
}

function memoryGame() {
  const animals = ["🐶", "🐱", "🦊", "🐸", "🐼", "🐵", "🦄", "🐯"];
  const cards = [...animals, ...animals].sort(() => Math.random() - 0.5);

  content.innerHTML = `
    <div class="result">🧠 Movimentos: <span id="memory-moves">0</span> · Pares: <span id="memory-pairs">0</span>/8</div>
    <div class="memory-grid" id="memory-grid"></div>
  `;

  const grid = document.getElementById("memory-grid");
  let first = null;
  let locked = false;
  let moves = 0;
  let pairs = 0;

  cards.forEach((animal) => {
    const card = document.createElement("button");
    card.className = "memory-card";
    card.dataset.animal = animal;
    card.textContent = animal;

    card.addEventListener("click", () => {
      if (locked || card.classList.contains("matched") || card === first) return;

      card.classList.add("revealed");

      if (!first) {
        first = card;
        return;
      }

      moves++;
      document.getElementById("memory-moves").textContent = moves;

      if (first.dataset.animal === card.dataset.animal) {
        first.classList.add("matched");
        card.classList.add("matched");
        first = null;
        pairs++;
        document.getElementById("memory-pairs").textContent = pairs;

        if (pairs === 8) {
          const score = Math.max(10, 100 - moves);
          updateBest(score);
          content.insertAdjacentHTML(
            "beforeend",
            `<div class="result">🏆 Parabéns! Você encontrou todos os pares em ${moves} movimentos!</div>
             <button class="action-btn" onclick="openGame('memory')">Jogar novamente</button>`
          );
        }
      } else {
        locked = true;
        const oldFirst = first;

        setTimeout(() => {
          oldFirst.classList.remove("revealed");
          card.classList.remove("revealed");
          first = null;
          locked = false;
        }, 650);
      }
    });

    grid.appendChild(card);
  });
}

function quizGame() {
  const questions = [
    ["Qual animal é conhecido como o rei da selva?", ["🦁 Leão", "🐰 Coelho", "🐧 Pinguim"], 0],
    ["Qual animal consegue voar?", ["🐘 Elefante", "🦅 Águia", "🐢 Tartaruga"], 1],
    ["Qual destes vive na água?", ["🐬 Golfinho", "🐱 Gato", "🐴 Cavalo"], 0],
    ["Qual animal faz “muuu”?", ["🐮 Vaca", "🐵 Macaco", "🦊 Raposa"], 0],
    ["Qual destes tem uma grande tromba?", ["🦓 Zebra", "🐘 Elefante", "🐸 Sapo"], 1],
    ["Qual animal é conhecido por pular bastante?", ["🐸 Sapo", "🐧 Pinguim", "🐳 Baleia"], 0]
  ];

  let question = 0;
  let score = 0;

  function renderQuestion() {
    if (question >= questions.length) {
      updateBest(score * 15);
      content.innerHTML = `
        <div class="result">🎊 Quiz terminado!</div>
        <div class="result">Você acertou ${score} de ${questions.length} perguntas!</div>
        <button class="action-btn" onclick="openGame('quiz')">Jogar novamente</button>
      `;
      return;
    }

    const current = questions[question];

    content.innerHTML = `
      <div class="result">Pergunta ${question + 1} de ${questions.length}</div>
      <h3 style="text-align:center;font-size:1.4rem">${current[0]}</h3>
      <div class="quiz-options">
        ${current[1].map((answer, index) =>
          `<button class="answer-btn" data-answer="${index}">${answer}</button>`
        ).join("")}
      </div>
      <div class="result" id="quiz-message"></div>
    `;

    document.querySelectorAll(".answer-btn").forEach((button) => {
      button.addEventListener("click", () => {
        const selected = Number(button.dataset.answer);
        const message = document.getElementById("quiz-message");

        document.querySelectorAll(".answer-btn").forEach((btn) => {
          btn.disabled = true;
        });

        if (selected === current[2]) {
          score++;
          message.textContent = "🌟 Acertou! Muito bem!";
        } else {
          message.textContent = "💡 Quase! Vamos para a próxima!";
        }

        setTimeout(() => {
          question++;
          renderQuestion();
        }, 700);
      });
    });
  }

  renderQuestion();
}

function harvestGame() {
  content.innerHTML = `
    <div class="result">🍓 Frutas: <span id="harvest-score">0</span> · ⏱️ <span id="harvest-time">20</span>s</div>
    <div id="catch-area"></div>
  `;

  const area = document.getElementById("catch-area");
  const fruits = ["🍎", "🍊", "🍉", "🍓", "🍌", "🍇"];
  let score = 0;
  let time = 20;

  function spawnFruit() {
    const fruit = document.createElement("span");
    fruit.className = "fruit";
    fruit.textContent = fruits[Math.floor(Math.random() * fruits.length)];
    fruit.style.left = Math.random() * Math.max(0, area.clientWidth - 55) + "px";
    fruit.style.top = Math.random() * Math.max(0, area.clientHeight - 60) + "px";

    fruit.addEventListener("click", () => {
      score++;
      document.getElementById("harvest-score").textContent = score;
      fruit.remove();
    });

    area.appendChild(fruit);
    setTimeout(() => fruit.remove(), 1300);
  }

  for (let i = 0; i < 4; i++) spawnFruit();

  activeTimer = setInterval(() => {
    time--;
    document.getElementById("harvest-time").textContent = time;

    for (let i = 0; i < 2; i++) spawnFruit();

    if (time <= 0) {
      clearInterval(activeTimer);
      area.innerHTML = "";
      updateBest(score);
      content.insertAdjacentHTML(
        "beforeend",
        `<div class="result">🐰 Fim da colheita! Você pegou ${score} frutas!</div>
         <button class="action-btn" onclick="openGame('harvest')">Jogar de novo</button>`
      );
    }
  }, 1000);
}

function frogGame() {
  content.innerHTML = `
    <div class="result">🐸 Pontos: <span id="frog-score">0</span> · ❤️ Vidas: <span id="frog-lives">3</span></div>
    <p style="text-align:center">Pressione <strong>ESPAÇO</strong> ou clique em "Pular" para desviar!</p>
    <div id="frog-area">
      <div class="frog-player" id="frog-player">🐸</div>
    </div>
    <button class="action-btn" id="jump-button">🐸 Pular!</button>
  `;

  const area = document.getElementById("frog-area");
  const frog = document.getElementById("frog-player");
  const jumpButton = document.getElementById("jump-button");

  let score = 0;
  let lives = 3;
  let stopped = false;
  let lastSpawn = 0;

  function jump() {
    if (stopped || frog.classList.contains("jumping")) return;

    frog.classList.add("jumping");
    setTimeout(() => frog.classList.remove("jumping"), 550);
  }

  jumpButton.addEventListener("click", jump);

  function keyHandler(event) {
    if (event.code === "Space") {
      event.preventDefault();
      jump();
    }
  }

  document.addEventListener("keydown", keyHandler);

  gameCleanup = () => {
    document.removeEventListener("keydown", keyHandler);
  };

  function spawnRock() {
    if (stopped) return;

    const rock = document.createElement("span");
    rock.className = "rock";
    rock.textContent = "🪨";
    area.appendChild(rock);

    let x = area.clientWidth + 20;
    const speed = 4.5;

    function move() {
      if (stopped) return;

      x -= speed;
      rock.style.right = "auto";
      rock.style.left = x + "px";

      const frogRect = frog.getBoundingClientRect();
      const rockRect = rock.getBoundingClientRect();

      const horizontal = rockRect.left < frogRect.right && rockRect.right > frogRect.left;
      const vertical = rockRect.top < frogRect.bottom && rockRect.bottom > frogRect.top;

      if (horizontal && vertical) {
        lives--;
        document.getElementById("frog-lives").textContent = lives;
        rock.remove();

        if (lives <= 0) endFrog();
        return;
      }

      if (x < -80) {
        score++;
        document.getElementById("frog-score").textContent = score;
        rock.remove();
        return;
      }

      requestAnimationFrame(move);
    }

    requestAnimationFrame(move);
  }

  function endFrog() {
    stopped = true;
    updateBest(score);
    content.insertAdjacentHTML(
      "beforeend",
      `<div class="result">💥 Fim! Você desviou de ${score} obstáculos!</div>
       <button class="action-btn" onclick="openGame('frog')">Jogar novamente</button>`
    );
  }

  const spawnLoop = setInterval(() => {
    if (!stopped) spawnRock();
  }, 1500);

  gameCleanup = () => {
    clearInterval(spawnLoop);
    document.removeEventListener("keydown", keyHandler);
  };
}

function balloonsGame() {
  content.innerHTML = `
    <div class="result">🎈 Balões: <span id="balloon-score">0</span> · ⏱️ <span id="balloon-time">25</span>s</div>
    <div id="balloon-area"></div>
  `;

  const area = document.getElementById("balloon-area");
  const balloonIcons = ["🎈", "🎈", "🎈", "🟣", "🟡", "🔵"];
  let score = 0;
  let time = 25;

  function spawnBalloon() {
    const balloon = document.createElement("span");
    balloon.className = "balloon";
    balloon.textContent = balloonIcons[Math.floor(Math.random() * balloonIcons.length)];
    balloon.style.left = Math.random() * Math.max(0, area.clientWidth - 55) + "px";
    balloon.style.top = Math.random() * Math.max(0, area.clientHeight - 65) + "px";

    balloon.addEventListener("click", () => {
      score++;
      document.getElementById("balloon-score").textContent = score;
      balloon.remove();
    });

    area.appendChild(balloon);
    setTimeout(() => balloon.remove(), 1800);
  }

  for (let i = 0; i < 6; i++) spawnBalloon();

  activeTimer = setInterval(() => {
    time--;
    document.getElementById("balloon-time").textContent = time;

    for (let i = 0; i < 2; i++) spawnBalloon();

    if (time <= 0) {
      clearInterval(activeTimer);
      area.innerHTML = "";
      updateBest(score);
      content.insertAdjacentHTML(
        "beforeend",
        `<div class="result">🎉 Tempo acabou! Você estourou ${score} balões!</div>
         <button class="action-btn" onclick="openGame('balloons')">Jogar novamente</button>`
      );
    }
  }, 1000);
}
