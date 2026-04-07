import { plantTypes, getAudioContext } from './sounds.js';
import { Garden } from './garden.js';

let garden = null;
let selectedPlantType = 0;
let isPlaying = false;
let loopTimers = [];

function init() {
  const canvas = document.getElementById('garden-canvas');
  canvas.width = canvas.offsetWidth;
  canvas.height = canvas.offsetHeight;
  garden = new Garden(canvas);

  window.addEventListener('resize', () => {
    garden.resize();
  });

  setupToolbar();
  setupControls();
  setupCanvas();
  setupSaveLoad();
  updatePlantCount();
}

function setupToolbar() {
  const toolbar = document.getElementById('toolbar');
  const buttons = toolbar.querySelectorAll('.plant-btn');

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      selectedPlantType = parseInt(btn.dataset.plant);
    });
  });
}

function setupControls() {
  const playBtn = document.getElementById('play-btn');
  const clearBtn = document.getElementById('clear-btn');

  playBtn.addEventListener('click', () => {
    getAudioContext();
    isPlaying = !isPlaying;
    playBtn.textContent = isPlaying ? '\u23F9 Stop' : '\u25B6 Play';
    playBtn.classList.toggle('playing', isPlaying);

    if (isPlaying) {
      startAllLoops();
    } else {
      stopAllLoops();
    }
  });

  clearBtn.addEventListener('click', () => {
    stopAllLoops();
    garden.clearAll();
    updatePlantCount();
    if (isPlaying) {
      isPlaying = false;
      const playBtn = document.getElementById('play-btn');
      playBtn.textContent = '\u25B6 Play';
      playBtn.classList.remove('playing');
    }
  });
}

function setupCanvas() {
  const wrapper = document.querySelector('.garden-wrapper');

  wrapper.addEventListener('click', (e) => {
    const rect = wrapper.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    getAudioContext();
    const plant = garden.addPlant(x, y, selectedPlantType);
    updatePlantCount();

    // Play sound once on planting
    plantTypes[selectedPlantType].play();
    garden.triggerGlow(plant);

    // If playing, start this plant's loop
    if (isPlaying) {
      startPlantLoop(plant);
    }
  });

  wrapper.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    const rect = wrapper.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const removed = garden.removePlantAt(x, y);
    if (removed) {
      updatePlantCount();
      // Restart loops to clean up removed plant timers
      if (isPlaying) {
        stopAllLoops();
        startAllLoops();
      }
    }
  });
}

const SAVES_KEY = 'anto-sound-garden-saves';

function getSaves() {
  try {
    return JSON.parse(localStorage.getItem(SAVES_KEY)) || [];
  } catch {
    return [];
  }
}

function setSaves(saves) {
  localStorage.setItem(SAVES_KEY, JSON.stringify(saves));
}

function setupSaveLoad() {
  const saveBtn = document.getElementById('save-btn');
  const loadBtn = document.getElementById('load-btn');
  const dropdown = document.getElementById('load-dropdown');

  saveBtn.addEventListener('click', () => {
    const name = prompt('Nombre del jardin:');
    if (!name) return;
    const plantData = garden.plants.map(p => ({ x: p.x, y: p.y, type: p.type }));
    const saves = getSaves();
    saves.push({ name, date: new Date().toISOString(), plants: plantData });
    setSaves(saves);
  });

  loadBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    dropdown.classList.toggle('hidden');
    if (!dropdown.classList.contains('hidden')) {
      renderSavesList();
    }
  });

  // Close dropdown when clicking outside
  document.addEventListener('click', (e) => {
    if (!dropdown.contains(e.target) && e.target !== loadBtn) {
      dropdown.classList.add('hidden');
    }
  });
}

function renderSavesList() {
  const list = document.getElementById('saves-list');
  const noSaves = document.getElementById('no-saves');
  const saves = getSaves();

  list.innerHTML = '';

  if (saves.length === 0) {
    noSaves.style.display = '';
    return;
  }
  noSaves.style.display = 'none';

  saves.forEach((save, index) => {
    const li = document.createElement('li');

    const nameSpan = document.createElement('span');
    nameSpan.className = 'save-name';
    nameSpan.textContent = save.name;
    li.appendChild(nameSpan);

    const delBtn = document.createElement('button');
    delBtn.className = 'delete-save';
    delBtn.textContent = '\u2715';
    delBtn.title = 'Eliminar';
    delBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const current = getSaves();
      current.splice(index, 1);
      setSaves(current);
      renderSavesList();
    });
    li.appendChild(delBtn);

    li.addEventListener('click', () => {
      loadGarden(save);
      document.getElementById('load-dropdown').classList.add('hidden');
    });

    list.appendChild(li);
  });
}

function loadGarden(save) {
  // Stop playback
  stopAllLoops();
  if (isPlaying) {
    isPlaying = false;
    const playBtn = document.getElementById('play-btn');
    playBtn.textContent = '\u25B6 Play';
    playBtn.classList.remove('playing');
  }

  // Clear and recreate
  garden.clearAll();
  for (const p of save.plants) {
    garden.addPlant(p.x, p.y, p.type);
  }
  updatePlantCount();
}

function updatePlantCount() {
  const count = garden ? garden.getPlantCount() : 0;
  document.getElementById('plant-count').textContent =
    count === 1 ? '1 planta' : `${count} plantas`;
}

function startAllLoops() {
  stopAllLoops();
  for (const plant of garden.plants) {
    startPlantLoop(plant);
  }
}

function startPlantLoop(plant) {
  const delay = plant.loopOffset;
  const timer = setTimeout(() => {
    if (!isPlaying) return;
    playPlantSound(plant);
    const intervalId = setInterval(() => {
      if (!isPlaying) {
        clearInterval(intervalId);
        return;
      }
      playPlantSound(plant);
    }, 2000);
    loopTimers.push(intervalId);
  }, delay);
  loopTimers.push(timer);
}

function playPlantSound(plant) {
  // Check if plant still exists
  if (!garden.plants.includes(plant)) return;
  const pt = plantTypes[plant.type];
  pt.play();
  garden.triggerGlow(plant);
}

function stopAllLoops() {
  for (const t of loopTimers) {
    clearTimeout(t);
    clearInterval(t);
  }
  loopTimers = [];
}

document.addEventListener('DOMContentLoaded', init);
