const modeEl = document.getElementById('mode');
const promptEl = document.getElementById('prompt');
const numImagesEl = document.getElementById('numImages');
const pauseModeEl = document.getElementById('pauseMode');
const generateScriptBtn = document.getElementById('generateScriptBtn');
const startBtn = document.getElementById('startBtn');
const continueBtn = document.getElementById('continueBtn');
const stopBtn = document.getElementById('stopBtn');
const generatedScriptEl = document.getElementById('generatedScript');
const statusEl = document.getElementById('status');
const storyboardEl = document.getElementById('storyboard');
const progressEl = document.getElementById('progress');

let state = {
  running: false,
  paused: false,
  stopped: false,
  currentIndex: 0,
  scenes: []
};

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function updateStatus(text) {
  statusEl.textContent = text;
}

function getImageCount() {
  return Math.max(6, Number(numImagesEl.value) || 6);
}

function makeCreativeScript(idea, count) {
  const cleanIdea = idea.trim() || 'aventura futurista en una ciudad flotante';
  const base = [
    `Introducción visual potente de: ${cleanIdea}`,
    'Presentación del protagonista y su objetivo',
    'Primer obstáculo importante',
    'Descubrimiento clave que cambia el rumbo',
    'Confrontación principal de alta tensión',
    'Resolución emocional con cierre de arco'
  ];

  while (base.length < count) {
    base.push(`Escena de transición creativa ${base.length + 1}`);
  }

  return base.slice(0, count).map((s, i) => `Escena ${i + 1}: ${s}`).join('\n');
}

function parseScenes(script, count) {
  const lines = script
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const normalized = lines.length ? lines : makeCreativeScript(script, count).split('\n');

  while (normalized.length < count) {
    normalized.push(`Escena ${normalized.length + 1}: Continuación narrativa`);
  }

  return normalized.slice(0, count);
}

function fakeImageUrl(sceneText, index) {
  const encoded = encodeURIComponent(`Storyboard ${index + 1}`);
  return `https://placehold.co/800x450/e0e7ff/312e81?text=${encoded}`;
}

function resetRunUi() {
  startBtn.disabled = false;
  stopBtn.disabled = true;
  continueBtn.disabled = true;
}

function setRunningUi() {
  startBtn.disabled = true;
  stopBtn.disabled = false;
}

function addSceneCard(sceneText, imageUrl, index) {
  const card = document.createElement('article');
  card.className = 'card';
  card.innerHTML = `
    <img src="${imageUrl}" alt="Escena ${index + 1}" />
    <p><strong>Escena ${index + 1}:</strong> ${sceneText}</p>
  `;
  storyboardEl.appendChild(card);
}

async function waitForContinue() {
  state.paused = true;
  continueBtn.disabled = false;
  updateStatus('Pausado. Presiona "Continuar" para crear la siguiente imagen.');

  while (state.paused && state.running && !state.stopped) {
    await sleep(120);
  }
}

continueBtn.addEventListener('click', () => {
  state.paused = false;
  continueBtn.disabled = true;
});

stopBtn.addEventListener('click', () => {
  state.stopped = true;
  state.running = false;
  updateStatus('Generación detenida por el usuario.');
  resetRunUi();
});

generateScriptBtn.addEventListener('click', () => {
  const text = promptEl.value;
  const count = getImageCount();

  if (!text.trim()) {
    updateStatus('Primero escribe una idea o script.');
    return;
  }

  const script = modeEl.value === 'idea' ? makeCreativeScript(text, count) : parseScenes(text, count).join('\n');
  generatedScriptEl.value = script;
  updateStatus('Script listo. Puedes iniciar la creación del storyboard.');
});

startBtn.addEventListener('click', async () => {
  const count = getImageCount();
  const source = generatedScriptEl.value.trim() || promptEl.value.trim();

  if (!source) {
    updateStatus('Escribe una idea o script antes de iniciar.');
    return;
  }

  state = {
    running: true,
    paused: false,
    stopped: false,
    currentIndex: 0,
    scenes: parseScenes(source, count)
  };

  storyboardEl.innerHTML = '';
  progressEl.value = 0;
  progressEl.max = count;
  setRunningUi();

  const stepped = pauseModeEl.value === 'step';

  for (let i = 0; i < state.scenes.length; i += 1) {
    if (state.stopped) break;

    state.currentIndex = i;
    updateStatus(`Generando imagen ${i + 1} de ${count}...`);
    await sleep(650);

    const imageUrl = fakeImageUrl(state.scenes[i], i);
    addSceneCard(state.scenes[i], imageUrl, i);
    progressEl.value = i + 1;

    if (stepped && i < state.scenes.length - 1 && !state.stopped) {
      await waitForContinue();
    }
  }

  if (!state.stopped) {
    updateStatus(`Storyboard completado con ${state.scenes.length} imágenes.`);
  }

  state.running = false;
  resetRunUi();
});
