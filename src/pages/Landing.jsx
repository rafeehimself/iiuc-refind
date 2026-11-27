import { Link } from 'react-router-dom'
import { Features, Hero, HowItWorks } from '../components/Sections'
import { btnGold, btnLight } from '../lib/ui'

// Shown to logged-out visitors. It contains no reports, photos or counts.
export default function Landing() {
  return (
    <>
      <Hero>
        <span className="mb-4 inline-block rounded-full border border-white/30 bg-white/15 px-3 py-1 text-sm">
          🔒 Members only
        </span>
        <h1 className="max-w-[15ch] font-display text-5xl font-extrabold leading-tight md:text-6xl">
          Lost something on campus? Find it here.
        </h1>
        <p className="mt-4 max-w-[42ch] text-xl">
          The IIUC lost and found board. Log in to search, report and claim items.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/login" className={btnGold}>Log in</Link>
          <Link to="/register" className={btnLight}>Create account</Link>
        </div>
      </Hero>
      <HowItWorks />
      <Features
        items={[
          ['🔒', 'Members only', 'No report, photo or detail is shown to anyone who is not logged in.'],
          ['✅', 'Verified claims', 'Owners describe details only they would know. The reporter decides.'],
          ['🛡️', 'Admin moderation', 'Admins manage users, reports and claims to keep the board clean.'],
        ]}
      />
    </>
  )
}
