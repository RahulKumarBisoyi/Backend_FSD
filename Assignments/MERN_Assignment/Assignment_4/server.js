const express = require("express");
const cors = require("cors");
const fs = require("node:fs");
const path = require("node:path");

const app = express();
const FILES_DIR = path.join(__dirname, "files");

app.use(cors());

app.get("/api/files", (req, res) => {
  fs.readdir(FILES_DIR, (err, entries) => {
    if (err) {
      return res.status(500).json({ message: "Unable to list notes" });
    }
    const pdfs = entries.filter((name) => name.toLowerCase().endsWith(".pdf"));
    return res.json(pdfs);
  });
});

app.get("/files/:file", (req, res) => {
  const fileName = path.basename(req.params.file);
  const filePath = path.join(FILES_DIR, fileName);
  res.download(filePath, (err) => {
    if (err && !res.headersSent) {
      res.status(404).send("File not found");
    }
  });
});

const PORT = process.env.PORT || 5000;
if (require.main === module) {
  app.listen(PORT, () =>
    console.log(`Notes Portal server running on http://localhost:${PORT}`)
  );
}

module.exports = app;
