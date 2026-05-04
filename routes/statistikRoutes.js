const express = require("express");
const router = express.Router();
const Buku = require("../models/Buku");
const Anggota = require("../models/Anggota");
const Peminjaman = require("../models/Peminjaman");

// GET statistik
router.get("/", async (req, res) => {
    try {
        const totalBuku = await Buku.countDocuments();
        const anggotaAktif = await Anggota.countDocuments({ status: "aktif" });
        const peminjamanBerjalan = await Peminjaman.countDocuments({
        status: "dipinjam",
        });

        const totalDenda = await Peminjaman.aggregate([
        {
            $group: {
            _id: null,
            total: { $sum: "$denda" },
            },
        },
        ]);

        const bukuTerpopuler = await Peminjaman.aggregate([
        {
            $group: {
            _id: "$id_buku",
            total: { $sum: 1 },
            },
        },
        { $sort: { total: -1 } },
        { $limit: 1 },
        {
            $lookup: {
            from: "bukus",
            localField: "_id",
            foreignField: "_id",
            as: "buku",
            },
        },
        { $unwind: "$buku" },
        ]);

        res.json({
        totalBuku,
        anggotaAktif,
        peminjamanBerjalan,
        totalDenda: totalDenda[0]?.total || 0,
        bukuTerpopuler: bukuTerpopuler[0] || null,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;