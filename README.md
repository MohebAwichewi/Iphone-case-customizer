# iPhone Case Customizer

A modern web application for customizing iPhone cases (iPhone 7 to iPhone 17) with a comprehensive admin dashboard for managing customization requests.

## Features

### User Features
- **iPhone Model Selection**: Choose from iPhone 7 to iPhone 17 (including Pro models)
- **Image Upload**: Upload images for your custom case design with drag & drop support
- **Image Masking**: Images are automatically clipped to the printable case area, excluding camera cutout
- **Text Customization**: Add custom text with color and font selection
- **Live Preview**: See your design in real-time on an iPhone mockup
- **Request Submission**: Submit your customization request with contact information

### Admin Features
- **Dashboard Overview**: View all customization requests with statistics
- **Status Management**: Update request status (Pending, Processing, Completed, Cancelled)
- **Request Details**: View full details including images, text, and customer information
- **Filtering**: Filter requests by status
- **Delete Requests**: Remove unwanted requests from the system

## Technology Stack

- **Frontend**: React 18 with React Router
- **Backend**: Node.js with Express
- **File Upload**: Multer for handling image uploads
- **Storage**: JSON file-based storage (easily upgradeable to database)

## Installation

1. **Install root dependencies:**
   ```bash
   npm install
   ```

2. **Install client dependencies:**
   ```bash
   cd client
   npm install
   cd ..
   ```

   Or use the convenience script:
   ```bash
   npm run install-all
   ```

## Running the Application

### Development Mode

Run both server and client concurrently:
```bash
npm run dev
```

Or run them separately:

**Terminal 1 - Backend:**
```bash
npm run server
```

**Terminal 2 - Frontend:**
```bash
npm run client
```

### Production Build

1. Build the React app:
   ```bash
   npm run build
   ```

2. Set environment variable:
   ```bash
   set NODE_ENV=production
   ```

3. Start the server:
   ```bash
   npm run server
   ```

## Access Points

- **User Interface**: http://localhost:3000
- **Admin Dashboard**: http://localhost:3000/admin
- **API Server**: http://localhost:5000

## Project Structure

```
iphone-case-customizer/
├── client/                 # React frontend application
│   ├── public/
│   ├── src/
│   │   ├── components/     # React components
│   │   │   ├── Home.js
│   │   │   ├── CaseCustomizer.js
│   │   │   └── AdminDashboard.js
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
├── server/                 # Node.js backend
│   ├── index.js           # Express server
│   ├── uploads/           # Uploaded images (created automatically)
│   └── data/              # JSON data storage (created automatically)
│       └── customizations.json
├── package.json
└── README.md
```

## API Endpoints

### GET `/api/customizations`
Get all customization requests (for admin)

### GET `/api/customizations/:id`
Get a specific customization request

### POST `/api/customizations`
Create a new customization request
- Accepts multipart/form-data
- Fields: customerName, email, phone, iphoneModel, textContent, textColor, textFont, designNotes, images

### PATCH `/api/customizations/:id/status`
Update the status of a customization request
- Body: `{ "status": "pending" | "processing" | "completed" | "cancelled" }`

### DELETE `/api/customizations/:id`
Delete a customization request

## Supported iPhone Models

- iPhone 7 (2016)
- iPhone 8 (2017)
- iPhone X (2017)
- iPhone XS (2018)
- iPhone XR (2018)
- iPhone 11 (2019)
- iPhone 11 Pro (2019)
- iPhone 12 (2020)
- iPhone 12 Pro (2020)
- iPhone 13 (2021)
- iPhone 13 Pro (2021)
- iPhone 14 (2022)
- iPhone 14 Pro (2022)
- iPhone 15 (2023)
- iPhone 15 Pro (2023)
- iPhone 16 (2024)
- iPhone 16 Pro (2024)
- iPhone 17 (2025)
- iPhone 17 Pro (2025)

## File Upload

- Maximum file size: 10MB per image
- Maximum images: 5 per request
- Supported formats: JPEG, JPG, PNG, GIF, WEBP
- Uploaded files are stored in `server/uploads/`

## Future Enhancements

- Database integration (MongoDB, PostgreSQL)
- User authentication
- Email notifications
- Payment integration
- Order tracking
- Advanced design tools
- 3D case preview
- Social media sharing

## License

ISC

## Support

For issues or questions, please contact the development team.
