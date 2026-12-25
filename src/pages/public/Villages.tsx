import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Search, ArrowRight, Building2 } from 'lucide-react';
import villageService, { type VillageListItem } from '../../services/villageService';
import { config } from '../../config';
import { Sk } from '../../components/common/Skeleton';

const API_ORIGIN = config.api.baseUrl.replace(/\/api$/, '');
const imgUrl = (p?: string | null): string =>
  !p ? '' : /^https?:\/\//.test(p) ? p : `${API_ORIGIN}/${String(p).replace(/^\/+/, '')}`;

const Villages = () => {
  const [villages, setVillages] = useState<VillageListItem[] | null>(null);
  const [q, setQ] = useState('');

  useEffect(() => {
    document.title = 'गावे / Villages';
    villageService.getVillages()
      .then((res) => setVillages(res?.data || []))
      .catch(() => setVillages([]));
  }, []);

  const filtered = useMemo(() => {
    const list = villages || [];
    const s = q.trim().toLowerCase();
    if (!s) return list;
    return list.filter((v) =>
      (v.gram_panchayat_name || '').toLowerCase().includes(s) ||
      (v.taluka_name || '').toLowerCase().includes(s) ||
      (v.district_name || '').toLowerCase().includes(s));
  }, [villages, q]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-700 to-primary-900 text-white py-14">
        <div className="container mx-auto px-4 text-center">
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 text-sm font-medium mb-4">
            <Building2 className="w-4 h-4" /> ग्रामपंचायत निर्देशिका
          </span>
          <h1 className="text-3xl md:text-4xl font-extrabold mb-3">गावे / Villages</h1>
          <p className="text-primary-100 max-w-2xl mx-auto">
            कोणतेही गाव निवडा आणि त्या ग्रामपंचायतीची संपूर्ण माहिती पहा.
          </p>
          <div className="mt-6 max-w-md mx-auto relative">
            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="गाव / तालुका / जिल्हा शोधा..."
              className="w-full pl-12 pr-4 py-3 rounded-xl text-gray-900 dark:text-white bg-white dark:bg-gray-800 outline-none shadow-lg"
            />
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-10">
        {villages === null ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => <Sk key={i} className="h-52 rounded-2xl" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-gray-500 dark:text-gray-400">
            कोणतेही प्रकाशित गाव सापडले नाही.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((v) => (
              <Link
                key={v.id}
                to={`/gp/${v.id}`}
                className="group bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-md hover:shadow-2xl ring-1 ring-black/5 dark:ring-white/5 transition-all hover:-translate-y-1"
              >
                <div className="h-40 bg-gray-200 dark:bg-gray-700 overflow-hidden">
                  {v.panchayat_image ? (
                    <img loading="lazy" decoding="async" src={imgUrl(v.panchayat_image)} alt={v.gram_panchayat_name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-primary-600/40">
                      <Building2 className="w-16 h-16" />
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
                    {v.gram_panchayat_name}
                  </h3>
                  <p className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
                    <MapPin className="w-4 h-4 flex-shrink-0" />
                    {[v.taluka_name, v.district_name].filter(Boolean).join(', ')}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-primary-600 dark:text-primary-400 font-semibold text-sm">
                    पहा <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Villages;
