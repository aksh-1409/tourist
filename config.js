// SafeTour Configuration File
// This file contains all configuration settings for the application

const config = {
    // Server Configuration
    server: {
        port: process.env.PORT || 3000,
        host: process.env.HOST || 'localhost',
        environment: process.env.NODE_ENV || 'development'
    },

    // Database Configuration
    database: {
        mongodb: {
            uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/safetour',
            options: {
                useNewUrlParser: true,
                useUnifiedTopology: true
            }
        },
        // Use in-memory storage if MongoDB is not available
        useInMemory: process.env.USE_IN_MEMORY === 'true' || true
    },

    // Authentication Configuration
    auth: {
        jwtSecret: process.env.JWT_SECRET || 'safetour_secret_key_2024',
        jwtExpiration: process.env.JWT_EXPIRATION || '24h',
        bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS) || 10
    },

    // Emergency Services Configuration
    emergency: {
        police: {
            number: '100',
            smsGateway: process.env.POLICE_SMS_GATEWAY,
            emailAlert: process.env.POLICE_EMAIL
        },
        ambulance: {
            number: '108',
            smsGateway: process.env.AMBULANCE_SMS_GATEWAY,
            emailAlert: process.env.AMBULANCE_EMAIL
        },
        fire: {
            number: '101',
            smsGateway: process.env.FIRE_SMS_GATEWAY,
            emailAlert: process.env.FIRE_EMAIL
        }
    },

    // Notification Services
    notifications: {
        twilio: {
            accountSid: process.env.TWILIO_ACCOUNT_SID,
            authToken: process.env.TWILIO_AUTH_TOKEN,
            fromNumber: process.env.TWILIO_FROM_NUMBER
        },
        email: {
            host: process.env.EMAIL_HOST || 'smtp.gmail.com',
            port: parseInt(process.env.EMAIL_PORT) || 587,
            secure: process.env.EMAIL_SECURE === 'true' || false,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        },
        pushNotifications: {
            fcmServerKey: process.env.FCM_SERVER_KEY,
            vapidPublicKey: process.env.VAPID_PUBLIC_KEY,
            vapidPrivateKey: process.env.VAPID_PRIVATE_KEY
        }
    },

    // Geo-fencing Configuration
    geofencing: {
        riskZones: [
            {
                name: 'High Crime Area - Chandni Chowk',
                coordinates: { lat: 28.6562, lng: 77.2410 },
                radius: 1000, // meters
                riskLevel: 'high',
                alertMessage: 'You are entering a high crime area. Please be cautious.'
            },
            {
                name: 'Flood Prone Area - Yamuna Banks',
                coordinates: { lat: 28.5244, lng: 77.1855 },
                radius: 500,
                riskLevel: 'medium',
                alertMessage: 'Flood prone area during monsoon season.'
            },
            {
                name: 'Traffic Congestion Zone - Connaught Place',
                coordinates: { lat: 28.6315, lng: 77.2167 },
                radius: 800,
                riskLevel: 'low',
                alertMessage: 'Heavy traffic area. Use public transport.'
            }
        ],
        checkInterval: 30000, // 30 seconds
        alertRadius: 5000 // 5 km radius for alerts
    },

    // Missing Person Detection
    missingPersonDetection: {
        inactivityThreshold: 6 * 60 * 60 * 1000, // 6 hours in milliseconds
        checkInterval: 30 * 60 * 1000, // 30 minutes
        safeZones: [
            'hotel', 'hospital', 'police_station', 'embassy', 'airport'
        ],
        autoEFIR: {
            enabled: true,
            policeStationAPI: process.env.POLICE_STATION_API,
            efirTemplate: 'templates/efir_template.json'
        }
    },

    // Evidence Logging (Blockchain)
    evidenceLogging: {
        blockchain: {
            enabled: process.env.BLOCKCHAIN_ENABLED === 'true' || false,
            network: process.env.BLOCKCHAIN_NETWORK || 'testnet',
            contractAddress: process.env.EVIDENCE_CONTRACT_ADDRESS,
            privateKey: process.env.BLOCKCHAIN_PRIVATE_KEY
        },
        encryption: {
            algorithm: 'aes-256-gcm',
            keyLength: 32,
            ivLength: 16
        },
        retention: {
            period: 7 * 365 * 24 * 60 * 60 * 1000, // 7 years
            archiveAfter: 2 * 365 * 24 * 60 * 60 * 1000 // 2 years
        }
    },

    // E-KYC Integration
    ekyc: {
        aadhaar: {
            apiUrl: process.env.AADHAAR_API_URL,
            apiKey: process.env.AADHAAR_API_KEY,
            enabled: process.env.AADHAAR_ENABLED === 'true' || false
        },
        passport: {
            apiUrl: process.env.PASSPORT_API_URL,
            apiKey: process.env.PASSPORT_API_KEY,
            enabled: process.env.PASSPORT_ENABLED === 'true' || false
        },
        verification: {
            timeout: 30000, // 30 seconds
            retryAttempts: 3
        }
    },

    // Trip Itinerary AI
    itinerary: {
        aiService: {
            provider: process.env.AI_PROVIDER || 'openai',
            apiKey: process.env.AI_API_KEY,
            model: process.env.AI_MODEL || 'gpt-3.5-turbo'
        },
        placesAPI: {
            googleMapsKey: process.env.GOOGLE_MAPS_API_KEY,
            enabled: process.env.GOOGLE_PLACES_ENABLED === 'true' || false
        },
        recommendations: {
            maxSuggestions: 10,
            radiusKm: 50,
            categories: ['tourist_attraction', 'restaurant', 'hotel', 'shopping']
        }
    },

    // Real-time Tracking
    realTimeTracking: {
        updateInterval: 30000, // 30 seconds
        batchSize: 100,
        compression: true,
        websocket: {
            enabled: true,
            port: process.env.WS_PORT || 3001
        }
    },

    // Analytics Configuration
    analytics: {
        dataRetention: {
            raw: 90 * 24 * 60 * 60 * 1000, // 90 days
            aggregated: 2 * 365 * 24 * 60 * 60 * 1000 // 2 years
        },
        reporting: {
            autoGenerate: true,
            schedule: '0 0 * * 0', // Weekly on Sunday
            recipients: process.env.REPORT_RECIPIENTS?.split(',') || []
        }
    },

    // Rate Limiting
    rateLimiting: {
        windowMs: 15 * 60 * 1000, // 15 minutes
        max: 100, // limit each IP to 100 requests per windowMs
        skipSuccessfulRequests: false
    },

    // File Upload Configuration
    fileUpload: {
        maxSize: 10 * 1024 * 1024, // 10MB
        allowedTypes: ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'],
        uploadPath: process.env.UPLOAD_PATH || './uploads',
        evidencePath: process.env.EVIDENCE_PATH || './evidence'
    },

    // Logging Configuration
    logging: {
        level: process.env.LOG_LEVEL || 'info',
        file: {
            enabled: true,
            path: './logs',
            maxSize: '20m',
            maxFiles: '14d'
        },
        console: {
            enabled: process.env.NODE_ENV !== 'production'
        }
    },

    // Security Configuration
    security: {
        cors: {
            origin: process.env.CORS_ORIGIN || '*',
            credentials: true
        },
        helmet: {
            contentSecurityPolicy: {
                directives: {
                    defaultSrc: ["'self'"],
                    styleSrc: ["'self'", "'unsafe-inline'", "https://unpkg.com", "https://cdnjs.cloudflare.com"],
                    scriptSrc: ["'self'", "https://unpkg.com", "https://cdn.jsdelivr.net"],
                    imgSrc: ["'self'", "data:", "https:"],
                    connectSrc: ["'self'", "ws:", "wss:"]
                }
            }
        },
        session: {
            secret: process.env.SESSION_SECRET || 'safetour_session_secret',
            resave: false,
            saveUninitialized: false,
            cookie: {
                secure: process.env.NODE_ENV === 'production',
                maxAge: 24 * 60 * 60 * 1000 // 24 hours
            }
        }
    },

    // API Configuration
    api: {
        version: 'v1',
        prefix: '/api',
        timeout: 30000,
        retryAttempts: 3
    },

    // Multilingual Support
    i18n: {
        defaultLanguage: 'en',
        supportedLanguages: [
            'en', 'hi', 'bn', 'te', 'mr', 'ta', 'gu', 'kn', 'ml', 'or', 'pa', 'as'
        ],
        translationAPI: {
            provider: process.env.TRANSLATION_PROVIDER || 'google',
            apiKey: process.env.TRANSLATION_API_KEY
        }
    },

    // Voice Assistant Configuration
    voiceAssistant: {
        enabled: true,
        speechToText: {
            provider: process.env.STT_PROVIDER || 'google',
            apiKey: process.env.STT_API_KEY,
            languages: ['en-IN', 'hi-IN', 'bn-IN']
        },
        textToSpeech: {
            provider: process.env.TTS_PROVIDER || 'google',
            apiKey: process.env.TTS_API_KEY,
            voice: 'en-IN-Wavenet-A'
        }
    },

    // Performance Monitoring
    monitoring: {
        apm: {
            enabled: process.env.APM_ENABLED === 'true' || false,
            serviceName: 'safetour-dashboard',
            serverUrl: process.env.APM_SERVER_URL
        },
        metrics: {
            enabled: true,
            interval: 60000, // 1 minute
            endpoint: '/metrics'
        }
    }
};

// Environment-specific overrides
if (config.server.environment === 'production') {
    config.logging.console.enabled = false;
    config.security.cors.origin = process.env.PRODUCTION_DOMAIN;
    config.database.useInMemory = false;
}

if (config.server.environment === 'development') {
    config.rateLimiting.max = 1000; // More lenient in development
    config.logging.level = 'debug';
}

module.exports = config;