# TaskMaster - Pro To-Do Manager

A fully interactive, production-quality To-Do List Application built with Vanilla JavaScript (ES6+), HTML5, and CSS3.

## Features

- **Full CRUD Operations**: Create, read, update, and delete tasks.
- **State Management**: Centralized state management driving the UI.
- **LocalStorage Persistence**: Data and theme preferences are saved automatically and survive page refreshes.
- **Advanced Filtering**: Filter by All, Active, and Completed tasks.
- **Event Delegation**: Efficient single-listener model for task list interactions.
- **Smooth Animations**: High-quality UI transitions for adding, removing, and completing tasks.
- **Dark/Light Mode**: Full CSS-variable driven theme support.
- **Drag & Drop**: Native HTML5 Drag and Drop for reordering tasks.
- **Task Priorities**: Categorize tasks by Low, Medium, and High priority.
- **Inline Editing**: Double click or use the edit button to edit tasks inline.

## Project Structure

```
todo-app/
│
├── index.html   # Semantic HTML5 structure
├── style.css    # Modern styling with CSS Variables & animations
├── script.js    # Application logic, state, and event handling
└── README.md    # Documentation
```

## How to Run

1. Simply open `index.html` in any modern web browser.
2. No build tools or servers are required!

## Technical Highlights

- **DOM Manipulation**: Uses `DocumentFragment` to batch DOM updates efficiently.
- **CSS Architecture**: Employs CSS variables for easy theming and consistent spacing/colors.
- **Accessibility**: Includes `aria-labels`, semantic tags, and keyboard focus states.
- **Modular Code**: Logic is split into logical blocks (State, Rendering, CRUD, Drag & Drop).
