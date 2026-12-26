// Project 02: Interactive To-Do List with LocalStorage

// 1. Select the HTML elements we need to work with.
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const formMessage = document.getElementById("formMessage");
const totalCount = document.getElementById("totalCount");
const activeCount = document.getElementById("activeCount");
const completedCount = document.getElementById("completedCount");
const clearCompletedButton = document.getElementById("clearCompleted");
const filterButtons = document.querySelectorAll(".filter-button");

// 2. Load saved tasks from LocalStorage when the page starts.
// Each task has this shape: { id: 1, text: "Read", done: false }
let tasks = [];
try {
  const savedTasks = localStorage.getItem("taskflowTasks");
  tasks = savedTasks ? JSON.parse(savedTasks) : [];
  if (!Array.isArray(tasks)) tasks = [];
} catch (error) {
  tasks = [];
  console.error("Could not read saved tasks:", error);
}

let currentFilter = "all";

// 3. Save the current tasks array in the browser.
function saveTasks() {
  localStorage.setItem("taskflowTasks", JSON.stringify(tasks));
}

// 4. Draw the task list on the page.
function renderTasks() {
  taskList.innerHTML = "";

  const visibleTasks = tasks.filter((task) => {
    if (currentFilter === "active") return !task.done;
    if (currentFilter === "completed") return task.done;
    return true;
  });

  visibleTasks.forEach((task) => {
    const listItem = document.createElement("li");
    listItem.className = task.done ? "task-item completed" : "task-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", `Mark ${task.text} as completed`);
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const taskText = document.createElement("span");
    taskText.className = "task-text";
    taskText.textContent = task.text;

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.textContent = "×";
    deleteButton.setAttribute("aria-label", `Delete ${task.text}`);
    deleteButton.addEventListener("click", () => deleteTask(task.id));

    listItem.append(checkbox, taskText, deleteButton);
    taskList.appendChild(listItem);
  });

  emptyState.hidden = visibleTasks.length > 0;
  updateCounts();
  updateFilterButtons();
}

// 5. Add a new task. The form also supports pressing Enter.
taskForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = taskInput.value.trim();
  if (text === "") {
    formMessage.textContent = "Please enter a task before adding it.";
    taskInput.focus();
    return;
  }

  const newTask = {
    id: Date.now(),
    text: text,
    done: false
  };

  tasks.push(newTask);
  saveTasks();
  currentFilter = "all";
  taskInput.value = "";
  formMessage.textContent = "Task added!";
  renderTasks();
  taskInput.focus();
});

// 6. Mark a task complete or active.
function toggleTask(id) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, done: !task.done } : task
  );
  saveTasks();
  renderTasks();
}

// 7. Delete a task.
function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
}

// 8. Filter buttons: All, Active and Completed.
filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    renderTasks();
  });
});

function updateFilterButtons() {
  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === currentFilter;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

// 9. Update the task counters.
function updateCounts() {
  const completed = tasks.filter((task) => task.done).length;
  const active = tasks.length - completed;

  totalCount.textContent = tasks.length;
  activeCount.textContent = active;
  completedCount.textContent = completed;
}

// 10. Remove all completed tasks at once.
clearCompletedButton.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.done);
  saveTasks();
  renderTasks();
});

// Show today's date in the header.
document.getElementById("todayDate").textContent =
  new Date().toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric"
  });

// Display saved tasks as soon as the page loads.
renderTasks();
