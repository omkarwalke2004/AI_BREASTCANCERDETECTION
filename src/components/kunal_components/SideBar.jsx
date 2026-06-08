import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom'; // Import useNavigate hook
import { Menu, X } from 'lucide-react'; // Import Hamburger (Menu) and Close (X) icons

export default function SideBar() {
  const [isOpen, setIsOpen] = useState(false); // State to control sidebar visibility
  const navigate = useNavigate(); // Initialize useNavigate hook
  //const [loggedInUser, setLoggedInUser] = useState(null); // State to store logged-in user

  const name = localStorage.getItem('loggedInuser');
  // Toggle the sidebar
  const toggleSidebar = () => setIsOpen(!isOpen);

  // Handle Logout with Navigation
  const handleLogoutAndNavigate = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('loggedInuser');
    setTimeout(() => {
      navigate('/login');
    }, 1000);
    // Redirect to login page
  };

  return (
    <div>
      {/* Menu Icon */}
      <button
        onClick={toggleSidebar}
        className="absolute top-4 left-4 text-white z-50"
        aria-label="Toggle Sidebar"
      >
        {!isOpen ? <Menu size={32} /> : null}
      </button>

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 h-full bg-gray-900 w-64 shadow-lg flex flex-col transform ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } transition-transform duration-300 ease-in-out`}
      >
        {/* Sidebar Header */}
        <div className="p-6 border-b border-gray-800 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-white">Women Wellness</h1>
          <button onClick={toggleSidebar} className="text-white">
            <X size={32} />
          </button>
        </div>

        {/* Display Logged In User */}
        <div className="p-4 border-b border-gray-800 text-white">
          Welcome {name} ! 
        </div>

        {/* Navigation Links */}
        <nav className="flex-grow mt-4">
          <ul className="space-y-4">
            <li>
              <Link
                to="/breast-cancer"
                className="block py-2 px-6 text-gray-400 hover:text-white hover:bg-gray-700 rounded-md"
              >
                Breast Cancer Detection
              </Link>
            </li>
            <li>
              <Link
                to="/all-reports"
                className="block py-2 px-6 text-gray-400 hover:text-white hover:bg-gray-700 rounded-md"
              >
                View All Reports
              </Link>
            </li>
            <li>
              <Link
                to="/breast-cancer"
                className="block py-2 px-6 text-gray-400 hover:text-white hover:bg-gray-700 rounded-md"
              >
                Scan
              </Link>
            </li>
            <li>
              <Link
                to="/faq"
                className="block py-2 px-6 text-gray-400 hover:text-white hover:bg-gray-700 rounded-md"
              >
                FAQ
              </Link>
            </li>
          </ul>
        </nav>

        {/* Log Out Button */}
        <div className="p-6 border-t border-gray-800">
          <button
            onClick={handleLogoutAndNavigate} // Use the new logout handler with navigation
            className="w-full bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-md"
          >
            Log Out
          </button>
        </div>
      </div>
    </div>
  );
}