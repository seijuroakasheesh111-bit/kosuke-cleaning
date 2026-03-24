/**
 * Client - My Orders Page (Server Component)
 * Wraps the client-side MyOrdersClient component inside a Suspense boundary.
 */

import { Suspense } from "react";
import MyOrdersClient from "./MyOrdersClientV2"; // <-- we will move your logic into this file

export const dynamic = "force-dynamic"; // Important: prevents prerender errors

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
