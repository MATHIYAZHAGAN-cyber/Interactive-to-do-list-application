

// ==================================
// TASKFLOW PRO - JAVASCRIPT
// ==================================

// Get HTML elements
const calendarToggleBtn =
    document.getElementById("calendarToggleBtn");

const calendarSection =
    document.getElementById("calendarSection");

const calendarDays =
    document.getElementById("calendarDays");

const monthYear =
    document.getElementById("monthYear");

const prevMonth =
    document.getElementById("prevMonth");

const nextMonth =
    document.getElementById("nextMonth");
    const todayBtn = document.getElementById("todayBtn");

const showAllDates =
    document.getElementById("showAllDates");

const selectedDateText =
    document.getElementById("selectedDateText");
const clearCompletedBtn =
    document.getElementById("clearCompletedBtn");
const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskCategory = document.getElementById("taskCategory");
const taskPriority = document.getElementById("taskPriority");
const taskDate = document.getElementById("taskDate");

const taskList = document.getElementById("taskList");
const addTaskBtn = document.getElementById("addTaskBtn");
const cancelBtn = document.getElementById("cancelBtn");
const searchInput = document.getElementById("searchInput");
const themeToggle = document.getElementById("themeToggle");

// Application data
let tasks = JSON.parse(localStorage.getItem("taskflowTasks")) || [];

let currentFilter = "all";
let editingTaskId = null;
let calendarDate = new Date();
let selectedCalendarDate = null;

// Save tasks in Local Storage
function saveTasks() {
    localStorage.setItem("taskflowTasks", JSON.stringify(tasks));
}

// Open task form
addTaskBtn.addEventListener("click", () => {
    editingTaskId = null;
    taskForm.reset();
    taskForm.classList.remove("hidden");
    taskTitle.focus();
});

// Cancel task form
cancelBtn.addEventListener("click", () => {
    taskForm.classList.add("hidden");
    taskForm.reset();
    editingTaskId = null;
});

// Add or Edit Task
taskForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const title = taskTitle.value.trim();

    if (!title) {
        alert("Please enter a task title!");
        return;
    }

    if (editingTaskId !== null) {

        const task = tasks.find(
            item => item.id === editingTaskId
        );

        if (task) {
            task.title = title;
            task.category = taskCategory.value;
            task.priority = taskPriority.value;
            task.date = taskDate.value;
        }

    } else {

        const newTask = {
            id: Date.now(),
            title: title,
            category: taskCategory.value,
            priority: taskPriority.value,
            date: taskDate.value,
            completed: false
        };

        tasks.unshift(newTask);
    }

    saveTasks();
    renderTasks();

    taskForm.reset();
    taskForm.classList.add("hidden");
    editingTaskId = null;
});

// Display Tasks
function renderTasks() {

    taskList.replaceChildren();

    const searchTerm = searchInput.value.toLowerCase();

    const filteredTasks = tasks.filter(task => {

        const matchesSearch =
            task.title.toLowerCase().includes(searchTerm) ||
            task.category.toLowerCase().includes(searchTerm);

        const matchesFilter =
            currentFilter === "all" ||
            (currentFilter === "pending" && !task.completed) ||
            (currentFilter === "completed" && task.completed);

        const matchesDate =
    !selectedCalendarDate ||
    task.date === selectedCalendarDate;
    return matchesSearch && matchesFilter && matchesDate;
    });

    if (filteredTasks.length === 0) {

        const emptyState = document.createElement("div");
        emptyState.className = "empty-state";

        const heading = document.createElement("h3");
        heading.textContent = "No tasks found!";

        const message = document.createElement("p");
        message.textContent = "Add a new task to get started.";

        emptyState.append(heading, message);
        taskList.appendChild(emptyState);

    } else {

        filteredTasks.forEach(task => {

            const card = document.createElement("div");

            card.className = "task-card";

            if (task.completed) {
                card.classList.add("completed");
            }

            // Checkbox
            const checkbox = document.createElement("input");
            checkbox.type = "checkbox";
            checkbox.className = "task-check";
            checkbox.checked = task.completed;

            checkbox.setAttribute("aria-label", "Complete task");

            checkbox.addEventListener("change", () => {
                toggleTask(task.id);
            });

            // Task information
            const info = document.createElement("div");
            info.className = "task-info";

            const heading = document.createElement("h3");
            heading.textContent = task.title;

            const details = document.createElement("p");

            details.textContent =
                `${task.category} • ${task.date || "No due date"}`;

            info.append(heading, details);

            // Priority
            const priority = document.createElement("span");
            priority.className = `priority ${task.priority}`;
            priority.textContent = task.priority;

            // Action buttons
            const actions = document.createElement("div");
            actions.className = "task-actions";

            const editButton = document.createElement("button");
            editButton.type = "button";
            editButton.textContent = "Edit";

            editButton.addEventListener("click", () => {
                editTask(task.id);
            });

            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-btn";

            deleteButton.addEventListener("click", () => {
                deleteTask(task.id);
            });

            actions.append(editButton, deleteButton);

            card.append(
                checkbox,
                info,
                priority,
                actions
            );

            taskList.appendChild(card);
        });
    }

    updateDashboard();
}

// Complete / Undo Task
function toggleTask(id) {

    tasks = tasks.map(task => {

        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    saveTasks();
    renderTasks();
}

// Edit Task
function editTask(id) {

    const task = tasks.find(item => item.id === id);

    if (!task) return;

    editingTaskId = id;

    taskTitle.value = task.title;
    taskCategory.value = task.category;
    taskPriority.value = task.priority;
    taskDate.value = task.date || "";

    taskForm.classList.remove("hidden");

    taskTitle.focus();
}

// Delete Task
function deleteTask(id) {

    const confirmed = confirm(
        "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    renderTasks();
}

// Clear All Completed Tasks

clearCompletedBtn.addEventListener("click", () => {

    const completedCount = tasks.filter(
        task => task.completed
    ).length;

    if (completedCount === 0) {
        alert("No completed tasks to clear!");
        return;
    }

    const confirmed = confirm(
        `Delete ${completedCount} completed tasks?`
    );

    if (!confirmed) return;

    tasks = tasks.filter(
        task => !task.completed
    );

    saveTasks();
    renderTasks();

    alert("Completed tasks cleared successfully!");

});


// Search Tasks
searchInput.addEventListener("input", renderTasks);

// Sidebar Filters
document.querySelectorAll(".nav-item").forEach(button => {

    button.addEventListener("click", () => {

        document.querySelectorAll(".nav-item").forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        renderTasks();
    });
});

// Dashboard Statistics
function updateDashboard() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalTasks").textContent = total;

    document.getElementById("completedTasks").textContent = completed;

    document.getElementById("pendingTasks").textContent = pending;

    document.getElementById("progressText").textContent =
        percentage + "%";

    document.getElementById("progressBar").style.width =
        percentage + "%";
}

// Dark / Light Theme
themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("dark-mode");

    const isDark = document.body.classList.contains("dark-mode");

    themeToggle.textContent = isDark ? "☀ Light" : "☾ Theme";

    localStorage.setItem("taskflowTheme", isDark ? "dark" : "light");
});

// Restore saved theme
const savedTheme = localStorage.getItem("taskflowTheme");

if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    themeToggle.textContent = "☀ Light";
}
// CALENDAR FUNCTIONS

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function renderCalendar() {
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    monthYear.textContent = calendarDate.toLocaleDateString(
        "en-US",
        { month: "long", year: "numeric" }
    );

    calendarDays.replaceChildren();

    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("div");
        empty.className = "calendar-day empty";
        calendarDays.appendChild(empty);
    }

    for (let day = 1; day <= totalDays; day++) {
        const date = new Date(year, month, day);
        const dateString = formatDate(date);

        const dayButton = document.createElement("button");
        dayButton.type = "button";
        dayButton.className = "calendar-day";
        dayButton.textContent = day;

        if (dateString === formatDate(new Date())) {
            dayButton.classList.add("today");
        }

        if (dateString === selectedCalendarDate) {
            dayButton.classList.add("selected");
        }

        const hasTasks = tasks.some(task => task.date === dateString);

        if (hasTasks) {
            const dot = document.createElement("span");
            dot.className = "task-dot";
            dayButton.appendChild(dot);
        }

        dayButton.addEventListener("click", () => {
            selectedCalendarDate = dateString;
            selectedDateText.textContent = date.toDateString();

            renderCalendar();
            renderTasks();
        });

        calendarDays.appendChild(dayButton);
    }
}

// Previous month
prevMonth.addEventListener("click", () => {
    calendarDate.setMonth(calendarDate.getMonth() - 1);
    renderCalendar();
});

// Next month
nextMonth.addEventListener("click", () => {
    calendarDate.setMonth(calendarDate.getMonth() + 1);
    renderCalendar();
});

// Calendar open and close
calendarToggleBtn.addEventListener("click", () => {
    calendarSection.classList.toggle("hidden");

    const isOpen = !calendarSection.classList.contains("hidden");

    calendarToggleBtn.textContent = isOpen
        ? "✕ Close Calendar"
        : "▦ Calendar View";

    if (isOpen) {
        renderCalendar();
    }
});
// Today Button
todayBtn.addEventListener("click", () => {
    calendarDate = new Date();
    selectedCalendarDate = null;

    selectedDateText.textContent = "All Dates";

    renderCalendar();
    renderTasks();
});

// Show all dates
showAllDates.addEventListener("click", () => {
    selectedCalendarDate = null;
    selectedDateText.textContent = "All Dates";

    renderCalendar();
    renderTasks();
});

// Initial application load
renderCalendar();
renderTasks();
