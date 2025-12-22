"use client";
import Link from "next/link";
import { SquaresFour, Crown } from "phosphor-react";

export default function Home() {
  return (
    <div className="min-h-screen">
      <header className="bg-white">
        <div className="mx-auto max-w-6xl px-6 py-10 text-center">
          <span className="inline-flex items-center rounded-full border px-3 py-1 text-sm text-zinc-700 shadow-sm">Pricing Plans</span>
          <h1 className="mt-6 text-5xl font-extrabold tracking-tight text-zinc-900 sm:text-6xl">
            Simple, Powerful <span className="bg-gradient-to-r from-blue-500 to-blue-600 bg-clip-text text-transparent">Pricing.</span>
          </h1>
          <p className="mt-3 text-zinc-700">Choose the plan that’s right for you. Get started for free.</p>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-6">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
          <div className="group relative rounded-[32px] border bg-white p-8 shadow-sm ring-1 ring-zinc-200 transition hover:shadow-md">
            <div className="flex items-center gap-3">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-100 text-zinc-700">
                <SquaresFour size={20} weight="duotone" />
              </div>
              <div className="text-xl font-semibold text-zinc-900">Free</div>
            </div>
            <p className="mt-2 text-sm text-zinc-700">Perfect for beginners. Enjoy unlimited access to core tools at no cost.</p>
            <div className="mt-6 text-5xl font-bold text-zinc-900">$0</div>
            <div className="text-zinc-500">/month</div>
            <ul className="mt-6 space-y-2 text-sm">
              <li className="flex items-center gap-2"><span className="text-blue-600">✓</span> Unlimited Links</li>
              <li className="flex items-center gap-2"><span className="text-blue-600">✓</span> Basic Customization</li>
              <li className="flex items-center gap-2"><span className="text-blue-600">✓</span> Core Analytics</li>
            </ul>
            <Link href={`/register?plan=${0}`} className="mt-8 inline-flex w-full justify-center rounded-full border px-5 py-2.5 text-zinc-900 shadow-sm transition hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">Get Started Free</Link>
          </div>

          <div className="group relative overflow-hidden rounded-[32px] border bg-white p-8 shadow-sm ring-1 ring-zinc-200 transition hover:shadow-md">
            <div className="pointer-events-none absolute right-0 top-0 h-44 w-44 rounded-tl-[32px]" style={{ backgroundImage: "radial-gradient(circle at 60% 40%, rgba(37,99,235,0.22), transparent 55%)" }} />
            <div className="pointer-events-none absolute right-6 top-6 h-2 w-24 opacity-20" style={{ backgroundImage: "radial-gradient(rgba(37,99,235,0.5) 1px, transparent 1px)", backgroundSize: "10px 10px" }} />
            <div className="flex items-center gap-3">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
                <Crown size={20} weight="duotone" />
              </div>
              <div className="text-xl font-semibold text-zinc-900">Pro</div>
            </div>
            <p className="mt-2 text-sm text-zinc-700">Everything in Free, plus advanced tools for maximum performance.</p>
            <div className="mt-6 text-5xl font-bold text-zinc-900">$48</div>
            <div className="text-zinc-500">/year</div>
            <ul className="mt-6 space-y-2 text-sm">
              <li className="flex items-center gap-2"><span className="text-blue-600">✓</span> Everything in Free</li>
              <li className="flex items-center gap-2"><span className="text-blue-600">✓</span> Link Scheduling</li>
              <li className="flex items-center gap-2"><span className="text-blue-600">✓</span> 5 App URLs</li>
              <li className="flex items-center gap-2"><span className="text-blue-600">✓</span> Advanced Analytics</li>
              <li className="flex items-center gap-2"><span className="text-blue-600">✓</span> Custom Themes</li>
            </ul>
            <Link href={`/register?plan=${48}`} className="mt-8 inline-flex w-full justify-center rounded-full bg-blue-600 px-5 py-2.5 text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">Upgrade to Pro</Link>
          </div>
        </div>
        <div className="mt-10 text-sm text-zinc-700 text-center">
          Already have an account? <Link href="/login" className="underline">Sign in</Link>
        </div>
      </main>
    </div>
  );
}
