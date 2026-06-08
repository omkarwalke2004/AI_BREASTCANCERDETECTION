// src/components/BreastCancerDetection.jsx

import React, { lazy, Suspense, useState,useEffect,useRef,useMemo } from "react";
import { File, X } from "lucide-react"; // Importing the cross icon from lucide-react
import toast, { Toaster } from "react-hot-toast";
import { Button } from "./ui/button";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import SideBar from "@/components/kunal_components/SideBar"; // Import the custom sidebar
//import report from "./../assets/om.pdf"
import logo from  "./../assets/setVlogo.png";
import logo2 from  "./../assets/setvlogo.jpeg";
import { Link,useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardHeader,
} from "@/components/ui/card";
import { useForm } from "react-hook-form";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import FramesPreview from "./Frames";
import { image } from "@uiw/react-md-editor";
const MDEditor = lazy(() => import("@uiw/react-md-editor"));

const malignantFrames = [/*
  "https://axisimagingnews.com/wp-content/uploads/2021/10/breast-cancer-1.jpg",
 ' https://axisimagingnews.com/wp-content/uploads/2021/10/brain-CT.jpg'
  */
];

const benignFrames = [/*
  "https://axisimagingnews.com/wp-content/uploads/2021/10/breast-cancer-1.jpg",
  "https://axisimagingnews.com/wp-content/uploads/2021/10/breast-cancer-1.jpg",
  "https://axisimagingnews.com/wp-content/uploads/2021/10/breast-cancer-1.jpg",
  "https://axisimagingnews.com/wp-content/uploads/2021/10/breast-cancer-1.jpg",
  "https://axisimagingnews.com/wp-content/uploads/2021/10/breast-cancer-1.jpg",
  "https://axisimagingnews.com/wp-content/uploads/2021/10/breast-cancer-1.jpg",
  "https://axisimagingnews.com/wp-content/uploads/2021/10/breast-cancer-1.jpg",
 ' https://axisimagingnews.com/wp-content/uploads/2021/10/brain-CT.jpg'
 */
  
];



export default function BreastCancerDetection({logoutFunction}) {

  const [analysisResult, setAnalysisResult] = useState(null);
  const { register, handleSubmit, watch,formState:{errors},reset,setValue } = useForm({
    defaultValues: {
      gender: "female", // Set "female" as the default value
    },
  });

  const navigate =  useNavigate()
  const [reportFrames,setReportFrames] = useState([]);
 
  const [aiData , setAiData] = useState([]) 
  const [uploadedFile, setUploadedFile] = useState(null); // For handling uploaded video
  const [frames, setFrames] = useState([]); // To store extracted frames
  const videoRef = useRef(null); // Reference to the video element
  const canvasRef = useRef(null); // Reference to the canvas element

  // Handle file upload
  const fileInputRef = React.useRef(null);

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setUploadedFile(file); // Update state with the file
      toast.success("File uploaded successfully!");
  
      // Ensure the uploaded file is loaded into the video element
      const video = videoRef.current;
      if (video) {
        video.src = URL.createObjectURL(file); // Set the video source
        video.onloadeddata = () => {
          handleAnalyze(); // Analyze the video once it's loaded
        };
      } else {
        console.error("Video element is not available for processing.");
      }
    }
  };
  


const videoSrc = useMemo(() => {
  return uploadedFile ? URL.createObjectURL(uploadedFile) : null;
}, [uploadedFile]);
  // Clear uploaded file
  const clearFile = () => {
    setUploadedFile(null);
    setFrames([]); // Clear any extracted frames
    setAiData([]);
    toast.success("File cleared!");
  
    // Reset file input value
    if (fileInputRef.current) {
      fileInputRef.current.value = ""; // Reset the file input to allow reuploading the same file
    }
  };
  // Extract frames from the video purana
  {/*
  const extractFrames = () => {
    if (!uploadedFile) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const frameRate = 1; // Frames per second (adjust as needed)
    const duration = video.duration; // Total duration of the video
    let currentTime = 0; // Start time
    const extractedFrames = []; // To store frame data

    const captureFrame = () => {
      video.currentTime = currentTime;

      video.onseeked = () => {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const frameData = canvas.toDataURL("image/png");
        extractedFrames.push(frameData);

        currentTime += frameRate;
        if (currentTime <= duration) {
          captureFrame(); // Continue extracting frames
        } else {
          setFrames(extractedFrames); // Store all frames
        }
      };
    };

    captureFrame();
  };

  */}

 const [showConfirmation, setShowConfirmation] = useState(false);
 const [showReport, setShowReport] = useState(false);
 const [reportContent, setReportContent] = useState("");
 const [images,setImages] = useState([])
 const confirmGenerateReport = async (confirmed) => {
  if (confirmed) {
    // Send the data to the backend if the user confirms
    if(draggedFrames.length>0){
      const newImages = draggedFrames.map(frame => frame.annotated_image);
  setImages(prev => [...prev, ...newImages]);
    }
    
    try {
      // Create a FormData object
      const formData = new FormData();
      
      // Append text data
      formData.append("patientId", patientInfo.patientId);
      formData.append("patientName", patientInfo.patientName);
      formData.append("patientAge", patientInfo.patientAge);
      formData.append("patientNumber", patientInfo.patientNumber);
      formData.append("gender", patientInfo.gender);
      
      // Append files
      
      formData.append("video", uploadedFile); // Ensure `uploadedFile` is a File object
      formData.append("report", reportContent); // If `reportContent` is a File object
      console.log(uploadedFile)
      console.log(reportContent)
      // Send data to backend
      const response = await fetch('http://localhost:8080/auth/api/submit-visit', {
        method: 'POST',
        body: formData, // No need to set `Content-Type`; fetch will set it automatically for FormData
      });
    
      const result = await response.json();
      if (response.ok) {
        console.log('Report generated and sent to backend successfully:', result);
        toast.success("Report successfully generated and sent to backend.");
      } else {
        console.error('Failed to send report:', result);
        toast.error("Failed to send the report to the backend.");
      }
    } catch (error) {
      console.error("Error sending data to backend:", error);
      toast.error("An error occurred while sending the data.");
    }
  }

  // Close the confirmation modal
  setShowConfirmation(false);
};




  const [reportFramesState, setReportFramesState] = useState([]);
 // const handleRemoveImage = (imageToRemove) => {
   // setReportFramesState((prevFrames) =>
 //     prevFrames.filter((frame) => frame.frame_number !== imageToRemove.frame_number)
   // );
 //   setDraggedFrames((prev)=> prev.filter((frame)=>frame !== imageToRemove))
 // };

  const [draggedFrames, setDraggedFrames] = useState([]); // State to store dragged frame data

  const handleFrameDrop = (newFrameData) => {
    setDraggedFrames((prev) => [...prev, newFrameData]); // Add the new frame data to the state

    console.log(draggedFrames)
  };

/* original 30-1-25
  const extractFrames = async () => {
    //if (!uploadedFile) return;
  
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
  
    // Ensure the video metadata is loaded
    if (!video.duration || video.duration === Infinity) {
      await new Promise((resolve) => {
        video.onloadedmetadata = () => resolve();
      });
    }
  
    const frameRate = 1 / 30; // Interval for 30 frames per second
    const duration = video.duration; // Total video duration in seconds
    let currentTime = 0;
    const extractedFrames = [];
  
    const progressBar = document.getElementById("progress-bar");
    const progressValue = document.getElementById("progress-value");
  
    const captureFrame = () => {
      return new Promise((resolve) => {
        video.currentTime = currentTime;
  
        video.onseeked = () => {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const frameData = canvas.toDataURL("image/png");
          extractedFrames.push(frameData);
     
  
          // Update progress bar and value
          const progress = Math.min((currentTime / duration) * 100, 100); // Calculate percentage
          progressBar.style.width = `${progress}%`; // Update width
          progressValue.textContent = `${Math.floor(progress)}%`; // Update percentage text
  
          currentTime += frameRate;
  
          if (currentTime <= duration) {
            resolve(captureFrame()); // Recursively capture the next frame
          } else {
            resolve(); // Finish capturing when the video ends
          }
        };
      });
    };
  
    await captureFrame(); // Start capturing frames
    setFrames(extractedFrames); // Store extracted frames
    //setCurrentItem(extractedFrames);
    await sendFramesToBackend(extractedFrames); // Send frames to backend
  };
  */
  // Function to send frames to the backend

  //const [images, setImages] = useState({ benign: [], malignant: [] });
  /*
  const sendFramesToBackend = async (frames) => {
    try {
      const response = await fetch("http://localhost:5000/analyze-video/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ frames }),
      });
  
      if (!response.ok) {
        const errorData = await response.json();
        console.error("Error from backend:", errorData.error || "Unknown error");
        return;
      }
  
      const data = await response.json();
      console.log("Frames processed successfully:", data);
  
      setAiData(data.results);
  
      // Process and sort frames
      const sortedFrames = data.results.sort((a, b) => b.confidence - a.confidence);
      const topFrames = sortedFrames.slice(0, 2);
  
      setDraggedFrames(topFrames);
      setReportFrames((prev) => [
        ...prev,
        topFrames[0].annotated_image,
        topFrames[1].annotated_image,
      ]);
  
      data.results.forEach((e) => {
        const frameData = {
          annotated_image: e.annotated_image,
          frame_number: e.frame_number,
          class_name: e.class_name,
          boxes: e.boxes || [],
        };
  
        if (e.class_name === "benign") {
          benignFrames.push(frameData);
        } else {
          malignantFrames.push(frameData);
        }
      });
    } catch (error) {
      console.error("Error sending frames to backend:", error);
    }
  };
*/
// original 30-1-25

let results = [];
const sendFramesToBackend = async (frames) => {
  try {
    const response = await fetch("http://localhost:5000/analyze-video/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ frames }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error("Error from backend:", errorData.error || "Unknown error");
      return;
    }

    // Initialize variables
    const reader = response.body.getReader();
    const decoder = new TextDecoder("utf-8");
    let dataBuffer = ""; // Buffer to handle partial chunks

   // let results = []; // To store processed frames
   //let benignFrames = [];
    //let malignantFrames = [];

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      // Decode and append the current chunk
      dataBuffer += decoder.decode(value, { stream: true });

      // Split the buffer into complete SSE messages
      const parts = dataBuffer.split("\n\n");
      for (let i = 0; i < parts.length - 1; i++) {
        const message = parts[i].trim();
        if (message.startsWith("data:")) {
          try {
            const jsonString = message.slice(5).trim(); // Remove `data:` prefix
            const parsedData = JSON.parse(jsonString); // Parse JSON

            console.log("Processed Frame Result:", parsedData);

            if (parsedData.success) {
              const frameData = parsedData.result;
              results.push(frameData);
             

              // Categorize frames
              if (frameData.class_name === "benign") {
                benignFrames.push(frameData);
              } else {
                malignantFrames.push(frameData);
              }

              // Update state for each processed frame
              setAiData((prev) => [...prev, frameData]);
          
              setReportFrames((prev) => [
                ...prev,
                frameData.annotated_image,
              ]);
            }
          } catch (error) {
            console.error("Error parsing frame result:", error);
          }
        }
      }

      // Keep the last incomplete part in the buffer
      dataBuffer = parts[parts.length - 1];
    }

    // Once all frames are processed, sort and finalize
   // const sortedFrames = results.sort((a, b) => b.confidence - a.confidence);
   // const topFrames = sortedFrames.slice(0, 2);

  //  setDraggedFrames(topFrames);

    console.log("All frames processed successfully");
  } catch (error) {
    console.error("Error sending frames to backend:", error);
  }
};




const extractFrames = async () => {
  const frameRate = 1/30; // Adjust to capture 10 frames per second
  const video = videoRef.current;
  const canvas = canvasRef.current;
  const ctx = canvas.getContext("2d");

  if (!video.duration || video.duration === Infinity) {
    await new Promise((resolve) => {
      video.onloadedmetadata = () => resolve();
    });
  }

  const duration = video.duration;
  let currentTime = 0;
  const extractedFrames = [];

  const progressBar = document.getElementById("progress-bar");
  const progressValue = document.getElementById("progress-value");

  const extractSingleFrame = async (time) => {
    return new Promise((resolve) => {
      video.currentTime = time;
      video.onseeked = () => {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const frameData = canvas.toDataURL("image/png");
        resolve(frameData);
      };
    });
  };

  const batchSize = 10; // Number of frames to send in each batch
  let frameBatch = [];

  while (currentTime <= duration) {
    const frameData = await extractSingleFrame(currentTime);
    frameBatch.push(frameData);

    if (frameBatch.length >= batchSize) {
      await sendFramesToBackend(frameBatch);
      frameBatch = [];
    }

    const progress = Math.min((currentTime / duration) * 100, 100);
    progressBar.style.width = `${progress}%`;
    progressValue.textContent = `${Math.floor(progress)}%`;

    currentTime += frameRate;
  }

  // Send any remaining frames in the last batch
  if (frameBatch.length > 0) {
    await sendFramesToBackend(frameBatch);
  }

  setFrames(extractedFrames);
  const sortedFrames = results.sort((a, b) => b.confidence - a.confidence);
  const topFrames = sortedFrames.slice(0, 2);

  setDraggedFrames(topFrames);
};


  const [patientInfo, setPatientInfo] = useState({
    patientName: '',
    patientId: '',
    patientAge: '',
    patientNumber: '',
    gender: ''
  });

  const onSubmit = (data) => {
    const name = localStorage.getItem("loggedInuser");
    const id = localStorage.getItem("userId");


    if (
      !data.patientName ||
      !data.patientId ||
      !data.patientAge ||
      !data.patientNumber
    ) {
      toast.error("Fill all the details first");
      return;
    } else if (
      isNaN(data.patientAge) || 
      data.patientAge <= 0 || 
      data.patientAge > 150
    ) {
      toast.error("Enter a correct age (greater than 0 and realistic, less than 150)");
      return;
    } else if (!draggedFrames.length) {
      toast.error("No frames in the final frames");
      return;
    } else if(data.patientName.length<3){
      toast.error('name must be atleast 3 letter long');
      return ;
    }
    else {
      setShowConfirmation(true);
    }

    setPatientInfo({
      patientName: data.patientName,
      patientId: data.patientId,
      patientAge: data.patientAge,
      patientNumber: data.patientNumber,
      gender: data.gender
    });




    try {
      console.log("Patient Information:", data);
    
      const doc = new jsPDF();
    
      // Add logo
      if (logo2) {
        doc.addImage(logo2, "JPEG", 10, 10, 30, 30);
      }
    
      // Header Section
      doc.setFontSize(14);
      doc.setTextColor(0, 51, 102); // Dark blue
      doc.text("THE SETV.G HOSPITAL", 105, 15, { align: "center" });
      doc.setFontSize(12);
      doc.text("Accurate | Caring | Instant", 105, 22, { align: "center" });
      doc.text("Phone: 040-XXXXXXXXX / +91 XX XXX XXX", 105, 30, {
        align: "center",
      });
      doc.text("Email: setvgbhospital@gmail.com", 105, 37, { align: "center" });
      doc.text(
        "SETV.ASRV LLP, Avishkaran, NIPER, Balanagar, Hyderabad, Telangana, 500037.",
        105,
        44,
        { align: "center" }
      );
      doc.setFillColor(255, 0, 0); // Red
      doc.rect(0, 47, 210, 3, "F"); // Red strip
      doc.setFillColor(0, 0, 255); // Blue
      doc.rect(0, 50, 210, 3, "F"); // Blue strip
      // Section Title
      doc.setFontSize(16);
      doc.setTextColor(0, 0, 0); // Black
      doc.text("Patient Scan Report", 60, 60);
    
      // Patient Details
      doc.setFontSize(12);
      doc.text(`Patient Name: ${data.patientName}`, 10, 70);
      doc.text(`Patient ID: ${data.patientId}`, 10, 80);
      doc.text(`Age: ${data.patientAge}`, 10, 90);
      doc.text(`Radiologist Name: ${name}`, 120, 70);
      doc.text(`Radiologist ID: ${id}`, 120, 80);
      doc.text(
        `Date: ${data.date || new Date().toLocaleDateString()}`,
        120,
        90
      );
      doc.text(`Gender: ${data.gender}`, 10, 100);
      doc.text(
        `Time:${data.time || new Date().toLocaleTimeString()}`,
        120,
        100
      );
    
      // Findings Section
      const findings = findingsText || "No findings provided.";
      const findingsStartY = 110;
      const findingsLines = doc.splitTextToSize(findings, 190);
      doc.text("Findings:", 10, findingsStartY);
      const findingsHeight = findingsLines.length * 5;
      doc.text(findingsLines, 10, findingsStartY + 10);
    
      // Check if Findings section fits on the page
      let currentY = findingsStartY + findingsHeight + 10; // After Findings text
      const pageHeight = 280; // Max height of the page (excluding footer)
      
      // If Findings don't fit, add a new page and continue from the top
      if (currentY > pageHeight) {
        doc.addPage();
        currentY = 10; // Reset Y position for the new page
      }
    
      // Recommendations Section
      const recommendations =
        recommendationsText || "* No recommendations provided.";
      const recommendationsStartY = currentY;
      const recommendationsLines = doc.splitTextToSize(recommendations, 190);
      doc.text("Recommendations:", 10, recommendationsStartY);
      const recommendationsHeight = recommendationsLines.length * 5;
      doc.text(recommendationsLines, 10, recommendationsStartY + 10);
    
      // Check if Recommendations section fits on the current page
      currentY = recommendationsStartY + recommendationsHeight + 10; // After Recommendations text
      if (currentY > pageHeight) {
        doc.addPage();
        currentY = 10; // Reset Y position for the new page
      }
    
      // Disclaimer Section
      const disclaimer = `
        The detected regions in the scan are indicative of possible tumors or abnormalities.
        Clinical correlation with the patient's medical history, physical examination, and
        further diagnostic tests is necessary for accurate evaluation.
      `;
      const disclaimerStartY =
        currentY + 20; // Start after Recommendations section
      const disclaimerLines = doc.splitTextToSize(disclaimer, 190);
      doc.text("Disclaimer:", 10, disclaimerStartY);
      doc.text(disclaimerLines, 10, disclaimerStartY + 10);
    
      // Doctor's Comments Section
     
    
      // Footer for Page 2
      doc.setFillColor(24, 185, 232);
      doc.rect(0, 280, 210, 10, "F");
      doc.setFontSize(10);
      doc.setTextColor(255, 255, 255);
      doc.text(
        "Page 2 || THE SETV.G HOSPITAL || EMERGENCY CONTACT - +91 XXXXXXXXXX",
        105,
        286,
        { align: "center" }
      );
    
    

      doc.addPage();

      // Set up the page for the ultrasound images
      doc.setFontSize(16);
      doc.setTextColor(0, 0, 0); // Black
      doc.text("Ultrasound Scan Images", 10, 10);
      
      const imageWidth = 90;
      const imageHeight = 60;
      const startX = 10; // Initial X position
      const startY = 20; // Initial Y position
      const gap = 5; // Space between images
      const imagesPerRow = 2; // Number of images per row
      const pageHeight2 = 297; // A4 page height in mm
      const footerHeight = 15; // Space reserved for footer
      
      let currentX = startX;
      let currentY2 = startY;
      
      console.log("Total Images:", draggedFrames.length);
      
      draggedFrames.forEach((frame, index) => {
        if (index % imagesPerRow === 0 && index !== 0) {
          // Move to a new row
          currentY2 += imageHeight + gap;
          currentX = startX;
      
          // Check if the new row exceeds page height
          if (currentY2 + imageHeight + footerHeight > pageHeight2) {
            doc.addPage(); // Add new page
            doc.setFontSize(16);
            doc.setTextColor(0, 0, 0);
            doc.text("Ultrasound Scan Images (Continued)", 10, 10);
            currentY2 = startY; // Reset Y position for new page
          }
        }
      
        // Add image at current position
        doc.addImage(frame.annotated_image, "JPEG", currentX, currentY2, imageWidth, imageHeight);
      
        // Move to the next column position
        currentX += imageWidth + gap;
      });

    // Footer for Page with images
    doc.setFillColor(24, 185, 232); // Blue background
    doc.rect(0, 280, 210, 10, "F");
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255); // White text
    doc.text(
      "Page 3 || THE SETV.G HOSPITAL || EMERGENCY CONTACT - +91 XXXXXXXXXX",
      105,
      286,
      { align: "center" }
    );

    



/*
        doc.text("Ultrasound Scan Images:", 10, 110);

const imageWidth = 90;
const imageHeight = 60;
const startX = 10; // Initial X position
const startY = 120; // Initial Y position
const gap = 20; // Space between images
const imagesPerRow = 2; // Number of images per row

draggedFrames.forEach((frame, index) => {
  const row = Math.floor(index / imagesPerRow);
  const col = index % imagesPerRow;
  
  const posX = startX + col * (imageWidth + gap);
  const posY = startY + row * (imageHeight + gap);
  
  doc.addImage(frame.annotated_image, "JPEG", posX, posY, imageWidth, imageHeight);
});

*/



      // Findings
 
        

      
      
      // Add Second Page
      doc.addPage();



      // Header on Second Page
      doc.setFontSize(14);
      doc.setTextColor(0, 51, 102);
      doc.text("THE SETV.G HOSPITAL", 105, 15, { align: "center" });
      doc.setFontSize(12);
      doc.text("Accurate | Caring | Instant", 105, 22, { align: "center" });
      doc.setFillColor(255, 0, 0); // Red
      doc.rect(0, 25, 210, 3, "F"); // Red strip
      doc.setFillColor(0, 0, 255); // Blue
      doc.rect(0, 27, 210, 3, "F"); // Blue strip
      // Recommendations Section

     // const commentsStartY = disclaimerStartY + disclaimerLines.length * 5 + 20;
      doc.text("Doctor's Comments:", 10, 43);
      doc.text("__", 10,  50);
    
      // Signature Section
     // const signatureStartY = commentsStartY + 30;
      doc.text("Name of Doctor: ____", 10, 56);
      doc.text("Designation: ____", 10, 63);
      doc.text("Contact No: ____", 10,70);
    
      // Footer for Page 2
      doc.setFillColor(24, 185, 232);
      doc.rect(0, 280, 210, 10, "F");
      doc.setFontSize(10);
      doc.setTextColor(255, 255, 255);
      doc.text(
        "Page 2 || THE SETV.G HOSPITAL || EMERGENCY CONTACT - +91 XXXXXXXXXX",
        105,
        286,
        { align: "center" }
      );


      

      // Save and Show the Report
      const pdfBlob = doc.output("blob");
      const pdfUrl = URL.createObjectURL(pdfBlob);
      setReportContent(pdfUrl);
     
      if(!showConfirmation){
        setShowReport(true);
      }
    

      // Reset form fields
      reset();
    } catch (error) {
      console.error("Error generating report:", error);
      toast.error("Failed to generate the report. Please try again.");
    }
  };






  
  /* original
    try {
      console.log("Patient Information:", data);
  
  
      const doc = new jsPDF();
  
      // Add logo
      if (logo2) {
        doc.addImage(logo2, "JPEG", 10, 10, 30, 30);
      }
  
      // Header Section
      doc.setFontSize(14);
      doc.setTextColor(0, 51, 102); // Dark blue
      doc.text("THE SETV.G HOSPITAL", 105, 15, { align: "center" });
      doc.setFontSize(12);
      doc.text("Accurate | Caring | Instant", 105, 22, { align: "center" });
      doc.text("Phone: 040-XXXXXXXXX / +91 XX XXX XXX", 105, 30, { align: "center" });
      doc.text("Email: setvgbhospital@gmail.com", 105, 37, { align: "center" });
      doc.text(
        "SETV.ASRV LLP, Avishkaran, NIPER, Balanagar, Hyderabad, Telangana, 500037.",
        105,
        44,
        { align: "center" }
      );
      doc.setFillColor(255, 0, 0); // Red
      doc.rect(0, 47, 210, 3, "F"); // Red strip
      doc.setFillColor(0, 0, 255); // Blue
      doc.rect(0, 50, 210, 3, "F"); // Blue strip
      // Section Title
      doc.setFontSize(16);
      doc.setTextColor(0, 0, 0); // Black
      doc.text("Patient Scan Report", 60, 60);
  
      // Patient Details
      doc.setFontSize(12);
      doc.text(`Patient Name: ${data.patientName}`, 10, 70);
      doc.text(`Patient ID: ${data.patientId}`, 10, 80);
      doc.text(`Age: ${data.patientAge}`, 10, 90);
      doc.text(`Radiologist Name: ${name}`, 120, 70);
      doc.text(`Radiologist ID: ${id}`, 120, 80);
      doc.text(`Date: ${data.date || new Date().toLocaleDateString()}`, 120, 90);
      doc.text(`Gender: ${data.gender}`, 10, 100);
      doc.text(`Time: ${data.time || new Date().toLocaleTimeString()}`, 120, 100);
  
      // Ultrasound Images
      doc.text("Ultrasound Scan Images:", 10, 110);
      if(draggedFrames.length>0)
      doc.addImage(draggedFrames[0].annotated_image, "JPEG", 10, 120, 90, 60);
      if(draggedFrames.length>1)
      doc.addImage(draggedFrames[1].annotated_image, "JPEG", 110, 120, 90, 60);
  
      // Findings
      const findings = findingsText || "No findings provided.";
      const findingsStartY = 190;
      const findingsLines = doc.splitTextToSize(findings, 190);
      doc.text("Findings:", 10, findingsStartY);
      doc.text(findingsLines, 10, findingsStartY + 10);
  
      // Footer for Page 1
      doc.setFillColor(24, 185, 232); // Blue background
      doc.rect(0, 280, 210, 10, "F");
      doc.setFontSize(10);
      doc.setTextColor(255, 255, 255); // White text
      doc.text(
        "Page 1 || THE SETV.G HOSPITAL || EMERGENCY CONTACT - +91 XXXXXXXXXX",
        105,
        286,
        { align: "center" }
      );

      
  
      // Add Second Page
      doc.addPage();
  
      // Header on Second Page
      doc.setFontSize(14);
      doc.setTextColor(0, 51, 102);
      doc.text("THE SETV.G HOSPITAL", 105, 15, { align: "center" });
      doc.setFontSize(12);
      doc.text("Accurate | Caring | Instant", 105, 22, { align: "center" });
      doc.setFillColor(255, 0, 0); // Red
      doc.rect(0, 25, 210, 3, "F"); // Red strip
      doc.setFillColor(0, 0, 255); // Blue
      doc.rect(0, 27, 210, 3, "F"); // Blue strip
      // Recommendations Section
      const recommendations =
        recommendationsText || "* No recommendations provided.";
      const recommendationsStartY = 40;
      const recommendationsLines = doc.splitTextToSize(recommendations, 190);
      doc.text("Recommendations:", 10, recommendationsStartY);
      doc.text(recommendationsLines, 10, recommendationsStartY + 10);
  
      // Disclaimer Section
      const disclaimer = `
  The detected regions in the scan are indicative of possible tumors or abnormalities.
  Clinical correlation with the patient's medical history, physical examination, and
  further diagnostic tests is necessary for accurate evaluation.
      `;
      const disclaimerStartY =
        recommendationsStartY + recommendationsLines.length * 5 + 20;
      const disclaimerLines = doc.splitTextToSize(disclaimer, 190);
      doc.text("Disclaimer:", 10, disclaimerStartY);
      doc.text(disclaimerLines, 10, disclaimerStartY + 10);
  
      // Doctor's Comments Section
      const commentsStartY = disclaimerStartY + disclaimerLines.length * 5 + 20;
      doc.text("Doctor's Comments:", 10, commentsStartY);
      doc.text("______", 10, commentsStartY + 10);
  
      // Signature Section
      const signatureStartY = commentsStartY + 30;
      doc.text("Name of Doctor: ________", 10, signatureStartY);
      doc.text("Designation: ________", 10, signatureStartY + 10);
      doc.text("Contact No: ________", 10, signatureStartY + 20);
  
      // Footer for Page 2
      doc.setFillColor(24, 185, 232);
      doc.rect(0, 280, 210, 10, "F");
      doc.setFontSize(10);
      doc.setTextColor(255, 255, 255);
      doc.text(
        "Page 2 || THE SETV.G HOSPITAL || EMERGENCY CONTACT - +91 XXXXXXXXXX",
        105,
        286,
        { align: "center" }
      );
  
      // Save and Show the Report
      const pdfBlob = doc.output("blob");
      const pdfUrl = URL.createObjectURL(pdfBlob);
      setReportContent(pdfUrl);
      setShowReport(true);
  
      // Reset form fields
      reset();
    } catch (error) {
      console.error("Error generating report:", error);
      toast.error("Failed to generate the report. Please try again.");
    }
  };
  */
  
  const [showFindings, setShowFindings] = useState(false);

  
  
  const [recommendationsText, setRecommendationsText] = useState(
    ""
  );
  
  const [findingsText, setFindingsText] = useState(
    ""
  );

  const handleAnalyze = async () => {
    const video = videoRef.current;
  
    if (!video) {
      console.error("Video element is not available.");
      toast.error("Video element is missing. Please try again.");
      return;
    }
  
    // Wait for the video metadata to load
    if (!video.duration || video.duration === Infinity) {
      await new Promise((resolve) => {
        video.onloadedmetadata = () => resolve();
      });
    }
  
    if (video.duration === 0) {
      toast.error("The uploaded video has no duration. Please upload a valid video file.");
      return;
    }
  
    try {
      toast.success("Analyzing video...");
      await extractFrames(); // Extract frames and send them to the backend
      setShowFindings(true); // Show findings immediately
    } catch (error) {
      console.error("Error during video analysis:", error);
      toast.error("An error occurred while analyzing the video.");
    }
  };
  
    
{/*
  const handleAnalyze = () => {
    
    toast.success("Analyzing video...");
    // Mock analysis result for demonstration
    setTimeout(() => {
      const mockResult = {
        detection: "No_detection",
        confidence: 1,
        numberOfDetections: 13,
        malignantDetections: 0,
        benignDetections: 13,
      };
      setAnalysisResult(mockResult);
      toast.success("Analysis complete!");
      setShowFindings(true)
    }, 2000); // Simulating a delay
  };
*/}
{/*
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    setUploadedFile(file);
    //setShowEditor(false); // Reset editor when a new file is uploaded

    toast.success("File uploaded successfully!");
  };
*/}
  const clearprocess = () => {
    setAnalysisResult(null);
  };
{/*
  const clearFile = () => {
    setUploadedFile(null);
    toast.success("File cleared!");
  };


*/}
  

  // const handleGenerateReport = () => {
  //   // Generate the report dynamically (replace this with your logic)
  //   const generatedReport = `Breast Cancer Report:\n
  //   - Patient Name: Jane Doe
  //   - Age: 45
  //   - Diagnosis: Stage II Breast Cancer
  //   - Recommended Treatment: Chemotherapy followed by surgery
  //   - Notes: Early detection improves survival rates significantly.
    
  //   Please consult with your oncologist for further treatment details.`;

  //   setReportContent(generatedReport);
  //   setShowPopup(true);
  // };
  //const [showReport, setShowReport] = useState(false);

  const handleGenerateClick = () => {
    if(patientInfo.patientName==='' || patientInfo.patientAge===''|| patientInfo.patientId==='' || patientInfo.patientNumber==='' || recommendationsText==='' || findingsText===''||draggedFrames.length<1){
      toast.error('fill all the details first ')
    }
    else{
      setShowConfirmation(true);
    }
   
  };

  const handleGenerateReport = () => {
    // Toggle the report visibility when the button is clicked
      setShowReport(true);
  

  };
  const [showReports, setShowReports] = useState(false);
  const [viewPdf, setViewPdf] = useState(false);
  //const report = "URL_TO_YOUR_REPORT"; // Replace with your actual PDF URL

  useEffect(()=>{
    if(draggedFrames.length===0){
      setFindingsText('');
      setRecommendationsText('')
    }
  },[draggedFrames])

  const [reRender, setReRender] = useState(false);

  useEffect(() => {
    // Listen for messages from the iframe
    const handleMessage = (event) => {
      // Make sure the message is from the iframe (security check)
      if (event.origin !== window.location.origin) return;

      // Check for the message indicating the download button was clicked
      if (event.data === "downloadClicked") {
        // Trigger re-render and scroll to top
        setReRender((prev) => !prev);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    };

    window.addEventListener("message", handleMessage);

    // Clean up event listener
    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, [ reRender]);

  const [currentItem, setCurrentItem] = useState(null); // Store the currently displayed item

useEffect(() => {
  let timer;
  if (aiData.length) {
    aiData.forEach((item, idx) => {
      timer = setTimeout(() => {
        setCurrentItem(item);
         // Update the current item with a delay
      }, idx * 2000); // Display the next item after 2 seconds
    });
  }

  return () => clearTimeout(timer); // Cleanup the timer on component unmount
}, [aiData]);


const [currentIndex, setCurrentIndex] = useState(0); // State to track the current frame index

useEffect(() => {
  if (frames.length > 0) {
    // Start a timer when frames are available
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => {
        // Loop through frames and reset to 0 after the last frame
        return prevIndex + 1 < frames.length ? prevIndex + 1 : 0;
      });
    }, 2000);

    return () => clearInterval(interval); // Clear interval on component unmount or when frames change
  }
}, [frames]);

//const[finalFrames,setFinalframes] = useState([]);

const handleRemoveImage = (imageToRemove) => {
  setDraggedFrames((prev) => prev.filter((frame) => frame !== imageToRemove));
};

useEffect(() => {
  const sendFinalFramesToBackend = async () => {
    if (!draggedFrames || draggedFrames.length === 0) return;

    try {
      const response = await fetch("http://localhost:5000/generate-findings/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(draggedFrames),
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Error from backend:", errorData.error || "Unknown error");
        return;
      }

      const data = await response.json();
      console.log("Report generated successfully:", data);

      setFindingsText(data.findings);
      setRecommendationsText(data.recommendations);
    } catch (error) {
      console.error("Error sending frames to backend:", error);
    }
  };

  sendFinalFramesToBackend();
}, [draggedFrames]); // Runs only when finalFrames changes

  return (
    <div className="flex flex-col lg:flex-row relative bg-gray-900">
    
    
    {/* Sidebar */}
    <SideBar logoutFunction={logoutFunction} className="lg:static lg:flex-shrink-0" />
  
    {/* Main Content */}
    <div className="flex-1 mx-auto p-4 sm:p-8 flex flex-col items-center justify-center bg-gray-800 rounded-lg shadow-lg w-full max-w-screen-lg mt-20">
      <Toaster position="top-right" />
      <h1 className="text-2xl font-semibold mb-6 text-center md:text-3xl lg:text-4xl">
        Breast Cancer Detection
      </h1>
  





  
      <div className="w-full">
        {/* File Upload Section */}
        {/*
        <div className="flex flex-wrap items-center bg-gray-800 rounded-md shadow-md">
          <label
            htmlFor="file-upload"
            className="cursor-pointer bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-l-md text-xs sm:text-sm font-medium flex-shrink-0 flex items-center space-x-2"
          >
            <File size={16} className="text-gray-300" />
            <span>Upload Video</span>
          </label>
          <input
            id="file-upload"
            type="file"
            accept="video/*"
            onChange={handleFileUpload}
            className="hidden"
          />
          <div className="flex-1 px-4 py-2 text-xs sm:text-sm truncate">
            {uploadedFile ? uploadedFile.name : "No file selected"}
          </div>
          {uploadedFile && (
            <div className="flex items-center px-4 py-2">
              <Link
                to="#"
                className="text-blue-500 text-xs sm:text-sm pr-4"
                download={uploadedFile.name}
              >
                {${(uploadedFile.size / 1024).toFixed(1)} KB}
              </Link>
                <video
            ref={videoRef}
            src={URL.createObjectURL(uploadedFile)}
            controls
            onLoadedMetadata={() => {
              const canvas = canvasRef.current;
              const video = videoRef.current;
              canvas.width = video.videoWidth;
              canvas.height = video.videoHeight;
            }}
          ></video>
              <button
                onClick={clearFile}
                className="text-gray-400 hover:text-gray-200"
              >
                <X size={18} />
              </button>
            </div>
          )}
        </div>
        */}

<div className="w-full">
      {/* File Upload Section  frame divison code asli wala upar h */}
      <div className="flex flex-wrap items-center bg-gray-800 rounded-md shadow-md">
  <label
    htmlFor="file-upload"
    className="cursor-pointer bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-l-md text-xs sm:text-sm font-medium flex-shrink-0 flex items-center space-x-2"
  >
    <File size={16} className="text-gray-300" />
    <span>Upload Video</span>
  </label>
  <input
  id="file-upload"
  type="file"
  accept="video/*"
  onChange={handleFileUpload}
  ref={fileInputRef} // Attach the ref here
  className="hidden"
/>

<video ref={videoRef} className="hidden" />
  <div className="flex-1 px-4 py-2 text-xs sm:text-sm truncate">
    {uploadedFile ? uploadedFile.name : "No file selected"}
  </div>
  {uploadedFile && (
    <div className="flex items-center px-4 py-2">
      <Link
        to="#"
        className="text-blue-500 text-xs sm:text-sm pr-4"
        download={uploadedFile.name}
      >
        {`${(uploadedFile.size / 1024).toFixed(1)} KB`}
      </Link>
    </div>
  )}
</div>

      {/* Video Player */}
      {uploadedFile && (
        <div>
          <video style = {{display:'none'}}
            ref={videoRef}
            src={URL.createObjectURL(uploadedFile)}
            controls
            onLoadedMetadata={() => {
              const canvas = canvasRef.current;
              const video = videoRef.current;
              canvas.width = video.videoWidth;
              canvas.height = video.videoHeight;
            }}
          ></video>
          
        </div>
      )}

      {/* Canvas for Frame Extraction */}
      <canvas ref={canvasRef} style={{ display: "none" }}></canvas>

      {/* Display Extracted Frames */}
      {/*
      {frames.length > 0 && (
        <div className="grid grid-cols-3 gap-4 mt-4">
          {frames.map((frame, index) => (
            <img
              key={index}
              src={frame}
              alt={Frame ${index}}
              className="border rounded-md"
            />
          ))}
        </div>
      )}
        */}
    </div>
  

{/*extract frame code khatam*/}


        {/* Shaded Box Display */}
        {uploadedFile && (
          <div className="mt-4 p-4 bg-gradient-to-r from-gray-800 to-gray-900 rounded-md shadow-lg border border-gray-700">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm sm:text-base font-medium truncate">
                  {uploadedFile.name}
                </p>
                <p className="text-xs sm:text-sm text-gray-400">
                  {`${(uploadedFile.size / 1024).toFixed(1)} KB`}
                </p>
              </div>
              <button
                //onClick={clearFile}
                onClick={()=>navigate(0)}
                className="text-gray-400 hover:text-gray-200"
              >
                <X size={24} />
              </button>
            </div>
          </div>
        )}
  
  {uploadedFile && (
  <div className="mt-6">
    {/* Video Element */}
    <div className="mb-4">
    <video
  ref={videoRef}
  src={videoSrc}
  controls
  className="w-full rounded"
  onLoadedMetadata={(e) => {
    if (e.target.duration === 0) {
      toast.error("Invalid video file. Please upload a valid video.");
    }
  }}
/>
    </div>

    {/* Analyze Button
    <Button
      variant="default"
      size="lg"
      className="w-full bg-gray-700 hover:bg-gray-600"
      onClick={handleAnalyze}
    >
      Analyze Video
    </Button>
 */}
    {/* Progress Bar and Value */}
    <div className="relative mt-4">
      <div className="relative h-4 w-full bg-gray-300 rounded">
        <div
          id="progress-bar"
          className="absolute h-full bg-green-500 rounded"
          style={{ width: "0%" }} // Initial width
        ></div>
      </div>
      <p id="progress-value" className="text-center mt-2 text-gray-700 font-medium">
        0%
      </p>
    </div>
  </div>
)}
  
        { aiData.length>0 && (
          <div className="w-full flex flex-wrap gap-5 max-w-6xl mt-10  mx-auto p-4 sm:justify-center md:justify-start">
              {/* Processed Video Section */}
              <Card className="bg-gray-800 flex-1  mb-6 my-2">
                <CardHeader className="flex items-center justify-between ">
                  <h2 className="text-lg font-medium">Processed Video</h2>
                  <Button variant="ghost" onClick={clearprocess} className="text-gray-400">
                    <X size={18} />
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="aspect-video bg-black rounded-md overflow-hidden ">
               {  currentItem ?(<img src={`data:image/jpeg;base64,${currentItem.annotated_image}`} />):(<div> No Frames To Show </div>)}
</div>

                  <p className="mt-4 text-sm text-center text-gray-300">
                    Irregular hypoechoic tumor with unsharp border and calcifications
                  </p>
                </CardContent>
              </Card>

              {/* Detection Details Section */}
              <div className="w-96">
    {/* Section 1: Summary */}
    

    {/* Section 2: Row-Wise Details */}
    {currentItem && (
      <React.Fragment>
        <div className="bg-gray-900 p-4 rounded-md shadow">
          <h3 className="text-lg font-semibold mb-4">Detection Summary</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <label className="block font-medium">Detection</label>
              <div className="bg-gray-700 rounded-md p-2 mt-1">
                {currentItem.num_detections || "N/A"}
              </div>
            </div>
            <div>
              <label className="block font-medium">Confidence</label>
              <div className="bg-gray-700 rounded-md p-2 mt-1">
                {currentItem.confidence ? currentItem.confidence : "N/A"}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gray-900 p-4 rounded-md shadow mt-4">
          <h3 className="text-lg font-semibold mb-4">Detailed Results</h3>
          <div className="grid grid-cols-1 gap-4 text-sm">
            <div>
              <label className="block font-medium">Number of Detections</label>
              <div className="bg-gray-700 rounded-md p-2 mt-1">
                {currentItem.num_detections || "N/A"}
              </div>
            </div>
            <div>
              <label className="block font-medium">Malignant Detections</label>
              <div className="bg-gray-700 rounded-md p-2 mt-1">
                {currentItem.num_malignant || "N/A"}
              </div>
            </div>
            <div>
              <label className="block font-medium">Benign Detections</label>
              <div className="bg-gray-700 rounded-md p-2 mt-1">
                {currentItem.num_benign || "N/A"}
              </div>
            </div>
            <div>
              <label className="block font-medium">Class Name</label>
              <div className="bg-gray-700 rounded-md p-2 mt-1">
                {currentItem.class_name || "N/A"}
              </div>
            </div>
          </div>
        </div>
      </React.Fragment>
    )}
  </div>
            </div>
          )}

          {aiData.length>0 && (
            <>           <div className="mt- ">
              <FramesPreview malignantFrames={malignantFrames} benignFrames={benignFrames} onFrameDrop={handleFrameDrop} draggedFrames={draggedFrames}
      setDraggedFrames={setDraggedFrames}   handleRemoveImage={handleRemoveImage}  reportFrames={reportFrames} />
              
            </div>
            <div className="mt-6 w-full max-w-6xl  rounded-lg shadow-lg ">
    {/* Buttons 
    <div className="mb-8 flex flex-col gap-5">
      <button
        className="w-full bg-gray-700 text-white font-semibold py-3 rounded-md hover:bg-gray-600 focus:outline-none"
        onClick={handleRejectAndSelectManually}
      >
        Reject and Select Manually
      </button>
      <button
        className="w-full bg-gray-700 text-white font-semibold py-3 rounded-md hover:bg-gray-600 focus:outline-none"
        onClick={() => setShowFindings(true)}
      >
        See Findings and Recommendations
      </button>
      </div>
*/}
    {/* Recommendations and Findings Section */}
    {showFindings && (
  <div className="grid grid-cols-2 bg-gray-700 rounded-md gap-4 px-4 py-6">
    {/* Recommendations Section */}
    <div>
      <h3 className="text-lg font-semibold text-white mb-4">Recommendations</h3>
      <textarea
        value={recommendationsText}
        onChange={(e) => setRecommendationsText(e.target.value)}
        className="w-full bg-gray-900 text-white p-4 rounded-md border border-gray-700 focus:outline-none focus:border-gray-500 resize-none"
        rows="8"
        placeholder="Enter recommendations here..."
      ></textarea>
    </div>

    {/* Findings Section */}
    <div>
      <h3 className="text-lg font-semibold text-white mb-4">Findings</h3>
      <textarea
        value={findingsText}
        onChange={(e) => setFindingsText(e.target.value)}
        className="w-full bg-gray-900 text-white p-4 rounded-md border border-gray-700 focus:outline-none focus:border-gray-500 resize-none"
        rows="8"
        placeholder="Enter findings here..."
      ></textarea>
    </div>
  </div>
)}
  </div>


            </>
 
          )}

          {/* Patient Information Form */}
          <form
            className="mt-10 bg-gray-800 p-6 rounded-md shadow-md"
            onSubmit={handleSubmit(onSubmit)}
          >
            <h3 className="text-lg font-semibold mb-6 text-white">Patient Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Patient Name */}
              <div>
                <Label htmlFor="patientName" className="">
                  Patient Name
                </Label>
                <Input
                  id="patientName"
                  {...register("patientName", { required: true })}
                  placeholder="Enter patient name"
                  className="mt-2 bg-gray-700 text-white placeholder-gray-500 border border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              {/* Patient ID */}
              <div>
                <Label htmlFor="patientId" >
                  Patient ID
                </Label>
                <Input
                  id="patientId"
                  {...register("patientId", { required: true })}
                  placeholder="Enter patient ID"
                  className="mt-2 bg-gray-700 text-white placeholder-gray-500 border border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              {/* Patient Age */}
              <div>
                <Label htmlFor="patientAge" >
                  Patient Age
                </Label>
                <Input
  id="patientAge"
  type="number"
  {...register("patientAge", { 
    required: "Age is required", 
    min: { value: 0, message: "Age cannot be negative" },
    max: { value: 120, message: "Enter a realistic age (0-120)" },
    valueAsNumber: true 
  })}
  placeholder="Enter patient age"
  className="mt-2 bg-gray-700 text-white placeholder-gray-500 border border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
  onKeyDown={(e) => {
    if (
      !(
        /[0-9]/.test(e.key) ||  // Allow digits (0-9)
        e.key === "Backspace" || // Allow Backspace
        e.key === "Delete" ||    // Allow Delete
        e.key === "ArrowLeft" || // Allow Left Arrow
        e.key === "ArrowRight" ||// Allow Right Arrow
        e.key === "Tab"          // Allow Tab key
      )
    ) {
      e.preventDefault(); // Block all other keys
    }
  }}
  onInput={(e) => {
    if (e.target.value.length > 3) {
      e.target.value = e.target.value.slice(0, 3); // Limit input to 3 digits
    }
  }}
/>

{errors.patientAge && (
  <p className="text-red-500 text-sm mt-1">
    {errors.patientAge.message}
  </p>
)}
              </div>

              {/* Patient Number */}
              <div>
                <Label htmlFor="patientNumber" >
                  Patient Number
                </Label>
                <Input
                  id="patientNumber"
                  {...register("patientNumber", { required: true })}
                  placeholder="Enter patient number"
                  className="mt-2 bg-gray-700 text-white placeholder-gray-500 border border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              {/* Patient Gender */}
              <div>
                <Label >Patient Gender</Label>
                <RadioGroup
               
  value={watch("gender")} // Bind to form state
  onValueChange={(value) => setValue("gender", value)} // Update form state
  className="mt-2 flex flex-col space-y-2"
>
  <div className="flex items-center space-x-3">
    <RadioGroupItem
      id="female"
      value="female"
      className="bg-gray-700 border border-gray-600 text-white rounded-full focus:ring-2 focus:ring-blue-500"
    />
    <Label htmlFor="female">Female</Label>
  </div>
  <div className="flex items-center space-x-3">
    <RadioGroupItem
      id="other"
      value="other"
      className="bg-gray-700 border border-gray-600 text-white rounded-full focus:ring-2 focus:ring-blue-500"
    />
    <Label htmlFor="other">Other</Label>
  </div>
</RadioGroup>
              </div>
            </div>

            {/* Submit Button */}
            
         

          {/* Generate Report Button */}
          <Button
  //onClick={handleGenerateClick} // Trigger confirmation modal
  variant="ghost"
  className="w-full mt-10 bg-gray-700 hover:bg-gray-500 tracking-wider text-md text-white font-semibold px-6 py-3 rounded-md"
>
  Generate Report
</Button>

          </form>
          {showConfirmation && (
  <div
    className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-100"
    aria-labelledby="confirmation-modal"
    role="dialog"
    aria-modal="true"
  >
    <div className="w-[90%] max-w-sm bg-gray-800 rounded-lg shadow-lg border border-gray-700 relative">
      <div className="px-4 py-2 bg-gray-700 rounded-t-lg">
        <h3 id="confirmation-modal" className="text-lg font-semibold text-white">
          Confirm Report Generation
        </h3>
      </div>
      <div className="px-4 py-3 text-white">
        <p>Are you sure you want to generate the report?</p>
      </div>
      <div className="flex justify-around px-4 py-3 bg-gray-700 rounded-b-lg">
        <button
          onClick={() => confirmGenerateReport(true)}
          className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-md"
        >
          Yes, Generate
        </button>
        <button
         onClick={() => {
            setShowReport(false);
            confirmGenerateReport(false);
          }}
          className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-md"
        >
          No, Cancel
        </button>
      </div>
    </div>
  </div>
)}


          {showReport && !showConfirmation && (
            <div
              className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50"
              aria-labelledby="generated-report-modal"
              role="dialog"
              aria-modal="true"
            >
              {/* Popup Container */}
              <div className="w-[90%] max-w-2xl bg-gray-800 rounded-lg shadow-lg border border-gray-700 relative">
                {/* Header */}
                <div className="px-4 py-2 bg-gray-700 rounded-t-lg flex justify-between items-center">
                  <h3
                    id="generated-report-modal"
                    className="text-lg font-semibold text-white"
                  >
                    Generated Report
                  </h3>
                  <button
                    onClick={() => setShowReport(false)}
                    className="text-white bg-red-500 hover:bg-red-600 px-2 py-1 rounded-md"
                    aria-label="Close Modal"
                  >
                    Close
                  </button>
                </div>

                {/* Iframe Container */}
                <div className="h-[400px] overflow-y-auto">
                  <iframe
                    src={reportContent}
                    title="Generated Report"
                    className="w-full h-full"
                    frameBorder="0"
                  ></iframe>
                </div>

                {/* Action Buttons */}
                


{/* Full-Width Download PDF Button 
{showReport && (
  <div className="mt-4">
    <Button
      onClick={handleDownloadPDF}
      className="w-full bg-gray-900 hover:bg-gray-700 text-white font-semibold px-6 py-3 rounded-md"
    >
      Download PDF
    </Button>
  </div>
)}
*/}<div className="flex justify-between items-center px-4 py-3 bg-gray-700 rounded-b-lg">
                  {/* Download and Close */}
                  <button
  onClick={() => {
    if (!reportContent) {
      toast.error("Report not ready yet!");
      return;
    }

    // Trigger download
    const link = document.createElement("a");
    link.href = reportContent; // Use the generated Blob URL
    link.download = "Breast_Cancer_Report.pdf"; // Set file name
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Close the popup and optionally reload
    setShowReport(false);
    setTimeout(() => {
      window.location.reload();
      window.scrollTo({
        top: 0,
        behavior: "smooth", // Smooth scrolling effect
      });
    }, 100);

    navigate('/all-reports')
  }}
  className="flex items-center justify-center w-10 h-10 bg-green-500 hover:bg-green-600 text-white rounded-full"
>
  ✓
</button>



                  {/* Close Button */}
                  <button
                    onClick={() => setShowReport(false)}
                    className="flex items-center justify-center w-10 h-10 bg-red-500 hover:bg-red-600 text-white rounded-full"
                    aria-label="Close without Download"
                  >
                    ✗
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
);
          }