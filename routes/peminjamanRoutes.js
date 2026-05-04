const express = require("express");
const router = express.Router();
const Peminjaman = require("../models/Peminjaman");
const Buku = require("../models/Buku");
const Anggota = require("../models/Anggota");

// GET semua peminjaman
router.get("/", async (req, res) => {
    try {
        const { status } = req.query;

        let filter = {};
        if (status) filter.status = status;

        const data = await Peminjaman.find(filter)
        .populate("id_buku")
        .populate("id_anggota");

        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET berdasarkan ID
router.get("/:id", async (req, res) => {
    try {
        const data = await Peminjaman.findById(req.params.id)
        .populate("id_buku")
        .populate("id_anggota");

        if (!data) {
        return res.status(404).json({ message: "Data tidak ditemukan" });
        }

        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


// POST pinjam buku
router.post("/", async (req, res) => {
    try {
        const { id_buku, id_anggota } = req.body;

        const buku = await Buku.findById(id_buku);
        if (!buku) {
        return res.status(404).json({ message: "Buku tidak ditemukan" });
        }

        if (buku.stok <= 0) {
        return res.status(400).json({ message: "Stok buku habis" });
        }

        // kurangi stok
        buku.stok -= 1;
        await buku.save();

        // set tanggal kembali +1 minggu
        const tgl_kembali = new Date();
        tgl_kembali.setDate(tgl_kembali.getDate() + 7);

        const peminjaman = new Peminjaman({
        id_buku,
        id_anggota,
        tgl_kembali_rencana: tgl_kembali,
        });

        const saved = await peminjaman.save();
        res.status(201).json(saved);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});


// PUT pengembalian
router.put("/:id/kembali", async (req, res) => {
    try {
        const data = await Peminjaman.findById(req.params.id);

        if (!data) {
        return res.status(404).json({ message: "Data tidak ditemukan" });
        }

        if (data.status === "dikembalikan") {
        return res.status(400).json({ message: "Buku sudah dikembalikan" });
        }

        const today = new Date();
        data.tgl_kembali_aktual = today;

        let denda = 0;

        // hitung keterlambatan
        if (today > data.tgl_kembali_rencana) {
        const selisih = Math.ceil(
            (today - data.tgl_kembali_rencana) / (1000 * 60 * 60 * 24)
        );

        denda = selisih * 2000;
        data.status = "terlambat";
        data.denda = denda;
        } else {
        data.status = "dikembalikan";

        // tambah poin anggota
        const anggota = await Anggota.findById(data.id_anggota);

        if (!anggota) {
            return res.status(404).json({
                message: "Anggota tidak ditemukan",
            });
        }

        anggota.poin += 10;
        await anggota.save();
        }

        // tambah stok buku
        const buku = await Buku.findById(data.id_buku);
        buku.stok += 1;
        await buku.save();

        await data.save();

        res.json(data);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


// UPDATE status terlambat otomatis
router.put("/cek-terlambat", async (req, res) => {
    try {
        const today = new Date();

        const result = await Peminjaman.updateMany(
        {
            status: "dipinjam",
            tgl_kembali_rencana: { $lt: today },
        },
        { status: "terlambat" }
        );

        res.json({
        message: "Status terlambat diperbarui",
        modified: result.modifiedCount,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;