/**
 * TaskFlow - Minimal Productivity OS
 * Vanilla JS logic for state, UI rendering, and interactions.
 */

// ==================================================
// STATE MANAGEMENT
// ==================================================
const STORAGE_KEY = 'taskflow_tasks';
const THEME_KEY = 'taskflow_theme';

const state = {
    tasks: [],
    filter: 'all', // 'all' | 'active' | 'completed'
    theme: 'dark' // SaaS dark-first default
};

// ==================================================
// DOM ELEMENTS CACHE
// ==================================================
const elements = {
    html: document.documentElement,
    themeToggle: document.getElementById('theme-toggle'),
    themeIcon: document.getElementById('theme-icon'),
    dateDisplay: document.getElementById('current-date'),
    
    // Form & Inputs
    form: document.getElementById('todo-form'),
    input: document.getElementById('todo-input'),
    priority: document.getElementById('todo-priority'),
    error: document.getElementById('input-error'),
    
    // Filters & List
    filtersContainer: document.getElementById('filters'),
    list: document.getElementById('todo-list'),
    emptyState: document.getElementById('empty-state'),
    clearBtn: document.getElementById('clear-completed'),
    
    // KPI Stats
    statTotal: document.getElementById('stat-total'),
    statCompleted: document.getElementById('stat-completed'),
    statPending: document.getElementById('stat-pending'),
    statProductivityTxt: document.getElementById('stat-productivity'),
    statProgressBar: document.getElementById('stat-progress-bar')
};

// ==================================================
// ICONS (SVG)
// ==================================================
const icons = {
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>',
    sun: '<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>',
    edit: '<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>',
    delete: '<polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line>',
    drag: '<circle cx="9" cy="12" r="1"></circle><circle cx="9" cy="5" r="1"></circle><circle cx="9" cy="19" r="1"></circle><circle cx="15" cy="12" r="1"></circle><circle cx="15" cy="5" r="1"></circle><circle cx="15" cy="19" r="1"></circle>'
};

// ==================================================
// INITIALIZATION
// ==================================================
function init() {
    initDate();
    loadState();
    setupEventListeners();
    applyTheme(state.theme);
    render();
}

function initDate() {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    elements.dateDisplay.textContent = new Date().toLocaleDateString(undefined, options);
}

// ==================================================
// PERSISTENCE
// ==================================================
function loadState() {
    try {
        const storedTasks = localStorage.getItem(STORAGE_KEY);
        if (storedTasks) state.tasks = JSON.parse(storedTasks);
        
        const storedTheme = localStorage.getItem(THEME_KEY);
        if (storedTheme) state.theme = storedTheme;
    } catch (e) {
        console.error("TaskFlow Data Load Error:", e);
    }
}

function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
    localStorage.setItem(THEME_KEY, state.theme);
}

// ==================================================
// RENDER & UI LOGIC
// ==================================================
function render() {
    updateKPIs();
    
    const fragment = document.createDocumentFragment();
    
    const filteredTasks = state.tasks.filter(task => {
        if (state.filter === 'active') return !task.completed;
        if (state.filter === 'completed') return task.completed;
        return true;
    });
    
    if (state.tasks.length === 0) {
        elements.list.innerHTML = '';
        elements.emptyState.classList.remove('hidden');
        elements.emptyState.querySelector('h3').textContent = 'Inbox Zero';
        elements.emptyState.querySelector('p').textContent = 'Add a task above to kickstart your productivity.';
    } else if (filteredTasks.length === 0) {
        elements.list.innerHTML = '';
        elements.emptyState.classList.remove('hidden');
        elements.emptyState.querySelector('h3').textContent = 'No tasks here';
        elements.emptyState.querySelector('p').textContent = `You have no ${state.filter} tasks currently.`;
    } else {
        elements.emptyState.classList.add('hidden');
        
        filteredTasks.forEach((task, index) => {
            fragment.appendChild(createTaskElement(task, index));
        });
        
        elements.list.innerHTML = '';
        elements.list.appendChild(fragment);
    }
}

function createTaskElement(task, index) {
    const li = document.createElement('li');
    li.className = `task-item draggable ${task.completed ? 'completed' : ''}`;
    li.dataset.id = task.id;
    li.draggable = true;
    
    const formattedDate = new Date(task.createdAt).toLocaleDateString(undefined, { 
        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' 
    });

    li.innerHTML = `
        <div class="drag-handle btn-ghost" style="cursor: grab;" aria-label="Drag to reorder" title="Drag to reorder">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons.drag}</svg>
        </div>
        <input type="checkbox" class="task-checkbox" aria-label="Mark task" ${task.completed ? 'checked' : ''}>
        <div class="task-content">
            <span class="task-text">${escapeHTML(task.text)}</span>
            <div class="task-meta">
                <span class="priority-dot dot-${task.priority}"></span>
                <span style="text-transform: capitalize;">${task.priority} Priority</span>
                <span>•</span>
                <span>${formattedDate}</span>
            </div>
        </div>
        <div class="task-actions">
            <button class="btn-ghost edit" aria-label="Edit task" title="Edit">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons.edit}</svg>
            </button>
            <button class="btn-ghost delete" aria-label="Delete task" title="Delete">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icons.delete}</svg>
            </button>
        </div>
    `;
    return li;
}

function updateKPIs() {
    const total = state.tasks.length;
    const completed = state.tasks.filter(t => t.completed).length;
    const pending = total - completed;
    const productivity = total === 0 ? 0 : Math.round((completed / total) * 100);
    
    // Update Text
    elements.statTotal.textContent = total;
    elements.statCompleted.textContent = completed;
    elements.statPending.textContent = pending;
    elements.statProductivityTxt.textContent = `${productivity}%`;
    
    // Update Progress Bar
    elements.statProgressBar.style.width = `${productivity}%`;
    
    // Clear Btn Visibility
    elements.clearBtn.style.display = completed > 0 ? 'block' : 'none';
}

// ==================================================
// ACTIONS (CRUD)
// ==================================================
function addTask(text, priority) {
    if (!text.trim()) {
        elements.error.textContent = 'Please enter a task description.';
        return;
    }
    
    elements.error.textContent = '';
    
    const newTask = {
        id: Date.now().toString(),
        text: text.trim(),
        completed: false,
        priority: priority,
        createdAt: Date.now()
    };
    
    state.tasks.unshift(newTask);
    saveState();
    
    if (state.filter === 'completed') setFilter('all');
    else render();
    
    elements.input.value = '';
}

function toggleTask(id, checkboxEl) {
    const task = state.tasks.find(t => t.id === id);
    if (!task) return;
    
    task.completed = !task.completed;
    saveState();
    
    // Fire confetti on completion
    if (task.completed && typeof confetti === 'function') {
        const rect = checkboxEl.getBoundingClientRect();
        confetti({
            particleCount: 40,
            spread: 60,
            origin: { 
                x: (rect.left + rect.width / 2) / window.innerWidth,
                y: (rect.top + rect.height / 2) / window.innerHeight
            },
            colors: ['#818cf8', '#34d399', '#f8fafc']
        });
    }
    
    render();
}

function deleteTask(id, liElement) {
    liElement.classList.add('removing');
    liElement.addEventListener('animationend', () => {
        state.tasks = state.tasks.filter(t => t.id === id);
        saveState();
        render();
    });
}

function enableEditMode(id, liElement) {
    const task = state.tasks.find(t => t.id === id);
    if (!task) return;
    
    const contentDiv = liElement.querySelector('.task-content');
    const textSpan = contentDiv.querySelector('.task-text');
    
    textSpan.style.display = 'none';
    
    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'task-edit-input';
    input.value = task.text;
    
    contentDiv.insertBefore(input, contentDiv.querySelector('.task-meta'));
    input.focus();
    
    const saveEdit = () => {
        const newText = input.value.trim();
        if (newText && newText !== task.text) {
            task.text = newText;
            saveState();
        }
        render();
    };
    
    input.addEventListener('blur', saveEdit);
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') saveEdit();
        if (e.key === 'Escape') render();
    });
}

function clearCompleted() {
    state.tasks = state.tasks.filter(t => !t.completed);
    saveState();
    render();
}

function setFilter(filterType) {
    state.filter = filterType;
    Array.from(elements.filtersContainer.children).forEach(btn => {
        const isActive = btn.dataset.filter === filterType;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', isActive.toString());
    });
    render();
}

// ==================================================
// DRAG AND DROP
// ==================================================
let dragStartIndex;

function dragStart(e) {
    if (!e.target.closest('.task-item')) return;
    const li = e.target.closest('.task-item');
    li.classList.add('dragging');
    dragStartIndex = Array.from(li.parentNode.children).indexOf(li);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', li.dataset.id);
}

function dragOver(e) {
    e.preventDefault();
    const li = e.target.closest('.task-item');
    if (li && !li.classList.contains('dragging')) li.classList.add('drag-over');
}

function dragLeave(e) {
    const li = e.target.closest('.task-item');
    if (li) li.classList.remove('drag-over');
}

function drop(e) {
    e.preventDefault();
    const li = e.target.closest('.task-item');
    if (li) li.classList.remove('drag-over');
    
    const draggedEl = document.querySelector('.dragging');
    if (!draggedEl || !li || draggedEl === li) {
        if (draggedEl) draggedEl.classList.remove('dragging');
        return;
    }
    
    const dragEndIndex = Array.from(li.parentNode.children).indexOf(li);
    
    if (state.filter !== 'all') {
        elements.error.textContent = "Drag to reorder is only available in 'All' view.";
        setTimeout(() => elements.error.textContent = '', 3000);
        draggedEl.classList.remove('dragging');
        return;
    }
    
    const itemOne = state.tasks[dragStartIndex];
    state.tasks.splice(dragStartIndex, 1);
    state.tasks.splice(dragEndIndex, 0, itemOne);
    saveState();
    
    draggedEl.classList.remove('dragging');
    render();
}

// ==================================================
// THEME
// ==================================================
function toggleTheme() {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    applyTheme(state.theme);
    saveState();
}

function applyTheme(theme) {
    elements.html.setAttribute('data-theme', theme);
    elements.themeIcon.innerHTML = theme === 'light' ? icons.moon : icons.sun;
}

// ==================================================
// UTILS & EVENTS BINDING
// ==================================================
function escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function setupEventListeners() {
    elements.form.addEventListener('submit', (e) => {
        e.preventDefault();
        addTask(elements.input.value, elements.priority.value);
    });
    
    elements.input.addEventListener('input', () => elements.error.textContent = '');
    elements.themeToggle.addEventListener('click', toggleTheme);
    elements.clearBtn.addEventListener('click', clearCompleted);
    
    elements.filtersContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('filter-pill')) {
            setFilter(e.target.dataset.filter);
        }
    });
    
    elements.list.addEventListener('click', (e) => {
        const taskItem = e.target.closest('.task-item');
        if (!taskItem) return;
        
        const taskId = taskItem.dataset.id;
        
        if (e.target.classList.contains('task-checkbox')) toggleTask(taskId, e.target);
        if (e.target.closest('.delete')) deleteTask(taskId, taskItem);
        if (e.target.closest('.edit')) enableEditMode(taskId, taskItem);
    });
    
    elements.list.addEventListener('dragstart', dragStart);
    elements.list.addEventListener('dragover', dragOver);
    elements.list.addEventListener('dragleave', dragLeave);
    elements.list.addEventListener('drop', drop);
    
    document.addEventListener('dragend', () => {
        const draggedEl = document.querySelector('.dragging');
        if (draggedEl) draggedEl.classList.remove('dragging');
        document.querySelectorAll('.drag-over').forEach(el => el.classList.remove('drag-over'));
    });
}

document.addEventListener('DOMContentLoaded', init);
