import { Suspense } from "react";
import { OrderHistory } from "@/features/orders";

export default function Page() {
  return (
    <Suspense>
      <OrderHistory />
    </Suspense>
  );
}
