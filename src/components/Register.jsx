import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { Label } from "./ui/label";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "./ui/select";
import { Eye, EyeClosed } from "lucide-react";
import logo from "./../assets/logo_transparent_background.png";
import toast, { Toaster } from "react-hot-toast";
import { useNavigate , Link } from "react-router-dom";

function SignupForm() {
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  const togglePasswordVisibility = () => setShowPassword(!showPassword);
  const toggleConfirmPasswordVisibility = () => setShowConfirmPassword(!showConfirmPassword);

  const onSubmit = async (data) => {
    const { password, confirmPassword, ...payload } = data;

    payload.password = password;
    // Check if passwords match
    if (password !== confirmPassword) {
      toast.error("Passwords do not match. Please try again.");
      return; // Exit the function if passwords do not match
    }

    try {
      const url = "http://localhost:8080/auth/signup";
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      const { success, error } = result;

      if (success) {
        toast.success("Signup successful! Welcome to Women Wellness.");
        setTimeout(() => {
          navigate("/");
        }, 1000);
      } else if (error) {
        toast.error(error?.details[0].message);
      } else {
        toast.error(result.message || "Signup failed. Please try again.");
      }
    } catch (error) {
      toast.error("An error occurred during signup. Please try again.");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#D6B3FF]">
      <Toaster position="top-right" reverseOrder={false} />
      <form
        onSubmit={handleSubmit(onSubmit)}
        className=" p-8 rounded-lg text-black shadow-lg w-full max-w-2xl bg-[#FFC1E3] "
      >
        <div className="flex items-center justify-center space-x-4 mb-7">
          
          <h2 className="text-center text-4xl font-semibold text-orange-600">
            Women Wellness
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6  ">
          {/* Full Name */}
          <div>
            <Label htmlFor="fullName" className="block text-sm font-medium">
              What should we call you?
            </Label>
            <Input
              id="fullName"
              type="text"
              {...register("fullName", { required: "Full name is required" })}
              placeholder="Enter your full name"
              className="mt-1"
            />
            {errors.fullName && <p className="text-red-500 text-sm">{errors.fullName.message}</p>}
          </div>

          {/* Email */}
          <div>
            <Label htmlFor="email" className="block text-sm font-medium">
              What's your email address?
            </Label>
            <Input
              id="email"
              type="email"
              {...register("email", { required: "Email is required" })}
              placeholder="Enter your email address"
              className="mt-1"
            />
            {errors.email && <p className="text-red-500 text-sm">{errors.email.message}</p>}
          </div>

          {/* Specialization */}
          <div>
            <Label htmlFor="specialization" className="block text-sm font-medium">
              Your specialization
            </Label>
            <Select
              onValueChange={(value) => setValue("specialization", value)}
            >
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Select your specialization" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="General Surgery">General Surgery</SelectItem>
                <SelectItem value="Radiologist">Radiologist</SelectItem>
                <SelectItem value="Cardiology">Cardiology</SelectItem>
                <SelectItem value="Neurology">Neurology</SelectItem>
                <SelectItem value="Dermatology">Dermatology</SelectItem>
              </SelectContent>
            </Select>
            {errors.specialization && (
              <p className="text-red-500 text-sm">{errors.specialization.message}</p>
            )}
          </div>

          {/* Hospital Name */}
          <div>
            <Label htmlFor="hospitalName" className="block text-sm font-medium">
              Your hospital name
            </Label>
            <Input
              id="hospitalName"
              type="text"
              {...register("hospitalName", { required: "Hospital name is required" })}
              placeholder="Hospital/Clinic name"
              className="mt-1"
            />
            {errors.hospitalName && (
              <p className="text-red-500 text-sm">{errors.hospitalName.message}</p>
            )}
          </div>

          {/* Medical License/ID */}
          <div>
            <Label htmlFor="medicalId" className="block text-sm font-medium">
              Medical License/ID 
            </Label>
            <Input
              id="medicalId"
              type="text"
              {...register("medicalId",{ required: "MedicalId is required" })}
              placeholder="Enter your license ID"
              className="mt-1"
            />
             {errors.medicalId && <p className="text-red-500 text-sm">{errors.medicalId.message}</p>}
          </div>

          {/* Experience */}
          <div>
            <Label htmlFor="yearsOfExperience" className="block text-sm font-medium">
              Years of Experience 
            </Label>
            <Input
              id="yearsOfExperience"
              type="number"
              {...register("yearsOfExperience",{ required: "Years of Experience  is required" })}
              placeholder="Enter your experience"
              className="mt-1"
            />
             {errors.yearsOfExperience && <p className="text-red-500 text-sm">{errors.yearsOfExperience.message}</p>}
          </div>

          {/* Password */}
          <div>
            <Label htmlFor="password" className="block text-sm font-medium">
              Create a password
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                {...register("password", { required: "Password is required" })}
                placeholder="Enter your password"
                className="mt-1"
              />
              <button
                type="button"
                onClick={togglePasswordVisibility}
                className="absolute right-3 top-3 text-gray-500"
              >
                {showPassword ? <EyeClosed className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-500 text-sm">{errors.password.message}</p>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <Label htmlFor="confirmPassword" className="block text-sm font-medium">
              Confirm your password
            </Label>
            <div className="relative">
              <Input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                {...register("confirmPassword", {
                  required: "Please confirm your password",
                })}
                placeholder="Re-enter your password"
                className="mt-1"
              />
              <button
                type="button"
                onClick={toggleConfirmPasswordVisibility}
                className="absolute right-3 top-3 text-gray-500"
              >
                {showConfirmPassword ? <EyeClosed className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-red-500 text-sm">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>
        </div>

        {/* Submit Button */}
        <Button
          type="submit"
          className="bg-orange-500 text-white py-2 rounded w-full mt-6 hover:bg-orange-600"
        >
          Sign Up
        </Button>

        <p className="text-center text-sm text-gray-600 mt-4">
          Already have an account?{" "}
          <Link to="/login" className="text-orange-500 hover:underline">
            Log In
          </Link>
        </p>
      </form>
    </div>
  );
}

export default SignupForm;