document.addEventListener('DOMContentLoaded', () => {
  // DOM Elements
  const todoInput = document.getElementById('todo-input');
  const addBtn = document.getElementById('add-btn');
  const todoList = document.getElementById('todo-list');
  const taskStats = document.getElementById('task-stats');
  const filterBtns = document.querySelectorAll('.filter-btn');
  const clearCompletedBtn = document.getElementById('clear-completed');

  // State
  let todos = JSON.parse(localStorage.getItem('todos')) || [];
  let currentFilter = 'all'; // all, active, completed

  // Initial render
  renderTodos();

  // Event Listeners
  addBtn.addEventListener('click', addTodo);
  todoInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addTodo();
  });

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Update active class
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      // Update filter
      currentFilter = btn.dataset.filter;
      renderTodos();
    });
  });

  clearCompletedBtn.addEventListener('click', () => {
    todos = todos.filter(todo => !todo.completed);
    saveAndRender();
  });

  // Functions
  function addTodo() {
    const text = todoInput.value.trim();
    if (text === '') return;

    const newTodo = {
      id: Date.now().toString(),
      text,
      completed: false
    };

    todos.unshift(newTodo);
    todoInput.value = '';
    
    // Switch to 'all' or 'active' filter when adding a new item if currently on 'completed'
    if (currentFilter === 'completed') {
      currentFilter = 'all';
      filterBtns.forEach(b => b.classList.remove('active'));
      document.querySelector('[data-filter="all"]').classList.add('active');
    }
    
    saveAndRender();
  }

  function toggleTodo(id) {
    todos = todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    );
    saveAndRender();
  }

  function deleteTodo(id, element) {
    // Add fadeOut animation class
    element.classList.add('fadeOut');
    
    // Wait for animation to finish before removing from array and re-rendering
    setTimeout(() => {
      todos = todos.filter(todo => todo.id !== id);
      saveAndRender();
    }, 300);
  }

  function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
  }

  function saveAndRender() {
    saveTodos();
    renderTodos();
  }

  function updateStats() {
    const activeTasks = todos.filter(todo => !todo.completed).length;
    taskStats.textContent = `${activeTasks} task${activeTasks !== 1 ? 's' : ''} left`;
    
    // Show/hide clear completed button
    const hasCompleted = todos.some(todo => todo.completed);
    clearCompletedBtn.style.display = hasCompleted ? 'block' : 'none';
  }

  function renderTodos() {
    todoList.innerHTML = '';

    const filteredTodos = todos.filter(todo => {
      if (currentFilter === 'active') return !todo.completed;
      if (currentFilter === 'completed') return todo.completed;
      return true; // all
    });

    if (filteredTodos.length === 0) {
      todoList.innerHTML = `<div class="empty-state">No tasks found.</div>`;
      updateStats();
      return;
    }

    filteredTodos.forEach(todo => {
      const li = document.createElement('li');
      li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
      
      li.innerHTML = `
        <label class="checkbox-container">
          <input type="checkbox" ${todo.completed ? 'checked' : ''}>
          <span class="checkmark"></span>
        </label>
        <span class="todo-text">${escapeHTML(todo.text)}</span>
        <button class="delete-btn" aria-label="Delete task">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
        </button>
      `;

      // Event listeners for items
      const checkbox = li.querySelector('input[type="checkbox"]');
      checkbox.addEventListener('change', () => toggleTodo(todo.id));

      const deleteBtn = li.querySelector('.delete-btn');
      deleteBtn.addEventListener('click', () => deleteTodo(todo.id, li));

      todoList.appendChild(li);
    });

    updateStats();
  }

  // Utility to prevent XSS
  function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }
});
