export default function Loading() {
  return (
    <div className="min-h-screen bg-[#fbfbfd]">
      {/* Skeleton nav */}
      <div className="fixed top-0 inset-x-0 z-50 h-14 bg-white/80 border-b border-black/5" />
      <main className="pt-20 pb-20 px-6 md:px-8 max-w-7xl mx-auto xl:pl-64">
        <div className="mb-8 animate-pulse">
          <div className="h-8 bg-gray-100 rounded-lg w-56 mb-2" />
          <div className="h-4 bg-gray-100 rounded w-72" />
        </div>
        <div className="animate-pulse space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-28 bg-gray-100 rounded-xl" />
            ))}
          </div>
          <div className="h-64 bg-gray-100 rounded-xl" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="h-56 bg-gray-100 rounded-xl" />
            <div className="h-56 bg-gray-100 rounded-xl" />
          </div>
          <div className="h-24 bg-gray-100 rounded-xl" />
          <div className="h-80 bg-gray-100 rounded-xl" />
        </div>
      </main>
    </div>
  );
}

// Made with Bob
