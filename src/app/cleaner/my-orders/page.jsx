import React, { Suspense } from "react";
import MyOrdersClient from "./MyOrdersClientV2";

export const dynamic = "force-dynamic";

export default function Page() {
  return (
    <main>
      <Suspense
        fallback={
          <div className="flex justify-center items-center p-12 text-gray-600">
            Loading your orders...
          </div>
        }
      >
        <MyOrdersClient />
      </Suspense>
    </main>
  );
}
