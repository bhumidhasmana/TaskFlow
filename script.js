// ==========================================
// GET HTML ELEMENTS
// ==========================================

const openModalBtn = document.getElementById("openModal");
const closeModalBtn = document.getElementById("closeModal");
const taskModal = document.getElementById("taskModal");

const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskPriority = document.getElementById("taskPriority");

const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");

const searchInput = document.getElementById("searchInput");
const filterTasks = document.getElementById("filterTasks");

const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");
const pendingTasks = document.getElementById("pendingTasks");


// ==========================================
// TASK DATA
// ==========================================

let tasks = JSON.parse(localStorage.getItem("taskflowTasks")) || [];

let editingTaskId = null;


// ==========================================
// OPEN MODAL
// ==========================================

openModalBtn.addEventListener("click", () => {

    taskModal.style.display = "flex";

    taskForm.reset();

    editingTaskId = null;

    document.querySelector(".modal-header h2").textContent = "Add New Task";

    document.querySelector(".save-btn").textContent = "Add Task";

    taskTitle.focus();
});


// ==========================================
// CLOSE MODAL
// ==========================================

closeModalBtn.addEventListener("click", () => {

    taskModal.style.display = "none";

});


// Close modal when clicking outside
taskModal.addEventListener("click", (event) => {

    if (event.target === taskModal) {

        taskModal.style.display = "none";

    }

});


// ==========================================
// ADD / EDIT TASK
// ==========================================

taskForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const title = taskTitle.value.trim();
    const description = taskDescription.value.trim();
    const priority = taskPriority.value;


    if (title === "") {

        alert("Please enter a task title.");

        return;

    }


    // EDIT EXISTING TASK
    if (editingTaskId !== null) {

        tasks = tasks.map((task) => {

            if (task.id === editingTaskId) {

                return {
                    ...task,
                    title: title,
                    description: description,
                    priority: priority
                };

            }

            return task;

        });

        editingTaskId = null;

    }


    // ADD NEW TASK
    else {

        const newTask = {

            id: Date.now(),

            title: title,

            description: description,

            priority: priority,

            completed: false

        };

        tasks.push(newTask);

    }


    saveTasks();

    displayTasks();

    updateStats();

    taskForm.reset();

    taskModal.style.display = "none";

});


// ==========================================
// DISPLAY TASKS
// ==========================================

function displayTasks() {

    const searchValue = searchInput.value.toLowerCase();

    const filterValue = filterTasks.value;


    let filteredTasks = tasks.filter((task) => {

        const matchesSearch =
            task.title.toLowerCase().includes(searchValue) ||
            task.description.toLowerCase().includes(searchValue);


        let matchesFilter = true;


        if (filterValue === "active") {

            matchesFilter = !task.completed;

        }


        if (filterValue === "completed") {

            matchesFilter = task.completed;

        }


        return matchesSearch && matchesFilter;

    });


    // Clear task list
    taskList.innerHTML = "";


    // No tasks
    if (filteredTasks.length === 0) {

        taskList.appendChild(emptyState);

        emptyState.style.display = "block";

        return;

    }


    emptyState.style.display = "none";


    // Create task cards
    filteredTasks.forEach((task) => {

        const taskCard = document.createElement("div");

        taskCard.classList.add("task-card");


        if (task.completed) {

            taskCard.classList.add("completed");

        }


        taskCard.innerHTML = `

            <div class="task-info">

                <div class="task-title">
                    ${escapeHTML(task.title)}
                </div>

                <div class="task-description">
                    ${escapeHTML(task.description)}
                </div>

                <span class="priority ${task.priority}">
                    ${task.priority.toUpperCase()}
                </span>

            </div>


            <div class="task-actions">

                <button
                    class="complete-btn"
                    onclick="toggleComplete(${task.id})">
                    ${task.completed ? "Undo" : "Complete"}
                </button>

                <button
                    class="edit-btn"
                    onclick="editTask(${task.id})">
                    Edit
                </button>

                <button
                    class="delete-btn"
                    onclick="deleteTask(${task.id})">
                    Delete
                </button>

            </div>

        `;


        taskList.appendChild(taskCard);

    });

}


// ==========================================
// COMPLETE / UNCOMPLETE TASK
// ==========================================

function toggleComplete(id) {

    tasks = tasks.map((task) => {

        if (task.id === id) {

            return {
                ...task,
                completed: !task.completed
            };

        }

        return task;

    });


    saveTasks();

    displayTasks();

    updateStats();

}


// ==========================================
// DELETE TASK
// ==========================================

function deleteTask(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this task?"
    );


    if (!confirmDelete) {

        return;

    }


    tasks = tasks.filter((task) => task.id !== id);


    saveTasks();

    displayTasks();

    updateStats();

}


// ==========================================
// EDIT TASK
// ==========================================

function editTask(id) {

    const task = tasks.find((task) => task.id === id);


    if (!task) {

        return;

    }


    editingTaskId = id;


    taskTitle.value = task.title;

    taskDescription.value = task.description;

    taskPriority.value = task.priority;


    document.querySelector(".modal-header h2").textContent =
        "Edit Task";


    document.querySelector(".save-btn").textContent =
        "Update Task";


    taskModal.style.display = "flex";

    taskTitle.focus();

}


// ==========================================
// SEARCH TASKS
// ==========================================

searchInput.addEventListener("input", () => {

    displayTasks();

});


// ==========================================
// FILTER TASKS
// ==========================================

filterTasks.addEventListener("change", () => {

    displayTasks();

});


// ==========================================
// UPDATE STATISTICS
// ==========================================

function updateStats() {

    const total = tasks.length;

    const completed = tasks.filter(
        (task) => task.completed
    ).length;

    const pending = total - completed;


    totalTasks.textContent = total;

    completedTasks.textContent = completed;

    pendingTasks.textContent = pending;

}


// ==========================================
// LOCAL STORAGE
// ==========================================

function saveTasks() {

    localStorage.setItem(
        "taskflowTasks",
        JSON.stringify(tasks)
    );

}


// ==========================================
// SECURITY FUNCTION
// Prevent HTML injection in user input
// ==========================================

function escapeHTML(text) {

    const div = document.createElement("div");

    div.textContent = text;

    return div.innerHTML;

}


// ==========================================
// INITIAL LOAD
// ==========================================

displayTasks();

updateStats();