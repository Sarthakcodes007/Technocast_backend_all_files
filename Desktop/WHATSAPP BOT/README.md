# WhatsApp Bot for Agricultural Services

A multilingual WhatsApp bot that provides drone survey and crop infection detection services.

## Features

### Language Support
- Hindi, English, and Punjabi language selection
- Dynamic conversation flow based on selected language

### Services
1. **Drone Survey Service**
   - Collects: City/Town, Area of field, Crop type, Days of crop sown, Crop photo
   - Processes agricultural data for drone survey planning

2. **Infection Detection Service**
   - Collects: Crop name, Crop photo
   - Analyzes photos for disease/infection detection

## Technical Architecture

### Components
- **WhatsApp Bot**: Handles user interactions via WhatsApp Business API
- **Backend API**: Processes requests and manages business logic
- **Database**: Stores user queries, responses, and metadata
- **Image Processing**: Handles photo uploads and analysis

### Tech Stack
- Node.js with Express.js for backend
- WhatsApp Business API for messaging
- MongoDB for database
- Multer for file uploads
- i18n for multilingual support

## Project Structure
```
whatsapp-bot/
├── src/
│   ├── bot/
│   │   ├── whatsapp-client.js
│   │   ├── conversation-handler.js
│   │   └── language-manager.js
│   ├── api/
│   │   ├── routes/
│   │   ├── controllers/
│   │   └── middleware/
│   ├── database/
│   │   ├── models/
│   │   └── connection.js
│   ├── services/
│   │   ├── image-processing.js
│   │   └── notification.js
│   └── utils/
├── locales/
│   ├── en.json
│   ├── hi.json
│   └── pa.json
├── uploads/
├── package.json
└── .env
```

## Requirements

### From Your Side
1. **WhatsApp Business Account**: Verified business account for API access
2. **Facebook Developer Account**: To create WhatsApp Business API app
3. **Server/Hosting**: Cloud server (AWS, Google Cloud, or similar)
4. **Domain**: For webhook URLs and API endpoints
5. **SSL Certificate**: Required for WhatsApp webhook security

### Optional Enhancements
- AI/ML models for crop disease detection
- Integration with drone service providers
- SMS backup for non-WhatsApp users
- Web dashboard for admin management

## Getting Started

1. Clone the repository
2. Install dependencies: `npm install`
3. Configure environment variables
4. Set up WhatsApp Business API
5. Deploy to server
6. Configure webhooks

## Feasibility Assessment

✅ **Highly Feasible** - This project is completely achievable with:
- Standard web technologies
- Well-documented WhatsApp Business API
- Scalable architecture design
- Modular component structure



Estimated development time: 2-3 weeks for MVP



