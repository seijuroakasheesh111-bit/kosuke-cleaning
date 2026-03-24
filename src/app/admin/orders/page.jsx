import { Suspense } from "react";
import OrdersClient from "./OrdersClient";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <main>
      <Suspense
        fallback={
          <div className="flex justify-center items-center p-12 text-gray-600">
            Loading orders...
          </div>
        }
      >
        <OrdersClient />
      </Suspense>
    </main>
  );
}
