// Kolom selebar HP dan jarak dari kerangka halaman dilepas saat mencetak supaya isi memenuhi kertas.
const PRINT_CSS = `
@page { size: A4 portrait; margin: 14mm; }
@media print {
  :has(.cjt-print-page) {
    max-width: none !important;
    min-height: 0 !important;
    padding: 0 !important;
    background: #fff !important;
    box-shadow: none !important;
  }
}`;

/** Pasang di dalam bagian yang dicetak. Semua pembungkusnya disesuaikan ke kertas A4. */
export function PrintPageStyle() {
  return <style className="cjt-print-page">{PRINT_CSS}</style>;
}
