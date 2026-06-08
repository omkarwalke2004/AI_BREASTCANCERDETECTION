import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import logo from "./../assets/logo_transparent_background.png";
import toast, { Toaster } from "react-hot-toast";
import { useNavigate, Link } from "react-router-dom";

const ForgotPassword = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const url = "http://localhost:8080/auth/forgot-password";  // Replace with your backend route for forgot password
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });
      const result = await response.json();
      const { success, error } = result;
      if (success) {
        toast.success("Password reset link sent to your email!");
        setTimeout(() => {
          navigate("/login"); // Redirect back to login after successful request
        }, 2000);
      } else if (error) {
        toast.error(error.message || "Something went wrong. Please try again.");
      } else {
        toast.error(result.message || "Error occurred. Please try again.");
      }
    } catch (error) {
      toast.error("An error occurred during password reset request. Please try again.");
      console.error("Error in forgot password:", error);
    }
    setLoading(false);
    
    
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#D6B3FF]">
      <Toaster position="top-right" reverseOrder={false} />

      <div className="w-full max-w-md p-8  bg-[#FFC1E3] rounded-lg shadow-lg">
        <div className="text-center">
          
          <h1 className="text-3xl font-bold mt-10 text-orange-600 ">Women Wellness</h1>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 text-black space-y-4">
          {/* Email */}
          <div>
            <Label htmlFor="email" className="text-sm font-medium text-gray-700">
              Username/Email
            </Label>
            <Input
              type="text"
              id="email"
              {...register("email", { required: "Email is required" })}
              placeholder="Enter your email"
              className="mt-1"
            />
            {errors.email && (
              <p className="text-sm text-red-500 mt-1">{errors.email.message}</p>
            )}
          </div>

          {/* Forgot Password Instruction */}
          <div className="text-center text-sm text-gray-600">
            <p>
              We'll send a reset link to your email. Please check your inbox.
            </p>
          </div>

          {/* Request Reset Button */}
          <button
            type="submit"
            className="w-full px-4 py-2 text-white bg-orange-600 rounded-md hover:bg-orange-700"
            disabled={loading}
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        {/* Back to Login Link */}
        <p className="mt-4 text-sm text-center text-gray-600">
          Remembered your password?{" "}
          <Link to="/login" className="text-orange-600 hover:underline">
            Back to Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;
