// Global Variables
let currentUser = null;
let map = null;
let touristMarkers = [];
let alertMarkers = [];
let currentSection = 'overview';

// Sample Data (In real implementation, this would come from your server)
const sampleTourists = [
    {
        id: 'T001',
        name: 'Rajesh Kumar',
        phone: '+91-9876543210',
        location: { lat: 28.6139, lng: 77.2090 },
        status: 'safe',
        lastSeen: '2024-01-15 14:30:00',
        digitalId: 'DID-001-2024',
        itinerary: ['Red Fort', 'India Gate', 'Lotus Temple'],
        emergencyContacts: ['9876543211', '9876543212']
    },
    {
        id: 'T002',
        name: 'Priya Sharma',
        phone: '+91-9876543213',
        location: { lat: 28.5244, lng: 77.1855 },
        status: 'warning',
        lastSeen: '2024-01-15 13:45:00',
        digitalId: 'DID-002-2024',
        itinerary: ['Qutub Minar', 'Humayun Tomb'],
        emergencyContacts: ['9876543214', '9876543215']
    },
    {
        id: 'T003',
        name: 'Mohammed Ali',
        phone: '+91-9876543216',
        location: { lat: 28.6562, lng: 77.2410 },
        status: 'danger',
        lastSeen: '2024-01-15 12:15:00',
        digitalId: 'DID-003-2024',
        itinerary: ['Jama Masjid', 'Chandni Chowk'],
        emergencyContacts: ['9876543217', '9876543218']
    }
];

const sampleAlerts = [
    {
        id: 'A001',
        type: 'weather',
        priority: 'high',
        title: 'Heavy Rain Warning',
        message: 'Heavy rainfall expected in Central Delhi. Tourists advised to stay indoors.',
        area: 'Central Delhi',
        timestamp: '2024-01-15 14:00:00',
        status: 'active'
    },
    {
        id: 'A002',
        type: 'security',
        priority: 'critical',
        title: 'Security Alert',
        message: 'Increased security measures in Connaught Place area.',
        area: 'Connaught Place',
        timestamp: '2024-01-15 13:30:00',
        status: 'active'
    }
];

const sampleMissingReports = [
    {
        id: 'MR001',
        touristId: 'T004',
        touristName: 'Sarah Johnson',
        reportTime: '2024-01-15 10:00:00',
        lastKnownLocation: 'Karol Bagh',
        status: 'investigating',
        efirNumber: 'FIR-2024-001',
        assignedOfficer: 'Inspector Raj Kumar'
    },
    {
        id: 'MR002',
        touristId: 'T005',
        touristName: 'David Wilson',
        reportTime: '2024-01-15 08:30:00',
        lastKnownLocation: 'Paharganj',
        status: 'pending',
        efirNumber: 'FIR-2024-002',
        assignedOfficer: 'Inspector Priya Singh'
    }
];

const sampleFeedback = [
    {
        id: 'F001',
        location: 'Red Fort',
        rating: 2,
        feedback: 'Too crowded, poor maintenance, many scammers around',
        touristId: 'T001',
        timestamp: '2024-01-15 12:00:00',
        status: 'pending',
        actionRequired: true
    },
    {
        id: 'F002',
        location: 'India Gate',
        rating: 4,
        feedback: 'Beautiful place but parking is an issue',
        touristId: 'T002',
        timestamp: '2024-01-15 11:30:00',
        status: 'resolved',
        actionRequired: false
    }
];

const sampleEvidenceLogs = [
    {
        id: 'EV001',
        touristId: 'T003',
        incidentId: 'INC001',
        type: 'location_tracking',
        timestamp: '2024-01-15 12:15:00',
        data: {
            location: { lat: 28.6562, lng: 77.2410 },
            deviceInfo: 'Samsung Galaxy S21',
            batteryLevel: '45%',
            networkStatus: 'Connected'
        },
        hash: 'abc123def456',
        verified: true
    },
    {
        id: 'EV002',
        touristId: 'T003',
        incidentId: 'INC001',
        type: 'panic_button',
        timestamp: '2024-01-15 12:16:00',
        data: {
            buttonPressed: true,
            location: { lat: 28.6562, lng: 77.2410 },
            emergencyContactsNotified: ['9876543217', '9876543218']
        },
        hash: 'def456ghi789',
        verified: true
    }
];

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Check if user is already logged in
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showDashboard();
    } else {
        showLoginScreen();
    }

    // Initialize event listeners
    initializeEventListeners();
    
    // Update time every second
    updateCurrentTime();
    setInterval(updateCurrentTime, 1000);
}

function initializeEventListeners() {
    // Login form
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }

    // Alert form
    const alertForm = document.getElementById('alert-form');
    if (alertForm) {
        alertForm.addEventListener('submit', handleCreateAlert);
    }

    // Search functionality
    const touristSearch = document.getElementById('tourist-search');
    if (touristSearch) {
        touristSearch.addEventListener('input', debounce(searchTourists, 300));
    }

    const evidenceSearch = document.getElementById('evidence-search');
    if (evidenceSearch) {
        evidenceSearch.addEventListener('input', debounce(searchEvidence, 300));
    }

    // Filter functionality
    const missingStatusFilter = document.getElementById('missing-status-filter');
    if (missingStatusFilter) {
        missingStatusFilter.addEventListener('change', filterMissingReports);
    }

    const feedbackFilter = document.getElementById('feedback-filter');
    if (feedbackFilter) {
        feedbackFilter.addEventListener('change', filterFeedback);
    }
}

// Valid user credentials
const validUsers = [
    {
        username: 'tourist_admin',
        password: 'admin123',
        department: 'tourist'
    },
    {
        username: 'police_admin',
        password: 'admin123',
        department: 'police'
    }
];

// Authentication
function handleLogin(e) {
    e.preventDefault();
    
    const department = document.getElementById('department').value;
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    // Check if all fields are filled
    if (!username || !password || !department) {
        showNotification('Please fill in all fields', 'error');
        return;
    }

    // Validate credentials
    const validUser = validUsers.find(user => 
        user.username === username && 
        user.password === password && 
        user.department === department
    );

    if (validUser) {
        currentUser = {
            username: username,
            department: department,
            loginTime: new Date().toISOString()
        };
        
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        showDashboard();
        showNotification(`Welcome ${username}!`, 'success');
    } else {
        showNotification('Invalid credentials. Please check your username, password, and department.', 'error');
        
        // Clear the form
        document.getElementById('username').value = '';
        document.getElementById('password').value = '';
        
        // Show correct credentials in console for development
        console.log('Valid credentials:');
        console.log('Tourist Department: tourist_admin / admin123');
        console.log('Police Department: police_admin / admin123');
    }
}

function logout() {
    localStorage.removeItem('currentUser');
    currentUser = null;
    showLoginScreen();
}

function showLoginScreen() {
    document.getElementById('login-screen').classList.remove('hidden');
    document.getElementById('dashboard').classList.add('hidden');
}

function showDashboard() {
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('dashboard').classList.remove('hidden');
    
    // Update user info
    document.getElementById('user-department').textContent = currentUser.department.toUpperCase() + ' DEPT';
    document.getElementById('user-name').textContent = currentUser.username;
    
    // Load initial data
    loadOverviewData();
    initializeMap();
}

// Navigation
function showSection(sectionName) {
    // Hide all sections
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => section.classList.remove('active'));
    
    // Show selected section
    const targetSection = document.getElementById(sectionName + '-section');
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Update navigation
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => link.classList.remove('active'));
    
    const activeLink = document.querySelector(`[onclick="showSection('${sectionName}')"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
    
    // Update page title and breadcrumb
    updatePageHeader(sectionName);
    
    // Load section-specific data
    loadSectionData(sectionName);
    
    currentSection = sectionName;
}

function updatePageHeader(sectionName) {
    const titles = {
        'overview': 'Dashboard Overview',
        'map': 'Live Map',
        'tourists': 'Tourist Management',
        'alerts': 'Alerts & Incidents',
        'missing': 'Missing Reports',
        'feedback': 'Feedback Reports',
        'evidence': 'Evidence Logs',
        'analytics': 'Analytics & Reports'
    };
    
    const breadcrumbs = {
        'overview': 'Home / Overview',
        'map': 'Home / Live Map',
        'tourists': 'Home / Tourist Management',
        'alerts': 'Home / Alerts & Incidents',
        'missing': 'Home / Missing Reports',
        'feedback': 'Home / Feedback Reports',
        'evidence': 'Home / Evidence Logs',
        'analytics': 'Home / Analytics & Reports'
    };
    
    document.getElementById('page-title').textContent = titles[sectionName] || 'Dashboard';
    document.getElementById('breadcrumb-text').textContent = breadcrumbs[sectionName] || 'Home';
}

function loadSectionData(sectionName) {
    switch(sectionName) {
        case 'overview':
            loadOverviewData();
            break;
        case 'map':
            if (map) {
                setTimeout(() => map.invalidateSize(), 100);
                loadMapData();
            }
            break;
        case 'tourists':
            loadTouristData();
            break;
        case 'alerts':
            loadAlertData();
            break;
        case 'missing':
            loadMissingReports();
            break;
        case 'feedback':
            loadFeedbackData();
            break;
        case 'evidence':
            loadEvidenceData();
            break;
        case 'analytics':
            loadAnalyticsData();
            break;
    }
}

// Data Loading Functions
function loadOverviewData() {
    // Update statistics
    document.getElementById('total-tourists').textContent = sampleTourists.length.toLocaleString();
    document.getElementById('active-alerts').textContent = sampleAlerts.filter(a => a.status === 'active').length;
    document.getElementById('missing-reports').textContent = sampleMissingReports.length;
    document.getElementById('red-zones').textContent = '12'; // Sample data
    
    // Load recent incidents
    loadRecentIncidents();
    
    // Load risk areas
    loadRiskAreas();
}

function loadRecentIncidents() {
    const container = document.getElementById('recent-incidents');
    const incidents = [
        {
            title: 'Tourist Missing - Karol Bagh',
            details: 'Sarah Johnson, last seen 4 hours ago',
            time: '4 hours ago'
        },
        {
            title: 'Security Alert - Connaught Place',
            details: 'Increased security measures implemented',
            time: '2 hours ago'
        },
        {
            title: 'Weather Warning - Central Delhi',
            details: 'Heavy rainfall expected',
            time: '1 hour ago'
        }
    ];
    
    container.innerHTML = incidents.map(incident => `
        <div class="incident-item">
            <div class="incident-title">${incident.title}</div>
            <div class="incident-details">${incident.details} • ${incident.time}</div>
        </div>
    `).join('');
}

function loadRiskAreas() {
    const container = document.getElementById('risk-areas');
    const riskAreas = [
        { name: 'Chandni Chowk', level: 'High Risk' },
        { name: 'Paharganj', level: 'Medium Risk' },
        { name: 'Karol Bagh', level: 'High Risk' },
        { name: 'Lajpat Nagar', level: 'Low Risk' }
    ];
    
    container.innerHTML = riskAreas.map(area => `
        <div class="risk-area">
            <div class="risk-area-name">${area.name}</div>
            <div class="risk-level">${area.level}</div>
        </div>
    `).join('');
}

// Map Functions
function initializeMap() {
    if (map) return;
    
    map = L.map('map').setView([28.6139, 77.2090], 11);
    
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors'
    }).addTo(map);
    
    loadMapData();
}

function loadMapData() {
    if (!map) return;
    
    // Clear existing markers
    touristMarkers.forEach(marker => map.removeLayer(marker));
    alertMarkers.forEach(marker => map.removeLayer(marker));
    touristMarkers = [];
    alertMarkers = [];
    
    // Add tourist markers
    sampleTourists.forEach(tourist => {
        const color = getStatusColor(tourist.status);
        const marker = L.circleMarker([tourist.location.lat, tourist.location.lng], {
            color: color,
            fillColor: color,
            fillOpacity: 0.7,
            radius: 8
        }).addTo(map);
        
        marker.bindPopup(`
            <div>
                <strong>${tourist.name}</strong><br>
                ID: ${tourist.id}<br>
                Status: <span style="color: ${color}">${tourist.status.toUpperCase()}</span><br>
                Last Seen: ${tourist.lastSeen}
            </div>
        `);
        
        touristMarkers.push(marker);
    });
    
    // Add alert markers
    sampleAlerts.forEach(alert => {
        if (alert.status === 'active') {
            const marker = L.marker([28.6139 + Math.random() * 0.1, 77.2090 + Math.random() * 0.1])
                .addTo(map);
            
            marker.bindPopup(`
                <div>
                    <strong>${alert.title}</strong><br>
                    Priority: ${alert.priority.toUpperCase()}<br>
                    Area: ${alert.area}<br>
                    ${alert.message}
                </div>
            `);
            
            alertMarkers.push(marker);
        }
    });
}

function getStatusColor(status) {
    switch(status) {
        case 'safe': return '#28a745';
        case 'warning': return '#ffc107';
        case 'danger': return '#dc3545';
        default: return '#6c757d';
    }
}

function refreshMap() {
    if (map) {
        loadMapData();
        showNotification('Map refreshed successfully', 'success');
    }
}

// Tourist Management
function loadTouristData() {
    const container = document.getElementById('tourists-grid');
    
    container.innerHTML = sampleTourists.map(tourist => `
        <div class="tourist-card" onclick="showTouristDetails('${tourist.id}')">
            <div class="tourist-header">
                <h3>${tourist.name}</h3>
                <span class="tourist-status ${tourist.status}">${tourist.status.toUpperCase()}</span>
            </div>
            <div class="tourist-info">
                <p><strong>ID:</strong> ${tourist.id}</p>
                <p><strong>Phone:</strong> ${tourist.phone}</p>
                <p><strong>Digital ID:</strong> ${tourist.digitalId}</p>
                <p><strong>Last Seen:</strong> ${tourist.lastSeen}</p>
                <p><strong>Location:</strong> ${tourist.location.lat.toFixed(4)}, ${tourist.location.lng.toFixed(4)}</p>
            </div>
        </div>
    `).join('');
}

function showTouristDetails(touristId) {
    const tourist = sampleTourists.find(t => t.id === touristId);
    if (!tourist) return;
    
    const modal = document.getElementById('tourist-modal');
    const detailsContainer = document.getElementById('tourist-details');
    
    detailsContainer.innerHTML = `
        <div class="tourist-details">
            <div class="detail-section">
                <h3>Personal Information</h3>
                <p><strong>Name:</strong> ${tourist.name}</p>
                <p><strong>Tourist ID:</strong> ${tourist.id}</p>
                <p><strong>Digital ID:</strong> ${tourist.digitalId}</p>
                <p><strong>Phone:</strong> ${tourist.phone}</p>
                <p><strong>Status:</strong> <span class="tourist-status ${tourist.status}">${tourist.status.toUpperCase()}</span></p>
            </div>
            
            <div class="detail-section">
                <h3>Location Information</h3>
                <p><strong>Current Location:</strong> ${tourist.location.lat.toFixed(6)}, ${tourist.location.lng.toFixed(6)}</p>
                <p><strong>Last Seen:</strong> ${tourist.lastSeen}</p>
            </div>
            
            <div class="detail-section">
                <h3>Trip Itinerary</h3>
                <ul>
                    ${tourist.itinerary.map(place => `<li>${place}</li>`).join('')}
                </ul>
            </div>
            
            <div class="detail-section">
                <h3>Emergency Contacts</h3>
                <ul>
                    ${tourist.emergencyContacts.map(contact => `<li>${contact}</li>`).join('')}
                </ul>
            </div>
            
            <div class="detail-actions">
                <button class="btn-primary" onclick="trackTourist('${tourist.id}')">
                    <i class="fas fa-map-marker-alt"></i> Track on Map
                </button>
                <button class="btn-secondary" onclick="contactTourist('${tourist.id}')">
                    <i class="fas fa-phone"></i> Contact Tourist
                </button>
                <button class="btn-secondary" onclick="viewEvidenceLog('${tourist.id}')">
                    <i class="fas fa-file-alt"></i> View Evidence Log
                </button>
            </div>
        </div>
    `;
    
    modal.style.display = 'block';
}

function searchTourists() {
    const searchTerm = document.getElementById('tourist-search').value.toLowerCase();
    const filteredTourists = sampleTourists.filter(tourist => 
        tourist.name.toLowerCase().includes(searchTerm) ||
        tourist.id.toLowerCase().includes(searchTerm) ||
        tourist.phone.includes(searchTerm)
    );
    
    const container = document.getElementById('tourists-grid');
    container.innerHTML = filteredTourists.map(tourist => `
        <div class="tourist-card" onclick="showTouristDetails('${tourist.id}')">
            <div class="tourist-header">
                <h3>${tourist.name}</h3>
                <span class="tourist-status ${tourist.status}">${tourist.status.toUpperCase()}</span>
            </div>
            <div class="tourist-info">
                <p><strong>ID:</strong> ${tourist.id}</p>
                <p><strong>Phone:</strong> ${tourist.phone}</p>
                <p><strong>Digital ID:</strong> ${tourist.digitalId}</p>
                <p><strong>Last Seen:</strong> ${tourist.lastSeen}</p>
                <p><strong>Location:</strong> ${tourist.location.lat.toFixed(4)}, ${tourist.location.lng.toFixed(4)}</p>
            </div>
        </div>
    `).join('');
}

// Alert Management
function loadAlertData() {
    const container = document.getElementById('alerts-list');
    
    container.innerHTML = sampleAlerts.map(alert => `
        <div class="alert-item ${alert.priority}">
            <div class="alert-header">
                <span class="alert-title">${alert.title}</span>
                <span class="alert-time">${alert.timestamp}</span>
            </div>
            <div class="alert-content">
                <p><strong>Type:</strong> ${alert.type.toUpperCase()}</p>
                <p><strong>Priority:</strong> ${alert.priority.toUpperCase()}</p>
                <p><strong>Area:</strong> ${alert.area}</p>
                <p><strong>Message:</strong> ${alert.message}</p>
                <p><strong>Status:</strong> ${alert.status.toUpperCase()}</p>
            </div>
            <div class="alert-actions">
                <button class="btn-primary" onclick="editAlert('${alert.id}')">Edit</button>
                <button class="btn-secondary" onclick="resolveAlert('${alert.id}')">Resolve</button>
            </div>
        </div>
    `).join('');
}

function createAlert() {
    document.getElementById('alert-modal').style.display = 'block';
}

function handleCreateAlert(e) {
    e.preventDefault();
    
    const alertData = {
        id: 'A' + String(Date.now()).slice(-3),
        type: document.getElementById('alert-type').value,
        priority: document.getElementById('alert-priority').value,
        area: document.getElementById('alert-area').value,
        message: document.getElementById('alert-message').value,
        timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
        status: 'active'
    };
    
    // In real implementation, send to server
    sampleAlerts.unshift(alertData);
    
    closeModal('alert-modal');
    loadAlertData();
    showNotification('Alert created successfully', 'success');
    
    // Reset form
    document.getElementById('alert-form').reset();
}

function filterAlerts(filter) {
    const buttons = document.querySelectorAll('.filter-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    let filteredAlerts = sampleAlerts;
    
    switch(filter) {
        case 'active':
            filteredAlerts = sampleAlerts.filter(alert => alert.status === 'active');
            break;
        case 'resolved':
            filteredAlerts = sampleAlerts.filter(alert => alert.status === 'resolved');
            break;
        case 'high':
            filteredAlerts = sampleAlerts.filter(alert => alert.priority === 'high' || alert.priority === 'critical');
            break;
    }
    
    const container = document.getElementById('alerts-list');
    container.innerHTML = filteredAlerts.map(alert => `
        <div class="alert-item ${alert.priority}">
            <div class="alert-header">
                <span class="alert-title">${alert.title}</span>
                <span class="alert-time">${alert.timestamp}</span>
            </div>
            <div class="alert-content">
                <p><strong>Type:</strong> ${alert.type.toUpperCase()}</p>
                <p><strong>Priority:</strong> ${alert.priority.toUpperCase()}</p>
                <p><strong>Area:</strong> ${alert.area}</p>
                <p><strong>Message:</strong> ${alert.message}</p>
                <p><strong>Status:</strong> ${alert.status.toUpperCase()}</p>
            </div>
            <div class="alert-actions">
                <button class="btn-primary" onclick="editAlert('${alert.id}')">Edit</button>
                <button class="btn-secondary" onclick="resolveAlert('${alert.id}')">Resolve</button>
            </div>
        </div>
    `).join('');
}

// Missing Reports
function loadMissingReports() {
    const container = document.getElementById('missing-reports');
    
    container.innerHTML = sampleMissingReports.map(report => `
        <div class="missing-report">
            <div class="missing-header">
                <span class="missing-id">Missing Report: ${report.id}</span>
                <span class="missing-status ${report.status}">${report.status.toUpperCase()}</span>
            </div>
            <div class="missing-content">
                <p><strong>Tourist:</strong> ${report.touristName} (${report.touristId})</p>
                <p><strong>Report Time:</strong> ${report.reportTime}</p>
                <p><strong>Last Known Location:</strong> ${report.lastKnownLocation}</p>
                <p><strong>E-FIR Number:</strong> ${report.efirNumber}</p>
                <p><strong>Assigned Officer:</strong> ${report.assignedOfficer}</p>
            </div>
            <div class="missing-actions">
                <button class="btn-primary" onclick="viewTouristDetails('${report.touristId}')">View Tourist Details</button>
                <button class="btn-secondary" onclick="viewEvidenceLog('${report.touristId}')">View Evidence Log</button>
                <button class="btn-secondary" onclick="updateMissingStatus('${report.id}')">Update Status</button>
            </div>
        </div>
    `).join('');
}

function filterMissingReports() {
    const filter = document.getElementById('missing-status-filter').value;
    let filteredReports = sampleMissingReports;
    
    if (filter !== 'all') {
        filteredReports = sampleMissingReports.filter(report => report.status === filter);
    }
    
    const container = document.getElementById('missing-reports');
    container.innerHTML = filteredReports.map(report => `
        <div class="missing-report">
            <div class="missing-header">
                <span class="missing-id">Missing Report: ${report.id}</span>
                <span class="missing-status ${report.status}">${report.status.toUpperCase()}</span>
            </div>
            <div class="missing-content">
                <p><strong>Tourist:</strong> ${report.touristName} (${report.touristId})</p>
                <p><strong>Report Time:</strong> ${report.reportTime}</p>
                <p><strong>Last Known Location:</strong> ${report.lastKnownLocation}</p>
                <p><strong>E-FIR Number:</strong> ${report.efirNumber}</p>
                <p><strong>Assigned Officer:</strong> ${report.assignedOfficer}</p>
            </div>
            <div class="missing-actions">
                <button class="btn-primary" onclick="viewTouristDetails('${report.touristId}')">View Tourist Details</button>
                <button class="btn-secondary" onclick="viewEvidenceLog('${report.touristId}')">View Evidence Log</button>
                <button class="btn-secondary" onclick="updateMissingStatus('${report.id}')">Update Status</button>
            </div>
        </div>
    `).join('');
}

// Feedback Management
function loadFeedbackData() {
    const container = document.getElementById('feedback-grid');
    
    container.innerHTML = sampleFeedback.map(feedback => `
        <div class="feedback-card">
            <div class="feedback-location">${feedback.location}</div>
            <div class="feedback-rating">
                ${generateStarRating(feedback.rating)}
            </div>
            <div class="feedback-content">
                <p><strong>Feedback:</strong> ${feedback.feedback}</p>
                <p><strong>Tourist ID:</strong> ${feedback.touristId}</p>
                <p><strong>Date:</strong> ${feedback.timestamp}</p>
                <p><strong>Status:</strong> <span class="feedback-status ${feedback.status}">${feedback.status.toUpperCase()}</span></p>
            </div>
            <div class="feedback-actions">
                ${feedback.actionRequired ? 
                    `<button class="btn-primary" onclick="takeFeedbackAction('${feedback.id}')">Take Action</button>` :
                    `<button class="btn-secondary" disabled>No Action Required</button>`
                }
                <button class="btn-secondary" onclick="markFeedbackResolved('${feedback.id}')">Mark Resolved</button>
            </div>
        </div>
    `).join('');
}

function generateStarRating(rating) {
    let stars = '';
    for (let i = 1; i <= 5; i++) {
        stars += `<span class="star ${i <= rating ? '' : 'empty'}">★</span>`;
    }
    return stars;
}

function filterFeedback() {
    const filter = document.getElementById('feedback-filter').value;
    let filteredFeedback = sampleFeedback;
    
    switch(filter) {
        case 'negative':
            filteredFeedback = sampleFeedback.filter(f => f.rating <= 2);
            break;
        case 'pending':
            filteredFeedback = sampleFeedback.filter(f => f.status === 'pending');
            break;
        case 'resolved':
            filteredFeedback = sampleFeedback.filter(f => f.status === 'resolved');
            break;
    }
    
    const container = document.getElementById('feedback-grid');
    container.innerHTML = filteredFeedback.map(feedback => `
        <div class="feedback-card">
            <div class="feedback-location">${feedback.location}</div>
            <div class="feedback-rating">
                ${generateStarRating(feedback.rating)}
            </div>
            <div class="feedback-content">
                <p><strong>Feedback:</strong> ${feedback.feedback}</p>
                <p><strong>Tourist ID:</strong> ${feedback.touristId}</p>
                <p><strong>Date:</strong> ${feedback.timestamp}</p>
                <p><strong>Status:</strong> <span class="feedback-status ${feedback.status}">${feedback.status.toUpperCase()}</span></p>
            </div>
            <div class="feedback-actions">
                ${feedback.actionRequired ? 
                    `<button class="btn-primary" onclick="takeFeedbackAction('${feedback.id}')">Take Action</button>` :
                    `<button class="btn-secondary" disabled>No Action Required</button>`
                }
                <button class="btn-secondary" onclick="markFeedbackResolved('${feedback.id}')">Mark Resolved</button>
            </div>
        </div>
    `).join('');
}

// Evidence Logs
function loadEvidenceData() {
    const container = document.getElementById('evidence-container');
    
    container.innerHTML = sampleEvidenceLogs.map(evidence => `
        <div class="evidence-item" onclick="showEvidenceDetails('${evidence.id}')">
            <div class="evidence-header">
                <span class="evidence-id">Evidence ID: ${evidence.id}</span>
                <span class="evidence-type">${evidence.type.replace('_', ' ').toUpperCase()}</span>
            </div>
            <div class="evidence-content">
                <p><strong>Tourist ID:</strong> ${evidence.touristId}</p>
                <p><strong>Incident ID:</strong> ${evidence.incidentId}</p>
                <p><strong>Timestamp:</strong> ${evidence.timestamp}</p>
                <p><strong>Hash:</strong> ${evidence.hash}</p>
                <p><strong>Verified:</strong> ${evidence.verified ? '✅ Yes' : '❌ No'}</p>
            </div>
        </div>
    `).join('');
}

function showEvidenceDetails(evidenceId) {
    const evidence = sampleEvidenceLogs.find(e => e.id === evidenceId);
    if (!evidence) return;
    
    const modal = document.getElementById('evidence-modal');
    const detailsContainer = document.getElementById('evidence-details');
    
    detailsContainer.innerHTML = `
        <div class="evidence-details">
            <div class="detail-section">
                <h3>Evidence Information</h3>
                <p><strong>Evidence ID:</strong> ${evidence.id}</p>
                <p><strong>Type:</strong> ${evidence.type.replace('_', ' ').toUpperCase()}</p>
                <p><strong>Tourist ID:</strong> ${evidence.touristId}</p>
                <p><strong>Incident ID:</strong> ${evidence.incidentId}</p>
                <p><strong>Timestamp:</strong> ${evidence.timestamp}</p>
                <p><strong>Blockchain Hash:</strong> ${evidence.hash}</p>
                <p><strong>Verified:</strong> ${evidence.verified ? '✅ Verified' : '❌ Not Verified'}</p>
            </div>
            
            <div class="detail-section">
                <h3>Evidence Data</h3>
                <pre>${JSON.stringify(evidence.data, null, 2)}</pre>
            </div>
            
            <div class="detail-actions">
                <button class="btn-primary" onclick="downloadEvidence('${evidence.id}')">
                    <i class="fas fa-download"></i> Download Evidence
                </button>
                <button class="btn-secondary" onclick="verifyEvidence('${evidence.id}')">
                    <i class="fas fa-check"></i> Verify Evidence
                </button>
            </div>
        </div>
    `;
    
    modal.style.display = 'block';
}

function searchEvidence() {
    const searchTerm = document.getElementById('evidence-search').value.toLowerCase();
    const filteredEvidence = sampleEvidenceLogs.filter(evidence => 
        evidence.touristId.toLowerCase().includes(searchTerm) ||
        evidence.incidentId.toLowerCase().includes(searchTerm) ||
        evidence.id.toLowerCase().includes(searchTerm)
    );
    
    const container = document.getElementById('evidence-container');
    container.innerHTML = filteredEvidence.map(evidence => `
        <div class="evidence-item" onclick="showEvidenceDetails('${evidence.id}')">
            <div class="evidence-header">
                <span class="evidence-id">Evidence ID: ${evidence.id}</span>
                <span class="evidence-type">${evidence.type.replace('_', ' ').toUpperCase()}</span>
            </div>
            <div class="evidence-content">
                <p><strong>Tourist ID:</strong> ${evidence.touristId}</p>
                <p><strong>Incident ID:</strong> ${evidence.incidentId}</p>
                <p><strong>Timestamp:</strong> ${evidence.timestamp}</p>
                <p><strong>Hash:</strong> ${evidence.hash}</p>
                <p><strong>Verified:</strong> ${evidence.verified ? '✅ Yes' : '❌ No'}</p>
            </div>
        </div>
    `).join('');
}

// Analytics
function loadAnalyticsData() {
    // Initialize charts
    initializeCharts();
}

function initializeCharts() {
    // Activity Chart
    const activityCtx = document.getElementById('activity-chart');
    if (activityCtx) {
        new Chart(activityCtx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                datasets: [{
                    label: 'Tourist Activity',
                    data: [1200, 1900, 3000, 5000, 2000, 3000],
                    borderColor: '#007bff',
                    backgroundColor: 'rgba(0, 123, 255, 0.1)',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }
    
    // Incident Chart
    const incidentCtx = document.getElementById('incident-chart');
    if (incidentCtx) {
        new Chart(incidentCtx, {
            type: 'doughnut',
            data: {
                labels: ['Security', 'Weather', 'Medical', 'Traffic'],
                datasets: [{
                    data: [30, 25, 20, 25],
                    backgroundColor: ['#dc3545', '#ffc107', '#28a745', '#007bff']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false
            }
        });
    }
    
    // Risk Chart
    const riskCtx = document.getElementById('risk-chart');
    if (riskCtx) {
        new Chart(riskCtx, {
            type: 'bar',
            data: {
                labels: ['Chandni Chowk', 'Paharganj', 'Karol Bagh', 'CP', 'Lajpat Nagar'],
                datasets: [{
                    label: 'Risk Level',
                    data: [8, 6, 7, 4, 3],
                    backgroundColor: ['#dc3545', '#ffc107', '#fd7e14', '#28a745', '#20c997']
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        max: 10
                    }
                }
            }
        });
    }
    
    // Response Time Chart
    const responseCtx = document.getElementById('response-chart');
    if (responseCtx) {
        new Chart(responseCtx, {
            type: 'line',
            data: {
                labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                datasets: [{
                    label: 'Average Response Time (minutes)',
                    data: [15, 12, 8, 10],
                    borderColor: '#28a745',
                    backgroundColor: 'rgba(40, 167, 69, 0.1)',
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }
}

// Utility Functions
function updateCurrentTime() {
    const now = new Date();
    const timeString = now.toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour12: true,
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    const timeElement = document.getElementById('current-time');
    if (timeElement) {
        timeElement.textContent = timeString;
    }
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.textContent = message;
    
    // Style the notification
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 1rem 1.5rem;
        background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#007bff'};
        color: white;
        border-radius: 5px;
        z-index: 10000;
        animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Modal Functions
function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Click outside modal to close
window.onclick = function(event) {
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
}

// Action Functions (These would connect to your backend in real implementation)
function trackTourist(touristId) {
    showSection('map');
    showNotification(`Tracking tourist ${touristId} on map`, 'info');
}

function contactTourist(touristId) {
    showNotification(`Contacting tourist ${touristId}`, 'info');
}

function viewEvidenceLog(touristId) {
    showSection('evidence');
    document.getElementById('evidence-search').value = touristId;
    searchEvidence();
    closeModal('tourist-modal');
}

function viewTouristDetails(touristId) {
    showTouristDetails(touristId);
}

function editAlert(alertId) {
    showNotification(`Editing alert ${alertId}`, 'info');
    // In real implementation, open edit modal with alert data
}

function resolveAlert(alertId) {
    const alert = sampleAlerts.find(a => a.id === alertId);
    if (alert) {
        alert.status = 'resolved';
        loadAlertData();
        showNotification(`Alert ${alertId} resolved`, 'success');
    }
}

function updateMissingStatus(reportId) {
    const report = sampleMissingReports.find(r => r.id === reportId);
    if (report) {
        // Create a simple status update dialog
        const newStatus = prompt(`Update status for ${report.id}:\n\nCurrent: ${report.status}\n\nEnter new status (pending/investigating/resolved):`, report.status);
        if (newStatus && ['pending', 'investigating', 'resolved'].includes(newStatus.toLowerCase())) {
            report.status = newStatus.toLowerCase();
            loadMissingReports();
            showNotification(`Report ${reportId} status updated to ${newStatus}`, 'success');
        } else if (newStatus) {
            showNotification('Invalid status. Use: pending, investigating, or resolved', 'error');
        }
    }
}

function takeFeedbackAction(feedbackId) {
    const feedback = sampleFeedback.find(f => f.id === feedbackId);
    if (feedback) {
        const action = prompt(`Take action on feedback for ${feedback.location}:\n\nFeedback: "${feedback.feedback}"\n\nEnter action taken:`, '');
        if (action) {
            feedback.actionTaken = action;
            feedback.status = 'resolved';
            feedback.actionRequired = false;
            loadFeedbackData();
            showNotification(`Action taken on feedback ${feedbackId}`, 'success');
        }
    }
}

function markFeedbackResolved(feedbackId) {
    const feedback = sampleFeedback.find(f => f.id === feedbackId);
    if (feedback) {
        feedback.status = 'resolved';
        feedback.actionRequired = false;
        loadFeedbackData();
        showNotification(`Feedback ${feedbackId} marked as resolved`, 'success');
    }
}

function downloadEvidence(evidenceId) {
    const evidence = sampleEvidenceLogs.find(e => e.id === evidenceId);
    if (evidence) {
        // Create downloadable JSON file
        const dataStr = JSON.stringify(evidence, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `evidence_${evidenceId}.json`;
        link.click();
        URL.revokeObjectURL(url);
        showNotification(`Evidence ${evidenceId} downloaded`, 'success');
    }
}

function verifyEvidence(evidenceId) {
    const evidence = sampleEvidenceLogs.find(e => e.id === evidenceId);
    if (evidence) {
        evidence.verified = true;
        evidence.verifiedBy = currentUser.username;
        evidence.verifiedAt = new Date().toISOString();
        showEvidenceDetails(evidenceId); // Refresh the modal
        showNotification(`Evidence ${evidenceId} verified`, 'success');
    }
}

function generateReport() {
    const startDate = document.getElementById('start-date').value;
    const endDate = document.getElementById('end-date').value;
    
    if (startDate && endDate) {
        // Generate sample report data
        const reportData = {
            period: `${startDate} to ${endDate}`,
            totalTourists: sampleTourists.length,
            activeAlerts: sampleAlerts.filter(a => a.status === 'active').length,
            missingReports: sampleMissingReports.length,
            resolvedIncidents: sampleAlerts.filter(a => a.status === 'resolved').length,
            generatedBy: currentUser.username,
            generatedAt: new Date().toISOString()
        };
        
        // Download report as JSON
        const dataStr = JSON.stringify(reportData, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `safetour_report_${startDate}_to_${endDate}.json`;
        link.click();
        URL.revokeObjectURL(url);
        
        showNotification(`Report generated for ${startDate} to ${endDate}`, 'success');
    } else {
        showNotification('Please select both start and end dates', 'error');
    }
}

function refreshAlerts() {
    loadAlertData();
    showNotification('Alerts refreshed', 'success');
}

// Additional missing functions for better functionality
function sendEmergencyAlert(touristId) {
    const tourist = sampleTourists.find(t => t.id === touristId);
    if (tourist) {
        const alert = {
            id: 'A' + Date.now(),
            type: 'emergency',
            priority: 'critical',
            title: 'Emergency Alert Sent',
            message: `Emergency alert sent to ${tourist.name} (${touristId})`,
            area: `${tourist.location.lat}, ${tourist.location.lng}`,
            timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
            status: 'active',
            touristId: touristId
        };
        sampleAlerts.unshift(alert);
        showNotification(`Emergency alert sent to ${tourist.name}`, 'success');
    }
}

function assignOfficer(reportId) {
    const report = sampleMissingReports.find(r => r.id === reportId);
    if (report) {
        const officer = prompt(`Assign officer to ${report.id}:\n\nCurrent: ${report.assignedOfficer}\n\nEnter officer name:`, report.assignedOfficer);
        if (officer) {
            report.assignedOfficer = officer;
            report.status = 'investigating';
            loadMissingReports();
            showNotification(`Officer ${officer} assigned to ${reportId}`, 'success');
        }
    }
}

function exportTouristData() {
    const dataStr = JSON.stringify(sampleTourists, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tourist_data.json';
    link.click();
    URL.revokeObjectURL(url);
    showNotification('Tourist data exported', 'success');
}

function broadcastAlert() {
    const message = prompt('Enter alert message to broadcast to all tourists:', '');
    if (message) {
        const alert = {
            id: 'A' + Date.now(),
            type: 'broadcast',
            priority: 'medium',
            title: 'Broadcast Alert',
            message: message,
            area: 'All Areas',
            timestamp: new Date().toISOString().slice(0, 19).replace('T', ' '),
            status: 'active'
        };
        sampleAlerts.unshift(alert);
        loadAlertData();
        showNotification('Alert broadcasted to all tourists', 'success');
    }
}

// Add CSS animation for notifications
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
`;
document.head.appendChild(style);