import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from '@phosphor-icons/react/dist/ssr';

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-white font-sans text-zinc-900">
      <header className="border-b border-zinc-100 bg-white">
        <div className="mx-auto max-w-4xl px-6 py-6 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-zinc-600 hover:text-purple-600 transition font-medium">
            <ArrowLeft weight="bold" />
            Back to Home
          </Link>
          <span className="font-bold text-xl text-purple-600">Curely</span>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-6 py-16">
        <h1 className="text-4xl font-bold mb-2">Privacy Policy</h1>
        <p className="text-zinc-500 mb-12">Last updated: January 6, 2026</p>

        <div className="prose prose-zinc max-w-none space-y-8">
          <section>
            <h2 className="text-2xl font-bold mb-4">1. Introduction</h2>
            <p className="text-zinc-600 leading-relaxed">
              Welcome to Curely ("we," "our," or "us"). We are committed to protecting your personal information and your right to privacy. 
              This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website curely.ai 
              and use our data intelligence services.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">2. Information We Collect</h2>
            <p className="text-zinc-600 leading-relaxed mb-4">
              We collect personal information that you voluntarily provide to us when you register on the website, express an interest in obtaining 
              information about us or our products and services, when you participate in activities on the website, or otherwise when you contact us.
            </p>
            <ul className="list-disc pl-6 text-zinc-600 space-y-2">
              <li><strong>Personal Data:</strong> Name, email address, contact information, and payment details.</li>
              <li><strong>Usage Data:</strong> Information about how you use our website, products, and services.</li>
              <li><strong>Scraped Data:</strong> Data collected through our tools is processed according to your instructions and our Terms of Service.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">3. How We Use Your Information</h2>
            <p className="text-zinc-600 leading-relaxed">
              We use the information we collect or receive:
            </p>
            <ul className="list-disc pl-6 text-zinc-600 space-y-2 mt-2">
              <li>To facilitate account creation and logon process.</li>
              <li>To send you marketing and promotional communications.</li>
              <li>To fulfill and manage your orders and subscriptions.</li>
              <li>To improve our services and user experience.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">4. Data Security</h2>
            <p className="text-zinc-600 leading-relaxed">
              We have implemented appropriate technical and organizational security measures designed to protect the security of any personal 
              information we process. However, please also remember that we cannot guarantee that the internet itself is 100% secure.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">5. Contact Us</h2>
            <p className="text-zinc-600 leading-relaxed">
              If you have questions or comments about this policy, you may email us at <a href="mailto:privacy@curely.ai" className="text-purple-600 hover:underline">privacy@curely.ai</a>.
            </p>
          </section>
        </div>
      </main>

      <footer className="bg-zinc-50 border-t border-zinc-200 py-12 text-center">
        <p className="text-zinc-500 text-sm">© 2025 Curely Inc. All rights reserved.</p>
      </footer>
    </div>
  );
}