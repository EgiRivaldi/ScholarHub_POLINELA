const app = require('./app');
const { pool, testConnection } = require('./config/database');
const bcrypt = require('bcrypt');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 5000;

const ensureSingleAdmin = async () => {
  try {
    const hash = await bcrypt.hash('admin123', 10);
    // Ensure single primary admin account 'admin' has full 'admin_utama' privileges
    await pool.query(`DELETE FROM pengguna WHERE id > 1 AND nama_pengguna IN ('admin', 'admin_utama')`);
    await pool.query(
      `INSERT INTO pengguna (id, nama_pengguna, hash_kata_sandi, nama_lengkap, peran, aktif)
       VALUES (1, 'admin', ?, 'Administrator Sistem Informasi Beasiswa POLINELA', 'admin_utama', 1)
       ON DUPLICATE KEY UPDATE
         nama_pengguna = 'admin',
         hash_kata_sandi = VALUES(hash_kata_sandi),
         nama_lengkap = VALUES(nama_lengkap),
         peran = 'admin_utama',
         aktif = 1`,
      [hash]
    );
    await pool.query(
      `UPDATE pengaturan_situs SET nilai_pengaturan = REPLACE(nilai_pengaturan, 'ScholarHub', 'Sistem Informasi Beasiswa') WHERE nilai_pengaturan LIKE '%ScholarHub%'`
    );

    // Unify categories into strictly 2 categories: 'Pemerintah' and 'Non Pemerintah'
    await pool.query(
      `INSERT INTO kategori_beasiswa (nama_kategori, slug, deskripsi)
       VALUES ('Pemerintah', 'pemerintah', 'Beasiswa yang diselenggarakan oleh instansi pemerintah pusat maupun daerah.')
       ON DUPLICATE KEY UPDATE nama_kategori = 'Pemerintah', deskripsi = VALUES(deskripsi)`
    );
    await pool.query(
      `INSERT INTO kategori_beasiswa (nama_kategori, slug, deskripsi)
       VALUES ('Non Pemerintah', 'non-pemerintah', 'Beasiswa yang diselenggarakan oleh perusahaan swasta, yayasan, BUMN, maupun lembaga non-pemerintah.')
       ON DUPLICATE KEY UPDATE nama_kategori = 'Non Pemerintah', deskripsi = VALUES(deskripsi)`
    );

    const [[pemerintahCat]] = await pool.query(
      `SELECT id FROM kategori_beasiswa WHERE slug = 'pemerintah' OR nama_kategori = 'Pemerintah' LIMIT 1`
    );
    const [[nonPemerintahCat]] = await pool.query(
      `SELECT id FROM kategori_beasiswa WHERE slug = 'non-pemerintah' OR nama_kategori = 'Non Pemerintah' LIMIT 1`
    );

    if (pemerintahCat && nonPemerintahCat) {
      // Remove old sample scholarships (Djarum & Internal Prestasi) and any Djarum announcements/providers
      await pool.query(
        `DELETE FROM beasiswa WHERE judul LIKE '%Djarum%' OR slug LIKE '%djarum%' OR slug = 'beasiswa-prestasi-akademik-internal-polinela-2026'`
      );
      await pool.query(
        `DELETE FROM pengumuman WHERE judul LIKE '%Djarum%' OR isi_pengumuman LIKE '%Djarum%'`
      );
      await pool.query(
        `DELETE FROM penyelenggara_beasiswa WHERE nama_penyelenggara LIKE '%Djarum%'`
      );

      // Ensure official providers exist for the 8 sub-categories
      const officialProviders = [
        ['Kemdiktisaintek RI', 'https://kip-kuliah.kemdikbud.go.id', 'beasiswa@kemdikbud.go.id', 'Jakarta Pusat', 'Kementerian penyelenggara KIP-K, ADiK, dan Beasiswa Unggulan'],
        ['Pemprov DKI Jakarta (P4OP)', 'https://p4op.jakarta.go.id/kjmu', 'p4op@jakarta.go.id', 'Jakarta', 'Penyelenggara Kartu Jakarta Mahasiswa Unggul (KJMU)'],
        ['Bank Indonesia', 'https://www.bi.go.id', 'bicara@bi.go.id', 'Jakarta', 'Bank Sentral Republik Indonesia penyelenggara Beasiswa BI (GenBI)'],
        ['Yayasan Karya Salemba Empat (KSE)', 'https://ksepolinela.or.id/', 'contact@kse.or.id', 'Politeknik Negeri Lampung / Jakarta', 'Karya Salemba Empat Politeknik Negeri Lampung (KSE Polinela)'],
        ['PT Bukit Asam Tbk (BIDIKSIBA)', 'https://www.ptba.co.id', 'corsec@bukitasam.co.id', 'Tanjung Enim, Sumatera Selatan', 'Program Beasiswa Pendidikan Sekitar Bukit Asam (BIDIKSIBA) di POLINELA'],
        ['Louis Dreyfus Company (LDC)', 'https://www.ldc.com/id', 'jakarta@ldc.com', 'Bandar Lampung / Jakarta', 'Program Beasiswa Mitra Industri Agribisnis LDC bagi mahasiswa POLINELA']
      ];

      const provMap = {};
      for (const [nama, web, email, alamat, desk] of officialProviders) {
        const [existProv] = await pool.query(
          `SELECT id FROM penyelenggara_beasiswa WHERE nama_penyelenggara = ? ORDER BY id ASC`,
          [nama]
        );
        if (existProv.length > 0) {
          provMap[nama] = existProv[0].id;
          await pool.query(
            `UPDATE penyelenggara_beasiswa SET url_website = ?, email_kontak = ?, alamat = ?, deskripsi = ? WHERE id = ?`,
            [web, email, alamat, desk, existProv[0].id]
          );
        } else {
          const [insProv] = await pool.query(
            `INSERT INTO penyelenggara_beasiswa (nama_penyelenggara, url_website, email_kontak, alamat, deskripsi)
             VALUES (?, ?, ?, ?, ?)`,
            [nama, web, email, alamat, desk]
          );
          provMap[nama] = insProv.insertId;
        }
      }

      // 8 Official Scholarships matching the 2 Categories x 4 Sub-categories
      const officialScholarships = [
        // PEMERINTAH (1. KIP-K, 2. ADIK, 3. BEASISWA UNGGULAN, 4. KJMU)
        {
          slug: 'kip-kuliah-merdeka-polinela-2026',
          judul: 'Beasiswa KIP-K (Kartu Indonesia Pintar Kuliah) 2026',
          kategori_id: pemerintahCat.id,
          penyelenggara_id: provMap['Kemdiktisaintek RI'],
          ringkasan: 'Bantuan biaya pendidikan penuh (UKT) dan bantuan biaya hidup bulanan bagi lulusan SMA/SMK/MA berprestasi dari keluarga kurang mampu.',
          deskripsi: 'Program Kartu Indonesia Pintar Kuliah (KIP-K) 2026 memberikan pembebasan biaya pendidikan/UKT secara penuh serta subsidi biaya hidup bulanan bagi mahasiswa Politeknik Negeri Lampung. Pendaftaran dilakukan secara daring melalui portal resmi https://kip-kuliah.kemdiktisaintek.go.id/.',
          url_sumber_resmi: 'https://kip-kuliah.kemdiktisaintek.go.id/',
          url_pendaftaran: 'https://kip-kuliah.kemdiktisaintek.go.id/',
          tanggal_buka: '2026-02-03 00:00:00',
          tanggal_tutup: '2026-10-31 23:59:59',
          reqs: [
            // 1. Persyaratan Umum (5 Butir)
            { text: 'Persyaratan Umum: Lulusan SMA/SMK/MA atau sederajat pada tahun berjalan (2026) atau maksimal lulus 2 tahun sebelumnya (2025 dan 2024).', jenis: 'umum', wajib: 1 },
            { text: 'Persyaratan Umum: Memiliki NIK, NISN, dan NPSN yang valid serta tercatat di Dapodik Kemendikdasmen.', jenis: 'administrasi', wajib: 1 },
            { text: 'Persyaratan Umum: Memiliki potensi akademik baik dan telah lulus seleksi penerimaan mahasiswa baru (SNBP, SNBT, atau Mandiri) di PTN atau PTS pada program studi terakreditasi.', jenis: 'akademik', wajib: 1 },
            { text: 'Persyaratan Umum: Tidak sedang menerima bantuan beasiswa lain yang bersumber dari APBN/APBD.', jenis: 'umum', wajib: 1 },
            { text: 'Persyaratan Umum: Memenuhi syarat keterbatasan ekonomi: (a) Pemegang KIP Pendidikan Menengah; (b) Terdaftar dalam DTSEN/DTKS atau penerima PKH/KKS; (c) Berasal dari panti sosial/asuhan; atau (d) Pendapatan kotor gabungan orang tua/wali maks. Rp4.000.000/bulan (atau maks. Rp750.000/anggota keluarga) dibuktikan dengan SKTM.', jenis: 'umum', wajib: 1 },
            // 2. Dokumen yang Harus Disiapkan (9 Butir)
            { text: 'Dokumen Wajib: Kartu Tanda Penduduk (KTP) dan Kartu Keluarga (KK).', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Wajib: Nomor Induk Siswa Nasional (NISN), Nomor Pokok Sekolah Nasional (NPSN), dan email aktif.', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Wajib: Rapor sekolah dan Ijazah atau Surat Keterangan Lulus (SKL).', jenis: 'akademik', wajib: 1 },
            { text: 'Dokumen Wajib: Bukti kepemilikan KIP/KKS/PKH atau bukti terdaftar di DTSEN/DTKS (jika ada).', jenis: 'administrasi', wajib: 0 },
            { text: 'Dokumen Wajib: Slip gaji atau Surat Keterangan Penghasilan Orang Tua/Wali terbaru.', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Wajib: Surat Keterangan Tidak Mampu (SKTM) dari Kepala Desa/Lurah (bagi pendaftar jalur penghasilan).', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Wajib: Foto kondisi rumah (tampak depan dan ruang keluarga).', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Pendukung: Sertifikat prestasi akademik atau non-akademik (opsional, jika ada).', jenis: 'akademik', wajib: 0 },
            { text: 'Dokumen Wajib: Surat pernyataan sesuai ketentuan perguruan tinggi tujuan (saat verifikasi kampus).', jenis: 'administrasi', wajib: 1 }
          ]
        },
        {
          slug: 'beasiswa-adik-afirmasi-pendidikan-tinggi-2026',
          judul: 'Beasiswa ADiK (Afirmasi Pendidikan Tinggi) 2026',
          kategori_id: pemerintahCat.id,
          penyelenggara_id: provMap['Kemdiktisaintek RI'],
          ringkasan: 'Program Beasiswa Afirmasi Pendidikan Tinggi (ADiK) 2026 bagi siswa dari wilayah Papua, ADEM, Daerah Khusus (3T), serta anak Repatriasi.',
          deskripsi: 'Program Afirmasi Pendidikan Tinggi (ADiK) 2026 adalah bantuan pemerintah melalui Kemdiktisaintek bagi siswa dari wilayah Papua, lulusan ADEM, Daerah Khusus (3T), serta anak Repatriasi (Pekerja Migran) yang melanjutkan studi di Perguruan Tinggi termasuk Politeknik Negeri Lampung. Pendaftaran dilakukan secara daring melalui laman resmi https://adik.kemdiktisaintek.go.id/.',
          url_sumber_resmi: 'https://adik.kemdiktisaintek.go.id/',
          url_pendaftaran: 'https://adik.kemdiktisaintek.go.id/',
          tanggal_buka: '2026-02-27 00:00:00',
          tanggal_tutup: '2026-05-22 23:59:59',
          reqs: [
            { text: 'Terdaftar pada sistem Beasiswa ADiK melalui laman https://adik.kemdiktisaintek.go.id dengan melengkapi data NIK, NISN, dan NPSN.', jenis: 'administrasi' },
            { text: 'Lulus seleksi penerimaan mahasiswa baru pada perguruan tinggi yang ditetapkan Kemdiktisaintek melalui Seleksi Afirmasi Program Beasiswa ADiK maupun SNPMB (SNBP, UTBK-SNBT, serta Seleksi Mandiri PT).', jenis: 'akademik' },
            { text: 'Menyertakan deskripsi diri yang ditulis tangan sendiri oleh siswa pendaftar dan diupload pada sistem Beasiswa ADiK saat pendaftaran sesuai template pada laman https://adik.kemdiktisaintek.go.id/.', jenis: 'administrasi' },
            { text: 'Menyertakan surat persetujuan orang tua/wali dan bersedia melanjutkan pendidikan pada Perguruan Tinggi.', jenis: 'administrasi' },
            { text: 'Menyertakan profil atau deskripsi diri yang ditulis tangan secara langsung oleh siswa bersangkutan sesuai format.', jenis: 'administrasi' },
            { text: 'Tidak sedang menerima bantuan biaya pendidikan/beasiswa lain yang bersumber dari APBN.', jenis: 'umum' },
            { text: 'Bersedia menandatangani surat perjanjian kinerja penerima bantuan beasiswa.', jenis: 'administrasi' },
            { text: 'Nilai rapor rata-rata setiap semester untuk seluruh mata pelajaran minimal adalah 75.', jenis: 'akademik' },
            { text: 'Nilai rapor rata-rata untuk 6 (enam) mata pelajaran yang sesuai dengan jurusan untuk calon peserta seleksi minimal adalah 75.', jenis: 'akademik' },
            { text: 'Pemeringkatan seleksi berdasarkan nilai 6 mata pelajaran sesuai jurusan: IPA (Matematika, B. Indonesia, B. Inggris, Kimia, Fisika, Biologi); IPS (Matematika, B. Indonesia, B. Inggris, Sosiologi, Ekonomi, Geografi); Bahasa (Matematika, B. Indonesia, B. Inggris, Sastra Indonesia, Antropologi, Bahasa Asing); SMK (Matematika, B. Indonesia, B. Inggris, Kompetensi Keahlian Teori & Praktik).', jenis: 'akademik' },
            { text: 'Siswa dapat memilih paling banyak 2 (dua) perguruan tinggi, serta memilih paling banyak 2 (dua) program studi pada masing-masing perguruan tinggi.', jenis: 'umum' },
            { text: 'Pilihan perguruan tinggi dan program studi menyatakan prioritas pilihan.', jenis: 'umum' },
            { text: 'Jika pilihan program studi dan perguruan tinggi tidak diterima, siswa dapat memberikan kewenangan kepada panitia seleksi untuk memilihkan program studi dan perguruan tinggi. Merupakan WNI siswa SMA/SMK/sederajat yang akan lulus pada tahun berjalan atau lulus 1 (satu) tahun sebelumnya.', jenis: 'umum' }
          ]
        },
        {
          slug: 'beasiswa-unggulan-kemendikbudristek-2026',
          judul: 'Beasiswa Unggulan Kemendikbudristek 2026',
          kategori_id: pemerintahCat.id,
          penyelenggara_id: provMap['Kemdiktisaintek RI'],
          ringkasan: 'Beasiswa pemerintah (jalur Masyarakat Berprestasi) bagi mahasiswa berprestasi tingkat nasional maupun internasional.',
          deskripsi: 'Beasiswa Unggulan (jalur Masyarakat Berprestasi) adalah pemberian biaya pendidikan oleh pemerintah Indonesia kepada putra-putri terbaik bangsa pada perguruan tinggi terakreditasi termasuk Politeknik Negeri Lampung. Informasi dan pendaftaran resmi melalui https://beasiswaunggulan.kemendikdasmen.go.id/.',
          url_sumber_resmi: 'https://beasiswaunggulan.kemendikdasmen.go.id/',
          url_pendaftaran: 'https://beasiswaunggulan.kemendikdasmen.go.id/',
          tanggal_buka: '2026-08-20 00:00:00',
          tanggal_tutup: '2026-08-24 23:59:59',
          reqs: [
            // 1. Persyaratan Umum (8 Butir)
            { text: 'Persyaratan Umum: Mendapatkan rekomendasi dari institusi terkait (sekolah asal atau perguruan tinggi).', jenis: 'umum', wajib: 1 },
            { text: 'Persyaratan Umum: Tidak sedang menerima beasiswa sejenis dari sumber lain.', jenis: 'umum', wajib: 1 },
            { text: 'Persyaratan Umum: Belum pernah menempuh pendidikan pada jenjang yang sama.', jenis: 'umum', wajib: 1 },
            { text: 'Persyaratan Umum: Diterima di perguruan tinggi dalam negeri dengan akreditasi minimal B / Baik Sekali dan pada program studi terakreditasi.', jenis: 'akademik', wajib: 1 },
            { text: 'Persyaratan Umum: Berstatus mahasiswa aktif (atau mahasiswa baru) pada tahun ajaran berjalan (2026/2027).', jenis: 'umum', wajib: 1 },
            { text: 'Persyaratan Umum: Tidak berstatus sebagai dosen, guru, atau tenaga kependidikan.', jenis: 'umum', wajib: 1 },
            { text: 'Persyaratan Umum: Diutamakan untuk kelas reguler, memiliki pengalaman organisasi, serta memiliki prestasi akademik/non-akademik minimal tingkat nasional atau internasional dalam 3 tahun terakhir.', jenis: 'akademik', wajib: 1 },
            { text: 'Persyaratan Umum: Memenuhi ketentuan usia dan IPK sesuai jenjang (untuk S1/D4 diutamakan lulusan tahun berjalan atau maksimal 2 tahun sebelumnya).', jenis: 'akademik', wajib: 1 },
            // 2. Dokumen yang Harus Disiapkan (12 Butir)
            { text: 'Dokumen Wajib: Kartu Tanda Penduduk (KTP) atau Kartu Keluarga (KK).', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Pendukung: Nomor Pokok Wajib Pajak (NPWP) bagi yang memiliki.', jenis: 'administrasi', wajib: 0 },
            { text: 'Dokumen Wajib: Kartu Tanda Mahasiswa (khusus mahasiswa on-going).', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Wajib: Surat penerimaan / Letter of Acceptance (LoA) bagi mahasiswa baru, atau Surat Keterangan Aktif Kuliah bagi mahasiswa on-going.', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Wajib: Kartu Hasil Studi (KHS) dan/atau Kartu Rencana Studi (KRS) semester terakhir (khusus mahasiswa on-going).', jenis: 'akademik', wajib: 1 },
            { text: 'Dokumen Wajib: Ijazah dan rapor/transkrip nilai terakhir.', jenis: 'akademik', wajib: 1 },
            { text: 'Dokumen Wajib: Bukti pembayaran UKT/SPP yang terbaca jelas nominalnya.', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Wajib: Sertifikat UKBI (Uji Kemahiran Berbahasa Indonesia) dan/atau sertifikat bahasa Inggris (TOEFL/IELTS) sesuai jenjang.', jenis: 'akademik', wajib: 1 },
            { text: 'Dokumen Wajib: Rencana studi atau proposal penelitian/esai sesuai ketentuan jenjang.', jenis: 'akademik', wajib: 1 },
            { text: 'Dokumen Wajib: Surat rekomendasi dari sekolah asal, akademisi, atau institusi terkait.', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Wajib: Surat pernyataan pendaftar Beasiswa Unggulan.', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Pendukung: Sertifikat prestasi (jika ada).', jenis: 'akademik', wajib: 0 }
          ]
        },
        {
          slug: 'beasiswa-kjmu-kartu-jakarta-mahasiswa-unggul-2026',
          judul: 'Beasiswa KJMU (Kartu Jakarta Mahasiswa Unggul) 2026',
          kategori_id: pemerintahCat.id,
          penyelenggara_id: provMap['Pemprov DKI Jakarta (P4OP)'],
          ringkasan: 'Bantuan biaya peningkatan mutu pendidikan sebesar Rp 9.000.000 per semester bagi mahasiswa ber-KTP DKI Jakarta di PTN/PTS mitra.',
          deskripsi: 'Kartu Jakarta Mahasiswa Unggul (KJMU) memberikan bantuan biaya peningkatan mutu pendidikan bagi mahasiswa asal DKI Jakarta yang terdaftar dalam DTKS dan menempuh studi di PTN atau PTS mitra Pemprov DKI Jakarta termasuk Politeknik Negeri Lampung. Informasi resmi di https://p4op.jakarta.go.id/kjmu.',
          url_sumber_resmi: 'https://p4op.jakarta.go.id/kjmu',
          url_pendaftaran: 'https://p4op.jakarta.go.id/kjmu',
          tanggal_buka: '2026-09-30 00:00:00',
          tanggal_tutup: '2026-10-11 23:59:59',
          reqs: [
            // 1. Persyaratan Umum (5 Butir)
            { text: 'Persyaratan Umum: Berdomisili serta memiliki KTP dan Kartu Keluarga (KK) DKI Jakarta.', jenis: 'umum', wajib: 1 },
            { text: 'Persyaratan Umum: Terdaftar dalam DTKS (Data Terpadu Kesejahteraan Sosial) dan/atau merupakan warga binaan sosial pada panti sosial Dinas Sosial.', jenis: 'umum', wajib: 1 },
            { text: 'Persyaratan Umum: Tidak sedang menerima beasiswa atau bantuan pendidikan lain yang bersumber dari APBN dan/atau APBD.', jenis: 'umum', wajib: 1 },
            { text: 'Persyaratan Umum: Dinyatakan lulus dari pendidikan menengah (SMA/SMK/MA) dan diterima di Perguruan Tinggi Negeri (PTN) atau Perguruan Tinggi Swasta (PTS) mitra Pemprov DKI Jakarta.', jenis: 'akademik', wajib: 1 },
            { text: 'Persyaratan Umum: Bagi mahasiswa yang sudah berkuliah (on-going), pengajuan sebagai calon penerima baru maksimal hingga semester 4.', jenis: 'akademik', wajib: 1 },
            // 2. Dokumen yang Harus Disiapkan (8 Butir)
            { text: 'Dokumen Wajib: Surat permohonan bantuan biaya peningkatan mutu pendidikan.', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Wajib: Surat pernyataan calon penerima bantuan biaya peningkatan mutu pendidikan bermeterai Rp10.000.', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Wajib: Surat pernyataan ketaatan penggunaan bantuan biaya peningkatan mutu pendidikan.', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Wajib: Surat pernyataan kepala satuan pendidikan (untuk lulusan baru) atau SPTJM dari sekolah/perguruan tinggi.', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Wajib: Fotokopi/scan KTP DKI Jakarta.', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Wajib: Fotokopi/scan Kartu Keluarga (KK) DKI Jakarta.', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Wajib: Bukti pendaftaran atau nomor ujian seleksi masuk PTN/PTS (atau bukti diterima di perguruan tinggi).', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Lanjutan: Laporan pertanggungjawaban 1 semester (khusus bagi penerima KJMU lanjutan).', jenis: 'administrasi', wajib: 0 }
          ]
        },

        // NON PEMERINTAH (1. BANK INDONESIA, 2. KSE, 3. BIDIKSIBA, 4. LDC)
        {
          slug: 'beasiswa-bank-indonesia-komunitas-genbi-2026',
          judul: 'Beasiswa Bank Indonesia (Komunitas GenBI) 2026',
          kategori_id: nonPemerintahCat.id,
          penyelenggara_id: provMap['Bank Indonesia'],
          ringkasan: 'Beasiswa tunjangan studi dan pembinaan kepemimpinan Generasi Baru Indonesia (GenBI) jalur Reguler bagi mahasiswa aktif POLINELA.',
          deskripsi: 'Bank Indonesia memberikan bantuan dana pendidikan berkala serta wadah komunitas Generasi Baru Indonesia (GenBI) untuk melatih kepemimpinan, literasi kebanksentralan, dan pengabdian masyarakat. Pendaftaran dikelola secara daring melalui portal kemahasiswaan perguruan tinggi mitra Bank Indonesia (POLINELA) dan akun resmi GenBI kampus.',
          url_sumber_resmi: 'https://www.bi.go.id/',
          url_pendaftaran: 'https://www.bi.go.id/',
          tanggal_buka: '2026-05-12 00:00:00',
          tanggal_tutup: '2026-07-31 23:59:59',
          reqs: [
            // 1. Persyaratan Umum (6 Butir)
            { text: 'Persyaratan Umum: Mahasiswa aktif di perguruan tinggi mitra Bank Indonesia (POLINELA), minimal semester 3 atau telah menempuh 40 SKS (jenjang S1/D4) dan minimal semester 2 (jenjang D3).', jenis: 'akademik', wajib: 1 },
            { text: 'Persyaratan Umum: Memiliki IPK minimal 3,00 pada skala 4,00.', jenis: 'akademik', wajib: 1 },
            { text: 'Persyaratan Umum: Berusia maksimal 23 tahun (jenjang S1/D4) atau 22 tahun (jenjang D3) saat pendaftaran.', jenis: 'umum', wajib: 1 },
            { text: 'Persyaratan Umum: Diutamakan berasal dari keluarga dengan latar belakang ekonomi kurang mampu (prasejahtera).', jenis: 'umum', wajib: 1 },
            { text: 'Persyaratan Umum: Tidak sedang menerima beasiswa atau bantuan pendidikan dari lembaga lain.', jenis: 'umum', wajib: 1 },
            { text: 'Persyaratan Umum: Bersedia berperan aktif, mengelola, dan mengembangkan komunitas Generasi Baru Indonesia (GenBI) serta kegiatan literasi kebanksentralan.', jenis: 'umum', wajib: 1 },
            // 2. Dokumen yang Harus Disiapkan (10 Butir)
            { text: 'Dokumen Wajib: Formulir pendaftaran Beasiswa Bank Indonesia (berisi biodata dan surat pernyataan).', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Wajib: Fotokopi/scan KTP, Kartu Tanda Mahasiswa (KTM), dan Kartu Keluarga (KK).', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Wajib: Transkrip nilai atau Kartu Hasil Studi (KHS) terbaru.', jenis: 'akademik', wajib: 1 },
            { text: 'Dokumen Wajib: Surat keterangan mahasiswa aktif dari fakultas/jurusan/perguruan tinggi.', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Wajib: Surat keterangan tidak sedang menerima beasiswa dari instansi lain.', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Wajib: Surat rekomendasi dari 1 tokoh akademik/non-akademik (jalur Reguler) atau 2 tokoh (jalur Unggulan).', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Wajib: Curriculum Vitae (CV) atau resume pribadi.', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Wajib: Motivation letter (bahasa Indonesia untuk jalur Reguler; bahasa Inggris untuk jalur Unggulan).', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Wajib: SKTM atau slip gaji/keterangan penghasilan orang tua terbaru.', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Pendukung: Bukti pembayaran listrik/PBB dan sertifikat prestasi sebagai dokumen pendukung (jika ada).', jenis: 'administrasi', wajib: 0 }
          ]
        },
        {
          slug: 'beasiswa-kse-karya-salemba-empat-2026',
          judul: 'Beasiswa KSE (Karya Salemba Empat) POLINELA 2026',
          kategori_id: nonPemerintahCat.id,
          penyelenggara_id: provMap['Yayasan Karya Salemba Empat (KSE)'],
          ringkasan: 'Beasiswa Karya Salemba Empat (KSE) Politeknik Negeri Lampung berupa tunjangan biaya hidup sebesar Rp750.000,- setiap bulan tanpa ikatan dinas.',
          deskripsi: `Program Beasiswa Karya Salemba Empat (KSE) Politeknik Negeri Lampung (https://ksepolinela.or.id/) memberikan tunjangan biaya hidup bulanan serta program pembinaan kepemimpinan bagi mahasiswa aktif POLINELA. Pendaftaran dilakukan secara daring melalui situs resmi www.beasiswa.or.id.

CARA DAFTAR:
1. Buka situs www.beasiswa.or.id dan klik menu “Registration”.
2. Jika kamu saat ini merupakan penerima beasiswa KSE, pilih "Ya", lalu masukkan Username dan Password. Jika bukan penerima, klik "Tidak" untuk melanjutkan.
3. Jika kamu sudah pernah registrasi di tahun ini atau sebelumnya, klik "Ya", lalu masukkan email yang digunakan sebelumnya. Jika belum pernah registrasi, klik "Tidak", lalu isi data diri.
4. Lengkapi formulir registrasi, lalu klik “Registrasi”.
5. Setelah itu, kamu akan mendapatkan username dan password.
6. Catat baik-baik username dan password tersebut, jangan sampai lupa.
7. Informasi akun juga akan dikirim ke email kamu (periksa juga folder spam).
8. Kembali ke halaman utama dan login menggunakan username dan password tadi.
9. Klik menu “View My Data Registration”.
10. Klik “Edit Data”, lalu isi semua data diri dan esai dengan lengkap.
11. Di bagian “Video dan Media Sosial”, kamu wajib menyertakan video vlog perkenalan diri.
12. Vlog harus berisi cerita tentang dirimu, latar belakang keluarga atau kehidupan sehari-hari, serta alasan kamu memilih dan membutuhkan Beasiswa KSE.
13. Durasi video vlog antara 1 hingga 2 menit.
14. Unggah video ke Google Drive pada akun email pribadi.
15. Atur akses menjadi "Siapa saja yang memiliki link" dan pilih peran sebagai "Viewer" atau Pelihat.
16. Salin link video tersebut dan tempelkan pada kolom “Link Video Vlog (Perkenalan Diri)” di laman registrasi.
17. Penting: Video tidak boleh dihapus setelah diunggah karena akan digunakan dalam proses seleksi.
18. Pastikan semua data telah terisi lengkap, dari bagian atas hingga esai.
19. Terakhir, klik “Save All Change” untuk menyimpan seluruh data.`,
          url_sumber_resmi: 'https://ksepolinela.or.id/',
          url_pendaftaran: 'https://www.beasiswa.or.id',
          tanggal_buka: '2026-02-19 00:00:00',
          tanggal_tutup: '2026-04-30 23:59:59',
          forceUpdateReqs: true,
          reqs: [
            'Calon penerima beasiswa merupakan mahasiswa lajang atau belum menikah.',
            'Tidak sedang menerima bantuan beasiswa dari fakultas, universitas, lembaga, maupun sponsor lain.',
            'Beasiswa diberikan dalam bentuk tunjangan biaya hidup sebesar Rp750.000,- setiap bulan.',
            'Beasiswa ini tidak memiliki ikatan dinas atau kewajiban kerja sama apa pun dengan kampus maupun pihak yayasan.'
          ]
        },
        {
          slug: 'beasiswa-bidiksiba-pt-bukit-asam-polinela-2026',
          judul: 'Beasiswa BIDIKSIBA (PT Bukit Asam) POLINELA 2026',
          kategori_id: nonPemerintahCat.id,
          penyelenggara_id: provMap['PT Bukit Asam Tbk (BIDIKSIBA)'],
          ringkasan: 'Program Bantuan Beasiswa Pendidikan Mahasiswa Sekitar Bukit Asam (BIDIKSIBA) 2026 bagi lulusan SMA/SMK/MA wilayah Ring I PT Bukit Asam.',
          deskripsi: 'BIDIKSIBA (Program Bantuan Beasiswa Pendidikan Mahasiswa Sekitar Bukit Asam) adalah program beasiswa penuh dari PT Bukit Asam Tbk bekerja sama dengan Politeknik Negeri Lampung bagi lulusan SMA/SMK/MA dari keluarga prasejahtera yang berdomisili di wilayah Ring I operasional PT Bukit Asam (Tanjung Enim, Tarahan, Kertapati, Ombilin, dan Peranap).',
          url_sumber_resmi: 'https://share.google/336JOf9RGeXzgXeBZ',
          url_pendaftaran: 'https://share.google/336JOf9RGeXzgXeBZ',
          tanggal_buka: '2026-02-03 00:00:00',
          tanggal_tutup: '2026-03-28 23:59:59',
          reqs: [
            // 1. Persyaratan Umum (7 Butir)
            { text: 'Persyaratan Umum: Lulusan SMA/SMK/MA tahun 2026.', jenis: 'umum' },
            { text: 'Persyaratan Umum: Berdomisili di wilayah Ring I PT Bukit Asam (Tanjung Enim, Tarahan, Kertapati, Ombilin, atau Peranap).', jenis: 'umum' },
            { text: 'Persyaratan Umum: Usia maksimal 19 tahun (per Juni 2026).', jenis: 'umum' },
            { text: 'Persyaratan Umum: Memiliki SKTM (Surat Keterangan Tidak Mampu).', jenis: 'umum' },
            { text: 'Persyaratan Umum: Penghasilan orang tua tidak melebihi UMR wilayah setempat (3 bulan terakhir).', jenis: 'umum' },
            { text: 'Persyaratan Umum: Tidak sedang menerima beasiswa lain.', jenis: 'umum' },
            { text: 'Persyaratan Umum: Lulus jalur SNBT-UTBK 2026.', jenis: 'akademik' },
            // 2. Dokumen yang Harus Disiapkan (10 Butir)
            { text: 'Dokumen Wajib: SKTM dari Kepala Desa/Lurah.', jenis: 'administrasi' },
            { text: 'Dokumen Wajib: Surat keterangan tidak menerima beasiswa lain.', jenis: 'administrasi' },
            { text: 'Dokumen Wajib: Surat keterangan siswa dari sekolah.', jenis: 'administrasi' },
            { text: 'Dokumen Wajib: Surat pernyataan bermaterai (minat dan kesungguhan).', jenis: 'administrasi' },
            { text: 'Dokumen Wajib: Slip gaji atau surat pernyataan penghasilan orang tua.', jenis: 'administrasi' },
            { text: 'Dokumen Wajib: KTP orang tua.', jenis: 'administrasi' },
            { text: 'Dokumen Wajib: Kartu Keluarga (KK).', jenis: 'administrasi' },
            { text: 'Dokumen Wajib: Foto rumah tampak depan.', jenis: 'administrasi' },
            { text: 'Dokumen Wajib: Bukti pendaftaran akun SNPMB.', jenis: 'administrasi' },
            { text: 'Dokumen Wajib: Link Google Maps lokasi rumah.', jenis: 'administrasi' }
          ]
        },
        {
          slug: 'beasiswa-ldc-louis-dreyfus-company-polinela-2026',
          judul: 'Beasiswa LDC (Louis Dreyfus Company) POLINELA 2026',
          kategori_id: nonPemerintahCat.id,
          penyelenggara_id: provMap['Louis Dreyfus Company (LDC)'],
          ringkasan: 'Beasiswa mitra industri agribisnis global Louis Dreyfus Company (LDC) bagi mahasiswa berprestasi bidang pertanian dan agroindustri POLINELA.',
          deskripsi: `Louis Dreyfus Company (LDC) bekerja sama dengan Politeknik Negeri Lampung memberikan bantuan biaya pendidikan dan pembinaan industri bagi mahasiswa vokasi berprestasi.

Catatan Penting: Rincian syarat administratif dan daftar berkas pendaftaran Beasiswa LDC dikelola secara internal bersama Bagian Kemahasiswaan Politeknik Negeri Lampung (https://polinela.ac.id/tag/ldc/) dan portal SatuBeasiswa Kemdiktisaintek (https://satubeasiswa.kemdiktisaintek.go.id/penyelenggara/louis-dreyfus-company-ldc). Untuk rincian kuota tiap prodi serta formulir pendaftaran terbaru, silakan pantau langsung pengumuman resmi Bagian Kemahasiswaan Polinela.`,
          url_sumber_resmi: 'https://polinela.ac.id/tag/ldc/',
          url_pendaftaran: 'https://satubeasiswa.kemdiktisaintek.go.id/penyelenggara/louis-dreyfus-company-ldc',
          tanggal_buka: '2026-04-01 00:00:00',
          tanggal_tutup: '2026-05-30 23:59:59',
          reqs: [
            // 1. Persyaratan Umum (5 Butir Berdasarkan Rilis Resmi)
            { text: 'Persyaratan Umum: Mahasiswa aktif jenjang vokasi (Diploma III / Sarjana Terapan) di perguruan tinggi mitra (Politeknik Negeri Lampung).', jenis: 'umum', wajib: 1 },
            { text: 'Persyaratan Umum: Berasal dari bidang/jurusan terkait pertanian dan agroindustri (di antaranya Jurusan Teknologi Pertanian: Prodi D3 Teknologi Pangan dan D4 Pengembangan Produk Agro Industri).', jenis: 'akademik', wajib: 1 },
            { text: 'Persyaratan Umum: Memiliki prestasi akademik yang baik (program ditujukan bagi mahasiswa berprestasi).', jenis: 'akademik', wajib: 1 },
            { text: 'Persyaratan Umum: Memiliki komitmen untuk menyelesaikan pendidikan dengan baik dan berkontribusi di sektor pertanian nasional.', jenis: 'umum', wajib: 1 },
            { text: 'Persyaratan Umum: Memenuhi ketentuan tambahan (batas minimal IPK, semester, dan status tidak sedang menerima beasiswa lain) sesuai pengumuman resmi Bagian Kemahasiswaan Polinela saat periode pendaftaran dibuka.', jenis: 'umum', wajib: 1 },
            // 2. Dokumen yang Umumnya Disiapkan (7 Butir Seleksi Internal Kampus)
            { text: 'Dokumen Seleksi Internal: Formulir pendaftaran dari Bagian Kemahasiswaan Polinela / penyelenggara.', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Seleksi Internal: Kartu Tanda Mahasiswa (KTM) dan Kartu Tanda Penduduk (KTP).', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Seleksi Internal: Transkrip nilai atau Kartu Hasil Studi (KHS) terbaru.', jenis: 'akademik', wajib: 1 },
            { text: 'Dokumen Seleksi Internal: Surat Keterangan Aktif Kuliah.', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Seleksi Internal: Surat pernyataan tidak sedang menerima beasiswa lain.', jenis: 'administrasi', wajib: 1 },
            { text: 'Dokumen Pendukung: Curriculum Vitae (CV) dan/atau surat rekomendasi jurusan/prodi (jika dipersyaratkan).', jenis: 'administrasi', wajib: 0 },
            { text: 'Dokumen Pendukung: Sertifikat prestasi akademik/non-akademik (jika ada).', jenis: 'akademik', wajib: 0 }
          ]
        }
      ];

      for (const s of officialScholarships) {
        const [existRows] = await pool.query(`SELECT id, tanggal_buka, tanggal_tutup FROM beasiswa WHERE slug = ? LIMIT 1`, [s.slug]);
        let bId;
        if (existRows.length > 0) {
          bId = existRows[0].id;
          // Update official registration dates if still using old placeholder dates (Oct/Nov/Dec 2026 or Jan 2027)
          const oldOpen = existRows[0].tanggal_buka ? new Date(existRows[0].tanggal_buka).getMonth() + 1 : 0;
          if (oldOpen >= 10) {
            await pool.query(
              `UPDATE beasiswa SET tanggal_buka = ?, tanggal_tutup = ? WHERE id = ?`,
              [s.tanggal_buka, s.tanggal_tutup, bId]
            );
          }
        } else {
          const [ins] = await pool.query(
            `INSERT INTO beasiswa (
               dibuat_oleh, kategori_id, penyelenggara_id, judul, slug, ringkasan, deskripsi,
               url_sumber_resmi, url_pendaftaran, tanggal_buka, tanggal_tutup, status_publikasi, diterbitkan_pada
             ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'terbit', NOW())`,
            [
              s.kategori_id, s.penyelenggara_id, s.judul, s.slug, s.ringkasan, s.deskripsi,
              s.url_sumber_resmi, s.url_pendaftaran, s.tanggal_buka, s.tanggal_tutup
            ]
          );
          bId = ins.insertId;
        }

        // Sync official requirements and metadata whenever current database count differs from official list
        const [existingReqs] = await pool.query(`SELECT COUNT(*) AS cnt FROM persyaratan_beasiswa WHERE beasiswa_id = ?`, [bId]);
        const currentCount = existingReqs[0]?.cnt || 0;
        if (currentCount !== s.reqs.length) {
          await pool.query(
            `UPDATE beasiswa SET judul = ?, ringkasan = ?, deskripsi = ?, url_sumber_resmi = ?, url_pendaftaran = ? WHERE id = ?`,
            [s.judul, s.ringkasan, s.deskripsi, s.url_sumber_resmi, s.url_pendaftaran, bId]
          );
          await pool.query(`DELETE FROM persyaratan_beasiswa WHERE beasiswa_id = ?`, [bId]);
          for (let i = 0; i < s.reqs.length; i++) {
            const reqItem = s.reqs[i];
            const reqText = typeof reqItem === 'string' ? reqItem : reqItem.text;
            const reqJenis = typeof reqItem === 'string' ? 'umum' : (reqItem.jenis || 'umum');
            const reqWajib = typeof reqItem === 'object' && reqItem.wajib !== undefined ? reqItem.wajib : 1;
            await pool.query(
              `INSERT INTO persyaratan_beasiswa (beasiswa_id, nama_persyaratan, jenis_persyaratan, wajib, urutan_tampil)
               VALUES (?, ?, ?, ?, ?)`,
              [bId, reqText, reqJenis, reqWajib, i + 1]
            );
          }
        }
      }

      // Reassign any other scholarships from removed categories to 'Non Pemerintah'
      await pool.query(
        `UPDATE beasiswa SET kategori_id = ? WHERE kategori_id NOT IN (?, ?)`,
        [nonPemerintahCat.id, pemerintahCat.id, nonPemerintahCat.id]
      );
      // Remove duplicate or unused providers so Mitra Penyedia count is accurate (6 official providers)
      const validProviderIds = Object.values(provMap).filter(Boolean);
      if (validProviderIds.length > 0) {
        await pool.query(
          `DELETE FROM penyelenggara_beasiswa WHERE id NOT IN (?) AND id NOT IN (SELECT DISTINCT penyelenggara_id FROM beasiswa WHERE penyelenggara_id IS NOT NULL)`,
          [validProviderIds]
        );
      }

      // Remove all other categories so only Pemerintah and Non Pemerintah remain
      await pool.query(
        `DELETE FROM kategori_beasiswa WHERE id NOT IN (?, ?)`,
        [pemerintahCat.id, nonPemerintahCat.id]
      );
    }

    // Clear non-existent dummy seeder image paths so cards only load real uploaded photos
    await pool.query(
      `UPDATE beasiswa SET url_gambar = NULL WHERE url_gambar IN ('/uploads/kip_kuliah.jpg', '/uploads/djarum_plus.jpg', '/uploads/beasiswa_bi.jpg', '/uploads/prestasi_polinela.jpg')`
    );

    // Ensure rich, authentic official announcements exist for the 8 POLINELA scholarship programs
    const officialAnnouncements = [
      [
        'Pendaftaran & Verifikasi Beasiswa KIP Kuliah (KIP-K) & ADiK 2026',
        'Bagi mahasiswa Politeknik Negeri Lampung pendaftar program KIP Kuliah (KIP-K) dan Afirmasi Pendidikan Tinggi (ADiK) 2026, pastikan data NIK, NISN, NPSN, serta dokumen ekonomi (DTSEN/DTKS atau SKTM) telah dilengkapi pada portal resmi Kemdiktisaintek sebelum batas akhir.',
        'https://kip-kuliah.kemdiktisaintek.go.id/',
        1,
        1
      ],
      [
        'Pembukaan Registrasi Online Beasiswa KSE (Karya Salemba Empat) POLINELA',
        'Paguyuban KSE Politeknik Negeri Lampung membuka pendaftaran Beasiswa Karya Salemba Empat (tunjangan biaya hidup Rp750.000,-/bulan tanpa ikatan dinas). Registrasi dilakukan secara daring di www.beasiswa.or.id dengan melengkapi data diri, esai, dan link Google Drive video vlog perkenalan diri (1-2 menit).',
        'https://ksepolinela.or.id/',
        1,
        2
      ],
      [
        'Seleksi Beasiswa Bank Indonesia (GenBI) & Beasiswa Unggulan 2026',
        'Bagian Kemahasiswaan POLINELA menginformasikan pembukaan seleksi Beasiswa Bank Indonesia jalur Reguler (minimal semester 3 / 40 SKS untuk D4 dan semester 2 untuk D3, IPK min. 3,00) serta pendaftaran Beasiswa Unggulan jalur Masyarakat Berprestasi.',
        'https://www.bi.go.id/',
        1,
        3
      ],
      [
        'Informasi Beasiswa Mitra Industri: BIDIKSIBA (PT Bukit Asam) & LDC 2026',
        'Telah dibuka pendaftaran program Beasiswa Pendidikan Sekitar Bukit Asam (BIDIKSIBA) bagi lulusan SMA/SMK/MA wilayah Ring I PTBA serta seleksi internal Beasiswa Louis Dreyfus Company (LDC) bagi mahasiswa vokasi berprestasi bidang pertanian dan agroindustri POLINELA.',
        'https://polinela.ac.id/tag/ldc/',
        1,
        4
      ],
      [
        'Pendataan & Verifikasi Kampus Beasiswa KJMU Pemprov DKI Jakarta 2026',
        'Mahasiswa aktif Politeknik Negeri Lampung ber-KTP DKI Jakarta (maksimal semester 4 untuk pendaftar baru) yang mengikuti program Kartu Jakarta Mahasiswa Unggul (KJMU) diharapkan segera mengunggah Surat Keterangan Aktif Kuliah, KHS, dan SPTJM melalui laman P4OP DKI Jakarta.',
        'https://p4op.jakarta.go.id/kjmu',
        1,
        5
      ]
    ];

    for (const [judul, isi, url, aktif, urutan] of officialAnnouncements) {
      const [existAnn] = await pool.query(`SELECT id FROM pengumuman WHERE judul = ? LIMIT 1`, [judul]);
      if (existAnn.length === 0) {
        await pool.query(
          `INSERT INTO pengumuman (judul, isi_pengumuman, url_tujuan, aktif, urutan_tampil, dibuat_oleh, mulai_tayang)
           VALUES (?, ?, ?, ?, ?, 1, NOW())`,
          [judul, isi, url, aktif, urutan]
        );
      }
    }
    // Remove generic old single announcement if the 5 specific announcements are now populated
    await pool.query(`DELETE FROM pengumuman WHERE judul = 'Pembaruan Jadwal Pendaftaran Beasiswa 2026'`);

    logger.info('Unified single admin account, 2 categories (Pemerintah & Non Pemerintah), & active scholarship dates verified');
  } catch (err) {
    logger.warn(`Could not auto-unify admin account: ${err.message}`);
  }
};

const startServer = async () => {
  logger.info('Initializing Sistem Informasi Beasiswa POLINELA backend...');

  // Test database connection before launching server
  const dbConnected = await testConnection();
  if (!dbConnected) {
    logger.error('Database connection failed. Exiting process.');
    process.exit(1);
  }

  await ensureSingleAdmin();

  app.listen(PORT, () => {
    logger.info(`Server is running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
    logger.info(`API base URL: http://localhost:${PORT}/api`);
  });
};

startServer();
