const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const Visit = require('../models/visitId');  // Path to the Visit model

const { signup, login, forgotPassword, resetPassword } = require('../controllers/Authcontroller');
const { signupvalidation, loginValidation } = require('../middlewares/Authvalidation');

const router = require('express').Router();



// Login route
router.post('/login', loginValidation, login);

// Signup route
router.post('/signup', signupvalidation, signup);

// Forgot password route
router.post('/forgot-password', forgotPassword);

// Reset password route
router.post('/reset-password', resetPassword);

//const upload = multer({ dest: 'uploads/' });

// Visit Data Route/
/*
const visitData = async (req, res) => {
  try {
    // Extract patient details and uploaded files from request body and files
    const { patientId, patientName, patientNumber } = req.body;

    // Check if patient details are provided
    if (!patientId || !patientName || !patientNumber) {
      return res.status(400).json({ message: 'Patient details are required' });
    }

    // Create a new visitId for this visit based on the patientId and timestamp
    const now = new Date();
    const day = String(now.getDate()).padStart(2, "0");
    const month = String(now.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
    const year = now.getFullYear();
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");

    // Construct the visitId
    const visitId = `SETV-KUNMRI-${day}${month}${year}${hours}${minutes}`;
    console.log(visitId);

    // Prepare file paths for the uploaded files
    const framesDetectedPath = req.files?.framesDetected ? req.files.framesDetected[0].path : '';
    const framesAllPath = req.files?.framesAll ? req.files.framesAll[0].path : '';
    const reportPath = req.files?.report ? req.files.report[0].path : '';
    const videoPath = req.files?.video ? req.files.video[0].path : '';

    // Create a new visit document
    const newVisit = new Visit({
      visitId,
      patient: patientId,  // Reference to the patient (assuming patientId exists in the Patient model)
      frames: {
        framesDetected: framesDetectedPath,
        framesAll: framesAllPath,
      },
      report: reportPath,
      video: videoPath,
    });

    // Save the visit document to MongoDB
    await newVisit.save();

    // Create a folder for this visit using the visitId
    const visitFolder = path.join(__dirname, 'uploads', visitId);
    if (!fs.existsSync(visitFolder)) {
      fs.mkdirSync(visitFolder, { recursive: true });
    }

    // Move the uploaded files to the visit folder
    if (framesDetectedPath) {
      fs.renameSync(framesDetectedPath, path.join(visitFolder, 'framesDetected.jpg'));
    }
    if (framesAllPath) {
      fs.renameSync(framesAllPath, path.join(visitFolder, 'framesAll.jpg'));
    }
    if (reportPath) {
      fs.renameSync(reportPath, path.join(visitFolder, 'report.pdf'));
    }
    if (videoPath) {
      fs.renameSync(videoPath, path.join(visitFolder, 'video.mp4'));
    }

    // Send success response with visitId
    res.status(200).json({
      message: 'Visit data saved successfully!',
      visitId,
    });
  } catch (error) {
    console.error('Error saving visit data:', error);
    res.status(500).json({ message: 'Failed to save visit data' });
  }
};

// POST route for submitting visit data
router.post('/api/submit-visit', upload.fields([
  { name: 'framesDetected' },
  { name: 'framesAll' },
  { name: 'report' },
  { name: 'video' }
]), visitData);
*/

/*
const upload = multer({
  dest: 'uploads/',  // Temporary folder for uploaded files
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB file size limit (adjust as needed)
  },
}).fields([
  { name: 'report' },
 // { name: 'video' }
]);


// Handle the POST request to store data
router.post('/api/submit-visit', (req, res) => {
    const { patientId, patientName,finalFrames,video,report,patientAge,patientNumber,gender } = req.body;
  
    // Create the folder path using the visitId (which you can assume is unique, or generate it dynamically)
   // Create a new visitId for this visit based on the patientId and timestamp
   const now = new Date();
   const day = String(now.getDate()).padStart(2, "0");
   const month = String(now.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
   const year = now.getFullYear();
   const hours = String(now.getHours()).padStart(2, "0");
   const minutes = String(now.getMinutes()).padStart(2, "0");

   // Construct the visitId
   const visitId = `SETV-KUNMRI-${day}${month}${year}${hours}${minutes}`;
    const folderPath = path.join(__dirname, 'visits', visitId);
  
    // Check if the folder already exists
    if (!fs.existsSync(folderPath)) {
      // Create the folder if it doesn't exist
      fs.mkdirSync(folderPath, { recursive: true });
    }
  
    // Now save the data in a file inside that folder
    const dataFilePath = path.join(folderPath, 'visitData.json');
  
    const visitData = {
      patientId,
      patientName,
      patientNumber,
      visitId,
      patientAge,
      gender,
     // finalFrames,
      video,
      report,
      visitDate: new Date().toLocaleDateString(),
      visitTime: new Date().toLocaleTimeString(),
    };
  
    // Write the data to a file in the folder
    fs.writeFile(dataFilePath, JSON.stringify(visitData, null, 2), (err) => {
      if (err) {
        console.error('Error writing data file:', err);
        return res.status(500).json({ message: 'Error saving visit data.' });
      }
  
      // Send success response
      res.status(200).json({ message: 'Visit data saved successfully.' });
    });
  });

*/


const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folderPath = path.join(__dirname, 'uploads');
    // Create 'uploads' directory if it doesn't exist
    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath, { recursive: true });
    }
    cb(null, folderPath); // Save files to 'uploads' folder
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // Save with unique filename
  },
});

// Create a file filter to handle only video and PDF file types
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('video/') || file.mimetype === 'application/pdf') {
    cb(null, true); // Accept video and PDF files
  } else {
    cb(new Error('Only video and PDF files are allowed'), false); // Reject other file types
  }
};

const upload = multer({ storage, fileFilter });

// Use this middleware to upload video and report files
router.post('/api/submit-visit', upload.fields([{ name: 'video' }, { name: 'report' }]), (req, res) => {
  const { patientId, patientName, patientAge, patientNumber, gender,video,report } = req.body;
  const code = patientName.substring(0,3);
  // Generate visitId as before
  const now = new Date();
  const visitId = `SETV-${code.toUpperCase()}ULTS-${String(now.getDate()).padStart(2, "0")}${String(now.getMonth() + 1).padStart(2, "0")}${now.getFullYear()}${String(now.getHours()).padStart(2, "0")}${String(now.getMinutes()).padStart(2, "0")}`;
  
  // File paths for video and report
  const videoFilePath = req.files.video ? `/uploads/${req.files.video[0].filename}` : null;
  const reportFilePath = req.files.report ? `/uploads/${req.files.report[0].filename}` : null;

  const folderPath = path.join(__dirname, 'visits', visitId);
  
  // Create folder for visit data
  if (!fs.existsSync(folderPath)) {
    fs.mkdirSync(folderPath, { recursive: true });
  }

  // Prepare the visit data
  const visitData = {
    patientId,
    patientName,
    patientNumber,
    visitId,
    patientAge,
    gender,
    video: videoFilePath,
    report: reportFilePath,
    visitDate: new Date().toLocaleDateString(),
    visitTime: new Date().toLocaleTimeString(),
  };

  // Save the visit data to a file
  const dataFilePath = path.join(folderPath, 'visitData.json');
  
  fs.writeFile(dataFilePath, JSON.stringify(visitData, null, 2), (err) => {
    if (err) {
      console.error('Error writing data file:', err);
      return res.status(500).json({ message: 'Error saving visit data.' });
    }

    res.status(200).json({ message: 'Visit data saved successfully.' });
  });
});




  router.get('/api/reports', (req, res) => {
    const visitsPath = path.join(__dirname, 'visits');
  
    fs.readdir(visitsPath, (err, folders) => {
      if (err) {
        console.error('Error reading visits folder:', err);
        return res.status(500).json({ message: 'Error fetching reports.' });
      }
  
      const reports = [];
      folders.forEach((folder) => {
        const reportPath = path.join(visitsPath, folder, 'visitData.json');
        if (fs.existsSync(reportPath)) {
          const data = JSON.parse(fs.readFileSync(reportPath, 'utf8'));
          reports.push(data);
        }
      });
  
      res.status(200).json(reports);
    });
  });
  

module.exports = router;
