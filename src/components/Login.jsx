import React, { useState } from "react";
import { useForm } from "react-hook-form";

import { Eye, EyeOff } from "lucide-react";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import logo from "./../assets/logo_transparent_background.png"
import toast, { Toaster } from "react-hot-toast";
import { useNavigate , Link } from "react-router-dom";
import { useAuth } from "./auth";


const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [user, setUser] = useState(null);
  const { login } = useAuth();

    const navigate = useNavigate();
  
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    try {
      const response = await fetch("http://localhost:8080/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      const{success,error,jwttoken,fullName,medicalId} = result;
      if (result.success) {
        toast.success("Login successful!");
        login(result.fullName);
        localStorage.setItem("token", jwttoken);
        localStorage.setItem("loggedInuser", fullName);
        localStorage.setItem('userId',medicalId)

         // Update global auth state
        navigate("/breast-cancer");
        console.log(result);

      } 
      

      else {
        toast.error(result.message || "Login failed.");
      }
    } catch (error) {
      toast.error("An error occurred during login.");
    }
  };

  

  return (
    <div className="flex items-center justify-center min-h-screen  bg-[#D6B3FF]">
        <Toaster position="top-right" reverseOrder={false} />

      <div className="w-full max-w-md p-8  bg-[#FFC1E3] rounded-lg shadow-lg" >
        <div className="text-center w-50">
          <h1 className="text-3xl font-bold mt-10 text-orange-600 ">Women Wellness</h1>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 text-black space-y-4">
          {/* Username/Email */}
          <div>
            <Label htmlFor="email" className="text-sm font-medium text-gray-700">
              Username/Email
            </Label>
            <Input
              type="text"
              id="email"
              {...register("email", { required: "Email is required" })}
              placeholder="Username/Email"
              className="mt-1"
            />
            {errors.email && (
              <p className="text-sm text-red-500 mt-1">{errors.email.message}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <Label htmlFor="password" className="text-sm font-medium text-gray-700">
              Password
            </Label>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                id="password"
                {...register("password", { required: "Password is required" })}
                placeholder="Password"
                className="mt-1"
              />
              <button
                type="button"
                className="absolute inset-y-0 right-4 flex items-center text-gray-500"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </button>
            </div>
            {errors.password && (
              <p className="text-sm text-red-500 mt-1">{errors.password.message}</p>
            )}
          </div>

          {/* Forgot Password */}
          <div className="text-center">
            <Link to="/forgot-password" className="text-sm font-bold  text-orange-600 hover:underline">
              Forgot Password?
            </Link>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            className="w-full px-4 py-2 text-white bg-orange-600 rounded-md hover:bg-orange-700"
          >
            Login
          </button>
        </form>

        {/* Sign Up Link */}
        <p className="mt-4 text-sm text-center text-gray-600">
          Don't have an account?{" "}
          <Link to="/signup" className="text-orange-600 hover:underline">
            Sign Up
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;