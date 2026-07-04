export default function Loading() {
  return (
    <main className="min-h-screen bg-navy-950 pt-40 pb-28 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto animate-pulse">
        <div className="max-w-2xl mx-auto text-center mb-16">
          <div className="h-3 w-32 bg-white/10 rounded-full mx-auto mb-4" />
          <div className="h-10 w-3/4 bg-white/10 rounded-xl mx-auto mb-3" />
          <div className="h-4 w-1/2 bg-white/5 rounded-lg mx-auto" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-2xl overflow-hidden border border-white/10">
              <div className="aspect-[4/3] bg-white/5" />
              <div className="p-5 space-y-3">
                <div className="h-4 w-2/3 bg-white/10 rounded" />
                <div className="h-3 w-full bg-white/5 rounded" />
                <div className="h-3 w-1/2 bg-white/5 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
