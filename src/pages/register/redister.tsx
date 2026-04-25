import  { useState } from "react";
import { sendOtp, verifyOtp } from "../../../api/api";
import OTPModal from "../../components/optmodel";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

export default function Register() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showOtpModal, setShowOtpModal] = useState(false);

  const navigate = useNavigate();

  const handleSendOtp = async () => {
    try {
      await sendOtp({ fullName, email, password });
      toast.success("OTP sent to your email!");
      setShowOtpModal(true);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to send OTP");
    }
  };

  const handleVerifyOtp = async (otp: string) => {
    try {
      await verifyOtp({ fullName, email, password, otp });
      toast.success("Account created successfully!");
      navigate("/login");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "OTP verification failed");
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-[#B9E5EB] text-white">
      <div className="bg-white text-black p-10 rounded-2xl shadow-xl border-[#067B57] w-[450px]">

        <h1 className="text-2xl font-bold mb-2 text-black text-center">Create Account</h1>
        <p className="text-sm text-gray-600 mb-6 text-center">Sign up with your details</p>

        <input
          className="border w-full mb-3 px-3 py-2 rounded-lg  "
          placeholder="Full Name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />

        <input
          className="border w-full mb-3 px-3 py-2 rounded-lg"
          placeholder="Email Address"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          className="border w-full mb-4 px-3 py-2 rounded-lg border-[#067B57]"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          onClick={handleSendOtp}
          className="w-full bg-yellow-400 text-white py-2 rounded-lg hover:bg-yellow-500"
        >
          Send OTP to Email
        </button>

        <p className="text-center mt-4">
          Already have an account?{" "}
          <a href="/login" className="text-blue-600">Login</a>
        </p>
      </div>

      <OTPModal
        isOpen={showOtpModal}
        onClose={() => setShowOtpModal(false)}
        onVerify={handleVerifyOtp}
        email={email}
      />
    </div>
  );
}