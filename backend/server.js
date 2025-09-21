const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const cors = require("cors"); 

const app = express();
const PORT = 5000;


app.use(cors("*"))
// Ensure uploads directory exists
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

// Storage setup with original filename
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, file.originalname); // 👈 keep original name
  },
});

const upload = multer({ storage });

// Upload endpoint
app.post("/upload", upload.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }
  res.json({
    fileUrl: `http://localhost:${PORT}/uploads/${req.file.originalname}`,
  });
});

// Serve uploaded files statically
app.use("/uploads", express.static(uploadDir));

// Get all uploaded images
app.get("/uploads", (req, res) => {
  fs.readdir(uploadDir, (err, files) => {
    if (err) return res.status(500).json({ error: "Failed to list images" });
    const fileUrls = files.map(
      (file) => `http://localhost:${PORT}/uploads/${file}`
    );
    res.json(fileUrls);
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
