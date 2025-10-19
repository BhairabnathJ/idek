// Time Tracking System JavaScript
class TimeTrackingSystem {
    constructor() {
        this.currentUser = null;
        this.isClocked = false;
        this.clockInTime = null;
        this.sessionTimer = null;
        this.timeEntries = this.loadTimeEntries();
        this.users = {
            'john-doe': { name: 'John Doe', role: 'Executive Director', type: 'staff', avatar: 'JD' },
            'sarah-miller': { name: 'Sarah Miller', role: 'Operations Director', type: 'staff', avatar: 'SM' },
            'michael-johnson': { name: 'Michael Johnson', role: 'Program Manager', type: 'staff', avatar: 'MJ' },
            'emily-wilson': { name: 'Emily Wilson', role: 'Community Coordinator', type: 'staff', avatar: 'EW' },
            'maria-chen': { name: 'Maria Chen', role: 'Food Distribution', type: 'volunteer', avatar: 'MC' },
            'tom-harris': { name: 'Tom Harris', role: 'Community Outreach', type: 'volunteer', avatar: 'TH' },
            'nina-kumar': { name: 'Nina Kumar', role: 'Administrative Support', type: 'volunteer', avatar: 'NK' },
            'alex-rodriguez': { name: 'Alex Rodriguez', role: 'Event Support', type: 'volunteer', avatar: 'AR' },
            'lisa-park': { name: 'Lisa Park', role: 'Food Prep', type: 'volunteer', avatar: 'LP' }
        };
        
        this.init();
    }

    init() {
        this.setupRealTimeClock();
        this.setupTabs();
        this.setupUserSelection();
        this.setupModals();
        this.loadTodayData();
        this.updateTodaySummary();
        this.setDefaultDates();
    }

    setupRealTimeClock() {
        this.updateClock();
        setInterval(() => this.updateClock(), 1000);
    }

    updateClock() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('en-US', {
            hour12: true,
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });
        const dateString = now.toLocaleDateString('en-US', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });

        document.getElementById('current-time-display').textContent = timeString;
        document.getElementById('current-date-display').textContent = dateString;

        // Update session duration if clocked in
        if (this.isClocked && this.clockInTime) {
            this.updateSessionDuration();
        }
    }

    updateSessionDuration() {
        const now = new Date();
        const duration = now - this.clockInTime;
        const hours = Math.floor(duration / (1000 * 60 * 60));
        const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((duration % (1000 * 60)) / 1000);
        
        const durationString = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        document.getElementById('session-duration').textContent = durationString;
    }

    setupTabs() {
        const tabBtns = document.querySelectorAll('.tab-btn');
        const tabContents = document.querySelectorAll('.tab-content');

        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const tabId = btn.getAttribute('data-tab');
                
                tabBtns.forEach(b => b.classList.remove('active'));
                tabContents.forEach(c => c.classList.remove('active'));
                
                btn.classList.add('active');
                document.getElementById(tabId).classList.add('active');

                // Load tab-specific data
                this.loadTabData(tabId);
            });
        });
    }

    setupUserSelection() {
        const userSelect = document.getElementById('user-select');
        userSelect.addEventListener('change', () => {
            const userId = userSelect.value;
            this.switchUser(userId);
        });
    }

    switchUser(userId) {
        if (!userId) {
            this.currentUser = null;
            document.getElementById('selected-user-info').style.display = 'none';
            this.resetClockState();
            return;
        }

        this.currentUser = userId;
        const user = this.users[userId];
        
        // Update user info display
        document.getElementById('user-avatar').textContent = user.avatar;
        document.getElementById('user-name').textContent = user.name;
        document.getElementById('user-role').textContent = user.role;
        document.getElementById('selected-user-info').style.display = 'flex';

        // Check if user is currently clocked in
        this.checkUserClockStatus(userId);
    }

    checkUserClockStatus(userId) {
        const today = new Date().toISOString().split('T')[0];
        const activeEntry = this.timeEntries.find(entry => 
            entry.userId === userId && 
            entry.date === today && 
            !entry.clockOut
        );

        if (activeEntry) {
            this.isClocked = true;
            this.clockInTime = new Date(activeEntry.clockIn);
            this.updateClockInterface(true);
        } else {
            this.resetClockState();
        }
    }

    resetClockState() {
        this.isClocked = false;
        this.clockInTime = null;
        this.updateClockInterface(false);
    }

    updateClockInterface(isClockedIn) {
        const statusIndicator = document.getElementById('status-indicator');
        const statusText = statusIndicator.querySelector('.status-text');
        const currentSession = document.getElementById('current-session');
        const clockInBtn = document.getElementById('clock-in-btn');
        const clockOutBtn = document.getElementById('clock-out-btn');

        if (isClockedIn) {
            statusIndicator.className = 'status-indicator clocked-in';
            statusText.textContent = 'Clocked In';
            currentSession.style.display = 'block';
            clockInBtn.style.display = 'none';
            clockOutBtn.style.display = 'flex';
            
            if (this.clockInTime) {
                const startTime = this.clockInTime.toLocaleTimeString('en-US', {
                    hour12: true,
                    hour: '2-digit',
                    minute: '2-digit'
                });
                document.getElementById('session-start-time').textContent = startTime;
            }
        } else {
            statusIndicator.className = 'status-indicator not-clocked-in';
            statusText.textContent = 'Not Clocked In';
            currentSession.style.display = 'none';
            clockInBtn.style.display = 'flex';
            clockOutBtn.style.display = 'none';
        }
    }

    clockIn() {
        if (!this.currentUser) {
            this.showNotification('Please select a user first', 'warning');
            return;
        }

        const now = new Date();
        const today = now.toISOString().split('T')[0];
        
        // Check if already clocked in today
        const existingEntry = this.timeEntries.find(entry => 
            entry.userId === this.currentUser && 
            entry.date === today && 
            !entry.clockOut
        );

        if (existingEntry) {
            this.showNotification('User is already clocked in', 'warning');
            return;
        }

        // Create new time entry
        const entry = {
            id: Date.now(),
            userId: this.currentUser,
            date: today,
            clockIn: now.toISOString(),
            clockOut: null,
            notes: ''
        };

        this.timeEntries.push(entry);
        this.saveTimeEntries();

        this.isClocked = true;
        this.clockInTime = now;
        this.updateClockInterface(true);
        
        const user = this.users[this.currentUser];
        this.showNotification(`${user.name} clocked in successfully`, 'success');
        this.addToTimeline('clock-in', user, now);
        this.updateTodaySummary();
    }

    clockOut() {
        if (!this.currentUser || !this.isClocked) {
            this.showNotification('No active session found', 'warning');
            return;
        }

        const now = new Date();
        const today = now.toISOString().split('T')[0];
        
        // Find active entry
        const entryIndex = this.timeEntries.findIndex(entry => 
            entry.userId === this.currentUser && 
            entry.date === today && 
            !entry.clockOut
        );

        if (entryIndex === -1) {
            this.showNotification('No active session found', 'error');
            return;
        }

        // Update entry with clock out time
        this.timeEntries[entryIndex].clockOut = now.toISOString();
        this.saveTimeEntries();

        this.resetClockState();
        
        const user = this.users[this.currentUser];
        const duration = this.calculateDuration(this.clockInTime, now);
        this.showNotification(`${user.name} clocked out - ${duration}`, 'success');
        this.addToTimeline('clock-out', user, now, duration);
        this.updateTodaySummary();
    }

    calculateDuration(start, end) {
        const duration = end - start;
        const hours = Math.floor(duration / (1000 * 60 * 60));
        const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60));
        return `${hours}h ${minutes}m`;
    }

    addToTimeline(action, user, time, duration = null) {
        const timeline = document.getElementById('today-timeline');
        const timeString = time.toLocaleTimeString('en-US', {
            hour12: true,
            hour: '2-digit',
            minute: '2-digit'
        });

        const timelineItem = document.createElement('div');
        timelineItem.className = 'timeline-item';
        
        const actionText = action === 'clock-in' ? 'Clocked in' : 'Clocked out';
        const statusClass = action === 'clock-in' ? '' : 'completed';
        const durationText = duration || 'Active';

        timelineItem.innerHTML = `
            <div class="timeline-time">${timeString}</div>
            <div class="timeline-content">
                <div class="timeline-user">
                    <div class="timeline-avatar">${user.avatar}</div>
                    <div class="timeline-info">
                        <h5>${user.name}</h5>
                        <p>${actionText} - ${user.role}</p>
                    </div>
                </div>
                <div class="timeline-duration ${statusClass}">${durationText}</div>
            </div>
        `;

        // Remove sample items if they exist
        timeline.querySelectorAll('.sample').forEach(item => item.remove());
        
        // Insert at the beginning
        timeline.insertBefore(timelineItem, timeline.firstChild);
    }

    loadTabData(tabId) {
        switch(tabId) {
            case 'timesheet':
                this.loadTimesheet();
                break;
            case 'reports':
                this.loadReports();
                break;
            case 'manage':
                this.loadManageView();
                break;
        }
    }

    loadTimesheet() {
        const tbody = document.getElementById('timesheet-body');
        tbody.innerHTML = '';

        const startDate = document.getElementById('start-date').value;
        const endDate = document.getElementById('end-date').value;

        let filteredEntries = this.timeEntries.filter(entry => entry.clockOut);
        
        if (startDate && endDate) {
            filteredEntries = filteredEntries.filter(entry => 
                entry.date >= startDate && entry.date <= endDate
            );
        }

        filteredEntries.forEach(entry => {
            const user = this.users[entry.userId];
            const clockIn = new Date(entry.clockIn);
            const clockOut = new Date(entry.clockOut);
            const duration = this.calculateDuration(clockIn, clockOut);

            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${entry.date}</td>
                <td>${user.name}</td>
                <td>${user.role}</td>
                <td>${clockIn.toLocaleTimeString('en-US', { hour12: true, hour: '2-digit', minute: '2-digit' })}</td>
                <td>${clockOut.toLocaleTimeString('en-US', { hour12: true, hour: '2-digit', minute: '2-digit' })}</td>
                <td>${duration}</td>
                <td>${entry.notes || '-'}</td>
                <td>
                    <button class="btn-sm btn-secondary" onclick="timeSystem.editEntry(${entry.id})">Edit</button>
                    <button class="btn-sm btn-danger" onclick="timeSystem.deleteEntry(${entry.id})">Delete</button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    updateTodaySummary() {
        const today = new Date().toISOString().split('T')[0];
        const todayEntries = this.timeEntries.filter(entry => entry.date === today);
        
        let totalMinutes = 0;
        let sessions = 0;
        const uniqueUsers = new Set();

        todayEntries.forEach(entry => {
            if (entry.clockOut) {
                const start = new Date(entry.clockIn);
                const end = new Date(entry.clockOut);
                totalMinutes += (end - start) / (1000 * 60);
                sessions++;
            } else if (entry.clockIn) {
                const start = new Date(entry.clockIn);
                const now = new Date();
                totalMinutes += (now - start) / (1000 * 60);
                sessions++;
            }
            uniqueUsers.add(entry.userId);
        });

        const totalHours = (totalMinutes / 60).toFixed(1);
        
        document.getElementById('today-total-hours').textContent = totalHours;
        document.getElementById('today-sessions').textContent = sessions;
        document.getElementById('people-today').textContent = uniqueUsers.size;
    }

    loadTodayData() {
        // Load today's timeline with existing data
        const today = new Date().toISOString().split('T')[0];
        const todayEntries = this.timeEntries
            .filter(entry => entry.date === today)
            .sort((a, b) => new Date(b.clockIn) - new Date(a.clockIn));

        const timeline = document.getElementById('today-timeline');
        timeline.innerHTML = '<h4>Today\'s Timeline</h4>';

        todayEntries.forEach(entry => {
            const user = this.users[entry.userId];
            const clockInTime = new Date(entry.clockIn);
            
            if (entry.clockOut) {
                const clockOutTime = new Date(entry.clockOut);
                const duration = this.calculateDuration(clockInTime, clockOutTime);
                this.addToTimeline('clock-out', user, clockOutTime, duration);
            } else {
                this.addToTimeline('clock-in', user, clockInTime);
            }
        });
    }

    setDefaultDates() {
        const today = new Date();
        const weekAgo = new Date(today);
        weekAgo.setDate(weekAgo.getDate() - 7);

        document.getElementById('start-date').value = weekAgo.toISOString().split('T')[0];
        document.getElementById('end-date').value = today.toISOString().split('T')[0];
    }

    setupModals() {
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });

        const timeForm = document.querySelector('.time-form');
        if (timeForm) {
            timeForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addManualEntry();
            });
        }
    }

    addManualEntry() {
        const person = document.getElementById('entry-person').value;
        const date = document.getElementById('entry-date').value;
        const startTime = document.getElementById('entry-start').value;
        const endTime = document.getElementById('entry-end').value;
        const notes = document.getElementById('entry-notes').value;

        if (!person || !date || !startTime || !endTime) {
            this.showNotification('Please fill in all required fields', 'warning');
            return;
        }

        const startDateTime = new Date(`${date}T${startTime}`);
        const endDateTime = new Date(`${date}T${endTime}`);

        if (endDateTime <= startDateTime) {
            this.showNotification('End time must be after start time', 'warning');
            return;
        }

        const entry = {
            id: Date.now(),
            userId: person,
            date: date,
            clockIn: startDateTime.toISOString(),
            clockOut: endDateTime.toISOString(),
            notes: notes
        };

        this.timeEntries.push(entry);
        this.saveTimeEntries();

        this.closeModal('addTimeModal');
        document.querySelector('.time-form').reset();
        
        const user = this.users[person];
        this.showNotification(`Time entry added for ${user.name}`, 'success');
        
        if (date === new Date().toISOString().split('T')[0]) {
            this.updateTodaySummary();
        }
    }

    loadTimeEntries() {
        const stored = localStorage.getItem('up_platform_time_entries');
        return stored ? JSON.parse(stored) : [];
    }

    saveTimeEntries() {
        localStorage.setItem('up_platform_time_entries', JSON.stringify(this.timeEntries));
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#10b981' : type === 'warning' ? '#f59e0b' : type === 'error' ? '#ef4444' : '#3b82f6'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 0.5rem;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
            z-index: 1001;
            animation: slideIn 0.3s ease-out;
            max-width: 300px;
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 4000);
    }

    // Additional methods for future functionality
    editEntry(id) {
        this.showNotification('Edit functionality coming soon!', 'info');
    }

    deleteEntry(id) {
        if (confirm('Are you sure you want to delete this entry?')) {
            this.timeEntries = this.timeEntries.filter(entry => entry.id !== id);
            this.saveTimeEntries();
            this.loadTimesheet();
            this.showNotification('Entry deleted successfully', 'success');
        }
    }

    exportTimesheet() {
        this.showNotification('Export functionality coming soon!', 'info');
    }

    loadReports() {
        this.showNotification('Loading reports...', 'info');
    }

    loadManageView() {
        this.showNotification('Loading management view...', 'info');
    }

    closeModal(modalId) {
        document.getElementById(modalId).style.display = 'none';
    }
}

// Global functions for HTML onclick handlers
function clockIn() {
    window.timeSystem.clockIn();
}

function clockOut() {
    window.timeSystem.clockOut();
}

function switchUser() {
    const userId = document.getElementById('user-select').value;
    window.timeSystem.switchUser(userId);
}

function loadTimesheet() {
    window.timeSystem.loadTimesheet();
}

function showAddTimeModal() {
    document.getElementById('addTimeModal').style.display = 'block';
}

function showBulkEditModal() {
    window.timeSystem.showNotification('Bulk edit functionality coming soon!', 'info');
}

function closeModal(modalId) {
    window.timeSystem.closeModal(modalId);
}

function exportTimesheet() {
    window.timeSystem.exportTimesheet();
}

// Initialize the system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.timeSystem = new TimeTrackingSystem();
    
    // Add notification styles
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
        
        @keyframes slideOut {
            from {
                transform: translateX(0);
                opacity: 1;
            }
            to {
                transform: translateX(100%);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
    
    console.log('Time Tracking system initialized!');
});