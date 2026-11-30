import { useState, useEffect } from 'react';
import { Plus, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';
import DataTable from '@/components/admin/DataTable';
import CrudForm from '@/components/admin/CrudForm';
import { 
  getScholarships, 
  createScholarship, 
  updateScholarship, 
  deleteScholarship,
  getCategories,
  getProviders
} from '@/services/api';
import { formatDate } from '@/lib/utils';

const columns = [
  {
    key: 'url_gambar',
    label: 'Foto Banner',
    render: (value, row) => {
      const imgUrl = value || row?.gambar;
      return (
        <div className="h-10 w-16 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center shrink-0">
          {imgUrl ? (
            <img
              src={imgUrl}
              alt={row?.nama_beasiswa || row?.judul || 'Foto'}
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#00478f] bg-blue-50 w-full h-full justify-center">
              <ImageIcon className="h-3.5 w-3.5" />
            </span>
          )}
        </div>
      );
    },
  },
  {
    key: 'nama_beasiswa',
    label: 'Nama Beasiswa',
    render: (value) => (
      <span className="font-medium text-slate-700 line-clamp-1 max-w-[200px]">{value}</span>
    ),
  },
  {
    key: 'nama_kategori',
    label: 'Kategori',
    render: (value) => (
      <span className="px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
        {value}
      </span>
    ),
  },
  {
    key: 'nama_penyedia',
    label: 'Penyedia',
  },
  {
    key: 'tanggal_tutup',
    label: 'Batas Waktu',
    render: (value) => formatDate(value),
  },
  {
    key: 'status_publikasi',
    label: 'Publikasi',
    render: (value) => {
      const pubMap = {
        terbit: { label: 'Terbit', color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
        draf: { label: 'Draf', color: 'bg-amber-50 text-amber-700 border-amber-200' },
        arsip: { label: 'Arsip', color: 'bg-slate-100 text-slate-700 border-slate-200' },
      };
      const conf = pubMap[value] || pubMap.terbit;
      return (
        <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${conf.color}`}>
          {conf.label}
        </span>
      );
    },
  },
  {
    key: 'status_pendaftaran',
    label: 'Pendaftaran',
    render: (value) => {
      const isDibuka = value === 'dibuka';
      const isBelum = value === 'belum_dibuka';
      return (
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
            isDibuka
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : isBelum
              ? 'bg-amber-50 text-amber-700 border-amber-200'
              : 'bg-rose-50 text-rose-700 border-rose-200'
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${isDibuka ? 'bg-emerald-500 animate-pulse' : isBelum ? 'bg-amber-500' : 'bg-rose-400'}`} />
          {isDibuka ? 'Dibuka' : isBelum ? 'Segera' : 'Ditutup'}
        </span>
      );
    },
  },
];

export default function ScholarshipsPage() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [scholarships, setScholarships] = useState([]);
  const [categories, setCategories] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [scholarshipsData, categoriesData, providersData] = await Promise.all([
        getScholarships({ limit: 100 }),
        getCategories(),
        getProviders()
      ]);
      setScholarships(scholarshipsData);
      setCategories(categoriesData);
      setProviders(providersData);
    } catch (error) {
      toast.error("Gagal memuat data.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const load = async () => {
      await fetchData();
    };
    load();
  }, []);

  const handleEdit = (item) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Apakah Anda yakin ingin menghapus "${item.nama_beasiswa}"?`)) return;
    try {
      await deleteScholarship(item.id);
      toast.success(`"${item.nama_beasiswa}" berhasil dihapus.`);
      fetchData(); // Refresh list
    } catch (error) {
      console.error(error);
      toast.error('Gagal menghapus beasiswa');
    }
  };

  const handleSubmit = async (formData) => {
    try {
      if (editingItem) {
        await updateScholarship(editingItem.id, formData);
        toast.success('Beasiswa berhasil diperbarui.');
      } else {
        await createScholarship(formData);
        toast.success('Beasiswa berhasil dibuat.');
      }
      setIsFormOpen(false);
      setEditingItem(null);
      fetchData(); // Refresh list
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Gagal menyimpan beasiswa');
    }
  };

  const handleClose = () => {
    setIsFormOpen(false);
    setEditingItem(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">Kelola Beasiswa</h2>
          <p className="text-sm text-slate-500">Buat, ubah, dan hapus informasi beasiswa.</p>
        </div>
        <button
          onClick={() => setIsFormOpen(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-primary to-primary-light hover:from-primary-dark hover:to-primary text-white text-sm font-medium shadow-md shadow-primary/20 transition-all cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Tambah Beasiswa
        </button>
      </div>

      <DataTable
        columns={columns}
        data={scholarships}
        onEdit={handleEdit}
        onDelete={handleDelete}
        searchPlaceholder="Cari beasiswa..."
        isLoading={loading}
      />

      <CrudForm
        isOpen={isFormOpen}
        onClose={handleClose}
        onSubmit={handleSubmit}
        initialData={editingItem}
        categories={categories}
        providers={providers}
      />
    </div>
  );
}
