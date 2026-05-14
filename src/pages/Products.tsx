import { useEffect, useState } from "react"
import { useNavigate, Link } from "react-router"
import { Package, Upload, ArrowLeft, Loader2 } from "lucide-react"

interface Product {
  _id: string
  productName: string
  price: number
  description: string
  image: string
  createdAt: string
}

export default function Products() {
  const navigate = useNavigate()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) {
      navigate("/login")
      return
    }

    fetchProducts(token)
  }, [navigate])

  const fetchProducts = async (token: string) => {
    try {
      const res = await fetch("http://localhost:3001/api/products", {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) {
        setProducts(data.products)
      } else {
        setError("Failed to load products")
      }
    } catch {
      setError("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#f5f5f0]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-8">
        {/* Back Link */}
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-[#666666] hover:text-[#1a1a1a] transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-[#1a1a1a] mb-1">My Products</h1>
            <p className="text-[#666666]">All your uploaded products</p>
          </div>
          <Link
            to="/upload"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#6366f1] hover:bg-[#5558e0] text-white text-sm font-medium rounded-lg transition-colors self-start"
          >
            <Upload className="w-4 h-4" />
            Upload Product
          </Link>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 p-3 rounded-lg text-sm font-medium bg-[rgba(239,68,68,0.1)] text-[#ef4444] border border-[#ef4444]">
            {error}
            <button
              onClick={() => {
                setError("")
                setLoading(true)
                const token = localStorage.getItem("token")
                if (token) fetchProducts(token)
              }}
              className="ml-2 underline hover:no-underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-[#6366f1]" />
          </div>
        ) : products.length === 0 ? (
          /* Empty State */
          <div className="bg-white rounded-xl border border-[#e5e5e5] p-16 text-center animate-in fade-in duration-500">
            <Package className="w-16 h-16 text-[#999999] mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-[#1a1a1a] mb-2">No products yet</h3>
            <p className="text-sm text-[#666666] mb-6">Upload your first product to get started</p>
            <Link
              to="/upload"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#6366f1] hover:bg-[#5558e0] text-white font-medium rounded-lg transition-colors"
            >
              <Upload className="w-4 h-4" />
              Upload Product
            </Link>
          </div>
        ) : (
          /* Product Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((product, i) => (
              <div
                key={product._id}
                className="bg-white rounded-xl border border-[#e5e5e5] overflow-hidden shadow-sm hover:shadow-lg hover:border-[#6366f1]/30 transition-all duration-200 animate-in fade-in slide-in-from-bottom-4"
                style={{ animationDelay: `${i * 100}ms`, animationFillMode: "both" }}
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
                  <p className="text-[#6366f1] font-semibold text-lg mt-1">
                    ${product.price.toFixed(2)}
                  </p>
                  <p className="text-sm text-[#666666] mt-1 line-clamp-2">{product.description}</p>
                  <p className="text-xs text-[#999999] mt-3">{formatDate(product.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
