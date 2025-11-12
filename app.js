const ideaForm = document.getElementById('ideaForm');
const columns = {
  inspiracao: document.getElementById('col-inspiracao'),
  fluxo: document.getElementById('col-fluxo'),
  lancamento: document.getElementById('col-lancamento'),
  concluido: document.getElementById('col-concluido')
};
const energyValue = document.getElementById('energyValue');
const energyInput = document.getElementById('energy');
const totalIdeasEl = document.getElementById('totalIdeas');
const avgEnergyEl = document.getElementById('avgEnergy');
const timelineEl = document.querySelector('#timeline ul');
const energyFilter = document.getElementById('energyFilter');
const moodButtons = document.querySelectorAll('.ritual button');
const moodMessage = document.getElementById('moodMessage');
const quoteEl = document.getElementById('quote');
const generateQuoteBtn = document.getElementById('generateQuote');
const clearAllBtn = document.getElementById('clearAll');

const STATUS_FLOW = ['inspiracao', 'fluxo', 'lancamento', 'concluido'];
const ENERGY_LABELS = {
  1: 'calmo',
  2: 'curioso',
  3: 'equilibrado',
  4: 'intenso',
  5: 'incandescente'
};

const QUOTES = [
  '“Trabalhe como se alguém estivesse 24h por dia roubando seu lugar.” — Mark Cuban',
  '“Você não precisa de mais tempo, precisa de mais foco.” — Tony Robbins',
  '“Não é a carga que o derruba, mas a forma como você a carrega.” — Lou Holtz',
  '“Criação é inteligência se divertindo.” — Albert Einstein',
  '“O futuro depende daquilo que fazemos no presente.” — Gandhi'
];

let ideas = JSON.parse(localStorage.getItem('luminaIdeas') || '[]');

function saveIdeas() {
  localStorage.setItem('luminaIdeas', JSON.stringify(ideas));
}

function updateEnergyLabel(value) {
  energyValue.textContent = `${value} · ${ENERGY_LABELS[value]}`;
}

function formatDate(dateString) {
  const options = { day: '2-digit', month: 'short' };
  const date = new Date(dateString);
  return date.toLocaleDateString('pt-BR', options);
}

function renderBoard() {
  Object.values(columns).forEach(col => (col.innerHTML = ''));
  const filterValue = energyFilter.value;

  ideas.forEach(idea => {
    if (filterValue && Number(filterValue) !== idea.energy) return;

    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <strong>${idea.title}</strong>
      <small>Prazo: ${formatDate(idea.due)} · Energia ${idea.energy}</small>
      <p>${idea.note}</p>
    `;

    const actions = document.createElement('div');
    actions.className = 'card__actions';

    const pulseBtn = document.createElement('button');
    pulseBtn.textContent = idea.status === 'concluido' ? 'Reiniciar' : 'Pulso →';
    pulseBtn.className = 'ghost';
    pulseBtn.addEventListener('click', () => advanceStatus(idea.id));

    const deleteBtn = document.createElement('button');
    deleteBtn.textContent = 'Remover';
    deleteBtn.className = 'ghost';
    deleteBtn.addEventListener('click', () => removeIdea(idea.id));

    actions.append(pulseBtn, deleteBtn);
    card.append(actions);
    columns[idea.status].append(card);
  });

  updateMetrics();
  renderTimeline();
}

function updateMetrics() {
  const activeIdeas = ideas.filter(i => i.status !== 'concluido');
  totalIdeasEl.textContent = `${activeIdeas.length} ideias ativas`;

  if (ideas.length === 0) {
    avgEnergyEl.textContent = 'Energia média 0';
    return;
  }

  const avg = ideas.reduce((acc, curr) => acc + curr.energy, 0) / ideas.length;
  avgEnergyEl.textContent = `Energia média ${avg.toFixed(1)}`;
}

function renderTimeline() {
  timelineEl.innerHTML = '';
  const sorted = [...ideas]
    .filter(i => i.status !== 'concluido')
    .sort((a, b) => new Date(a.due) - new Date(b.due))
    .slice(0, 5);

  if (!sorted.length) {
    const li = document.createElement('li');
    li.textContent = 'Nenhuma pulsação pendente. Aproveite para explorar novas ideias!';
    timelineEl.append(li);
    return;
  }

  sorted.forEach(item => {
    const li = document.createElement('li');
    li.innerHTML = `<strong>${formatDate(item.due)}</strong> · ${item.title}`;
    timelineEl.append(li);
  });
}

function advanceStatus(id) {
  ideas = ideas.map(idea => {
    if (idea.id !== id) return idea;
    const currentIndex = STATUS_FLOW.indexOf(idea.status);
    idea.status = STATUS_FLOW[(currentIndex + 1) % STATUS_FLOW.length];
    return idea;
  });
  saveIdeas();
  renderBoard();
}

function removeIdea(id) {
  ideas = ideas.filter(idea => idea.id !== id);
  saveIdeas();
  renderBoard();
}

ideaForm.addEventListener('submit', event => {
  event.preventDefault();
  const newIdea = {
    id: crypto.randomUUID(),
    title: document.getElementById('title').value.trim(),
    note: document.getElementById('note').value.trim(),
    due: document.getElementById('due').value,
    energy: Number(document.getElementById('energy').value),
    status: 'inspiracao'
  };

  ideas.unshift(newIdea);
  saveIdeas();
  renderBoard();
  ideaForm.reset();
  updateEnergyLabel(3);
});

energyInput.addEventListener('input', e => {
  updateEnergyLabel(e.target.value);
});

energyFilter.addEventListener('change', renderBoard);

generateQuoteBtn.addEventListener('click', () => {
  const next = QUOTES[Math.floor(Math.random() * QUOTES.length)];
  quoteEl.textContent = next;
});

clearAllBtn.addEventListener('click', () => {
  if (confirm('Deseja realmente limpar todas as ideias?')) {
    ideas = [];
    saveIdeas();
    renderBoard();
  }
});

moodButtons.forEach(button => {
  button.addEventListener('click', () => {
    const mood = button.dataset.mood;
    const copy = {
      deep: 'Respire fundo. Escolha uma única tarefa e mergulhe por 25 minutos.',
      play: 'Experimente algo novo por 10 minutos. A curiosidade desbloqueia insights.',
      ship: 'Hora de finalizar: ajuste detalhes, revise e entregue ao mundo.'
    };
    moodMessage.textContent = copy[mood];
    moodButtons.forEach(btn => btn.classList.remove('solid'));
    button.classList.add('solid');
  });
});

updateEnergyLabel(energyInput.value);
renderBoard();
