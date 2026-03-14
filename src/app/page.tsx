import HeroScroller from "@/components/HeroScroller";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#071118]">
      <HeroScroller />
      
      {/* Spacer to allow scrolling past the pinned hero section */}
      <div className="h-screen bg-[#071118] flex items-center justify-center">
        <h2 className="text-white text-4xl font-bold font-sans">More Content Below</h2>
      </div>
    </main>
  );
}
