// Project Management System JavaScript
class ProjectManagementSystem {
    constructor() {
        // Restore last view or default to dashboard
        this.currentView = localStorage.getItem('up_platform_current_view') || 'dashboard';
        this.currentWorkspaceView = localStorage.getItem('up_platform_workspace_view') || 'overview';
        this.projects = this.loadProjects();
        this.tasks = this.loadTasks();
        this.teamMembers = this.loadTeamMembers();
        this.currentProject = localStorage.getItem('up_platform_current_project') || null;
        this.currentProjectData = null;
        this.draggedTask = null;
        this.currentListFilter = 'all';
        this.currentListSort = 'due-date';
        this.currentListView = 'table';
        this.selectedTasks = new Set();
        this.currentCalendarDate = new Date();
        
        this.init();
    }

    init() {
        this.setupNavigation();
        this.setupWorkspaceNavigation();
        this.setupKanbanBoard();
        this.setupModals();
        this.setupCalendar();
        this.setupListView();
        this.setupPagesView();
        this.setupTimelineView();
        this.loadDashboardData();
        this.updateStatistics();
        
        // Restore last view
        this.restoreView();
    }

    restoreView() {
        // Restore to the last visited view
        if (this.currentProject) {
            this.currentProjectData = this.projects.find(p => p.id == this.currentProject);
            if (this.currentProjectData) {
                this.switchView('project-workspace');
                this.switchWorkspaceView(this.currentWorkspaceView);
                return;
            }
        }
        this.switchView(this.currentView);
    }

    setupNavigation() {
        const navItems = document.querySelectorAll('.pm-nav-item');
        navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                const view = e.currentTarget.getAttribute('data-view');
                this.switchView(view);
            });
        });
    }

    setupWorkspaceNavigation() {
        const workspaceNavItems = document.querySelectorAll('.workspace-nav-item');
        workspaceNavItems.forEach(item => {
            item.addEventListener('click', (e) => {
                const view = e.currentTarget.getAttribute('data-workspace-view');
                this.switchWorkspaceView(view);
            });
        });
    }

    switchView(viewName) {
        console.log('Switching main view to:', viewName);
        
        // Save current view
        localStorage.setItem('up_platform_current_view', viewName);
        
        // Update navigation active state
        document.querySelectorAll('.pm-nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        const targetNavItem = document.querySelector(`[data-view="${viewName}"]`);
        if (targetNavItem) {
            targetNavItem.classList.add('active');
        }

        // Hide all views
        document.querySelectorAll('.pm-view').forEach(view => {
            view.classList.remove('active');
        });

        // Show target view
        const targetView = document.getElementById(viewName);
        if (targetView) {
            targetView.classList.add('active');
        }

        this.currentView = viewName;

        // Load view-specific data
        this.loadViewData(viewName);
    }

    switchWorkspaceView(viewName) {
        console.log('Switching workspace view to:', viewName);
        
        // Save current workspace view
        localStorage.setItem('up_platform_workspace_view', viewName);
        
        // Update workspace navigation active state
        document.querySelectorAll('.workspace-nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        const targetNavItem = document.querySelector(`[data-workspace-view="${viewName}"]`);
        if (targetNavItem) {
            targetNavItem.classList.add('active');
        }

        // Hide all workspace views
        document.querySelectorAll('.workspace-view').forEach(view => {
            view.classList.remove('active');
        });

        // Show target workspace view
        const targetView = document.getElementById(`workspace-${viewName}`);
        if (targetView) {
            targetView.classList.add('active');
        }

        this.currentWorkspaceView = viewName;

        // Load workspace view-specific data
        this.loadWorkspaceViewData(viewName);
    }

    loadViewData(view) {
        switch(view) {
            case 'dashboard':
                this.loadDashboardData();
                break;
            case 'projects':
                this.loadProjectsData();
                break;
            case 'kanban':
                this.loadKanbanData();
                break;
            case 'timeline':
                this.loadTimelineData();
                break;
            case 'calendar':
                this.loadCalendarData();
                break;
            case 'reports':
                this.loadReportsData();
                break;
        }
    }

    loadWorkspaceViewData(view) {
        switch(view) {
            case 'overview':
                this.loadProjectOverview();
                break;
            case 'board':
                this.setupWorkspaceKanban();
                break;
            case 'list':
                this.loadProjectList();
                break;
            case 'timeline':
                this.loadProjectTimeline();
                break;
            case 'calendar':
                this.loadProjectCalendar();
                break;
            case 'pages':
                this.loadProjectPages();
                break;
            case 'files':
                this.loadProjectFiles();
                break;
        }
    }

    // Calendar functionality
    setupCalendar() {
        this.currentDate = new Date();
    }

    generateCalendar() {
        const calendarBody = document.getElementById('calendar-body');
        if (!calendarBody) return;

        const monthYear = document.getElementById('calendar-month-year');
        if (monthYear) {
            monthYear.textContent = this.currentDate.toLocaleDateString('en-US', {
                month: 'long',
                year: 'numeric'
            });
        }

        calendarBody.innerHTML = '';

        const firstDay = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth(), 1);
        const lastDay = new Date(this.currentDate.getFullYear(), this.currentDate.getMonth() + 1, 0);
        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() - firstDay.getDay());

        for (let i = 0; i < 42; i++) {
            const day = new Date(startDate);
            day.setDate(startDate.getDate() + i);

            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day';
            
            if (day.getMonth() !== this.currentDate.getMonth()) {
                dayElement.classList.add('other-month');
            }
            
            if (this.isToday(day)) {
                dayElement.classList.add('today');
            }

            dayElement.innerHTML = `
                <div class="day-number">${day.getDate()}</div>
                <div class="calendar-events">
                    ${this.getEventsForDay(day)}
                </div>
            `;

            calendarBody.appendChild(dayElement);
        }
    }

    loadCalendarData() {
        this.generateCalendar();
        this.showNotification('Calendar view loaded', 'info');
    }

    isToday(date) {
        const today = new Date();
        return date.toDateString() === today.toDateString();
    }

    getEventsForDay(date) {
        const dayOfMonth = date.getDate();
        let events = '';

        if (dayOfMonth === 15) {
            events += '<div class="calendar-event deadline">Product Launch</div>';
        }
        if (dayOfMonth === 18) {
            events += '<div class="calendar-event meeting">Design Review</div>';
        }
        if (dayOfMonth === 22) {
            events += '<div class="calendar-event">Sprint Planning</div>';
        }

        return events;
    }

    previousMonth() {
        this.currentDate.setMonth(this.currentDate.getMonth() - 1);
        this.generateCalendar();
    }

    nextMonth() {
        this.currentDate.setMonth(this.currentDate.getMonth() + 1);
        this.generateCalendar();
    }

    // List View functionality
    setupListView() {
        // Filter buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('filter-btn')) {
                const filter = e.target.getAttribute('data-filter');
                this.applyListFilter(filter);
            }
            
            if (e.target.classList.contains('sort-option')) {
                const sort = e.target.getAttribute('data-sort');
                this.applyListSort(sort);
            }
            
            if (e.target.classList.contains('view-option-btn')) {
                const view = e.target.getAttribute('data-view');
                this.switchListView(view);
            }
        });

        // Search functionality
        const searchInput = document.getElementById('task-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.searchTasks(e.target.value);
            });
        }

        // Bulk selection
        const selectAllCheckbox = document.getElementById('select-all');
        if (selectAllCheckbox) {
            selectAllCheckbox.addEventListener('change', (e) => {
                this.toggleSelectAll(e.target.checked);
            });
        }

        document.addEventListener('change', (e) => {
            if (e.target.classList.contains('task-checkbox')) {
                this.toggleTaskSelection(e.target.getAttribute('data-task-id'), e.target.checked);
            }
        });
    }

    applyListFilter(filter) {
        this.currentListFilter = filter;
        
        // Update filter button states
        document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
        
        // Filter tasks
        const taskRows = document.querySelectorAll('.task-row');
        taskRows.forEach(row => {
            const status = row.getAttribute('data-status');
            const show = filter === 'all' || status === filter;
            row.style.display = show ? '' : 'none';
        });
        
        this.updateFilterCounts();
    }

    applyListSort(sort) {
        this.currentListSort = sort;
        const tbody = document.getElementById('tasks-table-body');
        if (!tbody) return;
        
        const rows = Array.from(tbody.querySelectorAll('.task-row'));
        rows.sort((a, b) => {
            switch(sort) {
                case 'due-date':
                    // Implementation would sort by due date
                    return 0;
                case 'priority':
                    const priorityOrder = { high: 3, medium: 2, low: 1 };
                    const aPriority = priorityOrder[a.getAttribute('data-priority')] || 0;
                    const bPriority = priorityOrder[b.getAttribute('data-priority')] || 0;
                    return bPriority - aPriority;
                case 'title':
                    const aTitle = a.querySelector('.task-title').textContent;
                    const bTitle = b.querySelector('.task-title').textContent;
                    return aTitle.localeCompare(bTitle);
                default:
                    return 0;
            }
        });
        
        rows.forEach(row => tbody.appendChild(row));
        this.showNotification(`Sorted by ${sort}`, 'success');
    }

    switchListView(view) {
        this.currentListView = view;
        
        // Update view buttons
        document.querySelectorAll('.view-option-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-view="${view}"]`).classList.add('active');
        
        // Toggle views
        const tableView = document.getElementById('table-view');
        const cardsView = document.getElementById('cards-view');
        
        if (view === 'table') {
            tableView.classList.add('active');
            cardsView.classList.remove('active');
        } else {
            tableView.classList.remove('active');
            cardsView.classList.add('active');
        }
    }

    toggleSelectAll(checked) {
        const checkboxes = document.querySelectorAll('.task-checkbox');
        checkboxes.forEach(cb => {
            cb.checked = checked;
            this.toggleTaskSelection(cb.getAttribute('data-task-id'), checked);
        });
    }

    toggleTaskSelection(taskId, selected) {
        if (selected) {
            this.selectedTasks.add(taskId);
        } else {
            this.selectedTasks.delete(taskId);
        }
        
        this.updateBulkActions();
    }

    updateBulkActions() {
        const bulkActions = document.getElementById('bulk-actions');
        const selectedCount = document.getElementById('selected-count');
        
        if (this.selectedTasks.size > 0) {
            bulkActions.style.display = 'flex';
            selectedCount.textContent = `${this.selectedTasks.size} tasks selected`;
        } else {
            bulkActions.style.display = 'none';
        }
    }

    searchTasks(query) {
        const taskRows = document.querySelectorAll('.task-row');
        taskRows.forEach(row => {
            const title = row.querySelector('.task-title').textContent.toLowerCase();
            const description = row.querySelector('.task-description').textContent.toLowerCase();
            const show = title.includes(query.toLowerCase()) || description.includes(query.toLowerCase());
            row.style.display = show ? '' : 'none';
        });
    }

    updateFilterCounts() {
        const statuses = ['all', 'todo', 'in-progress', 'review', 'done'];
        statuses.forEach(status => {
            const count = status === 'all' ? 
                document.querySelectorAll('.task-row').length :
                document.querySelectorAll(`[data-status="${status}"]`).length;
            
            const countElement = document.querySelector(`[data-filter="${status}"] .filter-count`);
            if (countElement) {
                countElement.textContent = count;
            }
        });
    }

    // Pages functionality
    setupPagesView() {
        document.addEventListener('click', (e) => {
            if (e.target.closest('.page-item')) {
                const pageId = e.target.closest('.page-item').getAttribute('onclick');
                if (pageId) {
                    const match = pageId.match(/selectPage\('([^']+)'\)/);
                    if (match) {
                        this.selectPage(match[1]);
                    }
                }
            }
        });
    }

    selectPage(pageId) {
        // Update sidebar selection
        document.querySelectorAll('.page-item').forEach(item => item.classList.remove('active'));
        const selectedItem = document.querySelector(`[onclick="selectPage('${pageId}')"]`);
        if (selectedItem) {
            selectedItem.classList.add('active');
        }
        
        // Show page content (in a real app, this would load different content)
        this.showNotification(`Page "${pageId}" loaded`, 'info');
    }

    toggleFolder(folderId) {
        const folder = document.getElementById(folderId);
        const toggle = folder.previousElementSibling.querySelector('.folder-toggle');
        
        if (folder.style.display === 'none') {
            folder.style.display = 'block';
            toggle.style.transform = 'rotate(0deg)';
        } else {
            folder.style.display = 'none';
            toggle.style.transform = 'rotate(-90deg)';
        }
    }

    // Timeline functionality
    setupTimelineView() {
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('scale-btn')) {
                const scale = e.target.getAttribute('data-scale');
                this.changeTimelineScale(scale);
            }
            
            if (e.target.closest('.expand-btn')) {
                const taskId = e.target.closest('.gantt-task-row').getAttribute('data-task-id');
                this.toggleTaskChildren(taskId);
            }
        });
    }

    changeTimelineScale(scale) {
        // Update scale buttons
        document.querySelectorAll('.scale-btn').forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-scale="${scale}"]`).classList.add('active');
        
        // Update timeline display (in a real app, this would regenerate the timeline)
        this.showNotification(`Timeline scale changed to ${scale}`, 'success');
    }

    toggleTaskChildren(taskId) {
        const taskRow = document.querySelector(`[data-task-id="${taskId}"]`);
        const expandBtn = taskRow.querySelector('.expand-btn');
        const childRows = document.querySelectorAll(`[data-parent="${taskId}"]`);
        
        if (expandBtn.classList.contains('expanded')) {
            expandBtn.classList.remove('expanded');
            expandBtn.classList.add('collapsed');
            expandBtn.querySelector('i').className = 'fas fa-chevron-right';
            childRows.forEach(row => row.style.display = 'none');
        } else {
            expandBtn.classList.remove('collapsed');
            expandBtn.classList.add('expanded');
            expandBtn.querySelector('i').className = 'fas fa-chevron-down';
            childRows.forEach(row => row.style.display = '');
        }
    }

    // Kanban functionality
    setupKanbanBoard() {
        const columns = document.querySelectorAll('.column-content');
        
        columns.forEach(column => {
            if (typeof Sortable !== 'undefined') {
                new Sortable(column, {
                    group: 'kanban',
                    animation: 150,
                    onStart: (evt) => {
                        evt.item.classList.add('dragging');
                    },
                    onEnd: (evt) => {
                        evt.item.classList.remove('dragging');
                        this.handleTaskMove(evt.item, evt.to, evt.from);
                    }
                });
            }
        });

        // Setup task click handlers
        document.addEventListener('click', (e) => {
            if (e.target.closest('.kanban-task')) {
                const task = e.target.closest('.kanban-task');
                const taskId = task.getAttribute('data-task-id');
                this.showTaskModal(taskId);
            }
        });
    }

    handleTaskMove(taskElement, toColumn, fromColumn) {
        const taskId = taskElement.getAttribute('data-task-id');
        const newStatus = toColumn.closest('.kanban-column').getAttribute('data-status');
        const oldStatus = fromColumn.closest('.kanban-column').getAttribute('data-status');

        if (newStatus !== oldStatus) {
            this.updateTaskStatus(taskId, newStatus);
            this.showNotification(`Task moved to ${this.formatStatus(newStatus)}`, 'success');
            this.updateKanbanCounts();
        }
    }

    updateTaskStatus(taskId, newStatus) {
        const taskIndex = this.tasks.findIndex(task => task.id == taskId);
        if (taskIndex !== -1) {
            this.tasks[taskIndex].status = newStatus;
            this.saveTasks();
        }
    }

    formatStatus(status) {
        const statusMap = {
            'backlog': 'Backlog',
            'todo': 'To Do',
            'in-progress': 'In Progress',
            'review': 'Review',
            'done': 'Done'
        };
        return statusMap[status] || status;
    }

    updateKanbanCounts() {
        const statuses = ['backlog', 'todo', 'in-progress', 'review', 'done'];
        
        statuses.forEach(status => {
            const column = document.querySelector(`[data-status="${status}"]`);
            if (column) {
                const tasks = column.querySelectorAll('.kanban-task');
                const countElement = column.querySelector('.task-count');
                if (countElement) {
                    countElement.textContent = tasks.length;
                }
            }
        });
    }

    // Modal functionality
    setupModals() {
        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });

        // Setup project form submission
        const projectForm = document.querySelector('.project-form');
        if (projectForm) {
            projectForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.createProject();
            });
        }
    }

    createProject() {
        const form = document.querySelector('.project-form');
        
        const project = {
            id: Date.now().toString(),
            name: document.getElementById('project-name').value,
            type: document.getElementById('project-type').value,
            description: document.getElementById('project-description').value,
            startDate: document.getElementById('project-start').value,
            endDate: document.getElementById('project-end').value,
            priority: document.getElementById('project-priority').value,
            status: document.getElementById('project-status').value,
            team: this.getSelectedTeamMembers(),
            progress: 0,
            createdAt: new Date().toISOString()
        };

        this.projects.push(project);
        this.saveProjects();

        this.closeModal('createProjectModal');
        form.reset();
        
        this.showNotification('Project created successfully!', 'success');
        this.updateStatistics();
        
        if (this.currentView === 'projects') {
            this.loadProjectsData();
        }
    }

    createTask(taskData) {
        const task = {
            id: Date.now().toString(),
            title: taskData.title,
            description: taskData.description,
            projectId: this.currentProject,
            assignee: taskData.assignee,
            status: taskData.status || 'todo',
            priority: taskData.priority || 'medium',
            dueDate: taskData.dueDate,
            createdAt: new Date().toISOString()
        };

        this.tasks.push(task);
        this.saveTasks();
        this.showNotification('Task created successfully!', 'success');
        
        // Refresh current view
        this.loadWorkspaceViewData(this.currentWorkspaceView);
    }

    editTask(taskId) {
        const task = this.tasks.find(t => t.id == taskId);
        if (task) {
            this.showNotification(`Edit task: ${task.title} (Modal coming soon!)`, 'info');
        }
    }

    duplicateTask(taskId) {
        const task = this.tasks.find(t => t.id == taskId);
        if (task) {
            const duplicate = { ...task, id: Date.now().toString(), title: `${task.title} (Copy)` };
            this.tasks.push(duplicate);
            this.saveTasks();
            this.showNotification('Task duplicated successfully!', 'success');
        }
    }

    deleteTask(taskId) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(t => t.id != taskId);
            this.saveTasks();
            this.showNotification('Task deleted successfully!', 'success');
            
            // Remove from DOM
            const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
            if (taskElement) {
                taskElement.remove();
            }
        }
    }

    getSelectedTeamMembers() {
        const checkboxes = document.querySelectorAll('.team-member-option input[type="checkbox"]:checked');
        return Array.from(checkboxes).map(cb => cb.value);
    }

    // Project workspace functionality
    openProjectWorkspace(projectId, projectName) {
        console.log('Opening workspace for:', projectId, projectName);
        
        this.currentProject = projectId;
        localStorage.setItem('up_platform_current_project', projectId);
        
        this.currentProjectData = this.projects.find(p => 
            p.id == projectId || 
            p.name === projectName ||
            (typeof p.id === 'string' && p.id === projectId)
        );
        
        // Update workspace project name
        const workspaceNameElement = document.getElementById('workspace-project-name');
        if (workspaceNameElement) {
            workspaceNameElement.textContent = projectName;
        }
        
        // Switch to project workspace view
        this.switchView('project-workspace');
        
        // Reset to overview tab
        this.switchWorkspaceView('overview');
        
        this.showNotification(`Opened ${projectName} workspace`, 'success');
    }

    loadProjectOverview() {
        if (!this.currentProjectData) return;
        this.showNotification('Project overview loaded', 'info');
    }

    setupWorkspaceKanban() {
        const workspaceBoard = document.getElementById('workspace-kanban');
        if (!workspaceBoard) return;

        const columns = workspaceBoard.querySelectorAll('.column-content');
        
        columns.forEach(column => {
            if (typeof Sortable !== 'undefined') {
                new Sortable(column, {
                    group: 'workspace-kanban',
                    animation: 150,
                    onStart: (evt) => {
                        evt.item.classList.add('dragging');
                    },
                    onEnd: (evt) => {
                        evt.item.classList.remove('dragging');
                        this.handleTaskMove(evt.item, evt.to, evt.from);
                    }
                });
            }
        });

        this.showNotification('Project board loaded', 'info');
    }

    loadProjectList() {
        this.setupListView();
        this.updateFilterCounts();
        this.showNotification('Project list view loaded', 'info');
    }

    loadProjectTimeline() {
        this.setupTimelineView();
        this.showNotification('Project timeline view loaded', 'info');
    }

    loadProjectCalendar() {
        this.generateCalendar();
        this.showNotification('Project calendar view loaded', 'info');
    }

    loadProjectPages() {
        this.setupPagesView();
        this.showNotification('Project pages loaded', 'info');
    }

    loadProjectFiles() {
        this.showNotification('Project files view coming soon', 'info');
    }

    // Data loading methods
    loadDashboardData() {
        this.updateStatistics();
        this.loadRecentProjects();
        this.loadMyTasks();
        this.loadTeamActivity();
        this.loadUpcomingDeadlines();
    }

    updateStatistics() {
        const activeProjects = this.projects.filter(p => p.status === 'active').length;
        const openTasks = this.tasks.filter(t => t.status !== 'done').length;
        const overdueTasks = this.getOverdueTasks().length;
        const teamMembers = this.getUniqueTeamMembers().length;

        this.updateStatElement('total-projects', activeProjects);
        this.updateStatElement('total-tasks', openTasks);
        this.updateStatElement('overdue-tasks', overdueTasks);
        this.updateStatElement('team-members', teamMembers);
    }

    updateStatElement(elementId, value) {
        const element = document.getElementById(elementId);
        if (element) {
            this.animateNumber(element, parseInt(element.textContent) || 0, value);
        }
    }

    animateNumber(element, start, end) {
        const duration = 1000;
        const range = end - start;
        const startTime = performance.now();

        const updateNumber = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const current = Math.floor(start + (range * this.easeOutCubic(progress)));
            
            element.textContent = current;
            
            if (progress < 1) {
                requestAnimationFrame(updateNumber);
            }
        };

        requestAnimationFrame(updateNumber);
    }

    easeOutCubic(t) {
        return 1 - Math.pow(1 - t, 3);
    }

    getOverdueTasks() {
        const today = new Date().toISOString().split('T')[0];
        return this.tasks.filter(task => 
            task.dueDate && task.dueDate < today && task.status !== 'done'
        );
    }

    getUniqueTeamMembers() {
        const members = new Set();
        this.projects.forEach(project => {
            if (project.team) {
                project.team.forEach(member => members.add(member));
            }
        });
        return Array.from(members);
    }

    loadRecentProjects() {
        // Projects are already loaded in the HTML for demo purposes
    }

    loadMyTasks() {
        // Tasks are already loaded in the HTML for demo purposes
    }

    loadTeamActivity() {
        // Activity feed is already loaded in the HTML for demo purposes
    }

    loadUpcomingDeadlines() {
        // Deadlines are already loaded in the HTML for demo purposes
    }

    loadProjectsData() {
        this.showNotification('Projects loaded', 'info');
    }

    loadKanbanData() {
        this.updateKanbanCounts();
        this.showNotification('Kanban board loaded', 'info');
    }

    loadTimelineData() {
        this.showNotification('Timeline view loaded', 'info');
    }

    loadReportsData() {
        this.showNotification('Reports loaded', 'info');
    }

    showTaskModal(taskId) {
        const task = this.tasks.find(t => t.id == taskId) || this.createSampleTask(taskId);
        if (task) {
            this.currentEditingTask = task;
            this.populateTaskModal(task);
            document.getElementById('taskModal').style.display = 'block';
        } else {
            this.showNotification(`Task ${taskId} not found`, 'error');
        }
    }

    createSampleTask(taskId) {
        // Create a sample task for demonstration if task doesn't exist
        return {
            id: taskId,
            title: 'Sample Task',
            description: 'This is a sample task for demonstration purposes.',
            projectId: this.currentProject || 'product-launch-q1',
            assignee: 'sarah-miller',
            status: 'todo',
            priority: 'medium',
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            progress: 0,
            tags: ['demo'],
            createdAt: new Date().toISOString()
        };
    }

    populateTaskModal(task) {
        // Populate task modal with task data
        document.getElementById('task-modal-id').textContent = `#${task.id}`;
        document.getElementById('task-modal-title-input').value = task.title || '';
        document.getElementById('task-modal-description').value = task.description || '';
        document.getElementById('task-modal-status').value = task.status || 'todo';
        document.getElementById('task-modal-priority').value = task.priority || 'medium';
        document.getElementById('task-modal-assignee').value = task.assignee || '';
        document.getElementById('task-modal-due-date').value = task.dueDate || '';
        document.getElementById('task-modal-project').value = task.projectId || this.currentProject || '';
        
        // Progress slider
        const progressSlider = document.getElementById('task-modal-progress');
        const progressValue = document.getElementById('task-modal-progress-value');
        const progress = task.progress || 0;
        progressSlider.value = progress;
        progressValue.textContent = `${progress}%`;
        
        // Update progress when slider changes
        progressSlider.oninput = function() {
            progressValue.textContent = `${this.value}%`;
        };
        
        // Populate tags
        this.populateTaskTags(task.tags || []);
        
        // Populate activity
        this.populateTaskActivity(task);
    }

    populateTaskTags(tags) {
        const tagsContainer = document.getElementById('task-modal-tags');
        tagsContainer.innerHTML = '';
        
        tags.forEach(tag => {
            const tagElement = document.createElement('div');
            tagElement.className = 'task-tag';
            tagElement.innerHTML = `
                ${tag}
                <span class="remove-tag" onclick="removeTaskTag('${tag}')">&times;</span>
            `;
            tagsContainer.appendChild(tagElement);
        });
    }

    populateTaskActivity(task) {
        const activityFeed = document.getElementById('task-activity-feed');
        activityFeed.innerHTML = `
            <div class="activity-item">
                <div class="activity-avatar">SM</div>
                <div class="activity-content">
                    <div class="activity-header">
                        <span class="activity-user">Sarah Miller</span>
                        <span class="activity-time">${this.getTimeAgo(task.createdAt)}</span>
                    </div>
                    <div class="activity-text">Task created</div>
                </div>
            </div>
        `;
    }

    getTimeAgo(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
        
        if (diffInHours < 1) return 'Just now';
        if (diffInHours < 24) return `${diffInHours} hours ago`;
        
        const diffInDays = Math.floor(diffInHours / 24);
        if (diffInDays < 7) return `${diffInDays} days ago`;
        
        return date.toLocaleDateString();
    }

    addTaskTag() {
        const input = document.getElementById('new-tag-input');
        const tag = input.value.trim();
        
        if (tag && this.currentEditingTask) {
            if (!this.currentEditingTask.tags) {
                this.currentEditingTask.tags = [];
            }
            
            if (!this.currentEditingTask.tags.includes(tag)) {
                this.currentEditingTask.tags.push(tag);
                this.populateTaskTags(this.currentEditingTask.tags);
                input.value = '';
            }
        }
    }

    removeTaskTag(tag) {
        if (this.currentEditingTask && this.currentEditingTask.tags) {
            this.currentEditingTask.tags = this.currentEditingTask.tags.filter(t => t !== tag);
            this.populateTaskTags(this.currentEditingTask.tags);
        }
    }

    addTaskComment() {
        const commentText = document.getElementById('new-comment').value.trim();
        if (commentText) {
            const activityFeed = document.getElementById('task-activity-feed');
            const newActivity = document.createElement('div');
            newActivity.className = 'activity-item';
            newActivity.innerHTML = `
                <div class="activity-avatar">YU</div>
                <div class="activity-content">
                    <div class="activity-header">
                        <span class="activity-user">You</span>
                        <span class="activity-time">Just now</span>
                    </div>
                    <div class="activity-text">${commentText}</div>
                </div>
            `;
            activityFeed.appendChild(newActivity);
            document.getElementById('new-comment').value = '';
            this.showNotification('Comment added', 'success');
        }
    }

    addSubtask() {
        const subtasksList = document.getElementById('task-subtasks');
        const subtaskTitle = prompt('Enter subtask title:');
        
        if (subtaskTitle) {
            const subtaskElement = document.createElement('div');
            subtaskElement.className = 'subtask-item';
            subtaskElement.innerHTML = `
                <input type="checkbox" onchange="toggleSubtask(this)">
                <span class="subtask-title">${subtaskTitle}</span>
                <button class="action-btn" onclick="removeSubtask(this)" title="Remove">
                    <i class="fas fa-times"></i>
                </button>
            `;
            subtasksList.appendChild(subtaskElement);
        }
    }

    saveTaskChanges() {
        if (!this.currentEditingTask) return;
        
        // Get values from modal
        const updatedTask = {
            ...this.currentEditingTask,
            title: document.getElementById('task-modal-title-input').value,
            description: document.getElementById('task-modal-description').value,
            status: document.getElementById('task-modal-status').value,
            priority: document.getElementById('task-modal-priority').value,
            assignee: document.getElementById('task-modal-assignee').value,
            dueDate: document.getElementById('task-modal-due-date').value,
            projectId: document.getElementById('task-modal-project').value,
            progress: parseInt(document.getElementById('task-modal-progress').value)
        };
        
        // Update task in tasks array
        const taskIndex = this.tasks.findIndex(t => t.id == this.currentEditingTask.id);
        if (taskIndex !== -1) {
            this.tasks[taskIndex] = updatedTask;
        } else {
            // Add new task if it doesn't exist
            this.tasks.push(updatedTask);
        }
        
        this.saveTasks();
        this.closeModal('taskModal');
        this.showNotification('Task updated successfully!', 'success');
        
        // Refresh current view
        this.loadWorkspaceViewData(this.currentWorkspaceView);
    }

    duplicateCurrentTask() {
        if (this.currentEditingTask) {
            const duplicatedTask = {
                ...this.currentEditingTask,
                id: Date.now().toString(),
                title: `${this.currentEditingTask.title} (Copy)`,
                createdAt: new Date().toISOString()
            };
            
            this.tasks.push(duplicatedTask);
            this.saveTasks();
            this.closeModal('taskModal');
            this.showNotification('Task duplicated successfully!', 'success');
            this.loadWorkspaceViewData(this.currentWorkspaceView);
        }
    }

    confirmDeleteTask() {
        if (this.currentEditingTask && confirm('Are you sure you want to delete this task?')) {
            this.tasks = this.tasks.filter(t => t.id != this.currentEditingTask.id);
            this.saveTasks();
            this.closeModal('taskModal');
            this.showNotification('Task deleted successfully!', 'success');
            this.loadWorkspaceViewData(this.currentWorkspaceView);
        }
    }

    createNewTask(event) {
        event.preventDefault();
        
        const taskData = {
            title: document.getElementById('new-task-title').value,
            description: document.getElementById('new-task-description').value,
            assignee: document.getElementById('new-task-assignee').value,
            priority: document.getElementById('new-task-priority').value,
            status: document.getElementById('new-task-status').value,
            dueDate: document.getElementById('new-task-due').value
        };
        
        this.createTask(taskData);
        this.closeModal('createTaskModal');
        
        // Reset form
        document.querySelector('.create-task-form').reset();
    }

    showAttachmentUpload() {
        this.showNotification('File attachment coming soon!', 'info');
    }

    // Navigation helper functions
    navigateToProjects(filter = 'all') {
        this.switchView('projects');
        if (filter !== 'all') {
            this.applyProjectFilter(filter);
        }
        this.showNotification(`Showing ${filter} projects`, 'info');
    }

    navigateToTasks(filter = 'all') {
        this.switchView('kanban');
        if (filter !== 'all') {
            this.applyTaskFilter(filter);
        }
        this.showNotification(`Showing ${filter} tasks`, 'info');
    }

    navigateToTeam() {
        this.switchView('reports');
        this.showNotification('Team overview loaded', 'info');
    }

    applyProjectFilter(filter) {
        const projectCards = document.querySelectorAll('.project-card');
        projectCards.forEach(card => {
            const status = card.getAttribute('data-status');
            if (filter === 'all' || status === filter) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    }

    applyTaskFilter(filter) {
        const taskCards = document.querySelectorAll('.kanban-task');
        taskCards.forEach(card => {
            let show = false;
            if (filter === 'open') {
                show = !card.classList.contains('completed');
            } else if (filter === 'overdue') {
                const dueDateElement = card.querySelector('.task-due');
                if (dueDateElement) {
                    const dueText = dueDateElement.textContent.toLowerCase();
                    show = dueText.includes('overdue') || dueText.includes('today');
                }
            } else {
                show = true;
            }
            
            card.style.display = show ? 'block' : 'none';
        });
    }

    // Bulk operations
    bulkUpdateStatus(status) {
        if (this.selectedTasks.size === 0) return;
        
        this.selectedTasks.forEach(taskId => {
            this.updateTaskStatus(taskId, status);
        });
        
        this.showNotification(`${this.selectedTasks.size} tasks moved to ${this.formatStatus(status)}`, 'success');
        this.clearSelection();
    }

    bulkUpdatePriority(priority) {
        if (this.selectedTasks.size === 0) return;
        
        this.selectedTasks.forEach(taskId => {
            const taskIndex = this.tasks.findIndex(task => task.id == taskId);
            if (taskIndex !== -1) {
                this.tasks[taskIndex].priority = priority;
            }
        });
        
        this.saveTasks();
        this.showNotification(`${this.selectedTasks.size} tasks updated to ${priority} priority`, 'success');
        this.clearSelection();
    }

    bulkDelete() {
        if (this.selectedTasks.size === 0) return;
        
        if (confirm(`Are you sure you want to delete ${this.selectedTasks.size} tasks?`)) {
            this.selectedTasks.forEach(taskId => {
                this.tasks = this.tasks.filter(t => t.id != taskId);
                const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
                if (taskElement) {
                    taskElement.remove();
                }
            });
            
            this.saveTasks();
            this.showNotification(`${this.selectedTasks.size} tasks deleted`, 'success');
            this.clearSelection();
        }
    }

    clearSelection() {
        this.selectedTasks.clear();
        document.querySelectorAll('.task-checkbox').forEach(cb => cb.checked = false);
        document.getElementById('select-all').checked = false;
        this.updateBulkActions();
    }

    // Data persistence methods
    loadProjects() {
        const stored = localStorage.getItem('up_platform_projects');
        if (stored) {
            return JSON.parse(stored);
        }
        
        return [
            {
                id: 'product-launch-q1',
                name: 'Product Launch Q1',
                type: 'product-launch',
                description: 'Launch our new nutrition product line',
                startDate: '2024-02-01',
                endDate: '2024-03-15',
                priority: 'high',
                status: 'active',
                team: ['sarah-miller', 'michael-johnson', 'emily-wilson'],
                progress: 75,
                createdAt: '2024-02-01T00:00:00.000Z'
            },
            {
                id: 'website-redesign',
                name: 'Website Redesign',
                type: 'software',
                description: 'Complete overhaul of company website',
                startDate: '2024-02-15',
                endDate: '2024-04-01',
                priority: 'medium',
                status: 'active',
                team: ['emily-wilson', 'alex-rodriguez'],
                progress: 45,
                createdAt: '2024-02-15T00:00:00.000Z'
            }
        ];
    }

    loadTasks() {
        const stored = localStorage.getItem('up_platform_tasks');
        if (stored) {
            return JSON.parse(stored);
        }
        
        return [
            {
                id: '1',
                title: 'Market Research Analysis',
                description: 'Conduct comprehensive market analysis',
                projectId: 'product-launch-q1',
                assignee: 'sarah-miller',
                status: 'done',
                priority: 'high',
                dueDate: '2024-03-20',
                createdAt: '2024-02-01T00:00:00.000Z'
            },
            {
                id: '2',
                title: 'Packaging Design',
                description: 'Finalize product packaging design',
                projectId: 'product-launch-q1',
                assignee: 'michael-johnson',
                status: 'todo',
                priority: 'high',
                dueDate: '2024-03-15',
                createdAt: '2024-02-05T00:00:00.000Z'
            },
            {
                id: '3',
                title: 'Marketing Campaign',
                description: 'Develop comprehensive marketing strategy',
                projectId: 'product-launch-q1',
                assignee: 'sarah-miller',
                status: 'in-progress',
                priority: 'high',
                dueDate: '2024-03-18',
                createdAt: '2024-02-10T00:00:00.000Z'
            }
        ];
    }

    loadTeamMembers() {
        const stored = localStorage.getItem('up_platform_team_members');
        if (stored) {
            return JSON.parse(stored);
        }
        
        return [
            { id: 'sarah-miller', name: 'Sarah Miller', role: 'Project Lead', email: 'sarah@unityprovisions.com' },
            { id: 'michael-johnson', name: 'Michael Johnson', role: 'Program Manager', email: 'michael@unityprovisions.com' },
            { id: 'emily-wilson', name: 'Emily Wilson', role: 'Marketing Coordinator', email: 'emily@unityprovisions.com' },
            { id: 'alex-rodriguez', name: 'Alex Rodriguez', role: 'Developer', email: 'alex@unityprovisions.com' }
        ];
    }

    saveProjects() {
        localStorage.setItem('up_platform_projects', JSON.stringify(this.projects));
    }

    saveTasks() {
        localStorage.setItem('up_platform_tasks', JSON.stringify(this.tasks));
    }

    saveTeamMembers() {
        localStorage.setItem('up_platform_team_members', JSON.stringify(this.teamMembers));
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
        }, 3000);
    }

    closeModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) {
            modal.style.display = 'none';
        }
    }
}

// Global functions for HTML onclick handlers
function switchView(viewName) {
    window.pmSystem.switchView(viewName);
}

function openProjectWorkspace(projectId, projectName) {
    window.pmSystem.openProjectWorkspace(projectId, projectName);
}

function navigateToProjects(filter) {
    window.pmSystem.navigateToProjects(filter);
}

function navigateToTasks(filter) {
    window.pmSystem.navigateToTasks(filter);
}

function navigateToTeam() {
    window.pmSystem.navigateToTeam();
}

function showCreateProjectModal() {
    document.getElementById('createProjectModal').style.display = 'block';
}

function showProjectSettingsModal() {
    window.pmSystem.showNotification('Project settings coming soon!', 'info');
}

function showCreateTaskModal(status = null) {
    if (status) {
        document.getElementById('new-task-status').value = status;
    }
    document.getElementById('createTaskModal').style.display = 'block';
}

function showAddTaskModal() {
    document.getElementById('createTaskModal').style.display = 'block';
}

function showAddEventModal() {
    window.pmSystem.showNotification('Add event modal coming soon!', 'info');
}

function closeModal(modalId) {
    window.pmSystem.closeModal(modalId);
}

function previousMonth() {
    window.pmSystem.previousMonth();
}

function nextMonth() {
    window.pmSystem.nextMonth();
}

function editTask(taskId) {
    window.pmSystem.editTask(taskId);
}

function duplicateTask(taskId) {
    window.pmSystem.duplicateTask(taskId);
}

function deleteTask(taskId) {
    window.pmSystem.deleteTask(taskId);
}

function toggleSelectAll() {
    const selectAllCheckbox = document.getElementById('select-all');
    window.pmSystem.toggleSelectAll(selectAllCheckbox.checked);
}

function clearSelection() {
    window.pmSystem.clearSelection();
}

function bulkUpdateStatus(status) {
    window.pmSystem.bulkUpdateStatus(status);
}

function bulkUpdatePriority(priority) {
    window.pmSystem.bulkUpdatePriority(priority);
}

function bulkDelete() {
    window.pmSystem.bulkDelete();
}

function selectPage(pageId) {
    window.pmSystem.selectPage(pageId);
}

function toggleFolder(folderId) {
    window.pmSystem.toggleFolder(folderId);
}

function toggleTaskChildren(taskId) {
    window.pmSystem.toggleTaskChildren(taskId);
}

function addTimelineTask() {
    window.pmSystem.showNotification('Add timeline task coming soon!', 'info');
}

function toggleSortDropdown() {
    const menu = document.getElementById('sort-menu');
    if (menu) {
        menu.classList.toggle('show');
    }
}

function toggleTemplateDropdown() {
    const menu = document.getElementById('template-menu');
    if (menu) {
        menu.classList.toggle('show');
    }
}

function createFromTemplate(templateType) {
    window.pmSystem.showNotification(`Creating page from ${templateType} template...`, 'info');
    toggleTemplateDropdown();
}

function createNewPage() {
    window.pmSystem.showNotification('Create new page coming soon!', 'info');
}

function exportPage() {
    window.pmSystem.showNotification('Export page coming soon!', 'info');
}

function sharePage() {
    window.pmSystem.showNotification('Share page coming soon!', 'info');
}

function editPage() {
    window.pmSystem.showNotification('Edit page coming soon!', 'info');
}

function addTaskTag() {
    window.pmSystem.addTaskTag();
}

function removeTaskTag(tag) {
    window.pmSystem.removeTaskTag(tag);
}

function addTaskComment() {
    window.pmSystem.addTaskComment();
}

function addSubtask() {
    window.pmSystem.addSubtask();
}

function saveTaskChanges() {
    window.pmSystem.saveTaskChanges();
}

function duplicateCurrentTask() {
    window.pmSystem.duplicateCurrentTask();
}

function confirmDeleteTask() {
    window.pmSystem.confirmDeleteTask();
}

function createNewTask(event) {
    window.pmSystem.createNewTask(event);
}

function showAttachmentUpload() {
    window.pmSystem.showAttachmentUpload();
}

function toggleSubtask(checkbox) {
    const subtaskItem = checkbox.closest('.subtask-item');
    if (checkbox.checked) {
        subtaskItem.classList.add('completed');
    } else {
        subtaskItem.classList.remove('completed');
    }
}

function removeSubtask(button) {
    const subtaskItem = button.closest('.subtask-item');
    subtaskItem.remove();
}

// Task completion handler
document.addEventListener('change', (e) => {
    if (e.target.type === 'checkbox' && e.target.closest('.task-item')) {
        const taskItem = e.target.closest('.task-item');
        if (e.target.checked) {
            taskItem.classList.add('completed');
            window.pmSystem.showNotification('Task completed!', 'success');
        } else {
            taskItem.classList.remove('completed');
        }
    }
});

// Search functionality
document.addEventListener('input', (e) => {
    if (e.target.classList.contains('search-input')) {
        const searchTerm = e.target.value.toLowerCase();
        const projectCards = document.querySelectorAll('.project-card');
        
        projectCards.forEach(card => {
            const title = card.querySelector('h4').textContent.toLowerCase();
            const description = card.querySelector('.project-description').textContent.toLowerCase();
            
            if (title.includes(searchTerm) || description.includes(searchTerm)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    }
});

// Filter functionality
document.addEventListener('change', (e) => {
    if (e.target.classList.contains('filter-select')) {
        const filterValue = e.target.value;
        const projectCards = document.querySelectorAll('.project-card');
        
        projectCards.forEach(card => {
            if (filterValue === 'all') {
                card.style.display = 'block';
            } else {
                const status = card.getAttribute('data-status');
                if (status === filterValue) {
                    card.style.display = 'block';
                } else {
                    card.style.display = 'none';
                }
            }
        });
    }
});

// Close dropdowns when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.sort-dropdown')) {
        const sortMenu = document.getElementById('sort-menu');
        if (sortMenu) {
            sortMenu.classList.remove('show');
        }
    }
    
    if (!e.target.closest('.template-dropdown')) {
        const templateMenu = document.getElementById('template-menu');
        if (templateMenu) {
            templateMenu.classList.remove('show');
        }
    }
});

// Initialize the PM system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.pmSystem = new ProjectManagementSystem();
    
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
    
    console.log('Project Management system initialized!');
});