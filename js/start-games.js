const container = document.querySelector('.question-container');
const currentGameEl = document.querySelector('.current-game');
const nextBtn = document.querySelector('.next-btn');
const progressBar = document.querySelector('.progress-bar');
const choiceContainer = container.querySelector('.choice-container');

let questions = [];
let currentIndex = 0;

// ----- Initialisation de la barre de progression -----
progressBar.style.transition = "none";
progressBar.style.width = "0%";

// Active la transition après un court délai pour éviter le clignotement
setTimeout(() => {
  progressBar.style.transition = "0.3s ease";
}, 50);

// ----- Bouton Revenir aux jeux -----
const backBtn = document.createElement('button');
backBtn.textContent = "Revenir aux jeux";
backBtn.classList.add('next-btn');
backBtn.style.display = 'block';
backBtn.addEventListener('click', () => {
  // Si tu ne veux jamais voir la réinitialisation, ne change rien avant de naviguer
  window.location.href = 'index.html';
});
container.parentElement.appendChild(backBtn);

// ----- Récupère le jeu -----
const params = new URLSearchParams(window.location.search);
let game = params.get('game');

const capitalizeWords = str =>
  str.split(' ').map(w => w[0].toUpperCase() + w.slice(1).toLowerCase()).join(' ');

if (!game) {
  container.querySelector('.question-text').textContent = "Jeu non spécifié.";
} else {
  currentGameEl.textContent = capitalizeWords(game.replace(/-/g, ' '));

  const gameMap = {
    "action-ou-vérité": "action-ou-verite",
    "je-n'ai-jamais": "je-n-ai-jamais",
    "tu-préfères": "tu-preferes"
  };
  game = gameMap[game] || game;

  fetch(`json/${game}.json`)
    .then(res => res.json())
    .then(data => {
      if (!data.questions && game !== 'action-ou-verite') {
        container.querySelector('.question-text').textContent = "Aucune question disponible.";
        return;
      }

      if (game === 'action-ou-verite') {
        startChoiceGame([data.action, data.verite], ["Action", "Vérité"], 10);
      } else if (game === 'tu-preferes') {
        questions = shuffleArray(data.questions).slice(0, 20);
        startChoiceGame(questions, null, questions.length);
      } else {
        questions = shuffleArray(data.questions).slice(0, 20);
        startClassicGame();
      }
    })
    .catch(err => {
      container.querySelector('.question-text').textContent = "Impossible de charger les questions.";
      console.error(err);
    });
}

// ----- Mélange un tableau -----
function shuffleArray(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}

// ----- Jeux classiques -----
function startClassicGame() {
  currentIndex = 0;
  nextBtn.style.display = 'block';
  showClassicQuestion();
}

function showClassicQuestion() {
  const qEl = container.querySelector('.question-text');
  if (currentIndex < questions.length) {
    qEl.textContent = questions[currentIndex];
    updateProgress(questions.length, currentIndex);
  } else {
    endGame(qEl, questions.length);
  }
}

nextBtn.addEventListener('click', () => {
  currentIndex++;
  showClassicQuestion();
});

// ----- Jeux à choix (Action/Vérité ou Tu préfères) -----
function startChoiceGame(dataSets, labels = null, totalQuestions) {
  nextBtn.style.display = 'none';
  let tour = 0;

  function showChoice() {
    choiceContainer.innerHTML = "";

    if (tour >= totalQuestions) {
      choiceContainer.textContent = "Fin du jeu !";
      backBtn.style.display = 'block';
      updateProgress(totalQuestions, totalQuestions); // 100%
      return;
    }

    const options = labels ? dataSets.map(getRandomQuestion) : dataSets[tour];
    const buttons = [];

    options.forEach(option => {
      const btn = document.createElement('button');
      btn.textContent = option;
      btn.addEventListener('click', () => {
        // Désactive tous les boutons pour éviter double clic
        buttons.forEach(b => b.disabled = true);

        tour++;
        updateProgress(totalQuestions, tour);
        showChoice();
      });
      choiceContainer.appendChild(btn);
      buttons.push(btn);
    });
  }

  showChoice();
}

// ----- Utilitaire Action/Vérité -----
function getRandomQuestion(list) {
  return list[Math.floor(Math.random() * list.length)];
}

// ----- Fin du jeu -----
function endGame(qEl, total) {
  qEl.textContent = "Fin du jeu !";
  nextBtn.style.display = 'none';
  backBtn.style.display = 'block';
  updateProgress(total, total); // 100%
}

// ----- Met à jour la barre de progression -----
// total = nombre total de questions, current = numéro de la question actuelle (0-based)
function updateProgress(total, current) {
  let progress;
  if (current >= total) {
    progress = 100; // Fin du jeu
  } else {
    progress = (current / total) * 95; // 0 -> 95%
  }
  progressBar.style.width = progress + "%";
}
