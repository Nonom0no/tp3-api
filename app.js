const express = require("express");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const bukuRoutes = require("./routes/bukuRoutes");
const anggotaRoutes = require("./routes/anggotaRoutes");
const peminjamanRoutes = require("./routes/peminjamanRoutes");
const reviewRoutes = require("./routes/reviewRoutes");
const logger = require("./middleware/logger");
const statistikRoutes = require("./routes/statistikRoutes");

dotenv.config();
connectDB();

const app = express();

// middleware
app.use(express.json());
app.use(logger);
app.use("/buku", bukuRoutes);
app.use("/anggota", anggotaRoutes);
app.use("/pinjam", peminjamanRoutes);
app.use("/review", reviewRoutes);
app.use("/statistik", statistikRoutes);

// test route
app.get("/", (req, res) => {
    res.send("API jalan");
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server running di port ${PORT}`);
});