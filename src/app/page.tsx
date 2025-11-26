import { Header } from "@/components/header";
import { SlideWiseClient } from "@/components/slide-wise-client";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <SlideWiseClient />
      </main>
    </div>
  );
}
