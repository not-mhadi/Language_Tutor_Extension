// Global variables
let sentences = [];
let currentSentence = null;
let history = [];
let favorites = [];
let todos = [];
let stats = { today: 0, total: 0, streak: 0, lastDate: null };
let settings = { dailyGoal: 20, autoSpeak: false, theme: 'gradient1', pomodoroDuration: 25 };

// Pomodoro variables
let pomodoroTime = 25 * 60; // in seconds
let pomodoroInterval = null;
let pomodoroRunning = false;
let currentMode = 'work'; // 'work' or 'break'
let workTime = 25; // minutes
let breakTime = 5; // minutes

// Initialize everything when page loads
document.addEventListener('DOMContentLoaded', function() {
  console.log('Page loaded, initializing...');
  loadData();
  updateTime();
  setInterval(updateTime, 1000);
  createParticles();
  setupEventListeners();
  updateStats();
  applyTheme();
  loadSentences();
  renderTodos();
  updatePomodoroDisplay();
  
  // Show shortcuts hint on first load
  setTimeout(() => {
    document.getElementById('shortcutsHint').classList.add('show');
    setTimeout(() => {
      document.getElementById('shortcutsHint').classList.remove('show');
    }, 3000);
  }, 1000);
});

// Load sentences from JSON file
function loadSentences() {
  console.log('Attempting to load sentences...');
  
  const xhr = new XMLHttpRequest();
  xhr.open('GET', 'tatoeba_de_en.json', true);
  
  xhr.onload = function() {
    if (xhr.status === 200) {
      try {
        sentences = JSON.parse(xhr.responseText);
        console.log('Successfully loaded ' + sentences.length + ' sentences');
        loadSentence();
      } catch (e) {
        console.error('Error parsing JSON:', e);
        useFallbackSentences();
      }
    } else {
      console.error('Failed to load JSON file. Status:', xhr.status);
      useFallbackSentences();
    }
  };
  
  xhr.onerror = function() {
    console.error('Network error loading JSON');
    useFallbackSentences();
  };
  
  xhr.send();
}

// Fallback sentences if JSON doesn't load
function useFallbackSentences() {
  console.log('Using fallback sentences');
  sentences = [
    { german: "Lass uns etwas versuchen!", english: "Let's try something." },
    { german: "Was ist das?", english: "What is it?" },
    { german: "Guten Morgen! Wie geht es dir heute?", english: "Good morning! How are you today?" },
    { german: "Ich lerne Deutsch, weil ich in Deutschland arbeiten möchte.", english: "I'm learning German because I want to work in Germany." },
    { german: "Das Wetter ist heute wunderschön.", english: "The weather is beautiful today." },
    { german: "Können Sie mir bitte helfen?", english: "Can you please help me?" },
    { german: "Wo ist der nächste Bahnhof?", english: "Where is the nearest train station?" },
    { german: "Ich hätte gern einen Kaffee.", english: "I would like a coffee." },
    { german: "Wie viel kostet das?", english: "How much does this cost?" },
    { german: "Entschuldigung, ich verstehe nicht.", english: "Excuse me, I don't understand." }
  ];
  loadSentence();
}

// Load a random sentence
function loadSentence() {
  if (!sentences || sentences.length === 0) {
    console.error('No sentences available');
    return;
  }

  currentSentence = sentences[Math.floor(Math.random() * sentences.length)];
  console.log('Displaying sentence:', currentSentence);
  
  document.getElementById('german').textContent = currentSentence.german;
  document.getElementById('english').textContent = currentSentence.english;
  
  const wordCount = currentSentence.german.split(' ').length;
  document.getElementById('wordCount').textContent = wordCount + ' words';
  
  // Determine difficulty
  let difficulty = 'Beginner';
  if (wordCount > 10) difficulty = 'Intermediate';
  if (wordCount > 15) difficulty = 'Advanced';
  document.getElementById('difficulty').textContent = difficulty;
  
  // Update stats
  updateSessionStats();
  
  // Auto-speak if enabled
  if (settings.autoSpeak) {
    speakGerman();
  }
  
  // Add to history
  addToHistory(currentSentence);
}

// Text-to-speech
function speakGerman() {
  if ('speechSynthesis' in window && currentSentence) {
    const utterance = new SpeechSynthesisUtterance(currentSentence.german);
    utterance.lang = 'de-DE';
    utterance.rate = 0.8;
    speechSynthesis.speak(utterance);
  }
}

// Update time and date
function updateTime() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const timeStr = hours + ':' + minutes;
  
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  
  const dayName = days[now.getDay()];
  const monthName = months[now.getMonth()];
  const day = now.getDate();
  const year = now.getFullYear();
  const dateStr = dayName + ', ' + monthName + ' ' + day + ', ' + year;
  
  document.getElementById('time').textContent = timeStr;
  document.getElementById('date').textContent = dateStr;
}

// Create animated particles
function createParticles() {
  const container = document.getElementById('particles');
  for (let i = 0; i < 50; i++) {
    const particle = document.createElement('div');
    particle.className = 'particle';
    particle.style.left = Math.random() * 100 + '%';
    particle.style.top = Math.random() * 100 + '%';
    particle.style.animationDelay = Math.random() * 20 + 's';
    particle.style.animationDuration = (15 + Math.random() * 10) + 's';
    container.appendChild(particle);
  }
}

// Session stats
function updateSessionStats() {
  const today = new Date().toDateString();
  
  if (stats.lastDate !== today) {
    // New day
    if (stats.lastDate) {
      const lastDay = new Date(stats.lastDate);
      const currentDay = new Date(today);
      const diffDays = Math.floor((currentDay - lastDay) / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        stats.streak++;
      } else if (diffDays > 1) {
        stats.streak = 1;
      }
    } else {
      stats.streak = 1;
    }
    
    stats.today = 0;
    stats.lastDate = today;
  }
  
  stats.today++;
  stats.total++;
  
  saveData();
  updateStats();
}

// Update stats display
function updateStats() {
  document.getElementById('todayCount').textContent = stats.today;
  document.getElementById('totalCount').textContent = stats.total;
  document.getElementById('streakCount').textContent = stats.streak;
}

// Add to history
function addToHistory(sentence) {
  history.unshift({ 
    german: sentence.german, 
    english: sentence.english, 
    timestamp: new Date().toISOString() 
  });
  if (history.length > 50) history = history.slice(0, 50);
  saveData();
}

// Toggle favorite
function toggleFavorite() {
  if (!currentSentence) return;
  
  const index = favorites.findIndex(f => f.german === currentSentence.german);
  if (index > -1) {
    favorites.splice(index, 1);
    document.getElementById('favoriteBtn').textContent = '⭐';
  } else {
    favorites.push({ german: currentSentence.german, english: currentSentence.english });
    document.getElementById('favoriteBtn').textContent = '★';
  }
  saveData();
}

// Show history
function showHistory() {
  const panel = document.getElementById('historyPanel');
  const list = document.getElementById('historyList');
  
  list.innerHTML = '';
  
  if (history.length === 0) {
    list.innerHTML = '<p style="text-align: center; opacity: 0.6;">No history yet</p>';
  } else {
    history.forEach(function(item) {
      const div = document.createElement('div');
      div.className = 'history-item';
      div.innerHTML = '<div class="history-german">' + item.german + '</div><div class="history-english">' + item.english + '</div>';
      div.onclick = function() {
        currentSentence = item;
        document.getElementById('german').textContent = item.german;
        document.getElementById('english').textContent = item.english;
        panel.classList.remove('active');
      };
      list.appendChild(div);
    });
  }
  
  panel.classList.add('active');
}

// Todo List Functions
function addTodo() {
  const input = document.getElementById('todoInput');
  const text = input.value.trim();
  
  if (text) {
    todos.push({
      id: Date.now(),
      text: text,
      completed: false
    });
    input.value = '';
    renderTodos();
    saveData();
  }
}

function toggleTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    renderTodos();
    saveData();
  }
}

function deleteTodo(id) {
  todos = todos.filter(t => t.id !== id);
  renderTodos();
  saveData();
}

function renderTodos() {
  const list = document.getElementById('todoList');
  list.innerHTML = '';
  
  if (todos.length === 0) {
    list.innerHTML = '<p style="text-align: center; opacity: 0.6; font-size: 0.85rem; margin-top: 20px;">No tasks yet</p>';
    return;
  }
  
  todos.forEach(function(todo) {
    const div = document.createElement('div');
    div.className = 'todo-item';
    
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'todo-checkbox';
    checkbox.checked = todo.completed;
    checkbox.onchange = function() { toggleTodo(todo.id); };
    
    const text = document.createElement('span');
    text.className = 'todo-text' + (todo.completed ? ' completed' : '');
    text.textContent = todo.text;
    
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'todo-delete';
    deleteBtn.textContent = '×';
    deleteBtn.onclick = function() { deleteTodo(todo.id); };
    
    div.appendChild(checkbox);
    div.appendChild(text);
    div.appendChild(deleteBtn);
    list.appendChild(div);
  });
}

// Pomodoro Timer Functions
function updatePomodoroDisplay() {
  const minutes = Math.floor(pomodoroTime / 60);
  const seconds = pomodoroTime % 60;
  const display = String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
  document.getElementById('pomodoroDisplay').textContent = display;
}

function switchMode(mode) {
  currentMode = mode;
  
  // Update button states
  if (mode === 'work') {
    document.getElementById('workModeBtn').classList.add('active');
    document.getElementById('breakModeBtn').classList.remove('active');
    pomodoroTime = workTime * 60;
  } else {
    document.getElementById('workModeBtn').classList.remove('active');
    document.getElementById('breakModeBtn').classList.add('active');
    pomodoroTime = breakTime * 60;
  }
  
  updatePomodoroDisplay();
  
  // Stop timer if running
  if (pomodoroRunning) {
    clearInterval(pomodoroInterval);
    pomodoroRunning = false;
    document.getElementById('pomodoroStart').textContent = '▶';
  }
}

function adjustTime(change) {
  if (pomodoroRunning) return; // Don't adjust while running
  
  if (currentMode === 'work') {
    workTime = Math.max(1, Math.min(60, workTime + change));
    pomodoroTime = workTime * 60;
  } else {
    breakTime = Math.max(1, Math.min(30, breakTime + change));
    pomodoroTime = breakTime * 60;
  }
  
  updatePomodoroDisplay();
  saveData();
}

function startPomodoro() {
  if (pomodoroRunning) {
    // Pause
    clearInterval(pomodoroInterval);
    pomodoroRunning = false;
    document.getElementById('pomodoroStart').textContent = '▶';
  } else {
    // Start
    pomodoroRunning = true;
    document.getElementById('pomodoroStart').textContent = '⏸';
    
    pomodoroInterval = setInterval(function() {
      if (pomodoroTime > 0) {
        pomodoroTime--;
        updatePomodoroDisplay();
      } else {
        // Timer finished
        clearInterval(pomodoroInterval);
        pomodoroRunning = false;
        document.getElementById('pomodoroStart').textContent = '▶';
        
        // Auto-switch modes
        if (currentMode === 'work') {
          switchMode('break');
        } else {
          switchMode('work');
        }
        
        // Show notification
        alert(currentMode === 'work' ? 'Break time over! Back to work!' : 'Work session complete! Take a break!');
      }
    }, 1000);
  }
}

function resetPomodoro() {
  clearInterval(pomodoroInterval);
  pomodoroRunning = false;
  
  if (currentMode === 'work') {
    pomodoroTime = workTime * 60;
  } else {
    pomodoroTime = breakTime * 60;
  }
  
  updatePomodoroDisplay();
  document.getElementById('pomodoroStart').textContent = '▶';
}

// Apply theme
function applyTheme() {
  const themes = {
    gradient1: "url('wallpaper.jpg') center/cover no-repeat fixed",
    gradient2: 'linear-gradient(135deg, #0093E9 0%, #80D0C7 100%)',
    gradient3: 'linear-gradient(135deg, #FA8BFF 0%, #2BD2FF 50%, #2BFF88 100%)',
    gradient4: 'linear-gradient(135deg, #134E5E 0%, #71B280 100%)'
  };
  document.body.style.background = themes[settings.theme] || themes.gradient1;
}

// Event listeners
function setupEventListeners() {
  // Flashcard controls
  document.getElementById('nextBtn').onclick = loadSentence;
  document.getElementById('speakBtn').onclick = speakGerman;
  document.getElementById('favoriteBtn').onclick = toggleFavorite;
  document.getElementById('historyBtn').onclick = showHistory;
  
  // Todo list
  document.getElementById('addTodoBtn').onclick = addTodo;
  document.getElementById('todoInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
      addTodo();
    }
  });
  
  // Pomodoro
  document.getElementById('pomodoroStart').onclick = startPomodoro;
  document.getElementById('pomodoroReset').onclick = resetPomodoro;
  document.getElementById('workModeBtn').onclick = function() { switchMode('work'); };
  document.getElementById('breakModeBtn').onclick = function() { switchMode('break'); };
  document.getElementById('increaseTime').onclick = function() { adjustTime(1); };
  document.getElementById('decreaseTime').onclick = function() { adjustTime(-1); };
  
  // Settings
  document.getElementById('settingsBtn').onclick = function() {
    document.getElementById('settingsModal').classList.add('active');
  };
  
  document.getElementById('closeSettings').onclick = function() {
    document.getElementById('settingsModal').classList.remove('active');
  };
  
  document.getElementById('closeHistory').onclick = function() {
    document.getElementById('historyPanel').classList.remove('active');
  };
  
  document.getElementById('dailyGoal').oninput = function(e) {
    settings.dailyGoal = parseInt(e.target.value);
    saveData();
    updateStats();
  };
  
  document.getElementById('pomodoroDuration').oninput = function(e) {
    workTime = parseInt(e.target.value);
    saveData();
    if (!pomodoroRunning && currentMode === 'work') {
      resetPomodoro();
    }
  };
  
  document.getElementById('autoSpeak').onclick = function() {
    this.classList.toggle('active');
    settings.autoSpeak = this.classList.contains('active');
    saveData();
  };
  
  document.getElementById('themeSelect').onchange = function(e) {
    settings.theme = e.target.value;
    saveData();
    applyTheme();
  };
  
  // Keyboard shortcuts
  document.addEventListener('keydown', function(e) {
    if (e.target.tagName === 'INPUT') return;
    
    if (e.code === 'Space') {
      e.preventDefault();
      loadSentence();
    } else if (e.code === 'KeyS') {
      e.preventDefault();
      speakGerman();
    } else if (e.code === 'KeyH') {
      e.preventDefault();
      showHistory();
    } else if (e.code === 'KeyF') {
      e.preventDefault();
      toggleFavorite();
    } else if (e.code === 'KeyT') {
      e.preventDefault();
      startPomodoro();
    }
  });
  
  // Close modals on outside click
  document.getElementById('settingsModal').onclick = function(e) {
    if (e.target.id === 'settingsModal') {
      e.target.classList.remove('active');
    }
  };
}

// Storage functions using localStorage
function saveData() {
  const data = {
    history: history,
    favorites: favorites,
    todos: todos,
    stats: stats,
    settings: settings,
    pomodoroSettings: {
      workTime: workTime,
      breakTime: breakTime
    }
  };
  try {
    localStorage.setItem('germanLearningData', JSON.stringify(data));
  } catch (e) {
    console.error('Error saving data:', e);
  }
}

function loadData() {
  try {
    const stored = localStorage.getItem('germanLearningData');
    if (stored) {
      const data = JSON.parse(stored);
      history = data.history || [];
      favorites = data.favorites || [];
      todos = data.todos || [];
      stats = data.stats || { today: 0, total: 0, streak: 0, lastDate: null };
      settings = data.settings || { dailyGoal: 20, autoSpeak: false, theme: 'gradient1', pomodoroDuration: 25 };
      
      if (data.pomodoroSettings) {
        workTime = data.pomodoroSettings.workTime || 25;
        breakTime = data.pomodoroSettings.breakTime || 5;
      }
      
      pomodoroTime = workTime * 60;
      
      // Update UI with loaded settings
      document.getElementById('dailyGoal').value = settings.dailyGoal;
      document.getElementById('pomodoroDuration').value = workTime;
      document.getElementById('themeSelect').value = settings.theme;
      if (settings.autoSpeak) {
        document.getElementById('autoSpeak').classList.add('active');
      }
      
      updateStats();
      applyTheme();
    }
  } catch (e) {
    console.error('Error loading data:', e);
  }
}