import ShopApp from "@/components/ShopApp";
import { Suspense } from "react";

export default function Home() {
  return (
    <Suspense fallback={<main className="content"><div className="skeleton" style={{ height: 45, width: 220, marginBottom: 22 }} /><div className="kpi-grid">{[1, 2, 3, 4].map((item) => <div key={item} className="skeleton" style={{ height: 121 }} />)}</div><div className="skeleton" style={{ height: 320 }} /></main>}>
      <ShopApp />
    </Suspense>
  );
}
