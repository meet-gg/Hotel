import { Link, Navigate } from 'react-router-dom';
import { PageLayout } from '../components/layout/PageLayout';
import { useAuth } from '../hooks/useAuth';

const features = [
  {
    title: 'Curated Hotels',
    description:
      'Browse a global collection with clear pricing, premium amenities, and location-aware filters that respect your time.',
  },
  {
    title: 'Smart Bookings',
    description:
      'Reserve rooms with confident date selection, guest controls, and flows designed to stay calm even under pressure.',
  },
  {
    title: 'Verified Reviews',
    description:
      'Post-stay ratings from real guests keep quality signals honest and help future travelers make sharper decisions.',
  },
];

export default function Landing() {
  const { user } = useAuth();

  if (user) {
    return <Navigate to={user.role === 'owner' ? '/owner/hotels' : '/hotels'} replace />;
  }

  return (
    <PageLayout wide className="pt-4">
      <section className="mb-12 grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] items-center gap-10 min-h-[60vh]">
        <div className="py-4">
          <p className="mb-2 text-gold-300 text-[0.65rem] font-semibold tracking-[0.25em] uppercase">Hotel management</p>
          <h1 className="font-serif text-sand-50 font-medium max-w-[11ch] text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-[0.95]">Where Luxury Meets Precision</h1>
          <p className="mt-5 mb-8 max-w-xl text-lg text-sand-200 leading-relaxed font-light">
            A modern front office for discovering hotels, managing inventory,
            and guiding every reservation with clarity and premium detail.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link className="inline-flex cursor-pointer items-center justify-center gap-2 font-medium transition-all duration-200 rounded-[10px] px-7 py-3.5 text-[0.95rem] text-obsidian bg-gradient-to-br from-gold-200 to-gold-400 hover:-translate-y-px" to="/hotels">
              Explore Hotels
            </Link>
            <Link className="inline-flex cursor-pointer items-center justify-center gap-2 font-medium transition-all duration-200 rounded-[10px] px-7 py-3.5 text-[0.95rem] text-gold-200 border border-gold-400/20 bg-gold-400/[0.06] hover:bg-gold-400/[0.12] hover:-translate-y-px" to="/signup">
              Create Account
            </Link>
          </div>
        </div>

        <aside className="relative flex">
          <div
            className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] flex w-full flex-col justify-end bg-noir-800 p-8 min-h-[380px]"
            style={{ backgroundImage: 'linear-gradient(170deg, rgba(10,10,12,0.1) 0%, rgba(10,10,12,0.92) 100%), radial-gradient(ellipse at top right, rgba(212,181,116,0.15), transparent 50%)' }}
          >
            <p className="mb-3 text-gold-200 text-[0.6rem] font-semibold tracking-[0.22em] uppercase">Platform overview</p>
            <h2 className="font-serif text-2xl text-sand-50 font-medium leading-snug">Built for owners and guests who notice the details.</h2>
            <div className="mt-6 grid gap-3">
              <div>
                <span className="text-sand-400 text-[0.6rem] font-semibold tracking-[0.16em] uppercase">For guests</span>
                <strong className="mt-0.5 block text-sm text-sand-100 font-medium">Discovery, booking & reviews</strong>
              </div>
              <div>
                <span className="text-sand-400 text-[0.6rem] font-semibold tracking-[0.16em] uppercase">For owners</span>
                <strong className="mt-0.5 block text-sm text-sand-100 font-medium">Hotels, rooms & analytics</strong>
              </div>
            </div>
          </div>
        </aside>
      </section>

      <section className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {features.map((feature, index) => (
          <article className="bg-noir-900 border border-white/[0.05] rounded-[1.25rem] p-6" key={feature.title}>
            <span className="mb-5 inline-block font-serif text-xl text-gold-400 opacity-50">0{index + 1}</span>
            <h2 className="font-serif text-xl text-sand-50 font-medium mb-3">{feature.title}</h2>
            <p className="text-sm text-sand-300 leading-relaxed">{feature.description}</p>
          </article>
        ))}
      </section>
    </PageLayout>
  );
}
