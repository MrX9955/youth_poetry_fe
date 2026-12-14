import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Header from '../components/Header';
import Footer from '../components/Footer';

const SECTIONS = [
  { title: '1. Acceptance of Terms', content: 'By creating an account and using Youth Poetry, you agree to be bound by these Terms and Conditions. If you do not agree, please do not use the platform.' },
  { title: '2. Eligibility', content: 'Youth Poetry is open to users of all ages who have a passion for poetry and creative expression. Users under 18 are encouraged to have parental guidance.' },
  { title: '3. Account Responsibilities', content: 'You are responsible for maintaining the confidentiality of your account credentials. You agree to provide accurate information during registration, including valid identity verification documents. Impersonation of others is strictly prohibited.' },
  { title: '4. Content Guidelines', content: 'All content submitted must be your original work or properly attributed. Prohibited content includes: hate speech, explicit sexual content, content targeting minors, plagiarized work, spam, or any content that violates applicable laws. Youth Poetry reserves the right to remove content that violates these guidelines.' },
  { title: '5. Short Videos', content: 'Short videos must be related to poetry, spoken word, storytelling, or creative expression. Commercial advertisements, explicit content, and violence are not permitted.' },
  { title: '6. Intellectual Property', content: 'You retain full ownership of the content you create and upload. By publishing on Youth Poetry, you grant us a non-exclusive, royalty-free license to display your content on the platform. Do not upload content that infringes on others\' intellectual property rights.' },
  { title: '7. Community Standards', content: 'Youth Poetry is a community built on respect and creativity. Harassment, bullying, or targeted abuse of other users will result in immediate account suspension. Use the Report feature to flag inappropriate content.' },
  { title: '8. Account Termination', content: 'Youth Poetry reserves the right to suspend or permanently terminate accounts that violate these terms, engage in fraudulent activity, or pose a threat to platform safety.' },
  { title: '9. Disclaimer', content: 'Youth Poetry is provided "as is" without warranties of any kind. We are not responsible for user-generated content. The platform may be temporarily unavailable for maintenance.' },
  { title: '10. Governing Law', content: 'These terms are governed by the laws of India. Any disputes will be subject to the jurisdiction of Indian courts.' },
  { title: '11. Contact', content: 'For terms-related queries: legal@youthpoetry.in | Youth Poetry, Made With Love In India, 2025.' },
];

export default function TermsPage() {
  const navigate = useNavigate();
  return (
    <div className="page-wrapper">
      <Header />
      <main style={{ flex: 1, background: 'var(--cream)' }}>
        <div style={{ maxWidth: 820, margin: '0 auto', padding: '48px 24px' }}>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: 'var(--purple)', cursor: 'pointer', fontSize: 14, marginBottom: 28, display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
              <i className="fa-solid fa-arrow-left"></i> Back
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 8 }}>
              <div style={{ width: 48, height: 48, borderRadius: 14, background: 'var(--purple-pale)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, color: 'var(--purple)' }}>
                <i className="fa-solid fa-file-contract"></i>
              </div>
              <div>
                <h1 style={{ fontFamily: 'Cinzel, serif', fontSize: 28, color: 'var(--deep-purple)', marginBottom: 4 }}>Terms &amp; Conditions</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Last updated: January 2025</p>
              </div>
            </div>
            <div style={{ height: 2, background: 'linear-gradient(90deg, var(--purple), transparent)', marginBottom: 40, borderRadius: 2 }} />
            {SECTIONS.map((s, i) => (
              <motion.div key={s.title} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}
                style={{ marginBottom: 28, padding: '24px', background: 'var(--white)', borderRadius: 'var(--radius)', border: '1px solid var(--gray-100)', boxShadow: 'var(--shadow-xs)' }}
              >
                <h3 style={{ fontFamily: 'Cinzel, serif', fontSize: 15, color: 'var(--deep-purple)', marginBottom: 10, fontWeight: 700 }}>{s.title}</h3>
                <p style={{ fontSize: 15, lineHeight: 1.75, color: 'var(--text-secondary)' }}>{s.content}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
