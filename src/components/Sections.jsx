export function HowItWorks() {
  const steps = [
    ['Report', 'Post a lost or found item with a photo, date and place.'],
    ['Search', 'Filter by keyword, category, date and campus location.'],
    ['Claim', 'Send identifying details to the person who posted it.'],
    ['Return', 'The reporter accepts, and the status becomes Returned.'],
  ]
  return (
    <section className="bg-tint">
      <div className="mx-auto w-[min(1100px,92%)] py-12">
        <h2 className="font-display text-3xl font-extrabold">How it works</h2>
        <ol className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(([title, text], i) => (
            <li key={title} className="border-t-4 border-brand pt-3">
              <span className="font-display text-3xl font-extrabold text-link">{i + 1}</span>
              <h3 className="font-display text-lg font-semibold">{title}</h3>
              <p className="text-muted">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function Features({ items }) {
  return (
    <section className="mx-auto w-[min(1100px,92%)] py-12">
      <h2 className="font-display text-3xl font-extrabold">Why ReFind</h2>
      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(([icon, title, text]) => (
          <div key={title} className="rounded-xl border border-line bg-card p-5">
            <div className="text-3xl">{icon}</div>
            <h3 className="mt-2 font-display text-lg font-semibold">{title}</h3>
            <p className="text-muted">{text}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export function Hero({ children, className = 'min-h-[78vh]' }) {
  return (
    <section className={`relative grid items-center overflow-hidden bg-brand-dark text-white ${className}`}>
      <video
        className="absolute inset-0 h-full w-full object-cover motion-reduce:hidden"
        src="/campus.mp4"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#06261c]/95 via-[#06261c]/55 to-[#06261c]/20" />
      <div className="relative mx-auto w-[min(1100px,92%)] py-12">{children}</div>
    </section>
  )
}
