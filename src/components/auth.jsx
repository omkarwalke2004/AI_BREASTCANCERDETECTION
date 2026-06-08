import React, { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for token and user in localStorage
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("loggedInuser");

    if (token && user) {
      setIsLoggedIn(true);
      setLoggedInUser(user);
    } else {
      setIsLoggedIn(false);
      setLoggedInUser(null);
    }
    setLoading(false); // Finish loading
  }, []);

  const login = (user, token) => {
    localStorage.setItem("loggedInuser", user);
    localStorage.setItem("token", token);
    setIsLoggedIn(true);
    setLoggedInUser(user);
  };

  const logout = () => {
    localStorage.removeItem("loggedInuser");
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    setLoggedInUser(null);
  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, loggedInUser, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);