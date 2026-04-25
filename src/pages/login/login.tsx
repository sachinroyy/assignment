
import { useState } from "react";
import { loginUser } from "../../../api/api";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  // const { login } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      toast.warning("Please fill in all fields");
      return;
    }
    
    setIsLoading(true);
    try {
      const res = await loginUser({ email, password });
      
      if (res.data && res.data.token) {
        // Save token to localStorage
        localStorage.setItem('token', res.data.token);
        
        // Save user data to localStorage if available
        if (res.data.user) {
          localStorage.setItem('user', JSON.stringify(res.data.user));
        }
        
        // Redirect to admin dashboard
        toast.success("Login successful!");
        navigate("/dashboard");
      } else {
        throw new Error("Invalid response from server");
      }
    } catch (error: any) {
      console.error("Login error:", error);
      toast.error(error.response?.data?.message || "Login failed. Please check your credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center bg-[#B9E5EB]">
      <div className="bg-white p-10 text-black rounded-2xl w-[380px]">

        <h1 className="text-2xl font-bold mb-6 text-center">Login</h1>

        <input
          className="border w-full mb-3 px-3 py-2 rounded-lg border-[#067B57]"
          placeholder="Email"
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
          onClick={handleLogin}
          className={`w-full bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 ${isLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
          disabled={isLoading}
        >
          {isLoading ? 'Logging in...' : 'Login'}
        </button>

        <p className="text-center mt-4">
          Don't have an account?{" "}
          <span
            onClick={() => navigate("/register")}
            className="text-blue-600 cursor-pointer hover:underline"
          >
            Register
          </span>
        </p>

        <div className="mt-6 p-3 bg-[#B9E5EB] rounded-lg text-center">
          <p className="text-sm font-semibold text-black">Demo Credentials</p>
          <p className="text-xs text-black/80 mt-1">Email:pradipkumarchaudhary06@gmail.com</p>
          <p className="text-xs text-black/80">Password: 11111111</p>
        </div>

      </div>
    </div>
  );
}