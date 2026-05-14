import { useState } from "react"
import { Link, useNavigate } from "react-router"
import { User, Mail, Lock, ArrowRight, Loader2 } from "lucide-react"

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: "", email: "", password: "" })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")

  const validate = () => {
    const errs: Record<string, string> = {}
    if (!form.name.trim()) errs.name = "Name is required"
    else if (form.name.trim().length < 2) errs.name = "Name must be at least 2 characters"
    if (!form.email.trim()) errs.email = "Email is required"
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = "Invalid email format"
    if (!form.password) errs.password = "Password is required"
    else if (form.password.length < 6) errs.password = "Password must be at least 6 characters"
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    setMessage("")

    try {
      const res = await fetch("http://localhost:3001/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      })

      const data = await res.json()

      if (data.success) {
        setMessage("Account created! Redirecting to login...")
        setTimeout(() => navigate("/login"), 1500)
      } else {
        setMessage(data.message || "Registration failed")
      }
    } catch {
      setMessage("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center px-4 py-12 bg-[#f5f5f0]">
      <div className="w-full max-w-[400px] animate-in fade-in slide-in-from-bottom-4 duration-500">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-semibold text-[#1a1a1a] mb-2">Create Account</h1>
          <p className="text-[#666666]">Get started with ProductHub</p>
        </div>

        {/* Message */}
        {message && (
          <div
            className={`mb-4 p-3 rounded-lg text-sm font-medium ${
              message.includes("created")
                ? "bg-[rgba(34,197,94,0.1)] text-[#22c55e] border border-[#22c55e]"
                : "bg-[rgba(239,68,68,0.1)] text-[#ef4444] border border-[#ef4444]"
            }`}
          >
            {message}
          </div>
        )}

        {/* Form Card */}
        <div className="bg-white rounded-xl border border-[#e5e5e5] p-6 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#1a1a1a] mb-1.5">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#999999]" />
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  onBlur={validate}
                  placeholder="Enter your name"
                  className={`w-full pl-10 pr-4 py-3 rounded-lg border text-sm transition-all duration-200 outline-none ${
                    errors.name
                      ? "border-[#ef4444] focus:border-[#ef4444] focus:ring-2 focus:ring-[#ef4444]/10"
                      : "border-[#e5e5e5] focus:border-[#6366f1] focus:ring-2 focus:ring-[#6366f1]/10"
                  }`}
                />
              </div>
              {errors.name && <p className="mt-1 text-xs text-[#ef4444]">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1a1a1a] mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#999999]" />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  onBlur={validate}
                  placeholder="Enter your email"
                  className={`w-full pl-10 pr-4 py-3 rounded-lg border text-sm transition-all duration-200 outline-none ${
                    errors.email
                      ? "border-[#ef4444] focus:border-[#ef4444] focus:ring-2 focus:ring-[#ef4444]/10"
                      : "border-[#e5e5e5] focus:border-[#6366f1] focus:ring-2 focus:ring-[#6366f1]/10"
                  }`}
                />
              </div>
              {errors.email && <p className="mt-1 text-xs text-[#ef4444]">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1a1a1a] mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#999999]" />
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  onBlur={validate}
                  placeholder="Create a password (min 6 chars)"
                  className={`w-full pl-10 pr-4 py-3 rounded-lg border text-sm transition-all duration-200 outline-none ${
                    errors.password
                      ? "border-[#ef4444] focus:border-[#ef4444] focus:ring-2 focus:ring-[#ef4444]/10"
                      : "border-[#e5e5e5] focus:border-[#6366f1] focus:ring-2 focus:ring-[#6366f1]/10"
                  }`}
                />
              </div>
              {errors.password && <p className="mt-1 text-xs text-[#ef4444]">{errors.password}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-[#3d3d3d] hover:bg-[#2a2a2a] text-white font-medium py-3 rounded-lg transition-all duration-200 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  Create Account
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer */}
        <p className="text-center mt-6 text-sm text-[#666666]">
          Already have an account?{" "}
          <Link to="/login" className="text-[#6366f1] font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
