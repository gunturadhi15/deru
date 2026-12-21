import {
  buildWhatsAppUrl,
  formatRupiah,
  type PackageRow,
  type StoreSettingsRow,
} from '../../shared';
import { MessageCircle, Package } from 'lucide-react';

interface ReadyPackagesGridProps {
  packages: PackageRow[];
  storeSettings: StoreSettingsRow;
}

/**
 * Daftar paket acara siap pakai dengan tombol tanya langsung lewat WhatsApp.
 */
export function ReadyPackagesGrid({
  packages,
  storeSettings,
}: ReadyPackagesGridProps) {
  if (packages.length === 0) return null;

  return (
    <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-2">
      {packages.map((pkg) => {
        const totalQty = pkg.item.reduce((s, i) => s + i.jumlah, 0);
        const pkgWaMsg = [
          'Halo Deru, saya tertarik dengan paket siap pakai:',
          `- Paket: ${pkg.nama} (${totalQty} gelas)`,
          `- Harga paket: ${formatRupiah(pkg.harga_paket)}`,
          'Apakah tersedia?',
        ].join('\n');

        return (
          <div
            key={pkg.id}
            className="editorial-card flex flex-col justify-between gap-3 rounded-3xl p-5 sm:flex-row sm:items-center"
          >
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-[#4C6B32]">
                <Package className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Paket Siap Pakai</span>
              </div>
              <h3 className="mt-1 text-base font-bold text-[#24301F]">
                {pkg.nama}
              </h3>
              <p className="mt-0.5 text-xs text-[#5A6652]">{pkg.deskripsi}</p>
            </div>
            <div className="shrink-0 text-left sm:text-right">
              <p className="tabular-nums text-lg font-extrabold text-[#7A4A2B]">
                {formatRupiah(pkg.harga_paket)}
              </p>
              <a
                href={buildWhatsAppUrl(pkgWaMsg, storeSettings.whatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-press mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#4C6B32] px-4 py-1.5 text-xs font-semibold text-[#FFFDF7] hover:bg-[#3D5727]"
              >
                <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pesan paket</span>
              </a>
            </div>
          </div>
        );
      })}
    </div>
  );
}
