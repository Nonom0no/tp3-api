const express = require("express");
const router = express.Router();
const Anggota = require("../models/Anggota");
const Peminjaman = require("../models/Peminjaman");

// GET semua anggota
router.get("/", async (req, res) => {
    try {
        const anggota = await Anggota.find();
        res.json(anggota);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET anggota berdasarkan ID
router.get("/:id", async (req, res) => {
    try {
        const anggota = await Anggota.findById(req.params.id);

        if (!anggota) {
        return res.status(404).json({ message: "Anggota tidak ditemukan" });
        }

        res.json(anggota);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// GET riwayat peminjaman anggota
router.get("/:id/riwayat", async (req, res) => {
    try {
        const riwayat = await Peminjaman.find({
        id_anggota: req.params.id,
        }).populate("id_buku");

        res.json(riwayat);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST tambah anggota
router.post("/", async (req, res) => {
    try {
        const anggota = new Anggota(req.body);
        const saved = await anggota.save();

        res.status(201).json(saved);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// PUT update anggota
router.put("/:id", async (req, res) => {
    try {
        const updated = await Anggota.findByIdAndUpdate(
        req.params.id,
        req.body,
            { new: true, runValidators: true }
        );

        if (!updated) {
            return res.status(404).json({ message: "Anggota tidak ditemukan" });
        }

        res.json(updated);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE (kalo hapus jadinya dinonaktifkan (balikin pake PUT - status: aktif))
router.delete("/:id", async (req, res) => {
    try {
        const anggota = await Anggota.findById(req.params.id);

        if (!anggota) {
        return res.status(404).json({ message: "Anggota tidak ditemukan" });
        }

        anggota.status = "nonaktif";
        await anggota.save();

        res.json({ message: "Anggota dinonaktifkan" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;