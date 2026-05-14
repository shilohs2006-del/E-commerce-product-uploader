import { Link, useLocation, useNavigate } from "react-router"
import { useEffect, useState } from "react"
import { Package, Upload, List, LogOut, Menu, X, User } from "lucide-react"

export default function Navbar() {
  const location = useLocation()
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)
  const [user, setUser] = useState<{ name: string } | null>(null)

  useEffect(() => {
    const token = localStorage.getItem("token")
    const userName = localStorage.getItem("userName")
    if (token && userName) {
      setUser({ name: userName })
    }
  }, [location])

  const handleLogout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("userName")
    setUser(null)
    navigate("/login")
  }

  const isActive = (path: string) => location.pathname === path

  const navLinks = user
    ? [
        { path: "/dashboard", label: "Dashboard", icon: Package },
        { path: "/upload", label: "Upload", icon: Upload },
        { path: "/products", label: "Products", icon: List },
      ]
    : [
        { path: "/login", label: "Login", icon: User },
        { path: "/register", label: "Register", icon: User },
      ]

  return (
    <nav className="bg-white border-b border-[#e5e5e5] sticky top-0 z-50">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to={user ? "/dashboard" : "/login"} className="flex items-center gap-2">
            <Package className="w-6 h-6 text-[#6366f1]" />
            <span className="text-xl font-semibold text-[#1a1a1a]">ProductHub</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive(link.path)
                    ? "bg-[#e0e7ff] text-[#6366f1]"
                    : "text-[#666666] hover:bg-[#f5f5f0] hover:text-[#1a1a1a]"
                }`}
              >
                <link.icon className="w-4 h-4" />
                {link.label}
              </Link>
            ))}
            {user && (
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-[#666666] hover:bg-[#f5f5f0] hover:text-[#ef4444] transition-all duration-200 ml-2"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-lg text-[#666666] hover:bg-[#f5f5f0]"
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Nav */}
        {isOpen && (
          <div className="md:hidden py-3 border-t border-[#e5e5e5] animate-in slide-in-from-top-2 duration-200">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 mb-1 ${
                  isActive(link.path)
                    ? "bg-[#e0e7ff] text-[#6366f1]"
                    : "text-[#666666] hover:bg-[#f5f5f0]"
                }`}
              >
                <link.icon className="w-4 h-4" />
                {link.label}
              </Link>
            ))}
            {user && (
              <button
                onClick={() => {
                  setIsOpen(false)
                  handleLogout()
                }}
                className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-[#666666] hover:bg-[#f5f5f0] hover:text-[#ef4444] w-full transition-all duration-200"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}
