const mongoose = require("mongoose");
require("dotenv").config();

const Buku = require("../models/Buku");
const Anggota = require("../models/Anggota");
const Peminjaman = require("../models/Peminjaman");

mongoose.connect(process.env.MONGO_URI);

const seedData = async () => {
    try {
        await Buku.deleteMany();
        await Anggota.deleteMany();
        await Peminjaman.deleteMany();

        const buku = await Buku.insertMany([
        {
            isbn: "1304",
            judul: "Seporsi Mie Ayam Sebelum Mati",
            pengarang: "Brian Khrisna",
            genre: "Fiksi",
            stok: 5,
        },
        {
            isbn: "911",
            judul: "Teka-Teki Rumah Aneh",
            pengarang: "Uketsu",
            genre: "Horror",
            stok: 7,
        },
        {
            isbn: "2045",
            judul: "Rembulan Tenggelam di Wajahmu",
            pengarang: "Tere Liye",
            genre: "Fiksi",
            stok: 3,
        },
        {
            isbn: "1998",
            judul: "Laut Bercerita",
            pengarang: "Leila S. Chudori",
            genre: "Lainnya",
            stok: 8,
        },
        {
            isbn: "978",
            judul: "Gadis Kretek",
            pengarang: "Ratih Kumala",
            genre: "Lainnya",
            stok: 10,
        },
        ]);

        const anggota = await Anggota.insertMany([
        {
            no_anggota: "A003",
            nama: "Lamine Yamal",
            email: "fcbarcelonajuara@gmail.com",
        },
        {
            no_anggota: "A004",
            nama: "Monkey D Luffy",
            email: "haraheta@gmail.com",
        },
        {
            no_anggota: "A005",
            nama: "Walter White",
            email: "chemistryteacher@gmail.com",
        },
        {
            no_anggota: "A006",
            nama: "Alit Perkutut",
            email: "kicaumania@gmail.com",
        },
        {
            no_anggota: "A007",
            nama: "Surya Mancing",
            email: "anglerlover@gmail.com",
        },
        ]);

        const peminjamanData = [];

        for (let i = 0; i < 10; i++) {
            const randomBuku = buku[Math.floor(Math.random() * buku.length)];
            const randomAnggota = anggota[Math.floor(Math.random() * anggota.length)];

            let tglKembali = new Date();

            if (i < 3) {
                // data terlambat
                tglKembali.setDate(tglKembali.getDate() - 5); // sudah lewat 5 hari
            } else {
                // normal
                tglKembali.setDate(tglKembali.getDate() + 7);
            }

            peminjamanData.push({
                id_buku: randomBuku._id,
                id_anggota: randomAnggota._id,
                tgl_kembali_rencana: tglKembali,
            });
        }
        
        await Peminjaman.insertMany(peminjamanData);
        
        console.log("Seed berhasil");
        process.exit();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

seedData();