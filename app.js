document.addEventListener('DOMContentLoaded', () => {
  const foodInput = document.getElementById('food-input');
  const caloriesInput = document.getElementById('calories-input');
  const addBtn = document.getElementById('add-btn');
  const foodList = document.getElementById('food-list');
  const consumedSpan = document.getElementById('consumed-calories');
  const goalSpan = document.getElementById('goal-calories');
  const progressFill = document.getElementById('progress-fill');
  const remainingText = document.getElementById('remaining-text');
  const dateDisplay = document.getElementById('date-display');
  const setGoalBtn = document.getElementById('set-goal-btn');
  const clearTodayBtn = document.getElementById('clear-today');
  const goalModal = document.getElementById('goal-modal');
  const goalInput = document.getElementById('goal-input');
  const cancelGoalBtn = document.getElementById('cancel-goal');
  const saveGoalBtn = document.getElementById('save-goal');

  const getTodayKey = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  let dailyGoal = parseInt(localStorage.getItem('calorieGoal')) || 2000;
  let todayEntries = [];

  function loadTodayData() {
    const key = getTodayKey();
    const stored = localStorage.getItem(`calories_${key}`);
    todayEntries = stored ? JSON.parse(stored) : [];
  }

  function saveTodayData() {
    const key = getTodayKey();
    localStorage.setItem(`calories_${key}`, JSON.stringify(todayEntries));
  }

  function updateDateDisplay() {
    const today = new Date();
    const options = { weekday: 'long', month: 'long', day: 'numeric' };
    dateDisplay.textContent = today.toLocaleDateString('en-US', options);
  }

  function updateProgress() {
    const consumed = todayEntries.reduce((sum, entry) => sum + entry.calories, 0);
    const remaining = dailyGoal - consumed;
    const percentage = Math.min((consumed / dailyGoal) * 100, 100);

    consumedSpan.textContent = consumed;
    goalSpan.textContent = dailyGoal;
    progressFill.style.width = `${percentage}%`;

    if (consumed > dailyGoal) {
      progressFill.classList.add('over');
      const over = consumed - dailyGoal;
      remainingText.textContent = `${over} cal over goal`;
      remainingText.style.color = '#f59e0b';
    } else {
      progressFill.classList.remove('over');
      remainingText.textContent = `${remaining} cal remaining`;
      remainingText.style.color = '';
    }
  }

  function renderFoodList() {
    foodList.innerHTML = '';

    if (todayEntries.length === 0) {
      foodList.innerHTML = '<div class="empty-state">No food logged yet today.</div>';
      return;
    }

    todayEntries.slice().reverse().forEach((entry, index) => {
      const li = document.createElement('li');
      li.className = 'food-item';
      li.innerHTML = `
        <span class="food-name">${escapeHTML(entry.name)}</span>
        <span class="food-calories">${entry.calories} cal</span>
        <button class="delete-btn" aria-label="Delete">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
        </button>
      `;

      const deleteBtn = li.querySelector('.delete-btn');
      const actualIndex = todayEntries.length - 1 - index;
      deleteBtn.addEventListener('click', () => deleteFood(actualIndex, li));

      foodList.appendChild(li);
    });
  }

  function addFood() {
    const name = foodInput.value.trim();
    const calories = parseInt(caloriesInput.value);

    if (name === '' || isNaN(calories) || calories < 0) return;

    todayEntries.push({ name, calories });
    foodInput.value = '';
    caloriesInput.value = '';
    foodInput.focus();

    saveTodayData();
    renderFoodList();
    updateProgress();
  }

  function deleteFood(index, element) {
    element.classList.add('fadeOut');
    setTimeout(() => {
      todayEntries.splice(index, 1);
      saveTodayData();
      renderFoodList();
      updateProgress();
    }, 300);
  }

  function openGoalModal() {
    goalInput.value = dailyGoal;
    goalModal.classList.add('show');
  }

  function closeGoalModal() {
    goalModal.classList.remove('show');
  }

  function saveGoal() {
    const newGoal = parseInt(goalInput.value);
    if (newGoal && newGoal >= 500) {
      dailyGoal = newGoal;
      localStorage.setItem('calorieGoal', newGoal);
      updateProgress();
    }
    closeGoalModal();
  }

  function clearToday() {
    todayEntries = [];
    saveTodayData();
    renderFoodList();
    updateProgress();
  }

  // Event Listeners
  addBtn.addEventListener('click', addFood);
  foodInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addFood();
  });
  caloriesInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addFood();
  });

  setGoalBtn.addEventListener('click', openGoalModal);
  clearTodayBtn.addEventListener('click', clearToday);
  cancelGoalBtn.addEventListener('click', closeGoalModal);
  saveGoalBtn.addEventListener('click', saveGoal);

  goalModal.addEventListener('click', (e) => {
    if (e.target === goalModal) closeGoalModal();
  });

  goalInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') saveGoal();
  });

  // Initialize
  loadTodayData();
  updateDateDisplay();
  renderFoodList();
  updateProgress();

  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }
});