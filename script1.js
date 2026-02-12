// ===============================
// ADVANCED NEUCALENDAR SCRIPT
// ===============================

const clockEl = document.getElementById("clock");
const dateTextEl = document.getElementById("dateText");

const daysGrid = document.getElementById("daysGrid");

const monthSelect = document.getElementById("monthSelect");
const yearSelect = document.getElementById("yearSelect");

const prevMonthBtn = document.getElementById("prevMonth");
const nextMonthBtn = document.getElementById("nextMonth");

const quickAddBtn = document.getElementById("quickAddBtn");
const addTaskBtn = document.getElementById("addTaskBtn");

const eventModal = document.getElementById("eventModal");
const closeModalBtn = document.getElementById("closeModal");
const saveEventBtn = document.getElementById("saveEvent");

const eventTitleInput = document.getElementById("eventTitle");
const eventTimeInput = document.getElementById("eventTime");
const eventCategoryInput = document.getElementById("eventCategory");
const eventTypeInput = document.getElementById("eventType");

const selectedDateText = document.getElementById("selectedDateText");
const selectedDayText = document.getElementById("selectedDayText");
const todoDateLabel = document.getElementById("todoDateLabel");

const eventList = document.getElementById("eventList");
const todoList = document.getElementById("todoList");

const searchEventInput = document.getElementById("searchEvent");
const exportBtn = document.getElementById("exportBtn");

const refreshBtn = document.getElementById("refreshBtn");

// DELETE MODAL
const deleteModal = document.getElementById("deleteModal");
const cancelDeleteBtn = document.getElementById("cancelDelete");
const confirmDeleteBtn = document.getElementById("confirmDelete");

let deleteTargetId = null;

// REMINDER POPUP
const reminderPopup = document.getElementById("reminderPopup");
const reminderTitle = document.getElementById("reminderTitle");
const reminderTime = document.getElementById("reminderTime");
const closeReminderBtn = document.getElementById("closeReminder");


// ===============================
// GLOBAL VARIABLES
// ===============================
const months = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

let today = new Date();
let currentMonth = today.getMonth();
let currentYear = today.getFullYear();

let selectedDate = new Date(currentYear, currentMonth, today.getDate());
let editingId = null;


// ===============================
// LOCAL STORAGE HELPERS
// ===============================
function getStorage() {
  return JSON.parse(localStorage.getItem("neuCalendarData")) || {};
}

function saveStorage(data) {
  localStorage.setItem("neuCalendarData", JSON.stringify(data));
}

function getDateKey(dateObj) {
  return dateObj.toISOString().split("T")[0];
}


// ===============================
// CLOCK LIVE
// ===============================
function updateClock() {
  const now = new Date();

  let hours = now.getHours();
  let minutes = now.getMinutes();
  let seconds = now.getSeconds();
  let ampm = hours >= 12 ? "PM" : "AM";

  hours = hours % 12;
  hours = hours ? hours : 12;

  minutes = minutes < 10 ? "0" + minutes : minutes;
  seconds = seconds < 10 ? "0" + seconds : seconds;

  clockEl.innerText = `${hours}:${minutes}:${seconds} ${ampm}`;

  const options = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
  dateTextEl.innerText = now.toLocaleDateString("en-US", options);
}

updateClock();
setInterval(updateClock, 1000);


// ===============================
// POPULATE MONTH + YEAR SELECT
// ===============================
function fillMonthYear() {
  monthSelect.innerHTML = "";
  yearSelect.innerHTML = "";

  months.forEach((m, index) => {
    const option = document.createElement("option");
    option.value = index;
    option.textContent = m;
    monthSelect.appendChild(option);
  });

  for (let y = 1900; y <= 2100; y++) {
    const option = document.createElement("option");
    option.value = y;
    option.textContent = y;
    yearSelect.appendChild(option);
  }

  monthSelect.value = currentMonth;
  yearSelect.value = currentYear;
}


// ===============================
// GENERATE CALENDAR
// ===============================
function generateCalendar(month, year) {
  daysGrid.innerHTML = "";

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const prevMonthDays = new Date(year, month, 0).getDate();

  for (let i = firstDay; i > 0; i--) {
    const div = document.createElement("div");
    div.classList.add("day", "muted");
    div.innerText = prevMonthDays - i + 1;
    daysGrid.appendChild(div);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const div = document.createElement("div");
    div.classList.add("day");
    div.innerText = day;

    const dateObj = new Date(year, month, day);
    const dateKey = getDateKey(dateObj);

    if (
      day === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear()
    ) {
      div.classList.add("today");
    }

    if (getDateKey(selectedDate) === dateKey) {
      div.classList.add("selected");
    }

    const data = getStorage();
    if (data[dateKey] && data[dateKey].length > 0) {
      const mark = document.createElement("span");
      mark.classList.add("event-mark");
      div.appendChild(mark);
    }

    div.addEventListener("click", () => {
      selectedDate = dateObj;
      updateSelectedText();
      renderAll();
      generateCalendar(currentMonth, currentYear);
    });

    daysGrid.appendChild(div);
  }

  const totalCells = firstDay + daysInMonth;
  const remaining = 42 - totalCells;

  for (let i = 1; i <= remaining; i++) {
    const div = document.createElement("div");
    div.classList.add("day", "muted");
    div.innerText = i;
    daysGrid.appendChild(div);
  }
}


// ===============================
// UPDATE SELECTED TEXT
// ===============================
function updateSelectedText() {
  const options = { weekday: "long", month: "long", day: "numeric", year: "numeric" };
  const formatted = selectedDate.toLocaleDateString("en-US", options);

  selectedDayText.innerText = formatted;
  todoDateLabel.innerText = formatted;
}


// ===============================
// OPEN MODAL
// ===============================
function openModal(type = "event") {
  eventModal.classList.add("active");

  editingId = null;

  eventTitleInput.value = "";
  eventTimeInput.value = "";
  eventCategoryInput.value = "work";
  eventTypeInput.value = type;

  selectedDateText.innerText = "Date: " + getDateKey(selectedDate);
  document.getElementById("modalTitle").innerText =
    type === "task" ? "Add Task" : "Add Event";
}

function closeModal() {
  eventModal.classList.remove("active");
}


// ===============================
// SAVE EVENT/TASK
// ===============================
function saveEvent() {
  const title = eventTitleInput.value.trim();
  const time = eventTimeInput.value;
  const category = eventCategoryInput.value;
  const type = eventTypeInput.value;

  if (!title) {
    alert("Please enter a title!");
    return;
  }

  const dateKey = getDateKey(selectedDate);
  const data = getStorage();

  if (!data[dateKey]) data[dateKey] = [];

  if (editingId) {
    const index = data[dateKey].findIndex(ev => ev.id === editingId);
    if (index !== -1) {
      data[dateKey][index].title = title;
      data[dateKey][index].time = time;
      data[dateKey][index].category = category;
      data[dateKey][index].type = type;
    }
  } else {
    const newItem = {
      id: Date.now(),
      title,
      time,
      category,
      type,
      done: false,
      reminded: false
    };

    data[dateKey].push(newItem);
  }

  saveStorage(data);

  closeModal();
  renderAll();
  generateCalendar(currentMonth, currentYear);
}


// ===============================
// DELETE MODAL
// ===============================
function openDeleteModal(id) {
  deleteTargetId = id;
  deleteModal.classList.add("active");
}

function closeDeleteModal() {
  deleteTargetId = null;
  deleteModal.classList.remove("active");
}

function confirmDelete() {
  if (!deleteTargetId) return;

  const dateKey = getDateKey(selectedDate);
  const data = getStorage();

  if (!data[dateKey]) return;

  data[dateKey] = data[dateKey].filter(item => item.id !== deleteTargetId);

  saveStorage(data);
  closeDeleteModal();
  renderAll();
  generateCalendar(currentMonth, currentYear);
}


// ===============================
// EDIT ITEM
// ===============================
function editItem(id) {
  const dateKey = getDateKey(selectedDate);
  const data = getStorage();

  const item = data[dateKey].find(ev => ev.id === id);
  if (!item) return;

  editingId = id;

  openModal(item.type);

  eventTitleInput.value = item.title;
  eventTimeInput.value = item.time;
  eventCategoryInput.value = item.category;
  eventTypeInput.value = item.type;

  document.getElementById("modalTitle").innerText =
    item.type === "task" ? "Edit Task" : "Edit Event";
}


// ===============================
// TOGGLE TASK DONE
// ===============================
function toggleTaskDone(id) {
  const dateKey = getDateKey(selectedDate);
  const data = getStorage();

  const item = data[dateKey].find(ev => ev.id === id);
  if (!item) return;

  item.done = !item.done;

  saveStorage(data);
  renderAll();
}


// ===============================
// CATEGORY COLORS
// ===============================
function getCategoryColor(category) {
  if (category === "work") return "#4cd964";
  if (category === "study") return "#5ac8fa";
  if (category === "personal") return "#ffcc00";
  if (category === "important") return "#ff3b30";
  return "#aaa";
}


// ===============================
// SORT EVENTS BY TIME
// ===============================
function sortByTime(items) {
  return items.sort((a, b) => {
    if (!a.time) return 1;
    if (!b.time) return -1;
    return a.time.localeCompare(b.time);
  });
}


// ===============================
// DRAG & DROP TASKS
// ===============================
let draggedTaskId = null;

function handleDragStart(e) {
  draggedTaskId = e.target.dataset.id;
  e.target.classList.add("dragging");
}

function handleDragEnd(e) {
  e.target.classList.remove("dragging");
}

function handleDrop(e) {
  e.preventDefault();

  const dropTargetId = e.target.closest(".todo")?.dataset.id;
  if (!dropTargetId || dropTargetId === draggedTaskId) return;

  const dateKey = getDateKey(selectedDate);
  const data = getStorage();

  const tasks = data[dateKey].filter(item => item.type === "task");
  const others = data[dateKey].filter(item => item.type !== "task");

  const draggedIndex = tasks.findIndex(t => t.id == draggedTaskId);
  const dropIndex = tasks.findIndex(t => t.id == dropTargetId);

  const draggedItem = tasks.splice(draggedIndex, 1)[0];
  tasks.splice(dropIndex, 0, draggedItem);

  data[dateKey] = [...others, ...tasks];
  saveStorage(data);

  renderAll();
}


// ===============================
// RENDER EVENTS + TODO
// ===============================
function renderAll() {
  const dateKey = getDateKey(selectedDate);
  const data = getStorage();
  const items = data[dateKey] || [];

  const searchText = searchEventInput.value.trim().toLowerCase();

  eventList.innerHTML = "";
  todoList.innerHTML = "";

  const filtered = items.filter(item =>
    item.title.toLowerCase().includes(searchText)
  );

  // Sort items by time
  const sorted = sortByTime(filtered);

  // EVENTS LIST
  if (sorted.length === 0) {
    eventList.innerHTML = `<p style="font-size:12px;color:#777;">No events/tasks found.</p>`;
  } else {
    sorted.forEach(item => {
      const div = document.createElement("div");
      div.classList.add("event-item");

      div.innerHTML = `
        <div class="event-dot" style="background:${getCategoryColor(item.category)}"></div>

        <div class="event-info">
          <strong>${item.type === "task" ? "✅ " : "📌 "}${item.title}</strong>
          <span>${item.time ? item.time : "No time"} • ${item.category.toUpperCase()}</span>
        </div>

        <div class="event-btns">
          <button class="mini-btn edit-btn">✏</button>
          <button class="mini-btn del-btn">🗑</button>
        </div>
      `;

      div.querySelector(".edit-btn").addEventListener("click", () => editItem(item.id));
      div.querySelector(".del-btn").addEventListener("click", () => openDeleteModal(item.id));

      eventList.appendChild(div);
    });
  }

  // TODO LIST (TASKS ONLY)
  const tasksOnly = items.filter(item => item.type === "task");

  if (tasksOnly.length === 0) {
    todoList.innerHTML = `<p style="font-size:12px;color:#777;">No tasks yet.</p>`;
  } else {
    tasksOnly.forEach(task => {
      const taskDiv = document.createElement("div");
      taskDiv.classList.add("todo");

      taskDiv.setAttribute("draggable", true);
      taskDiv.dataset.id = task.id;

      taskDiv.innerHTML = `
        <input type="checkbox" ${task.done ? "checked" : ""}/>
        <label style="${task.done ? "text-decoration:line-through;opacity:0.5;" : ""}">
          ${task.title}
        </label>
        <button class="mini-btn edit-btn">✏</button>
        <button class="mini-btn del-btn">🗑</button>
      `;

      taskDiv.querySelector("input").addEventListener("change", () => toggleTaskDone(task.id));
      taskDiv.querySelector(".edit-btn").addEventListener("click", () => editItem(task.id));
      taskDiv.querySelector(".del-btn").addEventListener("click", () => openDeleteModal(task.id));

      taskDiv.addEventListener("dragstart", handleDragStart);
      taskDiv.addEventListener("dragend", handleDragEnd);
      taskDiv.addEventListener("dragover", (e) => e.preventDefault());
      taskDiv.addEventListener("drop", handleDrop);

      todoList.appendChild(taskDiv);
    });
  }
}


// ===============================
// EXPORT JSON
// ===============================
function exportJSON() {
  const data = getStorage();
  const fileData = JSON.stringify(data, null, 2);

  const blob = new Blob([fileData], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "NeuCalendar_Events.json";
  a.click();

  URL.revokeObjectURL(url);
}


// ===============================
// REMINDER SYSTEM
// ===============================
function checkReminders() {
  const now = new Date();
  const nowKey = getDateKey(now);

  const data = getStorage();
  const itemsToday = data[nowKey] || [];

  itemsToday.forEach(item => {
    if (!item.time || item.reminded) return;

    const [hh, mm] = item.time.split(":");
    const eventTimeDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm);

    const diff = Math.abs(now - eventTimeDate);

    // Trigger reminder within 1 minute
    if (diff <= 60000) {
      item.reminded = true;
      saveStorage(data);

      reminderTitle.innerText = item.title;
      reminderTime.innerText = `Reminder: ${item.time} (${item.type.toUpperCase()})`;

      reminderPopup.classList.add("active");
    }
  });
}

// check every 10 seconds
setInterval(checkReminders, 10000);

closeReminderBtn.addEventListener("click", () => {
  reminderPopup.classList.remove("active");
});


// ===============================
// LISTENERS
// ===============================
quickAddBtn.addEventListener("click", () => openModal("event"));
addTaskBtn.addEventListener("click", () => openModal("task"));

closeModalBtn.addEventListener("click", closeModal);
saveEventBtn.addEventListener("click", saveEvent);

searchEventInput.addEventListener("input", renderAll);
exportBtn.addEventListener("click", exportJSON);

refreshBtn.addEventListener("click", () => {
  selectedDate = new Date();
  currentMonth = selectedDate.getMonth();
  currentYear = selectedDate.getFullYear();

  monthSelect.value = currentMonth;
  yearSelect.value = currentYear;

  updateSelectedText();
  generateCalendar(currentMonth, currentYear);
  renderAll();
});

prevMonthBtn.addEventListener("click", () => {
  currentMonth--;
  if (currentMonth < 0) {
    currentMonth = 11;
    currentYear--;
  }

  monthSelect.value = currentMonth;
  yearSelect.value = currentYear;
  generateCalendar(currentMonth, currentYear);
});

nextMonthBtn.addEventListener("click", () => {
  currentMonth++;
  if (currentMonth > 11) {
    currentMonth = 0;
    currentYear++;
  }

  monthSelect.value = currentMonth;
  yearSelect.value = currentYear;
  generateCalendar(currentMonth, currentYear);
});

monthSelect.addEventListener("change", () => {
  currentMonth = parseInt(monthSelect.value);
  generateCalendar(currentMonth, currentYear);
});

yearSelect.addEventListener("change", () => {
  currentYear = parseInt(yearSelect.value);
  generateCalendar(currentMonth, currentYear);
});

eventModal.addEventListener("click", (e) => {
  if (e.target === eventModal) closeModal();
});

deleteModal.addEventListener("click", (e) => {
  if (e.target === deleteModal) closeDeleteModal();
});

cancelDeleteBtn.addEventListener("click", closeDeleteModal);
confirmDeleteBtn.addEventListener("click", confirmDelete);


// ===============================
// INITIAL LOAD
// ===============================
fillMonthYear();
updateSelectedText();
generateCalendar(currentMonth, currentYear);
renderAll();
