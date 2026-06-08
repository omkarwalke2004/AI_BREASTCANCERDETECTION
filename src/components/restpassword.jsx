import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Eye, EyeOff } from "lucide-react";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import toast, { Toaster } from "react-hot-toast";
import { useNavigate, useLocation } from "react-router-dom";
import logo from "./../assets/logo_transparent_background.png";

const ResetPassword = () => {
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { register, handleSubmit, formState: { errors } } = useForm();

  // Extract token from URL
  const queryParams = new URLSearchParams(location.search);
  const token = queryParams.get("token");

  const onSubmit = async (data) => {
    try {
      const url = "http://localhost:8080/auth/reset-password";
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token, newPassword: data.newPassword }),
      });
      const result = await response.json();
      const { success, message } = result;

      if (success) {
        toast.success("Password reset successfully!");
        setTimeout(() => {
          navigate("/login");
        }, 1000);
      } else {
        toast.error(message || "Password reset failed.");
      }
    } catch (error) {
      toast.error("An error occurred. Please try again.");
      console.error("Error in reset password:", error);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#D6B3FF]">
      <Toaster position="top-right" reverseOrder={false} />
      <div className="w-full max-w-md p-8  bg-[#FFC1E3] rounded-lg shadow-lg">
        <div className="text-center w-50 ">
         
          <h1 className="text-3xl font-bold mt-5 text-orange-600 mb-10 ">Women Wellness</h1>
        </div>

        <div className="text-center">
          <h1 className="text-2xl font-bold text-orange-600">Reset Password</h1>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 text-black space-y-4">
          {/* New Password */}
          <div>
            <Label htmlFor="newPassword" className="text-sm font-medium text-gray-700">
              New Password
            </Label>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                id="newPassword"
                {...register("newPassword", { required: "New password is required" })}
                placeholder="New Password"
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
            {errors.newPassword && (
              <p className="text-sm text-red-500 mt-1">{errors.newPassword.message}</p>
            )}
          </div>

          {/* Reset Button */}
          <button
            type="submit"
            className="w-full px-4 py-2 text-white bg-orange-600 rounded-md hover:bg-orange-700"
          >
            Reset Password
          </button>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
