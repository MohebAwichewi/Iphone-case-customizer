const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use('/uploads', express.static('uploads'));

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}-${file.originalname}`;
    cb(null, uniqueName);
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

// Data storage file
const dataFile = path.join(__dirname, 'data', 'customizations.json');

// Ensure data directory exists
const dataDir = path.dirname(dataFile);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Initialize data file if it doesn't exist
if (!fs.existsSync(dataFile)) {
  fs.writeFileSync(dataFile, JSON.stringify([], null, 2));
}

// Helper function to read data
function readData() {
  try {
    const data = fs.readFileSync(dataFile, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return [];
  }
}

// Helper function to write data
function writeData(data) {
  fs.writeFileSync(dataFile, JSON.stringify(data, null, 2));
}

// Routes

// Get all customizations (for admin)
app.get('/api/customizations', (req, res) => {
  const customizations = readData();
  res.json(customizations);
});

// Get single customization
app.get('/api/customizations/:id', (req, res) => {
  const customizations = readData();
  const customization = customizations.find(c => c.id === req.params.id);
  
  if (!customization) {
    return res.status(404).json({ error: 'Customization not found' });
  }
  
  res.json(customization);
});

// Create new customization request
app.post('/api/customizations', upload.array('images', 5), (req, res) => {
  try {
    const { 
      customerName, 
      email, 
      phone, 
      iphoneModel, 
      textContent, 
      textColor, 
      textFont,
      designNotes 
    } = req.body;

    const uploadedImages = req.files ? req.files.map(file => `/uploads/${file.filename}`) : [];

    const customization = {
      id: uuidv4(),
      customerName: customerName || 'Anonymous',
      email: email || '',
      phone: phone || '',
      iphoneModel,
      textContent: textContent || '',
      textColor: textColor || '#000000',
      textFont: textFont || 'Arial',
      designNotes: designNotes || '',
      images: uploadedImages,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const customizations = readData();
    customizations.push(customization);
    writeData(customizations);

    res.status(201).json(customization);
  } catch (error) {
    console.error('Error creating customization:', error);
    res.status(500).json({ error: 'Failed to create customization request' });
  }
});

// Update customization status (for admin)
app.patch('/api/customizations/:id/status', (req, res) => {
  const { status } = req.body;
  const customizations = readData();
  const index = customizations.findIndex(c => c.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: 'Customization not found' });
  }

  customizations[index].status = status;
  customizations[index].updatedAt = new Date().toISOString();
  writeData(customizations);

  res.json(customizations[index]);
});

// Delete customization
app.delete('/api/customizations/:id', (req, res) => {
  const customizations = readData();
  const index = customizations.findIndex(c => c.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ error: 'Customization not found' });
  }

  // Delete associated images
  const customization = customizations[index];
  customization.images.forEach(imagePath => {
    const imageFile = path.join(__dirname, imagePath);
    if (fs.existsSync(imageFile)) {
      fs.unlinkSync(imageFile);
    }
  });

  customizations.splice(index, 1);
  writeData(customizations);

  res.json({ message: 'Customization deleted successfully' });
});

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/build')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/build', 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

