const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, "uploads");
fs.mkdirSync(DATA_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, DATA_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${crypto.randomBytes(8).toString("hex")}${ext}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const isPdf = file.mimetype === "application/pdf" ||
      path.extname(file.originalname).toLowerCase() === ".pdf";
    cb(isPdf ? null : new Error("Only PDF files are allowed."), isPdf);
  }
});

app.use(express.static(path.join(__dirname, "public")));

function listPdfs() {
  return fs.readdirSync(DATA_DIR).filter(n => n.toLowerCase().endsWith(".pdf"))
    .map(name => {
      const stat = fs.statSync(path.join(DATA_DIR, name));
      return {
        id: name,
        name: name.replace(/^\d+-[a-f0-9]+-/i, ""),
        size: stat.size,
        uploadedAt: stat.mtime.toISOString()
      };
    }).sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
}

app.get("/api/files", (_req, res) => res.json(listPdfs()));

app.post("/api/upload", upload.array("pdfs", 10), (req, res) => {
  if (!req.files || !req.files.length) {
    return res.status(400).json({ error: "Choose at least one PDF file." });
  }
  res.json({ message: "Upload complete.", files: req.files.map(f => f.originalname) });
});

app.get("/api/download/:id", (req, res) => {
  const id = path.basename(req.params.id);
  const fullPath = path.join(DATA_DIR, id);
  if (!fs.existsSync(fullPath) || !id.toLowerCase().endsWith(".pdf")) {
    return res.status(404).send("PDF not found.");
  }
  const displayName = id.replace(/^\d+-[a-f0-9]+-/i, "");
  res.download(fullPath, displayName);
});

app.use((err, _req, res, _next) => {
  const message = err.code === "LIMIT_FILE_SIZE"
    ? "Each PDF must be 25 MB or smaller."
    : err.message || "Upload failed.";
  res.status(400).json({ error: message });
});

app.listen(PORT, () => console.log(`My PDF Library running on port ${PORT}`));