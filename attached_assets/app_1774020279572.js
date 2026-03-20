// App State
let currentUser = null;
let tasks = [];
let campaigns = [];
let contents = [];
let documents = [];
let activities = [];
let loginHistory = [];

// DOM Elements
const loginPage = document.getElementById('login-page');
const registerPage = document.getElementById('register-page');
const appContainer = document.getElementById('app');
const userNav = document.getElementById('user-name');
const userEmailNav = document.getElementById('user-email');
const pageTitle = document.getElementById('page-title');

// Page Elements
const dashboardPage = document.getElementById('dashboard-page');
const tasksPage = document.getElementById('tasks-page');
const campaignsPage = document.getElementById('campaigns-page');
const analyticsPage = document.getElementById('analytics-page');
const kpiPage = document.getElementById('kpi-page');
const calendarPage = document.getElementById('calendar-page');
const knowledgePage = document.getElementById('knowledge-page');

// Dashboard Elements
const totalTasksEl = document.getElementById('total-tasks');
const inProgressTasksEl = document.getElementById('in-progress-tasks');
const overdueTasksEl = document.getElementById('overdue-tasks');
const completionRateEl = document.getElementById('completion-rate');
const activityListEl = document.getElementById('activity-list');

// Task Management Elements
const todoListEl = document.getElementById('todo-list');
const inprogressListEl = document.getElementById('inprogress-list');
const reviewListEl = document.getElementById('review-list');
const doneListEl = document.getElementById('done-list');
const todoCountEl = document.getElementById('todo-count');
const inprogressCountEl = document.getElementById('inprogress-count');
const reviewCountEl = document.getElementById('review-count');
const doneCountEl = document.getElementById('done-count');

// Campaign Elements
const campaignsGridEl = document.getElementById('campaigns-grid');

// Calendar Elements
let calendar = null;

// Document Elements
const categoriesListEl = document.getElementById('categories-list');
const documentsGridEl = document.getElementById('documents-grid');
const docSearchEl = document.getElementById('doc-search');

// Modal Elements
const taskModal = document.getElementById('task-modal');
const campaignModal = document.getElementById('campaign-modal');
const contentModal = document.getElementById('content-modal');
const documentModal = document.getElementById('document-modal');

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    initAuth();
    initNavigation();
    initModals();
    initCalendar();
    initKnowledgeHub();
    
    // Set up event listeners
    setupEventListeners();
    
    // Load initial data
    loadData();
    
    // Set up scroll functionality
    setupScrollFunctionality();
    
    // Load login history
    loadLoginHistory();
    
    // Initialize new features
    initDarkMode();
    initNotifications();
    initUserAvatar();
    initSmoothAnimations();
});

// Scroll Functionality
function setupScrollFunctionality() {
    // Scroll indicator click handler
    const scrollIndicator = document.querySelector('.scroll-indicator');
    if (scrollIndicator) {
        scrollIndicator.addEventListener('click', () => {
            const featuresSection = document.querySelector('.features-section');
            if (featuresSection) {
                featuresSection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    }
    
    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}

// Login History Management
function loadLoginHistory() {
    const savedHistory = localStorage.getItem('loginHistory');
    if (savedHistory) {
        loginHistory = JSON.parse(savedHistory);
    } else {
        // Create some mock login history
        loginHistory = [
            {
                id: generateId(),
                name: 'demo@example.com',
                action: 'logged in',
                time: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
                ip: '192.168.1.100'
            },
            {
                id: generateId(),
                name: 'demo@example.com',
                action: 'logged in',
                time: new Date(Date.now() - 172800000).toISOString(), // 2 days ago
                ip: '192.168.1.100'
            },
            {
                id: generateId(),
                name: 'demo@example.com',
                action: 'logged in',
                time: new Date(Date.now() - 259200000).toISOString(), // 3 days ago
                ip: '192.168.1.100'
            }
        ];
        saveLoginHistory();
    }
}

function saveLoginHistory() {
    localStorage.setItem('loginHistory', JSON.stringify(loginHistory));
}

function addLoginHistory(name, action = 'logged in') {
    const historyEntry = {
        id: generateId(),
        name: name,
        action: action,
        time: new Date().toISOString(),
        ip: '192.168.1.100' // Mock IP for demo
    };
    
    loginHistory.unshift(historyEntry);
    
    // Keep only last 20 entries
    if (loginHistory.length > 20) {
        loginHistory = loginHistory.slice(0, 20);
    }
    
    saveLoginHistory();
}

// Enhanced Login Handler with History Tracking
function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    // Simple validation
    if (email && password) {
        currentUser = {
            id: generateId(),
            name: email.split('@')[0],
            email: email
        };
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        // Add to login history
        addLoginHistory(email, 'logged in');
        
        showApp();
        addActivity('logged in');
    }
}

// Enhanced Register Handler with History Tracking
function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm').value;

    if (password !== confirmPassword) {
        alert('Passwords do not match');
        return;
    }

    currentUser = {
        id: generateId(),
        name: name,
        email: email
    };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    
    // Add to login history
    addLoginHistory(email, 'registered account');
    
    showApp();
    addActivity('registered account');
}

// Authentication
function initAuth() {
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showApp();
    } else {
        showLogin();
        setupDemoAccounts();
    }
}

function setupDemoAccounts() {
    // Auto-fill demo credentials
    const emailInput = document.getElementById('login-email');
    const passwordInput = document.getElementById('login-password');
    
    if (emailInput && passwordInput) {
        emailInput.value = 'demo@example.com';
        passwordInput.value = 'demo123';
        
        // Add click event to clear demo credentials if user wants to enter their own
        emailInput.addEventListener('click', () => {
            if (emailInput.value === 'demo@example.com') {
                emailInput.value = '';
            }
        });
        
        passwordInput.addEventListener('click', () => {
            if (passwordInput.value === 'demo123') {
                passwordInput.value = '';
            }
        });
    }
}

function showLogin() {
    loginPage.style.display = 'flex';
    registerPage.style.display = 'none';
    appContainer.style.display = 'none';
}

function showRegister() {
    loginPage.style.display = 'none';
    registerPage.style.display = 'flex';
    appContainer.style.display = 'none';
}

function showApp() {
    loginPage.style.display = 'none';
    registerPage.style.display = 'none';
    appContainer.style.display = 'flex';
    updateUserNav();
    renderDashboard();
}

function updateUserNav() {
    if (currentUser) {
        userNav.textContent = currentUser.name;
        userEmailNav.textContent = currentUser.email;
    }
}

// Navigation
function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active class from all items
            navItems.forEach(nav => nav.classList.remove('active'));
            
            // Add active class to clicked item
            item.classList.add('active');
            
            // Show corresponding page
            const page = item.getAttribute('data-page');
            showPage(page);
        });
    });
}

function showPage(pageName) {
    // Hide all pages
    const pages = document.querySelectorAll('.page-content');
    pages.forEach(page => page.classList.remove('active'));
    
    // Show selected page
    const selectedPage = document.getElementById(`${pageName}-page`);
    if (selectedPage) {
        selectedPage.classList.add('active');
        pageTitle.textContent = selectedPage.querySelector('h2')?.textContent || selectedPage.querySelector('h1')?.textContent || pageName;
    }
    
    // Special rendering for some pages
    if (pageName === 'tasks') renderKanban();
    if (pageName === 'campaigns') renderCampaigns();
    if (pageName === 'analytics') renderAnalytics();
    if (pageName === 'kpi') renderKPI();
    if (pageName === 'calendar') renderCalendar();
    if (pageName === 'knowledge') renderDocuments();
}

// Modals
function initModals() {
    // Close modals
    document.querySelectorAll('.modal-close').forEach(btn => {
        btn.addEventListener('click', () => {
            closeAllModals();
        });
    });

    // Close modals when clicking outside
    document.querySelectorAll('.modal-overlay').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeAllModals();
            }
        });
    });

    // Task Modal Events
    document.getElementById('add-task-btn').addEventListener('click', () => openTaskModal());
    document.getElementById('create-task-btn').addEventListener('click', () => openTaskModal());
    document.getElementById('close-task-modal-btn').addEventListener('click', closeAllModals);
    document.getElementById('save-task-btn').addEventListener('click', saveTask);

    // Campaign Modal Events
    document.getElementById('add-campaign-btn').addEventListener('click', () => openCampaignModal());
    document.getElementById('new-campaign-btn').addEventListener('click', () => openCampaignModal());
    document.getElementById('close-campaign-modal-btn').addEventListener('click', closeAllModals);
    document.getElementById('save-campaign-btn').addEventListener('click', saveCampaign);

    // Content Modal Events
    document.getElementById('add-content-btn').addEventListener('click', () => openContentModal());
    document.getElementById('close-content-modal-btn').addEventListener('click', closeAllModals);
    document.getElementById('save-content-btn').addEventListener('click', saveContent);

    // Document Modal Events
    document.getElementById('save-document-btn').addEventListener('click', saveDocument);
    document.getElementById('close-document-modal-btn').addEventListener('click', closeAllModals);
}

function openTaskModal(task = null) {
    const modalTitle = document.getElementById('task-modal-title');
    const taskId = document.getElementById('task-id');
    const taskTitle = document.getElementById('task-title');
    const taskDescription = document.getElementById('task-description');
    const taskAssignee = document.getElementById('task-assignee');
    const taskPriority = document.getElementById('task-priority');
    const taskDeadline = document.getElementById('task-deadline');
    const taskCampaign = document.getElementById('task-campaign');

    if (task) {
        modalTitle.textContent = 'Edit Task';
        taskId.value = task.id;
        taskTitle.value = task.title;
        taskDescription.value = task.description;
        taskAssignee.value = task.assignee;
        taskPriority.value = task.priority;
        taskDeadline.value = task.deadline;
        taskCampaign.value = task.campaignId || '';
    } else {
        modalTitle.textContent = 'Add New Task';
        taskId.value = '';
        taskTitle.value = '';
        taskDescription.value = '';
        taskAssignee.value = '';
        taskPriority.value = 'medium';
        taskDeadline.value = '';
        taskCampaign.value = '';
    }

    populateCampaignSelect();
    taskModal.classList.add('active');
}

function openCampaignModal(campaign = null) {
    const modalTitle = document.getElementById('campaign-modal-title');
    const campaignId = document.getElementById('campaign-id');
    const campaignName = document.getElementById('campaign-name');
    const campaignDescription = document.getElementById('campaign-description');
    const campaignStatus = document.getElementById('campaign-status');
    const campaignTeam = document.getElementById('campaign-team');

    if (campaign) {
        modalTitle.textContent = 'Edit Campaign';
        campaignId.value = campaign.id;
        campaignName.value = campaign.name;
        campaignDescription.value = campaign.description;
        campaignStatus.value = campaign.status;
        campaignTeam.value = campaign.team;
    } else {
        modalTitle.textContent = 'New Campaign';
        campaignId.value = '';
        campaignName.value = '';
        campaignDescription.value = '';
        campaignStatus.value = 'active';
        campaignTeam.value = '';
    }

    campaignModal.classList.add('active');
}

function openContentModal() {
    const contentDate = document.getElementById('content-date');
    contentDate.value = new Date().toISOString().slice(0, 16);
    contentModal.classList.add('active');
}

function closeAllModals() {
    taskModal.classList.remove('active');
    campaignModal.classList.remove('active');
    contentModal.classList.remove('active');
    documentModal.classList.remove('active');
}

// Calendar
function initCalendar() {
    if (typeof FullCalendar !== 'undefined') {
        const calendarEl = document.getElementById('calendar');
        calendar = new FullCalendar.Calendar(calendarEl, {
            initialView: 'dayGridMonth',
            headerToolbar: {
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,timeGridDay'
            },
            events: [],
            dateClick: function(info) {
                const contentDate = document.getElementById('content-date');
                contentDate.value = info.dateStr + 'T10:00';
                openContentModal();
            },
            eventClick: function(info) {
                // Handle event click
                alert('Content: ' + info.event.title);
            }
        });
    }
}

function renderCalendar() {
    if (calendar) {
        calendar.render();
        updateCalendarEvents();
    }
}

function updateCalendarEvents() {
    if (calendar) {
        calendar.removeAllEvents();
        contents.forEach(content => {
            calendar.addEvent({
                title: content.title,
                start: content.date,
                backgroundColor: getContentColor(content.platform),
                borderColor: getContentColor(content.platform)
            });
        });
    }
}

function getContentColor(platform) {
    const colors = {
        facebook: '#1877F2',
        instagram: '#E4405F',
        twitter: '#1DA1F2',
        linkedin: '#0077B5',
        tiktok: '#000000',
        youtube: '#FF0000'
    };
    return colors[platform] || '#667eea';
}

// Knowledge Hub
function initKnowledgeHub() {
    // Category filter
    categoriesListEl.addEventListener('click', (e) => {
        if (e.target.classList.contains('category-item')) {
            document.querySelectorAll('.category-item').forEach(item => item.classList.remove('active'));
            e.target.classList.add('active');
            const category = e.target.getAttribute('data-category');
            renderDocuments(category);
        }
    });

    // Document search
    docSearchEl.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const activeCategory = document.querySelector('.category-item.active').getAttribute('data-category');
        renderDocuments(activeCategory, searchTerm);
    });
}

function renderDocuments(category = 'all', searchTerm = '') {
    documentsGridEl.innerHTML = '';
    
    let filteredDocs = documents;
    
    if (category !== 'all') {
        filteredDocs = filteredDocs.filter(doc => doc.category === category);
    }
    
    if (searchTerm) {
        filteredDocs = filteredDocs.filter(doc => 
            doc.title.toLowerCase().includes(searchTerm) ||
            doc.description.toLowerCase().includes(searchTerm)
        );
    }

    if (filteredDocs.length === 0) {
        documentsGridEl.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-secondary);">No documents found</p>';
        return;
    }

    filteredDocs.forEach(doc => {
        const docCard = document.createElement('div');
        docCard.className = 'document-card';
        docCard.innerHTML = `
            <div class="document-header">
                <h3 class="document-title">${doc.title}</h3>
                <span class="document-category">${doc.category}</span>
            </div>
            <div class="document-body">
                <div class="document-meta">
                    <span>Uploaded: ${formatDate(doc.date)}</span>
                    <span>Type: ${doc.type}</span>
                </div>
                <div class="document-actions">
                    <button class="btn-primary" onclick="viewDocument('${doc.id}')">
                        <i class="fas fa-eye"></i> View
                    </button>
                    <button class="btn-secondary" onclick="downloadDocument('${doc.id}')">
                        <i class="fas fa-download"></i> Download
                    </button>
                </div>
            </div>
        `;
        documentsGridEl.appendChild(docCard);
    });
}

// Data Management
function loadData() {
    // Load from localStorage
    const savedTasks = localStorage.getItem('tasks');
    const savedCampaigns = localStorage.getItem('campaigns');
    const savedContents = localStorage.getItem('contents');
    const savedDocuments = localStorage.getItem('documents');
    const savedActivities = localStorage.getItem('activities');

    if (savedTasks) tasks = JSON.parse(savedTasks);
    if (savedCampaigns) campaigns = JSON.parse(savedCampaigns);
    if (savedContents) contents = JSON.parse(savedContents);
    if (savedDocuments) documents = JSON.parse(savedDocuments);
    if (savedActivities) activities = JSON.parse(savedActivities);

    // If no data, create mock data
    if (tasks.length === 0) createMockData();
}

function saveData() {
    localStorage.setItem('tasks', JSON.stringify(tasks));
    localStorage.setItem('campaigns', JSON.stringify(campaigns));
    localStorage.setItem('contents', JSON.stringify(contents));
    localStorage.setItem('documents', JSON.stringify(documents));
    localStorage.setItem('activities', JSON.stringify(activities));
}

function createMockData() {
    // Mock Campaigns
    campaigns = [
        {
            id: generateId(),
            name: 'Q1 Marketing Campaign',
            description: 'Launch campaign for Q1 product releases',
            status: 'active',
            team: 'John Doe, Jane Smith, Bob Wilson',
            progress: 65,
            createdAt: new Date().toISOString()
        },
        {
            id: generateId(),
            name: 'Social Media Strategy',
            description: 'Improve social media presence and engagement',
            status: 'planning',
            team: 'Alice Johnson, Mike Brown',
            progress: 25,
            createdAt: new Date().toISOString()
        }
    ];

// Mock Tasks
    tasks = [
        {
            id: generateId(),
            title: 'Design landing page',
            description: 'Create responsive landing page for new product',
            assignee: 'John Doe',
            priority: 'high',
            status: 'todo',
            deadline: '2024-02-15',
            campaignId: campaigns[0].id,
            createdAt: new Date().toISOString(),
            progress: 0,
            estimatedHours: 16,
            actualHours: 0,
            tags: ['design', 'frontend'],
            dependencies: [],
            comments: []
        },
        {
            id: generateId(),
            title: 'Write blog post',
            description: 'Write technical blog post about new features',
            assignee: 'Jane Smith',
            priority: 'medium',
            status: 'inprogress',
            deadline: '2024-02-10',
            campaignId: campaigns[0].id,
            createdAt: new Date().toISOString(),
            progress: 60,
            estimatedHours: 8,
            actualHours: 5,
            tags: ['content', 'seo'],
            dependencies: ['design-landing-page'],
            comments: [
                { id: generateId(), author: 'Jane Smith', text: 'Draft completed, needs review', time: new Date().toISOString() }
            ]
        },
        {
            id: generateId(),
            title: 'Social media graphics',
            description: 'Create graphics for social media campaign',
            assignee: 'Bob Wilson',
            priority: 'medium',
            status: 'review',
            deadline: '2024-02-12',
            campaignId: campaigns[1].id,
            createdAt: new Date().toISOString(),
            progress: 85,
            estimatedHours: 12,
            actualHours: 10,
            tags: ['design', 'social'],
            dependencies: ['write-blog-post'],
            comments: [
                { id: generateId(), author: 'Bob Wilson', text: 'Graphics ready for approval', time: new Date().toISOString() }
            ]
        },
        {
            id: generateId(),
            title: 'Email newsletter',
            description: 'Design and send monthly newsletter',
            assignee: 'Alice Johnson',
            priority: 'low',
            status: 'done',
            deadline: '2024-02-08',
            campaignId: campaigns[1].id,
            createdAt: new Date().toISOString(),
            progress: 100,
            estimatedHours: 6,
            actualHours: 6,
            tags: ['email', 'marketing'],
            dependencies: [],
            comments: [
                { id: generateId(), author: 'Alice Johnson', text: 'Newsletter sent to 5000 subscribers', time: new Date().toISOString() }
            ]
        },
        {
            id: generateId(),
            title: 'SEO optimization',
            description: 'Optimize website for better search engine ranking',
            assignee: 'Mike Brown',
            priority: 'high',
            status: 'todo',
            deadline: '2024-02-20',
            campaignId: campaigns[0].id,
            createdAt: new Date().toISOString(),
            progress: 0,
            estimatedHours: 20,
            actualHours: 0,
            tags: ['seo', 'technical'],
            dependencies: ['design-landing-page'],
            comments: []
        },
        {
            id: generateId(),
            title: 'Analytics setup',
            description: 'Set up Google Analytics and tracking',
            assignee: 'Sarah Davis',
            priority: 'medium',
            status: 'inprogress',
            deadline: '2024-02-18',
            campaignId: campaigns[1].id,
            createdAt: new Date().toISOString(),
            progress: 40,
            estimatedHours: 10,
            actualHours: 4,
            tags: ['analytics', 'tracking'],
            dependencies: [],
            comments: [
                { id: generateId(), author: 'Sarah Davis', text: 'GA4 setup completed, working on custom events', time: new Date().toISOString() }
            ]
        }
    ];

    // Mock Content
    contents = [
        {
            id: generateId(),
            title: 'New Product Launch',
            platform: 'facebook',
            date: '2024-02-15T10:00:00',
            description: 'Announcing our new product launch'
        },
        {
            id: generateId(),
            title: 'Behind the Scenes',
            platform: 'instagram',
            date: '2024-02-16T14:00:00',
            description: 'A look at our development process'
        },
        {
            id: generateId(),
            title: 'Industry Insights',
            platform: 'linkedin',
            date: '2024-02-17T09:00:00',
            description: 'Thoughts on current industry trends'
        }
    ];

    // Mock Documents
    documents = [
        {
            id: generateId(),
            title: 'Brand Guidelines',
            category: 'guidelines',
            type: 'PDF',
            date: new Date().toISOString(),
            content: 'Brand guidelines content...'
        },
        {
            id: generateId(),
            title: 'Campaign Assets',
            category: 'assets',
            type: 'ZIP',
            date: new Date().toISOString(),
            content: 'Campaign assets...'
        },
        {
            id: generateId(),
            title: 'Project Template',
            category: 'templates',
            type: 'DOCX',
            date: new Date().toISOString(),
            content: 'Project template...'
        }
    ];

    // Mock Activities
    activities = [
        {
            id: generateId(),
            action: 'created',
            subject: 'Design landing page task',
            time: new Date().toISOString()
        },
        {
            id: generateId(),
            action: 'updated',
            subject: 'Q1 Marketing Campaign',
            time: new Date().toISOString()
        },
        {
            id: generateId(),
            action: 'completed',
            subject: 'Email newsletter task',
            time: new Date().toISOString()
        }
    ];

    saveData();
}

// Event Listeners
function setupEventListeners() {
    // Login/Register
    document.getElementById('login-form').addEventListener('submit', handleLogin);
    document.getElementById('register-form').addEventListener('submit', handleRegister);
    document.getElementById('show-register').addEventListener('click', (e) => {
        e.preventDefault();
        showRegister();
    });
    document.getElementById('show-login').addEventListener('click', (e) => {
        e.preventDefault();
        showLogin();
    });
    document.getElementById('logout-btn').addEventListener('click', handleLogout);

    // Task Management
    todoListEl.addEventListener('dragover', handleDragOver);
    inprogressListEl.addEventListener('dragover', handleDragOver);
    reviewListEl.addEventListener('dragover', handleDragOver);
    doneListEl.addEventListener('dragover', handleDragOver);

    todoListEl.addEventListener('drop', (e) => handleDrop(e, 'todo'));
    inprogressListEl.addEventListener('drop', (e) => handleDrop(e, 'inprogress'));
    reviewListEl.addEventListener('drop', (e) => handleDrop(e, 'review'));
    doneListEl.addEventListener('drop', (e) => handleDrop(e, 'done'));

    // Document upload
    document.getElementById('document-file').addEventListener('change', handleFileUpload);
}

// Login/Register Handlers
function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    // Simple validation
    if (email && password) {
        currentUser = {
            id: generateId(),
            name: email.split('@')[0],
            email: email
        };
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        showApp();
        addActivity('logged in');
    }
}

function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('register-name').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const confirmPassword = document.getElementById('register-confirm').value;

    if (password !== confirmPassword) {
        alert('Passwords do not match');
        return;
    }

    currentUser = {
        id: generateId(),
        name: name,
        email: email
    };
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
    showApp();
    addActivity('registered account');
}

function handleLogout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    showLogin();
}

// Task Management
function renderKanban() {
    // Clear existing tasks
    todoListEl.innerHTML = '';
    inprogressListEl.innerHTML = '';
    reviewListEl.innerHTML = '';
    doneListEl.innerHTML = '';

    // Filter tasks by status
    const todoTasks = tasks.filter(task => task.status === 'todo');
    const inprogressTasks = tasks.filter(task => task.status === 'inprogress');
    const reviewTasks = tasks.filter(task => task.status === 'review');
    const doneTasks = tasks.filter(task => task.status === 'done');

    // Update counts
    todoCountEl.textContent = todoTasks.length;
    inprogressCountEl.textContent = inprogressTasks.length;
    reviewCountEl.textContent = reviewTasks.length;
    doneCountEl.textContent = doneTasks.length;

    // Render tasks
    todoTasks.forEach(task => todoListEl.appendChild(createTaskCard(task)));
    inprogressTasks.forEach(task => inprogressListEl.appendChild(createTaskCard(task)));
    reviewTasks.forEach(task => reviewListEl.appendChild(createTaskCard(task)));
    doneTasks.forEach(task => doneListEl.appendChild(createTaskCard(task)));
}

function createTaskCard(task) {
    const card = document.createElement('div');
    card.className = 'task-card';
    card.draggable = true;
    card.dataset.id = task.id;

    card.addEventListener('dragstart', handleDragStart);
    card.addEventListener('dragend', handleDragEnd);

    const campaign = campaigns.find(c => c.id === task.campaignId);
    const campaignName = campaign ? campaign.name : 'No Campaign';

    card.innerHTML = `
        <div class="task-title">${task.title}</div>
        <div class="task-meta">
            <span class="task-priority priority-${task.priority}">${task.priority}</span>
            <span>${formatDate(task.deadline)}</span>
        </div>
        <div style="font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 0.5rem;">
            ${task.assignee} • ${campaignName}
        </div>
        <div class="task-actions">
            <button class="btn-primary" onclick="editTask('${task.id}')">
                <i class="fas fa-edit"></i> Edit
            </button>
            <button class="btn-danger" onclick="deleteTask('${task.id}')">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;

    return card;
}

function handleDragStart(e) {
    e.dataTransfer.setData('text/plain', e.target.dataset.id);
    e.target.classList.add('dragging');
}

function handleDragEnd(e) {
    e.target.classList.remove('dragging');
    document.querySelectorAll('.task-list').forEach(list => list.classList.remove('drag-over'));
}

function handleDragOver(e) {
    e.preventDefault();
    e.currentTarget.classList.add('drag-over');
}

function handleDrop(e, status) {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
    
    const taskId = e.dataTransfer.getData('text/plain');
    const task = tasks.find(t => t.id === taskId);
    
    if (task && task.status !== status) {
        const oldStatus = task.status;
        task.status = status;
        task.updatedAt = new Date().toISOString();
        
        saveData();
        renderKanban();
        renderDashboard();
        
        addActivity(`moved task "${task.title}" from ${oldStatus} to ${status}`);
    }
}

function editTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task) {
        openTaskModal(task);
    }
}

function deleteTask(id) {
    if (confirm('Are you sure you want to delete this task?')) {
        const task = tasks.find(t => t.id === id);
        tasks = tasks.filter(t => t.id !== id);
        saveData();
        renderKanban();
        renderDashboard();
        addActivity(`deleted task "${task.title}"`);
    }
}

function saveTask() {
    const taskId = document.getElementById('task-id').value;
    const taskTitle = document.getElementById('task-title').value;
    const taskDescription = document.getElementById('task-description').value;
    const taskAssignee = document.getElementById('task-assignee').value;
    const taskPriority = document.getElementById('task-priority').value;
    const taskDeadline = document.getElementById('task-deadline').value;
    const taskCampaign = document.getElementById('task-campaign').value;

    if (!taskTitle) {
        alert('Task title is required');
        return;
    }

    if (taskId) {
        // Edit existing task
        const task = tasks.find(t => t.id === taskId);
        if (task) {
            task.title = taskTitle;
            task.description = taskDescription;
            task.assignee = taskAssignee;
            task.priority = taskPriority;
            task.deadline = taskDeadline;
            task.campaignId = taskCampaign;
            task.updatedAt = new Date().toISOString();
            addActivity(`updated task "${task.title}"`);
        }
    } else {
        // Create new task
        const newTask = {
            id: generateId(),
            title: taskTitle,
            description: taskDescription,
            assignee: taskAssignee,
            priority: taskPriority,
            status: 'todo',
            deadline: taskDeadline,
            campaignId: taskCampaign,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        tasks.push(newTask);
        addActivity(`created task "${newTask.title}"`);
    }

    saveData();
    closeAllModals();
    renderKanban();
    renderDashboard();
}

function populateCampaignSelect() {
    const select = document.getElementById('task-campaign');
    select.innerHTML = '<option value="">None</option>';
    campaigns.forEach(campaign => {
        const option = document.createElement('option');
        option.value = campaign.id;
        option.textContent = campaign.name;
        select.appendChild(option);
    });
}

// Campaign Management
function renderCampaigns() {
    campaignsGridEl.innerHTML = '';

    campaigns.forEach(campaign => {
        const card = document.createElement('div');
        card.className = 'campaign-card';

        // Calculate progress
        const campaignTasks = tasks.filter(t => t.campaignId === campaign.id);
        const totalTasks = campaignTasks.length;
        const completedTasks = campaignTasks.filter(t => t.status === 'done').length;
        const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

        card.innerHTML = `
            <div class="campaign-header">
                <h3 class="campaign-title">${campaign.name}</h3>
                <span class="campaign-status status-${campaign.status}">${campaign.status}</span>
            </div>
            <div class="campaign-body">
                <div class="campaign-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progress}%"></div>
                    </div>
                    <small>${completedTasks}/${totalTasks} tasks completed</small>
                </div>
                <div class="campaign-team">
                    ${campaign.team.split(',').map(member => `<span class="team-member">${member.trim()}</span>`).join('')}
                </div>
                <div style="margin-top: 1rem;">
                    <button class="btn-primary" onclick="editCampaign('${campaign.id}')">
                        <i class="fas fa-edit"></i> Edit
                    </button>
                    <button class="btn-secondary" onclick="viewCampaignTasks('${campaign.id}')">
                        <i class="fas fa-tasks"></i> View Tasks
                    </button>
                </div>
            </div>
        `;

        campaignsGridEl.appendChild(card);
    });
}

function editCampaign(id) {
    const campaign = campaigns.find(c => c.id === id);
    if (campaign) {
        openCampaignModal(campaign);
    }
}

function saveCampaign() {
    const campaignId = document.getElementById('campaign-id').value;
    const campaignName = document.getElementById('campaign-name').value;
    const campaignDescription = document.getElementById('campaign-description').value;
    const campaignStatus = document.getElementById('campaign-status').value;
    const campaignTeam = document.getElementById('campaign-team').value;

    if (!campaignName) {
        alert('Campaign name is required');
        return;
    }

    if (campaignId) {
        // Edit existing campaign
        const campaign = campaigns.find(c => c.id === campaignId);
        if (campaign) {
            campaign.name = campaignName;
            campaign.description = campaignDescription;
            campaign.status = campaignStatus;
            campaign.team = campaignTeam;
            campaign.updatedAt = new Date().toISOString();
            addActivity(`updated campaign "${campaign.name}"`);
        }
    } else {
        // Create new campaign
        const newCampaign = {
            id: generateId(),
            name: campaignName,
            description: campaignDescription,
            status: campaignStatus,
            team: campaignTeam,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        campaigns.push(newCampaign);
        addActivity(`created campaign "${newCampaign.name}"`);
    }

    saveData();
    closeAllModals();
    renderCampaigns();
    renderKanban();
    populateCampaignSelect();
}

function viewCampaignTasks(campaignId) {
    // Filter tasks by campaign and show in tasks page
    const campaignTasks = tasks.filter(t => t.campaignId === campaignId);
    showPage('tasks');
    
    // Highlight the campaign in the task modal
    openTaskModal();
    document.getElementById('task-campaign').value = campaignId;
}

// Analytics Page
function renderAnalytics() {
    populateCampaignSelectAnalytics();
    setupAnalyticsEvents();
    updateAnalyticsData();
    renderComparisonChart();
    renderRevenuePieChart();
    renderPerformanceBarChart();
    renderTrendChart();
}

function populateCampaignSelectAnalytics() {
    const select = document.getElementById('analytics-campaign-select');
    select.innerHTML = '<option value="all">All Campaigns</option>';
    campaigns.forEach(campaign => {
        const option = document.createElement('option');
        option.value = campaign.id;
        option.textContent = campaign.name;
        select.appendChild(option);
    });
}

function setupAnalyticsEvents() {
    // ROI Calculator
    document.getElementById('calculate-roi-btn').addEventListener('click', calculateROI);
    
    // Forecasting
    document.getElementById('generate-forecast-btn').addEventListener('click', generateForecast);
    
    // Update Analytics
    document.getElementById('update-analytics-btn').addEventListener('click', updateAnalyticsData);
}

function calculateROI() {
    const investment = parseFloat(document.getElementById('investment-cost').value);
    const revenue = parseFloat(document.getElementById('expected-revenue').value);
    const conversionRate = parseFloat(document.getElementById('conversion-rate').value);
    
    if (!investment || !revenue || !conversionRate) {
        alert('Please fill in all fields');
        return;
    }
    
    // Calculate ROI
    const profit = revenue - investment;
    const roi = (profit / investment) * 100;
    const breakevenRate = (investment / revenue) * 100;
    
    // Update results
    document.getElementById('roi-value').textContent = roi.toFixed(1) + '%';
    document.getElementById('profit-value').textContent = '$' + profit.toLocaleString();
    document.getElementById('breakeven-value').textContent = breakevenRate.toFixed(1) + '%';
    
    // Color coding
    const roiEl = document.getElementById('roi-value');
    if (roi > 0) {
        roiEl.style.color = 'var(--success-color)';
    } else {
        roiEl.style.color = 'var(--danger-color)';
    }
}

function generateForecast() {
    const days = parseInt(document.getElementById('forecast-days').value);
    const growthRate = parseFloat(document.getElementById('growth-rate').value);
    
    if (!days || !growthRate) {
        alert('Please fill in all fields');
        return;
    }
    
    // Mock initial data based on current campaigns
    const baseReach = 1000;
    const baseConversions = 50;
    const baseRevenue = 5000;
    
    // Calculate projections
    const projectedReach = Math.round(baseReach * Math.pow(1 + (growthRate / 100), days));
    const projectedConversions = Math.round(baseConversions * Math.pow(1 + (growthRate / 100), days));
    const projectedRevenue = Math.round(baseRevenue * Math.pow(1 + (growthRate / 100), days));
    
    // Update results
    document.getElementById('projected-reach').textContent = projectedReach.toLocaleString();
    document.getElementById('projected-conversions').textContent = projectedConversions.toLocaleString();
    document.getElementById('projected-revenue').textContent = '$' + projectedRevenue.toLocaleString();
}

function updateAnalyticsData() {
    // Update performance metrics
    const totalImpressions = Math.floor(Math.random() * 50000) + 10000;
    const totalClicks = Math.floor(totalImpressions * 0.05);
    const avgCVR = (totalClicks / totalImpressions * 100).toFixed(2);
    const avgCPC = (Math.random() * 2 + 0.5).toFixed(2);
    
    document.getElementById('total-impressions').textContent = totalImpressions.toLocaleString();
    document.getElementById('total-clicks').textContent = totalClicks.toLocaleString();
    document.getElementById('avg-cvr').textContent = avgCVR + '%';
    document.getElementById('avg-cpc').textContent = '$' + avgCPC;
    
    // Update charts
    renderComparisonChart();
    renderTrendChart();
}

function renderComparisonChart() {
    const ctx = document.getElementById('comparison-chart').getContext('2d');
    
    // Mock data for campaign comparison
    const campaignNames = campaigns.map(c => c.name);
    const impressionsData = campaigns.map(() => Math.floor(Math.random() * 20000) + 5000);
    const clicksData = campaigns.map(() => Math.floor(Math.random() * 1000) + 200);
    const conversionsData = campaigns.map(() => Math.floor(Math.random() * 100) + 10);
    
    // Destroy existing chart if exists
    if (window.comparisonChart) {
        window.comparisonChart.destroy();
    }
    
    window.comparisonChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: campaignNames,
            datasets: [
                {
                    label: 'Impressions',
                    data: impressionsData,
                    backgroundColor: 'rgba(102, 126, 234, 0.8)',
                    borderColor: 'rgba(102, 126, 234, 1)',
                    borderWidth: 1
                },
                {
                    label: 'Clicks',
                    data: clicksData,
                    backgroundColor: 'rgba(32, 201, 151, 0.8)',
                    borderColor: 'rgba(32, 201, 151, 1)',
                    borderWidth: 1
                },
                {
                    label: 'Conversions',
                    data: conversionsData,
                    backgroundColor: 'rgba(255, 193, 7, 0.8)',
                    borderColor: 'rgba(255, 193, 7, 1)',
                    borderWidth: 1
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Campaign Performance Comparison'
                },
                legend: {
                    position: 'top'
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

// New Advanced Analytics Charts
function renderRevenuePieChart() {
    const ctx = document.getElementById('revenue-pie-chart').getContext('2d');
    
    // Mock revenue distribution data
    const revenueData = {
        labels: ['Social Media', 'Email Marketing', 'SEO', 'Paid Ads', 'Content Marketing'],
        data: [35, 25, 20, 15, 5]
    };
    
    // Destroy existing chart if exists
    if (window.revenuePieChart) {
        window.revenuePieChart.destroy();
    }
    
    window.revenuePieChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: revenueData.labels,
            datasets: [{
                data: revenueData.data,
                backgroundColor: [
                    'rgba(102, 126, 234, 0.8)',
                    'rgba(32, 201, 151, 0.8)',
                    'rgba(255, 193, 7, 0.8)',
                    'rgba(220, 53, 69, 0.8)',
                    'rgba(23, 162, 184, 0.8)'
                ],
                borderColor: [
                    'rgba(102, 126, 234, 1)',
                    'rgba(32, 201, 151, 1)',
                    'rgba(255, 193, 7, 1)',
                    'rgba(220, 53, 69, 1)',
                    'rgba(23, 162, 184, 1)'
                ],
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Revenue Distribution by Channel'
                },
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

function renderPerformanceBarChart() {
    const ctx = document.getElementById('performance-bar-chart').getContext('2d');
    
    // Mock performance metrics data
    const metricsData = {
        labels: ['Q1', 'Q2', 'Q3', 'Q4'],
        datasets: [
            {
                label: 'Conversion Rate (%)',
                data: [3.2, 4.1, 3.8, 4.5],
                backgroundColor: 'rgba(102, 126, 234, 0.8)',
                borderColor: 'rgba(102, 126, 234, 1)',
                borderWidth: 1
            },
            {
                label: 'Click-through Rate (%)',
                data: [2.1, 2.8, 2.5, 3.2],
                backgroundColor: 'rgba(32, 201, 151, 0.8)',
                borderColor: 'rgba(32, 201, 151, 1)',
                borderWidth: 1
            },
            {
                label: 'Cost per Lead ($)',
                data: [45, 38, 42, 35],
                backgroundColor: 'rgba(255, 193, 7, 0.8)',
                borderColor: 'rgba(255, 193, 7, 1)',
                borderWidth: 1
            }
        ]
    };
    
    // Destroy existing chart if exists
    if (window.performanceBarChart) {
        window.performanceBarChart.destroy();
    }
    
    window.performanceBarChart = new Chart(ctx, {
        type: 'bar',
        data: metricsData,
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Quarterly Performance Metrics'
                },
                legend: {
                    position: 'top'
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function renderTrendChart() {
    const ctx = document.getElementById('trend-chart').getContext('2d');
    
    // Mock trend data for last 30 days
    const days = [];
    const impressionsTrend = [];
    const clicksTrend = [];
    
    for (let i = 30; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        days.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
        
        // Generate trending data with some randomness
        const baseImpressions = 10000;
        const baseClicks = 500;
        const dayFactor = Math.sin(i / 5) * 0.2 + 1; // Sine wave for trend
        
        impressionsTrend.push(Math.floor(baseImpressions * dayFactor + Math.random() * 2000));
        clicksTrend.push(Math.floor(baseClicks * dayFactor + Math.random() * 100));
    }
    
    // Destroy existing chart if exists
    if (window.trendChart) {
        window.trendChart.destroy();
    }
    
    window.trendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: days,
            datasets: [
                {
                    label: 'Daily Impressions',
                    data: impressionsTrend,
                    borderColor: 'rgba(102, 126, 234, 1)',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                },
                {
                    label: 'Daily Clicks',
                    data: clicksTrend,
                    borderColor: 'rgba(32, 201, 151, 1)',
                    backgroundColor: 'rgba(32, 201, 151, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: 'Performance Trends (Last 30 Days)'
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

// KPI Dashboard
function renderKPI() {
    renderTeamMetrics();
    renderCompletionChart();
}

function renderTeamMetrics() {
    const teamMetricsEl = document.getElementById('team-metrics');
    teamMetricsEl.innerHTML = '';

    // Get unique assignees
    const assignees = [...new Set(tasks.map(t => t.assignee).filter(a => a))];
    
    assignees.forEach(assignee => {
        const userTasks = tasks.filter(t => t.assignee === assignee);
        const total = userTasks.length;
        const completed = userTasks.filter(t => t.status === 'done').length;
        const inProgress = userTasks.filter(t => t.status === 'inprogress').length;
        const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

        const metricCard = document.createElement('div');
        metricCard.className = 'metric-card';
        metricCard.innerHTML = `
            <div class="metric-header">
                <span class="metric-title">${assignee}</span>
                <span class="metric-value">${completionRate}%</span>
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                <div>
                    <small>Total Tasks</small>
                    <div style="font-weight: 600;">${total}</div>
                </div>
                <div>
                    <small>In Progress</small>
                    <div style="font-weight: 600;">${inProgress}</div>
                </div>
            </div>
        `;
        teamMetricsEl.appendChild(metricCard);
    });

    if (assignees.length === 0) {
        teamMetricsEl.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No team members found</p>';
    }
}

function renderCompletionChart() {
    const ctx = document.getElementById('completion-chart').getContext('2d');
    
    // Mock data for last 6 months
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const completionData = [65, 72, 68, 85, 78, 82];

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: months,
            datasets: [{
                label: 'Completion Rate (%)',
                data: completionData,
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100
                }
            }
        }
    });
}

// Content Scheduler
function saveContent() {
    const contentTitle = document.getElementById('content-title').value;
    const contentPlatform = document.getElementById('content-platform').value;
    const contentDate = document.getElementById('content-date').value;
    const contentDescription = document.getElementById('content-description').value;

    if (!contentTitle || !contentDate) {
        alert('Title and date are required');
        return;
    }

    const newContent = {
        id: generateId(),
        title: contentTitle,
        platform: contentPlatform,
        date: contentDate,
        description: contentDescription
    };

    contents.push(newContent);
    saveData();
    closeAllModals();
    updateCalendarEvents();
    addActivity(`scheduled content "${newContent.title}" for ${contentPlatform}`);
}

// Knowledge Hub
function saveDocument() {
    const documentTitle = document.getElementById('document-title').value;
    const documentCategory = document.getElementById('document-category').value;
    const documentFile = document.getElementById('document-file').files[0];

    if (!documentTitle || !documentFile) {
        alert('Title and file are required');
        return;
    }

    const newDocument = {
        id: generateId(),
        title: documentTitle,
        category: documentCategory,
        type: documentFile.type || 'Unknown',
        date: new Date().toISOString(),
        content: documentFile.name // In a real app, this would be the file content
    };

    documents.push(newDocument);
    saveData();
    closeAllModals();
    renderDocuments();
    addActivity(`uploaded document "${newDocument.title}"`);
}

function handleFileUpload(e) {
    const file = e.target.files[0];
    if (file) {
        const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
        if (!allowedTypes.includes(file.type)) {
            alert('Please upload PDF, DOCX, or TXT files only');
            e.target.value = '';
        }
    }
}

function viewDocument(id) {
    const doc = documents.find(d => d.id === id);
    if (doc) {
        alert(`Viewing: ${doc.title}\n\nContent: ${doc.content}`);
    }
}

function downloadDocument(id) {
    const doc = documents.find(d => d.id === id);
    if (doc) {
        alert(`Downloading: ${doc.title}\n\nThis would download the file in a real application.`);
    }
}

// Dashboard
function renderDashboard() {
    // Update KPI cards
    totalTasksEl.textContent = tasks.length;
    
    const inProgressCount = tasks.filter(t => t.status === 'inprogress').length;
    inProgressTasksEl.textContent = inProgressCount;
    
    const overdueCount = tasks.filter(t => {
        const today = new Date();
        const deadline = new Date(t.deadline);
        return t.status !== 'done' && deadline < today;
    }).length;
    overdueTasksEl.textContent = overdueCount;
    
    const completionRate = tasks.length > 0 ? Math.round((tasks.filter(t => t.status === 'done').length / tasks.length) * 100) : 0;
    completionRateEl.textContent = completionRate + '%';

    // Update recent activities
    renderActivities();
}

function renderActivities() {
    activityListEl.innerHTML = '';

    const recentActivities = activities.slice(-5).reverse();

    if (recentActivities.length === 0) {
        activityListEl.innerHTML = '<p style="color: var(--text-secondary);">No recent activities</p>';
        return;
    }

    recentActivities.forEach(activity => {
        const activityItem = document.createElement('div');
        activityItem.className = 'activity-item';
        activityItem.innerHTML = `
            <div class="activity-icon">
                <i class="fas fa-circle"></i>
            </div>
            <div class="activity-content">
                <div class="activity-title">${activity.action} ${activity.subject}</div>
                <div class="activity-time">${formatDate(activity.time)}</div>
            </div>
        `;
        activityListEl.appendChild(activityItem);
    });
}

function addActivity(subject, action = 'performed action on') {
    const activity = {
        id: generateId(),
        action: action,
        subject: subject,
        time: new Date().toISOString()
    };
    activities.unshift(activity);
    saveData();
    
    // Update dashboard if visible
    if (dashboardPage.classList.contains('active')) {
        renderActivities();
    }
}

// Utility Functions
function generateId() {
    return Math.random().toString(36).substr(2, 9);
}

function formatDate(dateString) {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric' 
    });
}

// Global functions for onclick events
window.editTask = editTask;
window.deleteTask = deleteTask;
window.editCampaign = editCampaign;
window.viewCampaignTasks = viewCampaignTasks;
window.viewDocument = viewDocument;
window.downloadDocument = downloadDocument;

// New Features Implementation

// 1. Dark Mode Toggle
function initDarkMode() {
    const darkModeToggle = document.createElement('button');
    darkModeToggle.className = 'dark-mode-toggle';
    darkModeToggle.innerHTML = '<i class="fas fa-moon"></i>';
    darkModeToggle.title = 'Toggle Dark Mode';
    
    // Add to header
    const headerRight = document.querySelector('.header-right');
    if (headerRight) {
        headerRight.appendChild(darkModeToggle);
    }
    
    // Check saved preference
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        darkModeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }
    
    // Toggle event
    darkModeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const isDark = document.body.classList.contains('dark-mode');
        localStorage.setItem('darkMode', isDark);
        darkModeToggle.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        
        // Show notification
        showNotification(isDark ? 'Dark mode enabled' : 'Dark mode disabled', 'info');
    });
}

// 2. Fake Notifications System
function initNotifications() {
    // Create notifications container
    const notificationsContainer = document.createElement('div');
    notificationsContainer.className = 'notifications-container';
    document.body.appendChild(notificationsContainer);
    
    // Add notification bell click handler
    const notificationsBell = document.querySelector('.notifications');
    if (notificationsBell) {
        notificationsBell.addEventListener('click', () => {
            // Show fake notifications
            showNotification('New task assigned to you', 'info');
            showNotification('Campaign "Q1 Marketing" is 80% complete', 'success');
            showNotification('Deadline approaching for "Email newsletter"', 'warning');
        });
    }
    
    // Auto-generate notifications periodically
    setInterval(() => {
        const notifications = [
            'New user registered',
            'Task completed: Design landing page',
            'Campaign performance improved by 15%',
            'New document uploaded: Brand Guidelines',
            'System update available'
        ];
        const randomNotification = notifications[Math.floor(Math.random() * notifications.length)];
        const types = ['info', 'success', 'warning', 'error'];
        const type = types[Math.floor(Math.random() * types.length)];
        showNotification(randomNotification, type);
    }, 30000); // Every 30 seconds
}

function showNotification(message, type = 'info') {
    const container = document.querySelector('.notifications-container');
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-icon">
            <i class="fas fa-${getNotificationIcon(type)}"></i>
        </div>
        <div class="notification-content">
            <div class="notification-message">${message}</div>
        </div>
        <button class="notification-close">&times;</button>
    `;
    
    container.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        notification.classList.add('removing');
        setTimeout(() => {
            notification.remove();
        }, 300);
    }, 5000);
    
    // Click to remove
    notification.querySelector('.notification-close').addEventListener('click', () => {
        notification.classList.add('removing');
        setTimeout(() => {
            notification.remove();
        }, 300);
    });
}

function getNotificationIcon(type) {
    const icons = {
        info: 'info-circle',
        success: 'check-circle',
        warning: 'exclamation-triangle',
        error: 'times-circle'
    };
    return icons[type] || 'bell';
}

// 3. User Avatar System
function initUserAvatar() {
    const userAvatar = document.querySelector('.user-avatar');
    if (userAvatar && currentUser) {
        // Generate avatar from name initials
        const initials = getInitials(currentUser.name);
        userAvatar.innerHTML = `<span>${initials}</span>`;
        userAvatar.style.background = getAvatarColor(currentUser.name);
        
        // Add tooltip
        userAvatar.title = currentUser.name;
    }
}

function getInitials(name) {
    if (!name) return 'U';
    const names = name.split(' ');
    if (names.length === 1) return names[0].charAt(0).toUpperCase();
    return names[0].charAt(0).toUpperCase() + names[names.length - 1].charAt(0).toUpperCase();
}

function getAvatarColor(name) {
    // Generate consistent color based on name
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = hash % 360;
    return `hsl(${hue}, 70%, 60%)`;
}

// 4. Smooth Animations
function initSmoothAnimations() {
    // Animate KPI cards on dashboard load
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    // Observe KPI cards
    document.querySelectorAll('.kpi-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
    
    // Animate campaign cards
    document.querySelectorAll('.campaign-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
    
    // Animate task cards
    document.querySelectorAll('.task-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(20px)';
        card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(card);
    });
    
    // Scroll animations for features section
    const featuresObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);
    
    document.querySelectorAll('.feature-card').forEach(card => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        featuresObserver.observe(card);
    });
}

// Add dark mode styles to CSS
function addDarkModeStyles() {
    const style = document.createElement('style');
    style.textContent = `
        body.dark-mode {
            --bg-color: #1a1a1a;
            --card-bg: #2d2d2d;
            --text-primary: #ffffff;
            --text-secondary: #b0b0b0;
            --text-light: #808080;
            --border-color: #444;
            --shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
            --shadow-hover: 0 4px 20px rgba(0, 0, 0, 0.4);
        }
        
        body.dark-mode .login-container {
            background: linear-gradient(135deg, #2d2d2d 0%, #1a1a1a 100%);
        }
        
        body.dark-mode .sidebar {
            background: #2d2d2d;
            border-right-color: #444;
        }
        
        body.dark-mode .sidebar-nav a:hover,
        body.dark-mode .sidebar-nav .nav-item.active a {
            background: #3d3d3d;
        }
        
        body.dark-mode .header {
            background: #2d2d2d;
            border-bottom-color: #444;
        }
        
        body.dark-mode .search-box input {
            background: #3d3d3d;
            border-color: #444;
            color: white;
        }
        
        body.dark-mode .page-content {
            background: #1a1a1a;
        }
        
        body.dark-mode .kpi-card,
        body.dark-mode .quick-actions,
        body.dark-mode .recent-activities,
        body.dark-mode .kanban-column,
        body.dark-mode .campaign-card,
        body.dark-mode .analytics-card,
        body.dark-mode .metric-card,
        body.dark-mode .calendar-container,
        body.dark-mode .document-card {
            background: #2d2d2d;
            border-color: #444;
            color: white;
        }
        
        body.dark-mode .task-card {
            background: #3d3d3d;
            border-color: #444;
        }
        
        body.dark-mode .form-group input,
        body.dark-mode .form-group textarea,
        body.dark-mode .form-group select {
            background: #3d3d3d;
            border-color: #444;
            color: white;
        }
        
        body.dark-mode .modal-content {
            background: #2d2d2d;
            color: white;
        }
        
        body.dark-mode .modal-header {
            background: #3d3d3d;
            border-bottom-color: #444;
        }
        
        body.dark-mode .modal-footer {
            background: #3d3d3d;
            border-top-color: #444;
        }
        
        body.dark-mode .notifications-container .notification {
            background: #3d3d3d;
            border-left-color: var(--primary-color);
            color: white;
        }
        
        body.dark-mode .dark-mode-toggle {
            background: #3d3d3d;
            border: 1px solid #444;
            color: white;
        }
        
        body.dark-mode .dark-mode-toggle:hover {
            background: #4d4d4d;
        }
    `;
    document.head.appendChild(style);
}

// Initialize dark mode styles
addDarkModeStyles();
