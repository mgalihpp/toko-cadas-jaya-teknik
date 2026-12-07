import {
  BoxesIcon,
  LayersIcon,
  MonitorSmartphoneIcon,
  PaletteIcon,
  type LucideIcon,
} from "lucide-react";

export type NavLink = { href: string; label: string };
export type NavGroup = { key: string; title: string; icon: LucideIcon; links: NavLink[] };

const B = "/design-system";

export const NAV: NavGroup[] = [
  {
    key: "foundations",
    title: "Foundations",
    icon: PaletteIcon,
    links: [
      { href: `${B}/foundations/principles`, label: "Principles" },
      { href: `${B}/foundations/color`, label: "Color" },
      { href: `${B}/foundations/typography`, label: "Typography" },
      { href: `${B}/foundations/spacing`, label: "Spacing & size" },
      { href: `${B}/foundations/radius`, label: "Radius" },
      { href: `${B}/foundations/elevation`, label: "Elevation" },
      { href: `${B}/foundations/motion`, label: "Motion & focus" },
      { href: `${B}/foundations/layout`, label: "Layout" },
      { href: `${B}/foundations/iconography`, label: "Iconography" },
    ],
  },
  {
    key: "primitives",
    title: "Primitives",
    icon: BoxesIcon,
    links: [
      { href: `${B}/primitives/accordion`, label: "Accordion" },
      { href: `${B}/primitives/alert`, label: "Alert" },
      { href: `${B}/primitives/avatar`, label: "Avatar" },
      { href: `${B}/primitives/badge`, label: "Badge" },
      { href: `${B}/primitives/button`, label: "Button" },
      { href: `${B}/primitives/card`, label: "Card" },
      { href: `${B}/primitives/checkbox`, label: "Checkbox" },
      { href: `${B}/primitives/dialog`, label: "Dialog" },
      { href: `${B}/primitives/input`, label: "Input" },
      { href: `${B}/primitives/progress`, label: "Progress" },
      { href: `${B}/primitives/select`, label: "Select" },
      { href: `${B}/primitives/separator`, label: "Separator" },
      { href: `${B}/primitives/sheet`, label: "Sheet" },
      { href: `${B}/primitives/skeleton`, label: "Skeleton" },
      { href: `${B}/primitives/switch`, label: "Switch" },
      { href: `${B}/primitives/tabs`, label: "Tabs" },
      { href: `${B}/primitives/textarea`, label: "Textarea" },
      { href: `${B}/primitives/tooltip`, label: "Tooltip" },
    ],
  },
  {
    key: "composites",
    title: "Composites",
    icon: LayersIcon,
    links: [
      { href: `${B}/composites/count-badge`, label: "CountBadge" },
      { href: `${B}/composites/empty-state`, label: "EmptyState" },
      { href: `${B}/composites/error-state`, label: "ErrorState" },
      { href: `${B}/composites/m-button`, label: "MButton" },
      { href: `${B}/composites/order-status-badge`, label: "OrderStatusBadge" },
      { href: `${B}/composites/page-header`, label: "PageHeader" },
      { href: `${B}/composites/stars`, label: "Stars" },
      { href: `${B}/composites/sticky-bar`, label: "StickyBar" },
      { href: `${B}/composites/swipe-row`, label: "SwipeRow" },
      { href: `${B}/composites/top-bar`, label: "TopBar" },
    ],
  },
  {
    key: "screens",
    title: "Screens",
    icon: MonitorSmartphoneIcon,
    links: [
      { href: `${B}/screens/beranda`, label: "Beranda" },
      { href: `${B}/screens/produk`, label: "Katalog produk" },
      { href: `${B}/screens/keranjang`, label: "Keranjang" },
      { href: `${B}/screens/checkout`, label: "Checkout" },
      { href: `${B}/screens/pesanan`, label: "Pesanan" },
      { href: `${B}/screens/kontak`, label: "Kontak" },
      { href: `${B}/screens/favorit`, label: "Favorit" },
      { href: `${B}/screens/notifikasi`, label: "Notifikasi" },
      { href: `${B}/screens/saya`, label: "Akun · Saya" },
      { href: `${B}/screens/privasi`, label: "Kebijakan privasi" },
      { href: `${B}/screens/masuk`, label: "Login · Masuk" },
      { href: `${B}/screens/daftar`, label: "Login · Daftar" },
      { href: `${B}/screens/admin-masuk`, label: "Admin · Masuk" },
      { href: `${B}/screens/admin-dasbor`, label: "Admin · Dasbor" },
      { href: `${B}/screens/admin-pesanan`, label: "Admin · Pesanan" },
      { href: `${B}/screens/admin-produk`, label: "Admin · Produk" },
      { href: `${B}/screens/admin-stok`, label: "Admin · Stok" },
      { href: `${B}/screens/admin-laporan`, label: "Admin · Laporan" },
      { href: `${B}/screens/admin-ulasan`, label: "Admin · Ulasan" },
      { href: `${B}/screens/admin-kategori`, label: "Admin · Kategori" },
      { href: `${B}/screens/admin-pengaturan`, label: "Admin · Pengaturan" },
    ],
  },
];

export const BASE = B;
