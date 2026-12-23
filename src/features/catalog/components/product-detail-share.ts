import { toast } from "sonner";

export async function shareProduct(name: string) {
  const url = window.location.origin + window.location.pathname;
  try {
    if (navigator.share) await navigator.share({ title: name, url });
    else {
      await navigator.clipboard.writeText(url);
      toast.success("Tautan produk disalin");
    }
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") return;
    toast.error("Tautan belum bisa dibagikan. Salin alamat halaman ini dari browser.");
  }
}
