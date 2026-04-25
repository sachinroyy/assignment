import React, { useState } from "react";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  onVerify: (otp: string) => void;
  email: string;
};

export default function OTPModal({ isOpen, onClose, onVerify, email }: Props) {
  const [otp, setOtp] = useState("");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
      <div className="bg-white p-6 rounded-xl w-80 shadow-lg text-center">
        <h2 className="text-xl font-semibold">Verify Email</h2>
        <p className="text-sm text-gray-600 mt-1">
          Enter OTP sent to <b>{email}</b>
        </p>

        <input
          type="text"
          maxLength={6}
          className="mt-4 border w-full px-3 py-2 rounded-lg text-center text-lg tracking-widest"
          placeholder="000000"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
        />

        <button
          onClick={() => onVerify(otp)}
          className="mt-4 bg-green-600 text-white w-full py-2 rounded-lg hover:bg-green-700"
        >
          Verify OTP
        </button>

        <button className="mt-2 text-sm text-red-500" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}