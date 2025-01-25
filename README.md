# APS Simple Viewer (Node.js)

A simple viewer application showcasing the Autodesk Platform Services (APS) Viewer with Node.js.

## Prerequisites

- Node.js v14+
- An Autodesk Platform Services account: [Create one here](https://aps.autodesk.com)
- APS credentials (Client ID and Client Secret)

## Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd aps-simple-viewer-nodejs1
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
   - Copy `.env.example` to `.env`
   - Add your APS credentials:
```bash
APS_CLIENT_ID=your_client_id
APS_CLIENT_SECRET=your_client_secret
APS_BUCKET=your_bucket_name
PORT=3001
```

## Running the Application

1. Start the server:
```bash
node server.js
```

2. Open your browser and navigate to:
```
http://localhost:3001
```

## Features

- View 2D and 3D models in the browser
- Upload new models
- Support for multiple model formats
- Automatic model translation
- Real-time translation status updates

## Project Structure

```
├── public/             # Static files
│   ├── index.html     # Main HTML page
│   ├── main.css       # Styles
│   ├── main.js        # Frontend JavaScript
│   └── viewer.js      # Viewer initialization
├── routes/            # Express routes
│   ├── auth.js       # Authentication endpoints
│   └── models.js     # Model handling endpoints
├── services/         # Business logic
│   └── aps.js       # APS API wrapper
├── .env             # Environment variables
├── config.js        # Configuration
└── server.js        # Express application
```

## API Endpoints

- `GET /api/auth/token` - Get viewer access token
- `GET /api/models` - List available models
- `POST /api/models` - Upload new model
- `GET /api/models/:urn/status` - Check model translation status

## Supported File Formats

- AutoCAD (.dwg, .dxf)
- Revit (.rvt)
- Navisworks (.nwd, .nwc)
- 3ds Max (.max)
- And many more...

## License

This sample is licensed under the terms of the [MIT License](http://opensource.org/licenses/MIT).

## Written by

Autodesk Platform Services 