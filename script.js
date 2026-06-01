const addBtn = document.getElementById("addBtn");
const titleInput = document.getElementById("title");
const timeInput = document.getElementById("time");
const reminderList = document.getElementById("reminderList");
const repeatType = document.getElementById("repeatType");
const extraFields = document.getElementById("extraFields");
const days = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday"
];

if ("Notification" in window) {
    Notification.requestPermission();
}

repeatType.addEventListener("change", updateExtraFields);
let editId = null;

let reminders =
  JSON.parse(localStorage.getItem("reminders"))
  || [];
renderReminders();

addBtn.addEventListener("click", addReminder);

function addReminder() {
  const title = titleInput.value;
  const time = timeInput.value;
  const type = repeatType.value;

  if (title === "" || time === "") {
    alert("Please fill all fields");
    return;
  }

if(editId !== null){

    const reminder =
        reminders.find(r => r.id === editId);

    delete reminder.date;
    delete reminder.dayOfWeek;
    delete reminder.dayOfMonth;
    delete reminder.intervalDays;
    delete reminder.startDate;

    reminder.title = title;
    reminder.time = time;
    reminder.repeatType = type;

    if(type === "oneTime"){
        reminder.date =
            document.getElementById("dateInput").value;
    }

    else if(type === "weekly"){
        reminder.dayOfWeek =
            document.getElementById("dayOfWeek").value;
    }

    else if(type === "monthly"){
        reminder.dayOfMonth =
            Number(document.getElementById("dayOfMonth").value);
    }

    else if(type === "interval"){
    reminder.intervalDays =
        Number(document.getElementById("intervalDays").value);

    reminder.startDate =
        document.getElementById("startDate").value;
}

    editId = null;

    addBtn.textContent = "Add Reminder";
}
else{
    const reminder = {
    id: Date.now(),
    title,
    time,
    repeatType: type,
    lastTriggered : null
};
if(type === "oneTime"){
    reminder.date =
        document.getElementById("dateInput").value;
}
else if(type === "weekly"){
    reminder.dayOfWeek =
        document.getElementById("dayOfWeek").value;
}
else if(type === "monthly"){
    reminder.dayOfMonth =
        Number(document.getElementById("dayOfMonth").value);
}
else if(type === "interval"){
    reminder.intervalDays =
        Number(document.getElementById("intervalDays").value);

    reminder.startDate =
        document.getElementById("startDate").value;
}
    reminders.push(reminder);
}
  localStorage.setItem(
  "reminders",
  JSON.stringify(reminders)
);

  renderReminders();

  titleInput.value = "";
  timeInput.value = "";
  repeatType.value = "oneTime";
  updateExtraFields();
}

function renderReminders() {
  reminderList.innerHTML = "";
  if(reminders.length === 0){
    reminderList.innerHTML = `
        <div class="emptyState">
            <h3>📭 No reminders yet</h3>
            <p>Add your first reminder above</p>
        </div>
    `;
    return;
}
document.getElementById("count").textContent =
    `Total Reminders: ${reminders.length}`;
  reminders.forEach(reminder => {
    let repeatInfo = "";
    if(reminder.repeatType === "daily"){
    repeatInfo = "Daily";
}
else if(reminder.repeatType === "weekly"){
    repeatInfo =
        `Weekly (${reminder.dayOfWeek})`;
}
else if(reminder.repeatType === "monthly"){
    repeatInfo =
        `Monthly (${reminder.dayOfMonth})`;
}
else if(reminder.repeatType === "interval"){
    repeatInfo =
        `Every ${reminder.intervalDays} Days`;
}
else{
    repeatInfo =
        `One Time (${reminder.date})`;
}
let icon = "";

if(reminder.repeatType === "daily")
    icon = "🔄";

else if(reminder.repeatType === "weekly")
    icon = "📅";

else if(reminder.repeatType === "monthly")
    icon = "🗓";

else if(reminder.repeatType === "interval")
    icon = "⏳";

else
    icon = "📌";

    const div = document.createElement("div");
    div.classList.add("reminder");

    div.innerHTML = `
      <div>
        <h3>${reminder.title}</h3>
        <p>${reminder.time}</p>
        <p>${icon} ${repeatInfo}</p>
      </div>
        <div class="buttonGroup">
    <button class="editBtn"
        onclick="editReminder(${reminder.id})">
        Edit
    </button>

    <button class="deleteBtn"
        onclick="deleteReminder(${reminder.id})">
        Delete
    </button>
</div>
    `;
    

    reminderList.appendChild(div);
  });
}

function deleteReminder(id) {
  reminders = reminders.filter(reminder => reminder.id !== id);
    localStorage.setItem(
  "reminders",
  JSON.stringify(reminders)
);
  renderReminders();
}

function editReminder(id) {

    const reminder =
        reminders.find(r => r.id === id);

    repeatType.value = reminder.repeatType;

    updateExtraFields();

    if(reminder.repeatType === "oneTime"){
        document.getElementById("dateInput").value =
            reminder.date;
    }

    else if(reminder.repeatType === "weekly"){
        document.getElementById("dayOfWeek").value =
            reminder.dayOfWeek;
    }

    else if(reminder.repeatType === "monthly"){
        document.getElementById("dayOfMonth").value =
            reminder.dayOfMonth;
    }

else if(reminder.repeatType === "interval"){

    document.getElementById("intervalDays").value =
        reminder.intervalDays;

    document.getElementById("startDate").value =
        reminder.startDate;
}
 

    titleInput.value = reminder.title;
    timeInput.value = reminder.time;

    editId = id;

    addBtn.textContent = "Update Reminder";
}

function updateExtraFields() {

    const type = repeatType.value;

    if(type === "oneTime"){
        extraFields.innerHTML = `
            <input type="date" id="dateInput">
        `;
    }

    else if(type === "weekly"){
        extraFields.innerHTML = `
            <select id="dayOfWeek">
                <option>Sunday</option>
                <option>Monday</option>
                <option>Tuesday</option>
                <option>Wednesday</option>
                <option>Thursday</option>
                <option>Friday</option>
                <option>Saturday</option>
            </select>
        `;
    }

    else if(type === "monthly"){
        extraFields.innerHTML = `
            <input
                type="number"
                id="dayOfMonth"
                min="1"
                max="31"
                placeholder="Day of Month"
            >
        `;
    }

  else if(type === "interval"){
    extraFields.innerHTML = `
        <input
            type="number"
            id="intervalDays"
            min="1"
            placeholder="Every X Days"
        >

        <input
            type="date"
            id="startDate"
        >
    `;
}

    else{
        extraFields.innerHTML = "";
    }
}
updateExtraFields();
setInterval(checkReminders, 60000);
checkReminders();

function checkReminders(){

    reminders.forEach(reminder => {
 console.log("Checking reminders...");
        if(shouldTriggerToday(reminder)){

            const now = new Date();

            const currentTime =
                now.toTimeString().slice(0,5);

            const triggerKey =
    new Date().toISOString().slice(0,16);

if(
    currentTime === reminder.time &&
    reminder.lastTriggered !== triggerKey
)
{

    new Notification(
        reminder.title,
        {
            body: "Reminder Time!"
        }
    );

    reminder.lastTriggered = triggerKey;

    localStorage.setItem(
        "reminders",
        JSON.stringify(reminders)
    );
}

        }

    });

}



function shouldTriggerToday(reminder){

    const today = new Date();

    if(reminder.repeatType === "daily"){
        return true;
    }

        if(reminder.repeatType === "weekly"){

    return (
        days[today.getDay()]
        === reminder.dayOfWeek
    );

}

if(reminder.repeatType === "monthly"){

    return (
        today.getDate()
        === reminder.dayOfMonth
    );

}

const currentDate =
    today.toISOString().split("T")[0];

    if(reminder.repeatType === "oneTime"){

    return (
        currentDate
        === reminder.date
    );

}
if(reminder.repeatType === "interval"){

    const startDate =
        new Date(reminder.startDate);

    const todayDate =
        new Date();

    startDate.setHours(0,0,0,0);
    todayDate.setHours(0,0,0,0);

    const diffMs =
        todayDate - startDate;

    const diffDays =
        Math.floor(
            diffMs /
            (1000 * 60 * 60 * 24)
        );

    return (
        diffDays >= 0 &&
        diffDays % reminder.intervalDays === 0
    );
}

    return false;
}