import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router"
import { Upload, List, Package, TrendingUp, Clock, ShieldCheck, ArrowRight } from "lucide-react"

interface Product {
  _id: string
  productName: string
  price: number
  description: string
  image: string
  createdAt: string
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [userName, setUserName] = useState("")
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem("token")
    const name = localStorage.getItem("userName")
    if (!token) {
      navigate("/login")
      return
    }
    setUserName(name || "User")

    // Fetch products
    fetch("http://localhost:3001/api/products", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setProducts(data.products)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [navigate])

  const stats = [
    { label: "Total Products", value: products.length, icon: TrendingUp },
    { label: "Recent Uploads", value: products.filter((p) => {
      const date = new Date(p.createdAt)
      const weekAgo = new Date()
      weekAgo.setDate(weekAgo.getDate() - 7)
      return date > weekAgo
    }).length, icon: Clock },
    { label: "Account Status", value: "Active", icon: ShieldCheck, isBadge: true },
  ]

  const quickActions = [
    {
      title: "Upload New Product",
      description: "Add a new product to your catalog with images and details.",
      icon: Upload,
      path: "/upload",
      color: "bg-[#e0e7ff] text-[#6366f1]",
    },
    {
      title: "View My Products",
      description: "Browse and manage all your uploaded products.",
      icon: List,
      path: "/products",
      color: "bg-[rgba(34,197,94,0.1)] text-[#22c55e]",
    },
  ]

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#f5f5f0]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-8">
        {/* Welcome Banner */}
        <div
          className="rounded-2xl p-8 mb-8 text-white animate-in fade-in slide-in-from-bottom-4 duration-500"
          style={{ background: "linear-gradient(135deg, #3d3d3d 0%, #6366f1 100%)" }}
        >
          <h1 className="text-4xl font-semibold mb-2">Welcome back, {userName}!</h1>
          <p className="text-white/80">Manage your products with ease</p>
        </div>

        {/* Stats */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-[#1a1a1a] mb-4">Overview</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {stats.map((stat, i) => (
              <div
                key={i}
                className="bg-white rounded-xl border border-[#e5e5e5] p-6 shadow-sm hover:shadow-md transition-shadow duration-200 animate-in fade-in slide-in-from-bottom-4"
                style={{ animationDelay: `${i * 100}ms`, animationFillMode: "both" }}
              >
                <div className="flex items-center justify-between mb-3">
                  <stat.icon className="w-5 h-5 text-[#6366f1]" />
                  {stat.isBadge ? (
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-[rgba(34,197,94,0.1)] text-[#22c55e]">
                      {stat.value}
                    </span>
                  ) : (
                    <span className="text-2xl font-semibold text-[#1a1a1a]">{stat.value}</span>
                  )}
                </div>
                <p className="text-sm text-[#666666]">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-[#1a1a1a] mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {quickActions.map((action, i) => (
              <Link
                key={i}
                to={action.path}
                className="group bg-white rounded-xl border border-[#e5e5e5] p-6 shadow-sm hover:shadow-lg hover:border-[#6366f1]/30 transition-all duration-200 animate-in fade-in slide-in-from-bottom-4"
                style={{ animationDelay: `${(i + 3) * 100}ms`, animationFillMode: "both" }}
              >
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-lg ${action.color}`}>
                    <action.icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-[#1a1a1a] mb-1 group-hover:text-[#6366f1] transition-colors">
                      {action.title}
                    </h3>
                    <p className="text-sm text-[#666666] mb-3">{action.description}</p>
                    <span className="inline-flex items-center gap-1 text-sm font-medium text-[#6366f1]">
                      Get Started
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Products Preview */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-[#1a1a1a]">Recent Products</h2>
            <Link to="/products" className="text-sm font-medium text-[#6366f1] hover:underline flex items-center gap-1">
              View All
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-xl border border-[#e5e5e5] p-4 animate-pulse">
                  <div className="h-40 bg-[#e5e5e5] rounded-lg mb-3" />
                  <div className="h-4 bg-[#e5e5e5] rounded w-3/4 mb-2" />
                  <div className="h-3 bg-[#e5e5e5] rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-xl border border-[#e5e5e5] p-12 text-center">
              <Package className="w-12 h-12 text-[#999999] mx-auto mb-3" />
              <h3 className="text-lg font-medium text-[#1a1a1a] mb-1">No products yet</h3>
              <p className="text-sm text-[#666666] mb-4">Upload your first product to get started</p>
              <Link
                to="/upload"
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#6366f1] hover:bg-[#5558e0] text-white text-sm font-medium rounded-lg transition-colors"
              >
                <Upload className="w-4 h-4" />
                Upload Product
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.slice(0, 3).map((product) => (
                <div
                  key={product._id}
                  className="bg-white rounded-xl border border-[#e5e5e5] overflow-hidden shadow-sm hover:shadow-lg hover:border-[#6366f1]/30 transition-all duration-200"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-[#f5f5f0]">
                    <img
                      src={product.image || "/placeholder.svg"}
                      alt={product.productName}
                      className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-medium text-[#1a1a1a] truncate">{product.productName}</h3>
                    <p className="text-[#6366f1] font-semibold mt-1">${product.price.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
