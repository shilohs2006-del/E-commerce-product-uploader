import { useState, useRef, useEffect } from "react"
import { useNavigate, Link } from "react-router"
import { UploadCloud, ArrowLeft, Loader2, X, Image } from "lucide-react"

export default function UploadProduct() {
  const navigate = useNavigate()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [form, setForm] = useState({ productName: "", price: "", description: "" })
  const [image, setImage] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")
  const [dragOver, setDragOver] = useState(false)

  useEffect(() => {
    const token = localStorage.getItem("token")
    if (!token) navigate("/login")
  }, [navigate])

  const validate = () => {
    const errs: Record<string, string> = {}
    if (!form.productName.trim()) errs.productName = "Product name is required"
    if (!form.price || isNaN(Number(form.price)) || Number(form.price) < 0)
      errs.price = "Valid price is required"
    if (!form.description.trim()) errs.description = "Description is required"
    if (!image) errs.image = "Product image is required"
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  const handleImageChange = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setErrors((prev) => ({ ...prev, image: "Please upload an image file" }))
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, image: "Image must be less than 5MB" }))
      return
    }
    setImage(file)
    setErrors((prev) => ({ ...prev, image: "" }))
    const reader = new FileReader()
    reader.onload = (e) => setImagePreview(e.target?.result as string)
    reader.readAsDataURL(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const file = e.dataTransfer.files[0]
    if (file) handleImageChange(file)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) return

    setLoading(true)
    setMessage("")

    try {
      const data = {
        productName: form.productName,
        price: Number(form.price),
        description: form.description,
        image: imagePreview,
      }

      const token = localStorage.getItem("token")
      const res = await fetch("http://localhost:3001/api/products", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      })

      const result = await res.json()

      if (result.success) {
        setMessage("Product uploaded successfully! Redirecting...")
        setTimeout(() => navigate("/products"), 1500)
      } else {
        setMessage(result.message || "Upload failed")
      }
    } catch {
      setMessage("Network error. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-[#f5f5f0]">
      <div className="max-w-[600px] mx-auto px-4 sm:px-8 py-8">
        {/* Back Link */}
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-[#666666] hover:text-[#1a1a1a] transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-[#1a1a1a] mb-1">Upload Product</h1>
          <p className="text-[#666666]">Add a new product to your catalog</p>
        </div>

        {/* Message */}
        {message && (
          <div
            className={`mb-4 p-3 rounded-lg text-sm font-medium ${
              message.includes("success")
                ? "bg-[rgba(34,197,94,0.1)] text-[#22c55e] border border-[#22c55e]"
                : "bg-[rgba(239,68,68,0.1)] text-[#ef4444] border border-[#ef4444]"
            }`}
          >
            {message}
          </div>
        )}

        {/* Form Card */}
        <div className="bg-white rounded-xl border border-[#e5e5e5] p-6 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-[#1a1a1a] mb-1.5">Product Name</label>
              <input
                type="text"
                value={form.productName}
                onChange={(e) => setForm({ ...form, productName: e.target.value })}
                placeholder="Enter product name"
                className={`w-full px-4 py-3 rounded-lg border text-sm transition-all duration-200 outline-none ${
                  errors.productName
                    ? "border-[#ef4444] focus:border-[#ef4444] focus:ring-2 focus:ring-[#ef4444]/10"
                    : "border-[#e5e5e5] focus:border-[#6366f1] focus:ring-2 focus:ring-[#6366f1]/10"
                }`}
              />
              {errors.productName && <p className="mt-1 text-xs text-[#ef4444]">{errors.productName}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1a1a1a] mb-1.5">Price ($)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="0.00"
                className={`w-full px-4 py-3 rounded-lg border text-sm transition-all duration-200 outline-none ${
                  errors.price
                    ? "border-[#ef4444] focus:border-[#ef4444] focus:ring-2 focus:ring-[#ef4444]/10"
                    : "border-[#e5e5e5] focus:border-[#6366f1] focus:ring-2 focus:ring-[#6366f1]/10"
                }`}
              />
              {errors.price && <p className="mt-1 text-xs text-[#ef4444]">{errors.price}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-[#1a1a1a] mb-1.5">Description</label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe your product..."
                rows={4}
                className={`w-full px-4 py-3 rounded-lg border text-sm transition-all duration-200 outline-none resize-none ${
                  errors.description
                    ? "border-[#ef4444] focus:border-[#ef4444] focus:ring-2 focus:ring-[#ef4444]/10"
                    : "border-[#e5e5e5] focus:border-[#6366f1] focus:ring-2 focus:ring-[#6366f1]/10"
                }`}
              />
              {errors.description && <p className="mt-1 text-xs text-[#ef4444]">{errors.description}</p>}
            </div>

            {/* Image Upload */}
            <div>
              <label className="block text-sm font-medium text-[#1a1a1a] mb-1.5">Product Image</label>
              <input
                type="file"
                ref={fileInputRef}
                onChange={(e) => e.target.files?.[0] && handleImageChange(e.target.files[0])}
                accept="image/*"
                className="hidden"
              />

              {imagePreview ? (
                <div className="relative rounded-lg overflow-hidden border border-[#e5e5e5]">
                  <img src={imagePreview} alt="Preview" className="w-full h-48 object-cover" />
                  <button
                    type="button"
                    onClick={() => {
                      setImage(null)
                      setImagePreview("")
                      if (fileInputRef.current) fileInputRef.current.value = ""
                    }}
                    className="absolute top-2 right-2 p-1.5 bg-white/90 rounded-full text-[#666666] hover:text-[#ef4444] transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDrop={handleDrop}
                  onDragOver={(e) => { e.preventDefault(); setDragOver(true) }}
                  onDragLeave={() => setDragOver(false)}
                  className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-all duration-200 ${
                    dragOver
                      ? "border-[#6366f1] bg-[#e0e7ff]/30"
                      : errors.image
                        ? "border-[#ef4444] bg-[rgba(239,68,68,0.02)]"
                        : "border-[#e5e5e5] hover:border-[#6366f1] hover:bg-[#e0e7ff]/10"
                  }`}
                >
                  <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-full bg-[#e0e7ff]">
                      {dragOver ? (
                        <UploadCloud className="w-6 h-6 text-[#6366f1]" />
                      ) : (
                        <Image className="w-6 h-6 text-[#6366f1]" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#1a1a1a]">
                        Click to upload or drag and drop
                      </p>
                      <p className="text-xs text-[#999999] mt-0.5">PNG, JPG, GIF up to 5MB</p>
                    </div>
                  </div>
                </div>
              )}
              {errors.image && <p className="mt-1 text-xs text-[#ef4444]">{errors.image}</p>}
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
                  <UploadCloud className="w-4 h-4" />
                  Upload Product
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
