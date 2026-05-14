import express from "express"
import mongoose from "mongoose"
import cors from "cors"
import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"

const app = express()
const PORT = process.env.BACKEND_PORT || "3001"
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production"

// Middleware
app.use(cors())
app.use(express.json({ limit: "10mb" }))

// MongoDB Connection
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/producthub"

mongoose
  .connect(MONGODB_URI)
  .then(() => console.log("MongoDB connected successfully"))
  .catch((err) => {
    console.error("MongoDB connection error:", err.message)
    console.log("Please make sure MongoDB is running")
  })

// Mongoose Schemas
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
})

const productSchema = new mongoose.Schema({
  productName: { type: String, required: true },
  price: { type: Number, required: true },
  description: { type: String, required: true },
  image: { type: String, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  createdAt: { type: Date, default: Date.now },
})

const User = mongoose.model("User", userSchema)
const Product = mongoose.model("Product", productSchema)

// Authentication Middleware
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers["authorization"]
  const token = authHeader && authHeader.split(" ")[1]

  if (!token) {
    return res.status(401).json({ success: false, message: "Access token required" })
  }

  jwt.verify(token, JWT_SECRET, (err: any, decoded: any) => {
    if (err) {
      return res.status(403).json({ success: false, message: "Invalid or expired token" })
    }
    req.userId = decoded.userId
    next()
  })
}

// Routes

// Register
app.post("/api/register", async (req, res) => {
  try {
    const { name, email, password } = req.body

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "All fields are required" })
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: "Password must be at least 6 characters" })
    }

    // Check if user exists
    const existingUser = await User.findOne({ email })
    if (existingUser) {
      return res.status(400).json({ success: false, message: "Email already registered" })
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create user
    const user = new User({ name, email, password: hashedPassword })
    await user.save()

    // Generate token
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: "24h" })

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      token,
    })
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message })
  }
})

// Login
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body

    // Validation
    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password are required" })
    }

    // Find user
    const user = await User.findOne({ email })
    if (!user) {
      return res.status(400).json({ success: false, message: "Invalid email or password" })
    }

    // Check password
    const validPassword = await bcrypt.compare(password, user.password)
    if (!validPassword) {
      return res.status(400).json({ success: false, message: "Invalid email or password" })
    }

    // Generate token
    const token = jwt.sign({ userId: user._id }, JWT_SECRET, { expiresIn: "24h" })

    res.json({
      success: true,
      message: "Login successful",
      token,
      user: { name: user.name, email: user.email },
    })
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message })
  }
})

// Get Products
app.get("/api/products", authenticateToken, async (req: any, res) => {
  try {
    const products = await Product.find({ userId: req.userId }).sort({ createdAt: -1 })
    res.json({ success: true, products })
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message })
  }
})

// Create Product
app.post("/api/products", authenticateToken, async (req: any, res) => {
  try {
    const { productName, price, description, image } = req.body

    // Validation
    if (!productName || !price || !description || !image) {
      return res.status(400).json({ success: false, message: "All fields are required" })
    }

    if (isNaN(price) || price < 0) {
      return res.status(400).json({ success: false, message: "Valid price is required" })
    }

    // Create product
    const product = new Product({
      productName,
      price,
      description,
      image,
      userId: req.userId,
    })
    await product.save()

    res.status(201).json({
      success: true,
      message: "Product uploaded successfully",
      product,
    })
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message })
  }
})

// Health Check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() })
})

// Start Server
app.listen(PORT, () => {
  console.log(`Express server running on http://localhost:${PORT}`)
  console.log(`Environment: ${process.env.NODE_ENV || "development"}`)
})

export default app
