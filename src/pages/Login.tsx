import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { asset } from "../utils/asset";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background-canvas">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="flex flex-col items-center">
          <div className="flex items-center gap-3 mb-4">
            <img
              src={asset("lumifai-logo.png")}
              alt="Lumif.ai"
              className="h-7 object-contain"
            />
            <span className="text-[10px] uppercase tracking-wider text-text-label">for</span>
            <img
              src={asset("logos/buildersmutual.svg")}
              alt="Builders Mutual"
              className="h-6 object-contain"
            />
          </div>
          <h2 className="text-center text-h1 text-text-primary font-semibold">Premium Audit Workbench</h2>
          <p className="mt-2 text-center text-body text-text-muted">
            Sign in to your account
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-body font-medium text-text-primary">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary text-body"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-body font-medium text-text-primary">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary text-body"
                placeholder="••••••••"
              />
            </div>
          </div>
          <div>
            <button
              type="submit"
              className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-body font-medium text-white bg-primary hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
            >
              Sign In
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
