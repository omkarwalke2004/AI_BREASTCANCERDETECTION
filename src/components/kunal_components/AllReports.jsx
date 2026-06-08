import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Filter } from 'lucide-react'; // Import Search and Filter icons
import SideBar from './SideBar';
import logo from "./../../assets/setVlogo.png";

export default function AllReports() {
  const [reports, setReports] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredReports, setFilteredReports] = useState([]);
  const navigate = useNavigate();
  // Fetch reports from the API
  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await fetch('http://localhost:8080/auth/api/reports'); // Adjust URL if needed
        if (!response.ok) {
          throw new Error('Failed to fetch reports');
        }
        const data = await response.json();
        // Function to convert "day/month/year hour:minute:second am/pm" to a valid Date object
const parseCustomDate = (dateTimeString) => {
  // Split the date and time parts
  const [datePart, timePart] = dateTimeString.split(' ');

  // Split the date into day, month, year
  const [day, month, year] = datePart.split('/');

  // Combine into a format that `new Date()` can parse (YYYY-MM-DD HH:MM:SS)
  const formattedDate = `${year}-${month}-${day} ${timePart}`;

  // Return the timestamp for comparison
  return new Date(formattedDate).getTime();
};
       
        const sortedData = data.sort((a, b) => {
          // Combine visitDate and visitTime into a single string for comparison
          const dateTimeA = `${a.visitDate} ${a.visitTime}`;
          const dateTimeB = `${b.visitDate} ${b.visitTime}`;
        
          // Convert the combined strings into Date objects for accurate comparison
          const timeA = parseCustomDate(dateTimeA)
          const timeB = parseCustomDate(dateTimeB)
        
          // Sort in descending order (latest first)
          return timeA - timeB;
        });
        
        // Set the sorted data to state variables
        setReports(sortedData);
        setFilteredReports(sortedData);
      } catch (error) {
        console.error('Error fetching reports:', error);
      }
    };
    fetchReports();
  }, []);

  // Update filteredReports based on searchTerm
  useEffect(() => {
    const filtered = reports
      .filter(report =>
        report.visitId.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .sort((a, b) => {
        if (a.visitId.toLowerCase().includes(searchTerm.toLowerCase())) {
          return -1; // Move matching reports to the top
        }
        return 1; // Keep others below
      });
    setFilteredReports(filtered);
  }, [searchTerm, reports]);

  return (
    <div className="bg-gray-800 text-white h-screen relative">
 <img
      src={logo}
      alt="Logo"
      className="absolute top-4 right-4 w-16 h-16 sm:w-20 sm:h-20 object-contain"
    />
      <div className="flex h-full">
        {/* Sidebar */}
        <SideBar />

        {/* Main Content */}
        <div className="flex-1 p-6 overflow-auto ml-20 mt-10">
          {/* Header */}
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-4">All Reports</h1>
            <button onClick={()=>navigate('/breast-cancer')} className="bg-blue-500 text-white py-2 px-4 rounded">
              Add New Scan
            </button>
          </div>
          <div className="border-b border-gray-600 mb-4"></div>

          {/* Search and Filter Section */}
          <div className="mb-4 flex justify-between items-center">
            {/* Search Box */}
            <div className="flex items-center bg-gray-700 rounded p-2 flex-grow mr-4">
              <Search className="text-white mr-2" />
              <input
                type="text"
                placeholder="Search by Visit ID..."
                className="w-full bg-gray-700 text-white outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Filter Button */}
            <button className="flex items-center bg-gray-700 text-white py-2 px-4 rounded">
              <Filter className="text-white mr-2" /> {/* Filter icon */}
              Filters
            </button>
          </div>

          {/* Table */}
          <div className="overflow-auto bg-gray-700 rounded p-4">
            <table className="w-full text-left">
              <thead className="bg-gray-900 text-gray-300">
                <tr>
                  <th className="py-2 px-4">Patient Name</th>
                  <th className="py-2 px-4">Patient ID</th>
                  <th className="py-2 px-4">Visit ID</th>
                  <th className="py-2 px-4">Date/Time</th>
                  <th className="py-2 px-60">View details</th>
                </tr>
              </thead>
              <tbody>
                {filteredReports.map((report, index) => (
                  <tr key={index} className="border-b border-gray-600">
                    <td className="py-2 px-4">{report.patientName}</td>
                    <td className="py-2 px-4">{report.patientId}</td>
                    <td className="py-2 px-4">{report.visitId}</td>
                    <td className="py-2 px-4">
                      {report.visitDate} {report.visitTime}
                    </td>
                    <td className="py-2 px-4">
                    <div className="flex flex-wrap justify-end space-x-4 gap-2 sm:gap-7">
  <button className="bg-red-500 text-white py-2 px-4 rounded hover:bg-red-600 transition">
    Analyze Frames
  </button>

  <a
    target="_blank"
    href={`http://localhost:8080${report.video}`} // Updated URL for the video
    rel="noopener noreferrer"
  >
    <button className="bg-red-500 text-white py-2 px-4 rounded hover:bg-red-600 transition">
      View Video
    </button>
  </a>

  <a
    target="_blank"
    href={`http://localhost:8080${report.report}`} // Updated URL for the report
    rel="noopener noreferrer"
  >
    <button className="bg-red-500 text-white py-2 px-4 rounded hover:bg-red-600 transition">
      View Report
    </button>
  </a>
</div>

                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredReports.length === 0 && (
              <p className="text-center text-gray-400 mt-4">No reports found</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
