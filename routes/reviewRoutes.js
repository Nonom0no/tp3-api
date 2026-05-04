const express = require("express");
const router = express.Router();
const Review = require("../models/Review");
const Peminjaman = require("../models/Peminjaman");

// GET semua review
router.get("/", async (req, res) => {
    try {
        const data = await Review.find()
        .populate("id_buku")
        .populate("id_anggota");

        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST tambah review
router.post("/", async (req, res) => {
    try {
        const { id_buku, id_anggota, rating, komentar } = req.body;

        // cek apakah anggota pernah meminjam buku ini
        const pernahPinjam = await Peminjaman.findOne({
        id_buku,
        id_anggota,
        });

        if (!pernahPinjam) {
        return res.status(400).json({
            message: "Anggota belum pernah meminjam buku ini",
        });
        }

        const review = new Review({
        id_buku,
        id_anggota,
        rating,
        komentar,
        });

        const saved = await review.save();
        res.status(201).json(saved);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// UPDATE review
router.put("/:id", async (req, res) => {
    try {
        const updated = await Review.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
        );

        if (!updated) {
        return res.status(404).json({ message: "Review tidak ditemukan" });
        }

        res.json(updated);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE review
router.delete("/:id", async (req, res) => {
    try {
        const deleted = await Review.findByIdAndDelete(req.params.id);

        if (!deleted) {
        return res.status(404).json({ message: "Review tidak ditemukan" });
        }

        res.json({ message: "Review berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;