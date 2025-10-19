// HR Management JavaScript
class HRManagement {
    constructor() {
        this.employees = [
            {
                id: 1,
                firstName: 'John',
                lastName: 'Doe',
                role: 'director',
                department: 'Leadership',
                email: 'john.doe@unityprovisions.com',
                phone: '+1 (555) 123-4567'
            },
            {
                id: 2,
                firstName: 'Sarah',
                lastName: 'Miller',
                role: 'director',
                department: 'Operations',
                email: 'sarah.miller@unityprovisions.com',
                phone: '+1 (555) 234-5678'
            }
        ];
        
        this.volunteers = [
            {
                id: 1,
                firstName: 'Maria',
                lastName: 'Chen',
                role: 'Food Distribution',
                hours: 24,
                email: 'maria.chen@email.com',
                status: 'active'
            },
            {
                id: 2,
                firstName: 'Tom',
                lastName: 'Harris',
                role: 'Community Outreach',
                hours: 16,
                email: 'tom.harris@email.com',
                status: 'active'
            }
        ];
        
        this.init();
    }

    init() {
        this.setupTabs();
        this.setupSearch();
        this.setupModals();
        this.updateVolunteerStats();
    }

    setupTabs() {
        const tabBtns = document.querySelectorAll('.tab-btn');
        const tabContents = document.querySelectorAll('.tab-content');

        tabBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const tabId = btn.getAttribute('data-tab');
                
                // Remove active class from all tabs and contents
                tabBtns.forEach(b => b.classList.remove('active'));
                tabContents.forEach(c => c.classList.remove('active'));
                
                // Add active class to clicked tab and corresponding content
                btn.classList.add('active');
                document.getElementById(tabId).classList.add('active');
            });
        });
    }

    setupSearch() {
        const searchInput = document.getElementById('employee-search');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filterEmployees(e.target.value);
            });
        }
    }

    filterEmployees(searchTerm) {
        const employeeCards = document.querySelectorAll('.employee-card');
        const term = searchTerm.toLowerCase();

        employeeCards.forEach(card => {
            const name = card.querySelector('h4').textContent.toLowerCase();
            const role = card.querySelector('.role').textContent.toLowerCase();
            const department = card.querySelector('.department').textContent.toLowerCase();
            
            if (name.includes(term) || role.includes(term) || department.includes(term)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    }

    setupModals() {
        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.style.display = 'none';
            }
        });

        // Setup form submission
        const employeeForm = document.querySelector('.employee-form');
        if (employeeForm) {
            employeeForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addEmployee();
            });
        }
    }

    addEmployee() {
        const form = document.querySelector('.employee-form');
        const formData = new FormData(form);
        
        const employee = {
            id: this.employees.length + 1,
            firstName: document.getElementById('firstName').value,
            lastName: document.getElementById('lastName').value,
            role: document.getElementById('role').value,
            department: document.getElementById('department').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value
        };

        this.employees.push(employee);
        this.renderEmployeeCard(employee);
        this.closeModal('addEmployeeModal');
        form.reset();
        
        this.showNotification('Employee added successfully!', 'success');
    }

    renderEmployeeCard(employee) {
        const employeeGrid = document.querySelector('.employee-grid');
        const initials = employee.firstName.charAt(0) + employee.lastName.charAt(0);
        
        const cardHTML = `
            <div class="employee-card" data-role="${employee.role}">
                <div class="employee-avatar">${initials}</div>
                <div class="employee-info">
                    <h4>${employee.firstName} ${employee.lastName}</h4>
                    <p class="role">${this.formatRole(employee.role)}</p>
                    <p class="department">${employee.department}</p>
                    <p class="email">${employee.email}</p>
                    <p class="phone">${employee.phone}</p>
                    <div class="employee-actions">
                        <button class="btn-secondary" onclick="hrSystem.editEmployee(${employee.id})">Edit</button>
                        <button class="btn-primary" onclick="hrSystem.viewEmployee(${employee.id})">View Profile</button>
                    </div>
                </div>
            </div>
        `;
        
        employeeGrid.insertAdjacentHTML('beforeend', cardHTML);
    }

    formatRole(role) {
        const roleMap = {
            'director': 'Director',
            'manager': 'Manager',
            'staff': 'Staff Member'
        };
        return roleMap[role] || role;
    }

    editEmployee(id) {
        console.log('Edit employee:', id);
        this.showNotification('Edit functionality coming soon!', 'info');
    }

    viewEmployee(id) {
        console.log('View employee:', id);
        this.showNotification('Profile view coming soon!', 'info');
    }

    updateVolunteerStats() {
        const activeVolunteers = this.volunteers.filter(v => v.status === 'active').length;
        const totalHours = this.volunteers.reduce((sum, v) => sum + v.hours, 0);
        const newThisMonth = Math.floor(Math.random() * 15) + 5; // Simulated data

        // Update stat cards
        const statCards = document.querySelectorAll('.stat-card .stat-number');
        if (statCards[0]) statCards[0].textContent = activeVolunteers;
        if (statCards[1]) statCards[1].textContent = newThisMonth;
        if (statCards[2]) statCards[2].textContent = totalHours;
    }

    showNotification(message, type = 'info') {
        // Simple notification system
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#10b981' : '#3b82f6'};
            color: white;
            padding: 1rem 1.5rem;
            border-radius: 0.5rem;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
            z-index: 1001;
            animation: slideIn 0.3s ease-out;
        `;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => {
                document.body.removeChild(notification);
            }, 300);
        }, 3000);
    }
}

// Modal functions
function showAddEmployeeModal() {
    document.getElementById('addEmployeeModal').style.display = 'block';
}

function showAddVolunteerModal() {
    console.log('Add volunteer modal - coming soon!');
    hrSystem.showNotification('Add volunteer functionality coming soon!', 'info');
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Initialize HR system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.hrSystem = new HRManagement();
    
    // Add notification styles to head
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
    
    console.log('HR Management system initialized!');
});