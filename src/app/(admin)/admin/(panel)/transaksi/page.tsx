import type { Metadata } from "next";
import { TransactionList } from "@/features/admin-transactions";

export const metadata: Metadata = { title: "Transaksi | Admin Cadas Jaya Teknik" };

export default function AdminTransactionsPage() {
  return <TransactionList />;
}
