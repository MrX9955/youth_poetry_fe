import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Header from '../components/Header';
import Footer from '../components/Footer';

const SECTIONS = [
  { title: '1. Information We Collect', content: 'We collect information you provide when creating an account, including your name, email, pen name, mobile number, gender, and identity documents for verification. We also collect the content you upload — poems, images, PDFs, and videos.' },
  { title: '2. How We Use Your Information', content: 'Your information is used to provide and improve our services, verify your identity, personalize your experience, communicate updates, respond to feedback and support requests, and ensure platform safety and security.' },
  { title: '3. Identity Verification', content: 'We collect government-issued identity documents solely for account verification purposes. These documents are stored securely and are not shared with third parties without your explicit consent or legal requirement.' },
  { title: '4. Content You Share', content: 'Poems, images, PDFs, and videos you publish on Youth Poetry are visible to all platform users. You retain ownership of your original content. By posting, you grant Youth Poetry a non-exclusive license to display and distribute your content on the platform.' },
  { title: '5. Data Security', content: 'We implement industry-standard security measures including encrypted data transmission (HTTPS), hashed passwords using bcrypt, JWT-based authentication, rate limiting, and input sanitization. However, no system is 100% secure.' },
  { title: '6. Third-Party Services', content: 'We use Google OAuth for authentication and Cloudinary for media storage. These services have their own privacy policies. We do not sell your personal information to advertisers or third parties.' },
  { title: '7. Your Rights', content: 'You have the right to access, update, or delete your account and associated data at any time through your profile settings. For data deletion requests, contact us at privacy@youthpoetry.in.' },
  { title: '8. Contact Us', content: 'For privacy-related questions: privacy@youthpoetry.in | Youth Poetry, Made With Love In India, 2025.' },
];

export default function PrivacyPage() {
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
                <i className="fa-solid fa-shield-halved"></i>
              </div>
              <div>
                <h1 style={{ fontFamily: 'Cinzel, serif', fontSize: 28, color: 'var(--deep-purple)', marginBottom: 4 }}>Privacy Policy</h1>
                <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Last updated: January 2025</p>
              </div>
            </div>
            <div style={{ height: 2, background: 'linear-gradient(90deg, var(--purple), transparent)', marginBottom: 40, borderRadius: 2 }} />
            {SECTIONS.map((s, i) => (
              <motion.div key={s.title} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                style={{ marginBottom: 32, padding: '24px', background: 'var(--white)', borderRadius: 'var(--radius)', border: '1px solid var(--gray-100)', boxShadow: 'var(--shadow-xs)' }}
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
