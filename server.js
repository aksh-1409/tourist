// SafeTour Backend Server
// This server handles all the backend functionality for the Tourist Safety System

const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

// In-memory database (In production, use MongoDB/PostgreSQL)
let database = {
    tourists: [],
    alerts: [],
    missingReports: [],
    feedbackReports: [],
    evidenceLogs: [],
    users: [
        { username: 'tourist_admin', password: 'admin123', department: 'tourist' },
        { username: 'police_admin', password: 'admin123', department: 'police' }
    ],
    riskZones: [],
    incidents: []
};

// Initialize with sample data
initializeSampleData();

// Routes

// Serve the main application
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Authentication Routes
app.post('/api/auth/login', (req, res) => {
    const { username, password, department } = req.body;
    
    const user = database.users.find(u => 
        u.username === username && 
        u.password === password && 
        u.department === department
    );
    
    if (user) {
        res.json({
            success: true,
            user: {
                username: user.username,
                department: user.department,
                loginTime: new Date().toISOString()
            }
        });
    } else {
        res.status(401).json({
            success: false,
            message: 'Invalid credentials'
        });
    }
});

// Tourist Management Routes
app.get('/api/tourists', (req, res) => {
    const { search, status, limit = 50 } = req.query;
    let tourists = database.tourists;
    
    if (search) {
        tourists = tourists.filter(t => 
            t.name.toLowerCase().includes(search.toLowerCase()) ||
            t.id.toLowerCase().includes(search.toLowerCase()) ||
            t.phone.includes(search)
        );
    }
    
    if (status) {
        tourists = tourists.filter(t => t.status === status);
    }
    
    res.json({
        success: true,
        data: tourists.slice(0, parseInt(limit)),
        total: tourists.length
    });
});

app.get('/api/tourists/:id', (req, res) => {
    const tourist = database.tourists.find(t => t.id === req.params.id);
    
    if (tourist) {
        res.json({
            success: true,
            data: tourist
        });
    } else {
        res.status(404).json({
            success: false,
            message: 'Tourist not found'
        });
    }
});

app.put('/api/tourists/:id/status', (req, res) => {
    const { status } = req.body;
    const tourist = database.tourists.find(t => t.id === req.params.id);
    
    if (tourist) {
        tourist.status = status;
        tourist.lastUpdated = new Date().toISOString();
        
        // Log the status change
        logEvidence(tourist.id, 'status_change', {
            oldStatus: tourist.status,
            newStatus: status,
            updatedBy: req.body.updatedBy || 'system'
        });
        
        res.json({
            success: true,
            data: tourist
        });
    } else {
        res.status(404).json({
            success: false,
            message: 'Tourist not found'
        });
    }
});

// Alert Management Routes
app.get('/api/alerts', (req, res) => {
    const { status, priority, type } = req.query;
    let alerts = database.alerts;
    
    if (status) {
        alerts = alerts.filter(a => a.status === status);
    }
    
    if (priority) {
        alerts = alerts.filter(a => a.priority === priority);
    }
    
    if (type) {
        alerts = alerts.filter(a => a.type === type);
    }
    
    res.json({
        success: true,
        data: alerts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    });
});

app.post('/api/alerts', (req, res) => {
    const alert = {
        id: 'A' + Date.now(),
        ...req.body,
        timestamp: new Date().toISOString(),
        status: 'active',
        createdBy: req.body.createdBy || 'system'
    };
    
    database.alerts.unshift(alert);
    
    // Notify affected tourists (in real implementation, use push notifications)
    notifyTouristsInArea(alert.area, alert);
    
    res.json({
        success: true,
        data: alert
    });
});

app.put('/api/alerts/:id', (req, res) => {
    const alert = database.alerts.find(a => a.id === req.params.id);
    
    if (alert) {
        Object.assign(alert, req.body);
        alert.lastUpdated = new Date().toISOString();
        
        res.json({
            success: true,
            data: alert
        });
    } else {
        res.status(404).json({
            success: false,
            message: 'Alert not found'
        });
    }
});

// Missing Reports Routes (Auto E-FIR)
app.get('/api/missing-reports', (req, res) => {
    const { status } = req.query;
    let reports = database.missingReports;
    
    if (status) {
        reports = reports.filter(r => r.status === status);
    }
    
    res.json({
        success: true,
        data: reports.sort((a, b) => new Date(b.reportTime) - new Date(a.reportTime))
    });
});

app.post('/api/missing-reports', (req, res) => {
    const report = {
        id: 'MR' + Date.now(),
        ...req.body,
        reportTime: new Date().toISOString(),
        status: 'pending',
        efirNumber: 'FIR-' + new Date().getFullYear() + '-' + String(Date.now()).slice(-6)
    };
    
    database.missingReports.unshift(report);
    
    // Auto-generate E-FIR
    generateEFIR(report);
    
    res.json({
        success: true,
        data: report
    });
});

app.put('/api/missing-reports/:id/status', (req, res) => {
    const { status, assignedOfficer, notes } = req.body;
    const report = database.missingReports.find(r => r.id === req.params.id);
    
    if (report) {
        report.status = status;
        report.assignedOfficer = assignedOfficer;
        report.notes = notes;
        report.lastUpdated = new Date().toISOString();
        
        res.json({
            success: true,
            data: report
        });
    } else {
        res.status(404).json({
            success: false,
            message: 'Missing report not found'
        });
    }
});

// Feedback Management Routes
app.get('/api/feedback', (req, res) => {
    const { location, rating, status } = req.query;
    let feedback = database.feedbackReports;
    
    if (location) {
        feedback = feedback.filter(f => 
            f.location.toLowerCase().includes(location.toLowerCase())
        );
    }
    
    if (rating) {
        feedback = feedback.filter(f => f.rating <= parseInt(rating));
    }
    
    if (status) {
        feedback = feedback.filter(f => f.status === status);
    }
    
    res.json({
        success: true,
        data: feedback.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    });
});

app.post('/api/feedback', (req, res) => {
    const feedback = {
        id: 'F' + Date.now(),
        ...req.body,
        timestamp: new Date().toISOString(),
        status: 'pending',
        actionRequired: req.body.rating <= 2 // Negative feedback requires action
    };
    
    database.feedbackReports.unshift(feedback);
    
    // Check if location needs attention
    checkLocationFeedback(feedback.location);
    
    res.json({
        success: true,
        data: feedback
    });
});

app.put('/api/feedback/:id/action', (req, res) => {
    const { action, actionTaken, resolvedBy } = req.body;
    const feedback = database.feedbackReports.find(f => f.id === req.params.id);
    
    if (feedback) {
        feedback.status = 'resolved';
        feedback.actionTaken = actionTaken;
        feedback.resolvedBy = resolvedBy;
        feedback.resolvedAt = new Date().toISOString();
        feedback.actionRequired = false;
        
        res.json({
            success: true,
            data: feedback
        });
    } else {
        res.status(404).json({
            success: false,
            message: 'Feedback not found'
        });
    }
});

// Evidence Logs Routes (Blockchain-based)
app.get('/api/evidence', (req, res) => {
    const { touristId, incidentId, type } = req.query;
    let evidence = database.evidenceLogs;
    
    if (touristId) {
        evidence = evidence.filter(e => e.touristId === touristId);
    }
    
    if (incidentId) {
        evidence = evidence.filter(e => e.incidentId === incidentId);
    }
    
    if (type) {
        evidence = evidence.filter(e => e.type === type);
    }
    
    res.json({
        success: true,
        data: evidence.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    });
});

app.get('/api/evidence/:id', (req, res) => {
    const evidence = database.evidenceLogs.find(e => e.id === req.params.id);
    
    if (evidence) {
        res.json({
            success: true,
            data: evidence
        });
    } else {
        res.status(404).json({
            success: false,
            message: 'Evidence not found'
        });
    }
});

app.post('/api/evidence/verify/:id', (req, res) => {
    const evidence = database.evidenceLogs.find(e => e.id === req.params.id);
    
    if (evidence) {
        evidence.verified = true;
        evidence.verifiedBy = req.body.verifiedBy;
        evidence.verifiedAt = new Date().toISOString();
        
        res.json({
            success: true,
            data: evidence
        });
    } else {
        res.status(404).json({
            success: false,
            message: 'Evidence not found'
        });
    }
});

// Analytics Routes
app.get('/api/analytics/dashboard', (req, res) => {
    const stats = {
        totalTourists: database.tourists.length,
        activeTourists: database.tourists.filter(t => t.status === 'safe').length,
        activeAlerts: database.alerts.filter(a => a.status === 'active').length,
        missingReports: database.missingReports.length,
        pendingFeedback: database.feedbackReports.filter(f => f.actionRequired).length,
        evidenceLogs: database.evidenceLogs.length
    };
    
    res.json({
        success: true,
        data: stats
    });
});

app.get('/api/analytics/trends', (req, res) => {
    const { startDate, endDate, type } = req.query;
    
    // Generate trend data based on type
    let trendData = [];
    
    switch(type) {
        case 'tourist_activity':
            trendData = generateTouristActivityTrends(startDate, endDate);
            break;
        case 'incident_types':
            trendData = generateIncidentTypeTrends(startDate, endDate);
            break;
        case 'risk_zones':
            trendData = generateRiskZoneTrends(startDate, endDate);
            break;
        case 'response_times':
            trendData = generateResponseTimeTrends(startDate, endDate);
            break;
    }
    
    res.json({
        success: true,
        data: trendData
    });
});

// Real-time Location Updates (from mobile app)
app.post('/api/location/update', (req, res) => {
    const { touristId, location, timestamp } = req.body;
    
    const tourist = database.tourists.find(t => t.id === touristId);
    if (tourist) {
        tourist.location = location;
        tourist.lastSeen = timestamp || new Date().toISOString();
        
        // Log location update
        logEvidence(touristId, 'location_update', {
            location: location,
            timestamp: timestamp
        });
        
        // Check for geo-fencing alerts
        checkGeoFencing(touristId, location);
        
        res.json({
            success: true,
            message: 'Location updated successfully'
        });
    } else {
        res.status(404).json({
            success: false,
            message: 'Tourist not found'
        });
    }
});

// Panic Button Handler
app.post('/api/panic/:touristId', (req, res) => {
    const touristId = req.params.touristId;
    const tourist = database.tourists.find(t => t.id === touristId);
    
    if (tourist) {
        // Update tourist status to danger
        tourist.status = 'danger';
        tourist.lastSeen = new Date().toISOString();
        
        // Log panic button press
        logEvidence(touristId, 'panic_button', {
            location: tourist.location,
            timestamp: new Date().toISOString(),
            emergencyContactsNotified: tourist.emergencyContacts
        });
        
        // Create emergency alert
        const alert = {
            id: 'A' + Date.now(),
            type: 'emergency',
            priority: 'critical',
            title: 'PANIC BUTTON ACTIVATED',
            message: `Tourist ${tourist.name} (${touristId}) has activated panic button`,
            area: `${tourist.location.lat}, ${tourist.location.lng}`,
            timestamp: new Date().toISOString(),
            status: 'active',
            touristId: touristId
        };
        
        database.alerts.unshift(alert);
        
        // Notify emergency services
        notifyEmergencyServices(tourist);
        
        res.json({
            success: true,
            message: 'Emergency alert activated',
            alert: alert
        });
    } else {
        res.status(404).json({
            success: false,
            message: 'Tourist not found'
        });
    }
});

// Utility Functions
function initializeSampleData() {
    // Initialize with sample tourists
    database.tourists = [
        {
            id: 'T001',
            name: 'Rajesh Kumar',
            phone: '+91-9876543210',
            email: 'rajesh@example.com',
            location: { lat: 28.6139, lng: 77.2090 },
            status: 'safe',
            lastSeen: new Date().toISOString(),
            digitalId: 'DID-001-2024',
            itinerary: ['Red Fort', 'India Gate', 'Lotus Temple'],
            emergencyContacts: ['+91-9876543211', '+91-9876543212'],
            ekyc: {
                verified: true,
                documentType: 'aadhaar',
                documentNumber: 'XXXX-XXXX-1234'
            }
        },
        {
            id: 'T002',
            name: 'Priya Sharma',
            phone: '+91-9876543213',
            email: 'priya@example.com',
            location: { lat: 28.5244, lng: 77.1855 },
            status: 'warning',
            lastSeen: new Date(Date.now() - 3600000).toISOString(), // 1 hour ago
            digitalId: 'DID-002-2024',
            itinerary: ['Qutub Minar', 'Humayun Tomb'],
            emergencyContacts: ['+91-9876543214', '+91-9876543215'],
            ekyc: {
                verified: true,
                documentType: 'passport',
                documentNumber: 'P1234567'
            }
        }
    ];
    
    // Initialize with sample alerts
    database.alerts = [
        {
            id: 'A001',
            type: 'weather',
            priority: 'high',
            title: 'Heavy Rain Warning',
            message: 'Heavy rainfall expected in Central Delhi. Tourists advised to stay indoors.',
            area: 'Central Delhi',
            timestamp: new Date().toISOString(),
            status: 'active'
        }
    ];
}

function logEvidence(touristId, type, data) {
    const evidence = {
        id: 'EV' + Date.now(),
        touristId: touristId,
        incidentId: 'INC' + Date.now(),
        type: type,
        timestamp: new Date().toISOString(),
        data: data,
        hash: generateHash(JSON.stringify(data) + Date.now()),
        verified: false
    };
    
    database.evidenceLogs.unshift(evidence);
    return evidence;
}

function generateHash(data) {
    // Simple hash function (in production, use proper cryptographic hash)
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
        const char = data.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(16);
}

function notifyTouristsInArea(area, alert) {
    // In real implementation, send push notifications to tourists in the area
    console.log(`Notifying tourists in ${area} about: ${alert.title}`);
}

function generateEFIR(report) {
    // Auto-generate E-FIR document
    console.log(`Generating E-FIR for missing report: ${report.id}`);
    
    // In real implementation, integrate with police FIR system
    const efir = {
        number: report.efirNumber,
        touristId: report.touristId,
        reportTime: report.reportTime,
        generatedAt: new Date().toISOString(),
        status: 'filed'
    };
    
    return efir;
}

function checkLocationFeedback(location) {
    const locationFeedback = database.feedbackReports.filter(f => 
        f.location === location && f.rating <= 2
    );
    
    if (locationFeedback.length >= 5) {
        // Create alert for tourist department
        const alert = {
            id: 'A' + Date.now(),
            type: 'feedback',
            priority: 'medium',
            title: 'Location Requires Attention',
            message: `Multiple negative feedback received for ${location}`,
            area: location,
            timestamp: new Date().toISOString(),
            status: 'active'
        };
        
        database.alerts.unshift(alert);
    }
}

function checkGeoFencing(touristId, location) {
    // Check if tourist is entering a risk zone
    const riskZones = [
        { name: 'High Crime Area', lat: 28.6562, lng: 77.2410, radius: 1000 },
        { name: 'Flood Prone Area', lat: 28.5244, lng: 77.1855, radius: 500 }
    ];
    
    riskZones.forEach(zone => {
        const distance = calculateDistance(location.lat, location.lng, zone.lat, zone.lng);
        if (distance <= zone.radius) {
            // Send geo-fencing alert
            const alert = {
                id: 'A' + Date.now(),
                type: 'geofencing',
                priority: 'high',
                title: 'Geo-fencing Alert',
                message: `Tourist ${touristId} has entered ${zone.name}`,
                area: zone.name,
                timestamp: new Date().toISOString(),
                status: 'active',
                touristId: touristId
            };
            
            database.alerts.unshift(alert);
        }
    });
}

function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = lat1 * Math.PI/180;
    const φ2 = lat2 * Math.PI/180;
    const Δφ = (lat2-lat1) * Math.PI/180;
    const Δλ = (lon2-lon1) * Math.PI/180;

    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

    return R * c;
}

function notifyEmergencyServices(tourist) {
    console.log(`Notifying emergency services for tourist: ${tourist.name} at location: ${tourist.location.lat}, ${tourist.location.lng}`);
    // In real implementation, integrate with emergency services API
}

function generateTouristActivityTrends(startDate, endDate) {
    // Generate sample trend data
    return [
        { date: '2024-01-01', count: 1200 },
        { date: '2024-01-02', count: 1350 },
        { date: '2024-01-03', count: 1100 },
        { date: '2024-01-04', count: 1450 },
        { date: '2024-01-05', count: 1600 }
    ];
}

function generateIncidentTypeTrends(startDate, endDate) {
    return [
        { type: 'Security', count: 30 },
        { type: 'Weather', count: 25 },
        { type: 'Medical', count: 20 },
        { type: 'Traffic', count: 25 }
    ];
}

function generateRiskZoneTrends(startDate, endDate) {
    return [
        { zone: 'Chandni Chowk', riskLevel: 8 },
        { zone: 'Paharganj', riskLevel: 6 },
        { zone: 'Karol Bagh', riskLevel: 7 },
        { zone: 'Connaught Place', riskLevel: 4 },
        { zone: 'Lajpat Nagar', riskLevel: 3 }
    ];
}

function generateResponseTimeTrends(startDate, endDate) {
    return [
        { period: 'Week 1', avgTime: 15 },
        { period: 'Week 2', avgTime: 12 },
        { period: 'Week 3', avgTime: 8 },
        { period: 'Week 4', avgTime: 10 }
    ];
}

// Start server
app.listen(PORT, () => {
    console.log(`SafeTour Server running on port ${PORT}`);
    console.log(`Dashboard available at: http://localhost:${PORT}`);
});

module.exports = app;