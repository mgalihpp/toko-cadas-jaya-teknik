/* Dipakai juga oleh kerangka katalog di server, jadi tidak boleh tinggal di berkas "use client". */

export const filterPanelClass =
  "hidden w-[306px] shrink-0 flex-col gap-4 rounded-[12px] border border-ink-200 bg-white p-5 lg:flex";

export function FilterDivider() {
  return <div className="h-px bg-ink-200" aria-hidden />;
}
