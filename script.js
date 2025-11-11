// Firebase setup
const database = firebase.database();
const medicineRef = database.ref('medicine');
const statusRef = database.ref('status');
const logsRef = database.ref('logs');

// DOM elements
const connectionStatus = document.getElementById('connectionStatus');
const nextReminder = document.getElementById('nextReminder');
const buzzerTime = document.getElementById('buzzerTime');
const lastTaken = document.getElementById('lastTaken');
const reminderStatus = document.getElementById('reminderStatus');
const logsList = document.getElementById('logsList');

// Connection monitoring
database.ref('.info/connected').on('value', (snap) => {
    if (snap.val() === true) {
        connectionStatus.textContent = 'Connected';
        connectionStatus.className = 'connection connected';
    } else {
        connectionStatus.textContent = 'Disconnected';
        connectionStatus.className = 'connection disconnected';
    }
});

// Load initial data
medicineRef.on('value', (snapshot) => {
    const data = snapshot.val();
    if (data) {
        document.getElementById('medHour').value = data.hour || 15;
        document.getElementById('medMinute').value = data.minute || 19;
        document.getElementById('medSecond').value = data.second || 31;
        document.getElementById('buzzerDuration').value = data.buzzertime || 20;
        
        nextReminder.textContent = `${String(data.hour).padStart(2, '0')}:${String(data.minute).padStart(2, '0')}`;
        buzzerTime.textContent = `${data.buzzertime}s`;
    }
});

statusRef.on('value', (snapshot) => {
    const data = snapshot.val();
    if (data) {
        if (data.reminder === 'active') {
            reminderStatus.textContent = 'Reminder: ACTIVE - Take Medicine Now!';
            reminderStatus.className = 'status active';
            document.body.style.background = 'linear-gradient(135deg, #ff6b6b, #ee5a24)';
        } else {
            reminderStatus.textContent = 'Reminder: INACTIVE';
            reminderStatus.className = 'status inactive';
            document.body.style.background = 'linear-gradient(135deg, #667eea, #764ba2)';
        }
    }
});

logsRef.on('value', (snapshot) => {
    const data = snapshot.val();
    logsList.innerHTML = '';
    
    if (!data) {
        logsList.innerHTML = '<div class="log-item">No activities yet</div>';
        return;
    }
    
    if (data.lasttaken) {
        const logItem = document.createElement('div');
        logItem.className = 'log-item';
        logItem.textContent = `✅ ${data.lasttaken} - ${data.taken_method || 'auto_stopped'}`;
        logsList.appendChild(logItem);
        lastTaken.textContent = data.lasttaken.split(' ')[1].substring(0, 5);
    }
});

// Event handlers
document.getElementById('saveSchedule').addEventListener('click', async () => {
    const hour = document.getElementById('medHour').value;
    const minute = document.getElementById('medMinute').value;
    const second = document.getElementById('medSecond').value;
    const buzzerDuration = document.getElementById('buzzerDuration').value;
    
    try {
        await medicineRef.set({
            hour: parseInt(hour),
            minute: parseInt(minute),
            second: parseInt(second),
            buzzertime: parseInt(buzzerDuration)
        });
        alert('Schedule saved successfully!');
    } catch (error) {
        alert('Error saving schedule: ' + error.message);
    }
});

document.getElementById('triggerReminder').addEventListener('click', async () => {
    try {
        await statusRef.set({
            reminder: "active",
            lastReminderTime: Date.now()
        });
        await logsRef.set({
            lasttaken: new Date().toLocaleString(),
            taken_method: "manual_trigger",
            auto_stop_time: "20s"
        });
    } catch (error) {
        alert('Error triggering reminder: ' + error.message);
    }
});

document.getElementById('stopReminder').addEventListener('click', async () => {
    try {
        await statusRef.set({
            reminder: "inactive"
        });
        await logsRef.set({
            lasttaken: new Date().toLocaleString(),
            taken_method: "manual_stop",
            auto_stop_time: "0s"
        });
    } catch (error) {
        alert('Error stopping reminder: ' + error.message);
    }
});

document.getElementById('clearLogs').addEventListener('click', async () => {
    if (confirm('Clear all activity logs?')) {
        try {
            await logsRef.remove();
        } catch (error) {
            alert('Error clearing logs: ' + error.message);
        }
    }
});