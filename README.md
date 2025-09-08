# SafeTour - Tourist Safety Monitoring Dashboard

A comprehensive web application for Tourist Department and Police Department to monitor and manage tourist safety in real-time.

## Features

### Core Functionality
- **Real-time Tourist Monitoring**: Track all registered tourists on live map
- **Digital ID Management**: Access tourist digital IDs created through E-KYC
- **Evidence Logging System**: Blockchain-based tamper-proof evidence logging
- **Automatic Missing Reports**: Auto E-FIR generation when tourists go missing
- **Alert Management**: Send manual alerts to tourists in specific regions
- **Feedback Management**: Handle tourist feedback and take necessary actions
- **Analytics Dashboard**: Comprehensive analytics and reporting

### Tourist Features (Mobile App Integration)
- **Multilingual Support**: 10+ Indian languages + English
- **Voice Assistance**: For disabled tourists (blind people)
- **E-KYC Integration**: Aadhaar/Passport verification
- **Digital ID Creation**: Blockchain-based secure digital identity
- **Trip Itinerary Planning**: AI-powered trip planning
- **Geo-fencing Alerts**: Automatic alerts for danger zones
- **Panic Button (SOS)**: Emergency alert system
- **Real-time Tracking**: Optional location sharing
- **Rating & Feedback**: Place rating and feedback system

### Department Features
- **Live Map Monitoring**: Tourist clusters and risk zone heat maps
- **Tourist Information Access**: Complete tourist profiles and itineraries
- **Evidence Log Access**: Tamper-proof incident evidence
- **Missing Person Management**: Auto E-FIR and investigation tracking
- **Alert Broadcasting**: Send alerts to specific areas or all tourists
- **Feedback Analysis**: Monitor and act on negative feedback

## Technology Stack

### Frontend
- **HTML5/CSS3**: Modern responsive design
- **JavaScript (ES6+)**: Interactive functionality
- **Leaflet.js**: Interactive maps
- **Chart.js**: Data visualization
- **Font Awesome**: Icons

### Backend
- **Node.js**: Server runtime
- **Express.js**: Web framework
- **MongoDB**: Database (configurable)
- **Socket.io**: Real-time communication
- **JWT**: Authentication
- **Bcrypt**: Password hashing

### Security & Blockchain
- **Blockchain Evidence Logging**: Tamper-proof evidence storage
- **E-KYC Integration**: Aadhaar/Passport verification
- **Encrypted Data Storage**: Secure tourist information
- **Role-based Access Control**: Department-specific permissions

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- MongoDB (optional - uses in-memory storage by default)

### Quick Start

1. **Clone/Download the project**
   ```bash
   cd e:\tourist
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the server**
   ```bash
   npm start
   ```

4. **Access the dashboard**
   Open your browser and go to: `http://localhost:3000`

### Default Login Credentials

**Tourist Department:**
- Username: `tourist_admin`
- Password: `admin123`
- Department: `Tourist Department`

**Police Department:**
- Username: `police_admin`
- Password: `admin123`
- Department: `Police Department`

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login

### Tourist Management
- `GET /api/tourists` - Get all tourists
- `GET /api/tourists/:id` - Get specific tourist
- `PUT /api/tourists/:id/status` - Update tourist status
- `POST /api/location/update` - Update tourist location (from mobile app)

### Alert Management
- `GET /api/alerts` - Get all alerts
- `POST /api/alerts` - Create new alert
- `PUT /api/alerts/:id` - Update alert

### Missing Reports (Auto E-FIR)
- `GET /api/missing-reports` - Get missing reports
- `POST /api/missing-reports` - Create missing report
- `PUT /api/missing-reports/:id/status` - Update report status

### Feedback Management
- `GET /api/feedback` - Get feedback reports
- `POST /api/feedback` - Submit feedback (from mobile app)
- `PUT /api/feedback/:id/action` - Take action on feedback

### Evidence Logs
- `GET /api/evidence` - Get evidence logs
- `GET /api/evidence/:id` - Get specific evidence
- `POST /api/evidence/verify/:id` - Verify evidence

### Emergency
- `POST /api/panic/:touristId` - Handle panic button activation

### Analytics
- `GET /api/analytics/dashboard` - Dashboard statistics
- `GET /api/analytics/trends` - Trend analysis data

## Mobile App Integration

The web dashboard is designed to work seamlessly with the mobile application. The mobile app should send data to the following endpoints:

### Tourist Registration
```javascript
POST /api/tourists/register
{
  "name": "Tourist Name",
  "phone": "+91-XXXXXXXXXX",
  "email": "email@example.com",
  "ekyc": {
    "documentType": "aadhaar|passport",
    "documentNumber": "XXXX-XXXX-XXXX",
    "verified": true
  }
}
```

### Location Updates
```javascript
POST /api/location/update
{
  "touristId": "T001",
  "location": {
    "lat": 28.6139,
    "lng": 77.2090
  },
  "timestamp": "2024-01-15T14:30:00Z"
}
```

### Panic Button
```javascript
POST /api/panic/T001
{
  "location": {
    "lat": 28.6139,
    "lng": 77.2090
  }
}
```

### Feedback Submission
```javascript
POST /api/feedback
{
  "touristId": "T001",
  "location": "Red Fort",
  "rating": 2,
  "feedback": "Too crowded, poor maintenance"
}
```

## Configuration

### Environment Variables
Create a `.env` file in the root directory:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/safetour
JWT_SECRET=your_jwt_secret_key
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
EMAIL_HOST=smtp.gmail.com
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_email_password
```

### Database Configuration
By default, the application uses in-memory storage. To use MongoDB:

1. Install MongoDB
2. Update the connection string in `server.js`
3. Uncomment MongoDB-related code

## Security Features

### Evidence Logging System
- **Tamper-proof**: All evidence is hashed and stored securely
- **Blockchain Integration**: Ready for blockchain implementation
- **Audit Trail**: Complete history of all actions
- **Legal Compliance**: Evidence format suitable for legal proceedings

### Data Protection
- **Encrypted Storage**: Sensitive data is encrypted
- **Access Control**: Role-based permissions
- **Audit Logs**: All actions are logged
- **GDPR Compliance**: Data protection standards

## Deployment

### Production Deployment

1. **Set up production environment**
   ```bash
   npm install --production
   ```

2. **Configure environment variables**
   ```bash
   export NODE_ENV=production
   export PORT=80
   export MONGODB_URI=your_production_db_url
   ```

3. **Start with PM2 (recommended)**
   ```bash
   npm install -g pm2
   pm2 start server.js --name safetour-dashboard
   ```

### Docker Deployment
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install --production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## Monitoring & Analytics

### Dashboard Metrics
- Total active tourists
- Active alerts and incidents
- Missing reports status
- Risk zone analysis
- Response time analytics

### Real-time Features
- Live tourist location tracking
- Instant alert notifications
- Real-time status updates
- Emergency response coordination

## Support & Maintenance

### Logging
- Application logs are stored in `/logs` directory
- Error tracking and monitoring
- Performance metrics

### Backup & Recovery
- Regular database backups
- Evidence log preservation
- Disaster recovery procedures

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Contact

For support or questions:
- Email: support@safetour.gov.in
- Phone: +91-11-XXXXXXXX
- Website: https://safetour.gov.in

---

**SafeTour Dashboard v1.0.0**  
*Your safety is our priority*