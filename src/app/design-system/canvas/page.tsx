import { InfoIcon, PackageIcon, TriangleAlertIcon } from "lucide-react";
import { EmptyState, OrderStatusBadge, PageHeader, Stars } from "@/components/shared";
import { CountBadge } from "@/components/mobile/count-badge";
import { MButton } from "@/components/mobile/m-button";
import { SwipeRow } from "@/components/mobile/swipe-row";
import { TopBar } from "@/components/mobile/top-bar";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ErrorStateDemo } from "../_components/error-state-demo";
import { BASE } from "../_components/nav";
import { CanvasBoard } from "./canvas-board";

const font = "font-[family-name:var(--font-docs)]";

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <h2 className={`${font} text-2xl font-semibold`}>{title}</h2>
      <div className="grid grid-cols-2 gap-4">{children}</div>
    </section>
  );
}

function Spec({ title, wide, children }: { title: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={`flex flex-col gap-3 ${wide ? "col-span-2" : ""}`}>
      <h3 className={`${font} text-sm font-semibold text-ds-muted`}>{title}</h3>
      <div className="flex flex-wrap items-center gap-3 rounded-2xl bg-white p-5 shadow-[0_0_0_1px_rgba(12,17,30,0.08)]">{children}</div>
    </div>
  );
}

const statuses = ["menunggu_pembayaran", "menunggu_konfirmasi", "dibayar", "diproses", "selesai", "dibatalkan"] as const;

export default function Page() {
  return (
    <CanvasBoard back={BASE}>
      <div className="flex flex-col gap-16 p-16 font-[family-name:var(--font-roboto)]">
        <Group title="Actions">
          <Spec title="Button · variant" wide>
            <Button>Simpan</Button><Button variant="secondary">Simpan</Button><Button variant="outline">Simpan</Button>
            <Button variant="ghost">Simpan</Button><Button variant="destructive">Simpan</Button><Button variant="link">Simpan</Button>
          </Spec>
          <Spec title="Button · size">
            <Button size="xs">xs</Button><Button size="sm">sm</Button><Button>default</Button><Button size="lg">lg</Button>
          </Spec>
          <Spec title="Button · state"><Button>enabled</Button><Button disabled>disabled</Button></Spec>
        </Group>

        <Group title="Inputs">
          <Spec title="Input · state">
            <Input className="w-40" placeholder="default" /><Input className="w-40" aria-invalid defaultValue="invalid" /><Input className="w-40" disabled placeholder="disabled" />
          </Spec>
          <Spec title="Textarea"><Textarea className="w-72" placeholder="Tulis ulasan Anda" /></Spec>
          <Spec title="Checkbox">
            <Checkbox aria-label="a" /><Checkbox defaultChecked aria-label="b" /><Checkbox aria-invalid aria-label="c" /><Checkbox disabled aria-label="d" />
          </Spec>
          <Spec title="Switch">
            <Switch aria-label="a" /><Switch defaultChecked aria-label="b" /><Switch size="sm" defaultChecked aria-label="c" /><Switch disabled aria-label="d" />
          </Spec>
          <Spec title="Select">
            <Select defaultValue="terbaru">
              <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="terbaru">Terbaru</SelectItem>
                <SelectItem value="termurah">Harga terendah</SelectItem>
              </SelectContent>
            </Select>
          </Spec>
          <Spec title="Tabs">
            <Tabs defaultValue="a"><TabsList><TabsTrigger value="a">Semua</TabsTrigger><TabsTrigger value="b">Diproses</TabsTrigger><TabsTrigger value="c">Selesai</TabsTrigger></TabsList></Tabs>
          </Spec>
        </Group>

        <Group title="Display">
          <Spec title="Badge · variant">
            <Badge>default</Badge><Badge variant="secondary">secondary</Badge><Badge variant="outline">outline</Badge><Badge variant="destructive">destructive</Badge>
          </Spec>
          <Spec title="Avatar">
            <Avatar><AvatarFallback>BS</AvatarFallback></Avatar>
            <AvatarGroup><Avatar><AvatarFallback>AW</AvatarFallback></Avatar><Avatar><AvatarFallback>CL</AvatarFallback></Avatar><AvatarGroupCount>+5</AvatarGroupCount></AvatarGroup>
          </Spec>
          <Spec title="Card"><Card className="w-56 px-4"><p className="font-bold">Obeng set presisi</p><p className="text-ink-500">Rp 85.000</p></Card></Spec>
          <Spec title="Progress · Separator · Skeleton">
            <div className="flex w-56 flex-col gap-3"><Progress value={60} /><Separator /><Skeleton className="h-4 w-3/4" /></div>
          </Spec>
          <Spec title="Accordion">
            <Accordion type="single" collapsible className="w-64">
              <AccordionItem value="a"><AccordionTrigger>Bisa retur?</AccordionTrigger><AccordionContent>Ya, dalam 7 hari.</AccordionContent></AccordionItem>
            </Accordion>
          </Spec>
          <Spec title="Alert">
            <div className="flex w-72 flex-col gap-2">
              <Alert><InfoIcon /><AlertTitle>Info</AlertTitle><AlertDescription>Pesanan diproses.</AlertDescription></Alert>
              <Alert variant="destructive"><TriangleAlertIcon /><AlertTitle>Gagal</AlertTitle><AlertDescription>Stok tidak cukup.</AlertDescription></Alert>
            </div>
          </Spec>
        </Group>

        <Group title="Overlays">
          <Spec title="Dialog · Sheet · Tooltip">
            <Dialog>
              <DialogTrigger asChild><Button variant="outline">Dialog</Button></DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>Hapus produk ini?</DialogTitle><DialogDescription>Tidak bisa dibatalkan.</DialogDescription></DialogHeader>
                <DialogFooter><DialogClose asChild><Button variant="outline">Batal</Button></DialogClose><Button variant="destructive">Hapus</Button></DialogFooter>
              </DialogContent>
            </Dialog>
            <Sheet>
              <SheetTrigger asChild><Button variant="outline">Sheet</Button></SheetTrigger>
              <SheetContent side="bottom">
                <SheetHeader><SheetTitle>Filter produk</SheetTitle><SheetDescription>Pilih kategori.</SheetDescription></SheetHeader>
                <SheetFooter><SheetClose asChild><Button>Terapkan</Button></SheetClose></SheetFooter>
              </SheetContent>
            </Sheet>
            <Tooltip><TooltipTrigger asChild><Button variant="outline">Tooltip</Button></TooltipTrigger><TooltipContent>Hint singkat</TooltipContent></Tooltip>
          </Spec>
        </Group>

        <Group title="Composites">
          <Spec title="OrderStatusBadge" wide>{statuses.map((s) => <OrderStatusBadge key={s} status={s} />)}</Spec>
          <Spec title="Stars"><Stars value={5} label="5" /><Stars value={3} label="3" /><Stars value={1} label="1" /></Spec>
          <Spec title="PageHeader">
            <div className="w-72"><PageHeader title="Pesanan" description="12 pesanan" actions={<Button size="sm">Filter</Button>} /></div>
          </Spec>
          <Spec title="EmptyState" wide>
            <EmptyState className="w-full" icon={PackageIcon} title="Keranjang kosong" description="Tambahkan produk dulu." action={<Button>Lihat produk</Button>} />
          </Spec>
          <Spec title="ErrorState" wide>
            <ErrorStateDemo className="w-full py-6" />
          </Spec>
          <Spec title="MButton · variant" wide>
            <MButton>primary</MButton><MButton variant="secondary">secondary</MButton><MButton variant="outline">outline</MButton>
            <MButton variant="danger">danger</MButton><MButton variant="dangerOutline">dangerOutline</MButton><MButton variant="success">success</MButton>
          </Spec>
          <Spec title="CountBadge"><CountBadge count={3} ringClass="border-white" /><CountBadge count={42} ringClass="border-white" /><CountBadge count={150} ringClass="border-white" /></Spec>
          <Spec title="TopBar"><div className="w-72 overflow-hidden rounded-xl shadow-[0_0_0_1px_rgba(12,17,30,0.12)]"><TopBar title="Katalog produk" cart={false} /></div></Spec>
          <Spec title="SwipeRow" wide>
            <SwipeRow className="w-full rounded-xl shadow-[0_0_0_1px_rgba(12,17,30,0.12)]" actionWidth={80} actions={<span className="flex flex-1 items-center justify-center bg-error text-sm font-bold text-white">Hapus</span>}>
              <div className="p-4 text-sm font-bold">Obeng set presisi</div>
            </SwipeRow>
          </Spec>
        </Group>
      </div>
    </CanvasBoard>
  );
}
