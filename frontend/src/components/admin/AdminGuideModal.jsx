import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { BookOpen, X } from 'lucide-react';

const QUICK_SECTIONS = [
  { id: 'panduan-tugas', label: 'Tugas Utama' },
  { id: 'panduan-alur', label: 'Urutan Kerja' },
  { id: 'panduan-dashboard', label: '1. Dashboard' },
  { id: 'panduan-beasiswa', label: '2. Beasiswa' },
  { id: 'panduan-kategori', label: '3. Kategori' },
  { id: 'panduan-penyedia', label: '4. Penyedia' },
  { id: 'panduan-persyaratan', label: '5. Persyaratan' },
  { id: 'panduan-pengumuman', label: '6. Pengumuman' },
  { id: 'panduan-admin', label: '7. Administrator' },
  { id: 'panduan-pengaturan', label: '8. Pengaturan Situs' },
  { id: 'panduan-log', label: '9. Log & Keluar' },
];

const TOOL_GUIDES = [
  {
    id: 'panduan-dashboard',
    title: '1. Menu Dashboard',
    summary: 'Halaman ringkasan utama untuk memantau kondisi data portal secara cepat saat baru masuk.',
    points: [
      'Periksa 4 kartu angka di bagian atas untuk melihat jumlah Total Beasiswa, Total Kategori, Mitra Penyedia, dan jumlah Beasiswa Aktif yang sedang membuka pendaftaran.',
      'Gunakan tabel Program Beasiswa Terbaru untuk mengecek program terakhir yang baru saja ditambahkan atau diperbarui beserta status pendaftarannya.',
      'Lihat panel Distribusi Kategori dan Pengumuman Portal di sebelah kanan untuk memastikan pembagian program Pemerintah dan Non Pemerintah serta pengumuman aktif sudah sesuai.',
      'Gunakan tombol pintas + Kelola Beasiswa atau Buat Pengumuman pada banner biru untuk langsung menuju halaman pengelolaan, atau klik tombol Lihat Web Publik di kanan atas untuk mengecek tampilan halaman mahasiswa.',
    ],
  },
  {
    id: 'panduan-beasiswa',
    title: '2. Menu Beasiswa (Cara Memasukkan, Mengubah, dan Menghapus Beasiswa)',
    summary: 'Menu utama untuk menambahkan program beasiswa baru maupun memperbarui jadwal dan status beasiswa.',
    points: [
      'Klik tombol Tambah Beasiswa di pojok kanan atas halaman untuk membuka formulir pengisian di sisi kanan layar.',
      'Isi kolom Nama Beasiswa secara lengkap beserta tahun periodenya, misalnya: Beasiswa KSE Politeknik Negeri Lampung 2026.',
      'Unggah Foto / Poster Banner Beasiswa (format JPG, PNG, atau WEBP, ukuran maksimal 5 MB). Apabila belum memiliki poster khusus, kolom ini boleh dikosongkan dan sistem otomatis menampilkan banner berlogo resmi penyelenggara.',
      'Pilih Kategori (Pemerintah atau Non Pemerintah) dan pilih nama instansi pada kolom Penyedia.',
      'Tulis gambaran umum bantuan biaya pendidikan dan sasaran penerima pada kolom Deskripsi Program.',
      'Isi kolom Cara Daftar Beasiswa dengan tahapan pendaftaran berurutan. Tulis 1 tahapan pada setiap 1 baris baru karena setiap baris otomatis ditampilkan menjadi kartu langkah bernomor di halaman detail publik.',
      'Isi Tanggal Buka dan Tanggal Tutup pendaftaran. Pastikan Tanggal Tutup tidak lebih awal dari Tanggal Buka karena sistem memvalidasi urutan tanggal dan menentukan status pendaftaran (Dibuka, Segera, atau Ditutup) dari jadwal ini.',
      'Masukkan tautan formulir mitra pada kolom URL Pendaftaran (wajib diawali https:// atau http://) serta tautan pengumuman acuan pada URL Sumber Resmi.',
      'Pilih Status Publikasi: pilih Terbit agar beasiswa tampil di web publik, pilih Draf jika data masih belum lengkap dan hanya ingin disimpan di admin, atau pilih Arsip untuk program yang periodenya sudah selesai.',
      'Pada bagian bawah Matriks Persyaratan, isi IPK Minimum (skala 0.00 sampai 4.00), Semester Minimum (1 sampai 14), dan ringkasan Dokumen Persyaratan, lalu klik tombol Simpan.',
      'Untuk mengedit beasiswa yang sudah ada, klik ikon pensil (Ubah) pada baris tabel, perbarui isian yang berubah, lalu klik Perbarui. Untuk menghapus permanen, klik ikon tempat sampah (Hapus) lalu setujui konfirmasi.',
    ],
  },
  {
    id: 'panduan-kategori',
    title: '3. Menu Kategori',
    summary: 'Menu untuk mengatur pengelompokan utama jenis beasiswa yang tampil sebagai tombol filter di Beranda.',
    points: [
      'Portal menggunakan dua kategori utama agar mahasiswa mudah menyaring program, yaitu Pemerintah dan Non Pemerintah.',
      'Jika perlu menambah kategori baru, klik tombol Tambah Kategori, isi Nama Kategori beserta Deskripsi singkatnya, lalu simpan.',
      'Untuk memperbaiki nama atau keterangan kategori, klik ikon Ubah pada baris kategori yang dipilih.',
      'Hindari menghapus kategori yang masih memuat program beasiswa aktif supaya tombol penyaring kategori di halaman utama mahasiswa tetap berfungsi normal.',
    ],
  },
  {
    id: 'panduan-penyedia',
    title: '4. Menu Penyedia',
    summary: 'Menu untuk mendaftarkan kementerian, pemerintah daerah, BUMN, yayasan, atau perusahaan mitra penyelenggara beasiswa.',
    points: [
      'Selalu pastikan nama instansi pemberi beasiswa sudah terdaftar di menu ini sebelum Anda membuat program beasiswa baru di menu Beasiswa.',
      'Klik tombol Tambah Penyedia, lalu isi Nama Penyedia secara resmi (contoh: Yayasan Karya Salemba Empat).',
      'Isi kolom Singkatan (contoh: KSE, Kemdiktisaintek, BI, PTBA) dan masukkan alamat Website resmi lembaga tersebut (diawali https://), kemudian simpan.',
      'Gunakan kotak pencarian Cari penyedia di atas tabel bila ingin memeriksa apakah mitra sudah pernah didaftarkan sebelumnya.',
    ],
  },
  {
    id: 'panduan-persyaratan',
    title: '5. Menu Persyaratan (Cara Mengisi Rincian Syarat & Dokumen Wajib)',
    summary: 'Menu untuk mengatur butir-butir kualifikasi dan daftar berkas yang tampil terperinci pada halaman detail masing-masing beasiswa.',
    points: [
      'Klik tombol Tambah Persyaratan, kemudian pilih nama Program Beasiswa pada daftar pilihan paling atas.',
      'Ketik isi ketentuan pada kolom Butir Persyaratan secara jelas dan spesifik.',
      'Tips pengelompokan otomatis di halaman publik: awali kalimat dengan tulisan "Persyaratan Umum: " untuk kriteria pendaftar, atau awali dengan "Dokumen Wajib: " maupun "Dokumen Pendukung: " untuk berkas unggahan agar sistem otomatis memisahkan daftar ke dalam kartu 1. Persyaratan Umum dan 2. Dokumen yang Harus Disiapkan.',
      'Pilih Jenis Persyaratan (Umum, Akademik, Administrasi, atau Lainnya) dan tentukan sifatnya (Wajib atau Opsional).',
      'Isi angka pada kolom Urutan Tampil (1, 2, 3, dan seterusnya) untuk mengatur urutan kemunculan poin syarat dari atas ke bawah pada halaman beasiswa.',
    ],
  },
  {
    id: 'panduan-pengumuman',
    title: '6. Menu Pengumuman',
    summary: 'Menu untuk menayangkan informasi penting ke kolom Pengumuman Beranda sekaligus pita teks berjalan di bagian atas situs.',
    points: [
      'Klik tombol Buat Pengumuman atau Tambah Pengumuman untuk menulis pemberitahuan baru seperti pembukaan pendaftaran, perpanjangan tenggat, atau jadwal wawancara internal.',
      'Isi Judul pengumuman secara ringkas dan tulis rincian lengkapnya pada kolom Isi Pengumuman.',
      'Masukkan tautan pada kolom URL Tujuan apabila Anda ingin menyertakan berkas surat edaran, Google Drive resmi, atau halaman informasi terkait (boleh dikosongkan jika tidak ada).',
      'Atur Waktu Mulai Tayang dan Waktu Akhir Tayang (pastikan waktu akhir lebih besar daripada waktu mulai), isi angka Urutan Tampil untuk prioritas posisi, dan nyalakan opsi Aktif sebelum menyimpan.',
      'Jika masa pengumuman sudah berakhir atau tidak relevan lagi, Anda dapat mematikan status Aktif melalui menu Ubah atau menghapusnya dari daftar.',
    ],
  },
  {
    id: 'panduan-admin',
    title: '7. Menu Administrator',
    summary: 'Menu khusus pengelola akun untuk menambah, memperbarui, atau menonaktifkan akses staf admin.',
    points: [
      'Klik tombol Tambah Admin apabila ingin memberikan akses pengelolaan kepada staf kemahasiswaan baru.',
      'Isi Username (tanpa spasi), Nama Lengkap, Kata Sandi yang kuat, serta pilih Peran akun (Admin biasa untuk operasional konten, atau Admin Utama untuk akses penuh hingga pengaturan situs).',
      'Saat mengedit data profil admin yang sudah terdaftar, biarkan kolom Kata Sandi kosong apabila Anda tidak bermaksud mengganti kata sandi akun tersebut.',
      'Demi mencegah terkuncinya akses pengelolaan, sistem melarang akun yang sedang login untuk menonaktifkan atau menghapus dirinya sendiri.',
    ],
  },
  {
    id: 'panduan-pengaturan',
    title: '8. Menu Pengaturan Situs',
    summary: 'Menu khusus Admin Utama untuk mengubah teks profil, kontak kampus, dan fitur pengumuman berjalan tanpa menyentuh kode.',
    points: [
      'Halaman ini hanya dapat dibuka oleh akun dengan peran Admin Utama dan terbagi ke dalam 4 tab pengaturan.',
      'Tab Umum & Hero: mengatur nama portal serta teks judul dan deskripsi sambutan di bagian atas halaman Beranda.',
      'Tab Tentang Situs: memperbarui paragraf penjelasan profil resmi portal pada halaman Tentang.',
      'Tab Kontak & Tampilan: memperbarui alamat email resmi, informasi kontak kaki halaman (footer), dan tautan gambar logo.',
      'Tab Pengumuman Berjalan: menyalakan atau mematikan fitur teks berjalan (running text) di bagian paling atas website publik.',
      'Penting: setelah mengubah isian pada tab mana pun, selalu klik tombol Simpan Semua Pengaturan di pojok kanan atas agar perubahan benar-benar tersimpan.',
    ],
  },
  {
    id: 'panduan-log',
    title: '9. Menu Log Aktivitas & Cara Keluar Sistem',
    summary: 'Menu audit keamanan untuk memeriksa riwayat kerja admin serta prosedur mengakhiri sesi kerja.',
    points: [
      'Buka menu Log Aktivitas untuk memantau catatan waktu setiap tindakan yang terjadi di sistem, mulai dari aktivitas Masuk, Keluar, Tambah data, Ubah data, hingga Hapus data.',
      'Gunakan pilihan filter Aksi dan Jenis Entitas di bagian atas tabel untuk melacak perubahan pada modul tertentu (misalnya khusus perubahan pada data Beasiswa atau Pengumuman), dan klik ikon mata untuk membaca detail log.',
      'Setelah seluruh pekerjaan pembaruan data selesai, selalu klik tombol Keluar Sistem berwarna merah muda di bagian kiri bawah sidebar.',
      'Saat tombol Keluar Sistem diklik, sesi keamanan administrator langsung ditutup dan layar otomatis kembali ke halaman Beranda utama website publik.',
    ],
  },
];

export default function AdminGuideModal({ isOpen, onClose }) {
  const prefersReducedMotion = useReducedMotion();
  const scrollContainerRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const scrollToSection = (sectionId) => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const target = container.querySelector(`#${sectionId}`);
    if (target) {
      target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-guide-title"
          onClick={onClose}
          className="fixed inset-0 z-[9999] isolate flex items-center justify-center p-3 sm:p-6 bg-slate-950/65 backdrop-blur-xs"
        >
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl max-h-[90vh] bg-white rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden text-slate-900"
          >
            <div className="bg-[#002b5c] text-white px-5 sm:px-7 py-4 sm:py-5 flex items-start justify-between gap-4 border-b-3 border-[#00478f] shrink-0">
              <div className="flex items-start gap-3.5">
                <div className="h-10 w-10 rounded-xl bg-white text-[#00478f] flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                  <BookOpen className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300 block">
                    Dokumen Operasional Pengelola
                  </span>
                  <h2 id="admin-guide-title" className="text-base sm:text-xl font-black text-white leading-snug">
                    Catatan Panduan Administrator Sistem Informasi Beasiswa POLINELA
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup catatan panduan administrator"
                className="p-2 rounded-lg text-blue-100 hover:text-white hover:bg-white/15 transition-colors shrink-0"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="px-5 sm:px-7 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto shrink-0">
              <span className="text-[11px] font-bold text-slate-600 mr-1 shrink-0">Lompat ke:</span>
              {QUICK_SECTIONS.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => scrollToSection(sec.id)}
                  className="px-2.5 py-1 rounded-lg bg-white hover:bg-blue-50 text-slate-700 hover:text-[#00478f] border border-slate-200 hover:border-blue-300 text-[11px] font-bold transition-colors shrink-0"
                >
                  {sec.label}
                </button>
              ))}
            </div>

            <div
              ref={scrollContainerRef}
              className="flex-1 overflow-y-auto px-5 sm:px-7 py-6 space-y-7 text-xs sm:text-sm leading-relaxed"
            >
              <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200 text-slate-800">
                Catatan ini berisi panduan kerja lengkap bagi Administrator dalam mengelola data beasiswa, kategori, penyedia, persyaratan, pengumuman, hingga pengaturan portal mahasiswa Politeknik Negeri Lampung. Baca poin demi poin sesuai menu yang ingin Anda kelola.
              </div>

              <section id="panduan-tugas" className="scroll-mt-4 space-y-3">
                <div className="border-b-2 border-[#00478f] pb-1.5">
                  <h3 className="text-sm sm:text-base font-black text-[#003366] uppercase tracking-wide">
                    A. Tugas Utama Administrator
                  </h3>
                </div>
                <ol className="list-decimal pl-5 space-y-2 text-slate-700">
                  <li>
                    Menjaga keakuratan dan kebaruan data program beasiswa sesuai surat edaran resmi dari kementerian, pemerintah daerah, BUMN, yayasan, maupun mitra industri POLINELA.
                  </li>
                  <li>
                    Memasukkan program beasiswa baru lengkap dengan jadwal buka, batas waktu penutupan, langkah pendaftaran, rincian persyaratan, daftar dokumen, serta tautan formulir resmi.
                  </li>
                  <li>
                    Memperbarui tanggal penutupan atau mengubah status publikasi (Terbit, Draf, atau Arsip) apabila terdapat perubahan jadwal dari pihak penyelenggara.
                  </li>
                  <li>
                    Menerbitkan pemberitahuan penting melalui fitur Pengumuman agar langsung terbaca oleh mahasiswa di halaman Beranda dan pita pengumuman berjalan.
                  </li>
                  <li>
                    Memastikan seluruh tautan pendaftaran eksternal dapat dibuka dengan benar dan tidak mengarah ke alamat situs yang kedaluwarsa.
                  </li>
                </ol>
              </section>

              <section id="panduan-alur" className="scroll-mt-4 space-y-3">
                <div className="border-b-2 border-[#00478f] pb-1.5">
                  <h3 className="text-sm sm:text-base font-black text-[#003366] uppercase tracking-wide">
                    B. Urutan Kerja Saat Menambahkan Program Beasiswa Baru
                  </h3>
                </div>
                <p className="text-slate-700">
                  Agar tidak bingung saat hendak memasukkan beasiswa baru dari awal, ikuti urutan 5 langkah berikut:
                </p>
                <ol className="list-decimal pl-5 space-y-2 text-slate-700">
                  <li>
                    <strong>Periksa menu Kategori:</strong> pastikan kategori beasiswa (Pemerintah atau Non Pemerintah) sudah tersedia di daftar.
                  </li>
                  <li>
                    <strong>Periksa menu Penyedia:</strong> cek apakah instansi atau mitra pemberi beasiswa sudah terdaftar. Jika belum ada, tambahkan dulu di menu Penyedia agar namanya muncul pada pilihan form Beasiswa.
                  </li>
                  <li>
                    <strong>Input data di menu Beasiswa:</strong> klik Tambah Beasiswa, isi identitas program, jadwal, tautan pendaftaran, dan langkah cara daftar, lalu klik Simpan.
                  </li>
                  <li>
                    <strong>Lengkapi rincian di menu Persyaratan:</strong> tambahkan butir-butir syarat umum dan daftar berkas wajib untuk beasiswa yang baru dibuat agar halaman detailnya informatif.
                  </li>
                  <li>
                    <strong>Publikasikan berita di menu Pengumuman (bila perlu):</strong> buat pengumuman pembukaan beasiswa baru supaya mahasiswa langsung melihat informasinya saat membuka Beranda.
                  </li>
                </ol>
              </section>

              <div className="space-y-6">
                <div className="border-b-2 border-[#00478f] pb-1.5">
                  <h3 className="text-sm sm:text-base font-black text-[#003366] uppercase tracking-wide">
                    C. Panduan Lengkap Setiap Menu & Tools Admin
                  </h3>
                </div>

                {TOOL_GUIDES.map((section) => (
                  <section
                    key={section.id}
                    id={section.id}
                    className="scroll-mt-4 rounded-xl border border-slate-200 bg-slate-50/50 p-4 sm:p-5 space-y-2.5"
                  >
                    <h4 className="text-sm sm:text-[15px] font-extrabold text-[#00478f]">
                      {section.title}
                    </h4>
                    <p className="text-xs sm:text-[13px] font-medium text-slate-600 border-b border-slate-200/80 pb-2">
                      {section.summary}
                    </p>
                    <ol className="list-decimal pl-5 space-y-2 text-slate-700 pt-0.5">
                      {section.points.map((point, idx) => (
                        <li key={idx}>{point}</li>
                      ))}
                    </ol>
                  </section>
                ))}
              </div>
            </div>

            <div className="px-5 sm:px-7 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
              <span className="text-[11px] font-semibold text-slate-600 hidden sm:inline">
                Tekan tombol Esc kapan saja untuk menutup catatan panduan ini.
              </span>
              <button
                type="button"
                onClick={onClose}
                className="ml-auto px-5 py-2 rounded-xl bg-[#00478f] hover:bg-[#003366] text-white text-xs font-bold shadow-xs transition-colors"
              >
                Tutup Panduan
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
