const express = require("express");
const router = express.Router();
const Buku = require("../models/Buku");
const Peminjaman = require("../models/Peminjaman");
const mongoose = require("mongoose");
const Review = require("../models/Review");

// GET semua buku + filter + search
router.get("/", async (req, res) => {
    try {
        const { genre, search, page = 1, limit = 10 } = req.query;

        let filter = {};

        if (genre) filter.genre = genre;

        if (search) {
        filter.$or = [
            { judul: { $regex: search, $options: "i" } },
            { pengarang: { $regex: search, $options: "i" } },
        ];
        }

        const data = await Buku.find(filter)
        .skip((page - 1) * limit)
        .limit(parseInt(limit));

        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET rekomendasi BUKU
router.get("/rekomendasi/:id_anggota", async (req, res) => {
    try {
        const id = req.params.id_anggota;

        // validasi ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: "ID tidak valid" });
        }

        // cari genre favorit
        const favGenre = await Peminjaman.aggregate([
        {
            $match: {
            id_anggota: new mongoose.Types.ObjectId(id),
            },
        },
        {
            $lookup: {
            from: "bukus",
            localField: "id_buku",
            foreignField: "_id",
            as: "buku",
            },
        },
        { $unwind: "$buku" },
        {
            $group: {
            _id: "$buku.genre",
            total: { $sum: 1 },
            },
        },
        { $sort: { total: -1 } },
        { $limit: 1 },
        ]);

        if (favGenre.length === 0) {
        return res.json({ message: "Belum ada riwayat peminjaman" });
        }

        const genre = favGenre[0]._id;

        // ambil buku rekomendasi
        const rekomendasi = await Buku.find({ genre }).limit(5);

        res.json({
        genreFavorit: genre,
        rekomendasi,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET review berdasarkan buku
router.get("/:id/review", async (req, res) => {
    try {
        const id = req.params.id;

        const review = await Review.find({ id_buku: id })
        .populate("id_anggota", "nama no_anggota email");

        res.json(review);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET buku berdasarkan ID
router.get("/:id", async (req, res) => {
    try {
        const buku = await Buku.findById(req.params.id);

        if (!buku) {
        return res.status(404).json({ message: "Buku tidak ditemukan" });
        }

        res.json(buku);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST tambah buku
router.post("/", async (req, res) => {
    try {
        const buku = new Buku(req.body);
        const saved = await buku.save();

        res.status(201).json(saved);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// PUT update buku
router.put("/:id", async (req, res) => {
    try {
        const updated = await Buku.findByIdAndUpdate(
        req.params.id,
        req.body,
        { new: true, runValidators: true }
        );

        if (!updated) {
        return res.status(404).json({ message: "Buku tidak ditemukan" });
        }

        res.json(updated);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE buku
router.delete("/:id", async (req, res) => {
    try {
        // cek apakah buku sedang dipinjam
        const sedangDipinjam = await Peminjaman.findOne({
        id_buku: req.params.id,
        status: "dipinjam",
        });

        if (sedangDipinjam) {
        return res.status(400).json({
            message: "Buku sedang dipinjam, tidak bisa dihapus",
        });
        }

        const deleted = await Buku.findByIdAndDelete(req.params.id);

        if (!deleted) {
        return res.status(404).json({ message: "Buku tidak ditemukan" });
        }

        res.json({ message: "Buku berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;