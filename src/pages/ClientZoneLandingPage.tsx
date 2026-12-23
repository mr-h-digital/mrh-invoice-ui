import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, MessageSquare, Briefcase, CheckCircle, ArrowRight, LogIn, Lock } from 'lucide-react';
import logoGreen from '../assets/mrhdigital-logo-green.png';

const features = [
  {
    icon: MessageSquare,
    title: 'Submit Requests',
    desc: 'Tell us what you need — web builds, mobile apps, or custom solutions.',
  },
  {
    icon: FileText,
    title: 'Review Quotes',
    desc: 'Get detailed quotes with transparent pricing. Accept or discuss before work starts.',
  },
  {
    icon: Briefcase,
    title: 'Track Your Jobs',
    desc: 'See real-time progress on your active projects, updated by our team as work is done.',
  },
  {
    icon: CheckCircle,
    title: 'Manage Invoices',
    desc: 'View and download invoices for completed work. Everything in one place.',
  },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export function ClientZoneLandingPage() {
  const navigate = useNavigate();

  return (
    <div
      style={{
        minHeight: '100svh',
        background: '#0F1013',
        color: '#E8EDF5',
        fontFamily: "'DM Sans', sans-serif",
        overflow: 'hidden',
        position: 'relative',
      }}
    >
      {/* Background photo from Pexels — dark tech workspace */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          backgroundImage: `url(https://images.pexels.com/photos/1181271/pexels-photo-1181271.jpeg?auto=compress&cs=tinysrgb&w=1920)`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.18,
          mixBlendMode: 'luminosity',
          pointerEvents: 'none',
        }}
      />

      {/* Grid */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(170,219,30,.04) 1px, transparent 1px), linear-gradient(90deg, rgba(170,219,30,.04) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
          pointerEvents: 'none',
        }}
      />

      {/* Glow */}
      <div
        style={{
          position: 'fixed',
          top: '20%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 700,
          height: 700,
          background: 'radial-gradient(circle, rgba(170,219,30,.07) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* Nav bar */}
      <nav
        style={{
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '20px 32px',
          borderBottom: '1px solid rgba(170,219,30,.1)',
          background: 'rgba(15,16,19,.8)',
          backdropFilter: 'blur(12px)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img src={logoGreen} alt="Mr. H Digital" style={{ width: 36, height: 36, objectFit: 'contain' }} />
          <div>
            <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 16, color: '#fff' }}>
              Mr. H <span style={{ color: '#AADB1E' }}>Digital</span>
            </div>
            <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 9, letterSpacing: 2, color: '#5A6478', textTransform: 'uppercase' }}>
              Client Zone
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <a href="https://www.mrhdigital.co.za/" style={{ fontSize: 12, color: '#5A6478', textDecoration: 'none', transition: 'color 0.2s' }}
            onMouseEnter={(e) => { (e.target as HTMLElement).style.color = '#AADB1E'; }}
            onMouseLeave={(e) => { (e.target as HTMLElement).style.color = '#5A6478'; }}>
            ← Mr. H Digital website
          </a>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/signup')}
            style={{
              background: 'transparent',
              border: '1.5px solid rgba(170,219,30,.4)',
              color: '#AADB1E',
              padding: '8px 20px',
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 600,
              cursor: 'pointer',
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            Sign Up
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/login')}
            style={{
              background: '#AADB1E',
              border: 'none',
              color: '#0F1013',
              padding: '8px 20px',
              borderRadius: 8,
              fontSize: 13,
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: "'DM Sans', sans-serif",
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <LogIn size={14} />
            Sign In
          </motion.button>
        </div>
      </nav>

      {/* Hero */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        style={{
          position: 'relative',
          zIndex: 1,
          maxWidth: 760,
          margin: '0 auto',
          padding: '80px 24px 60px',
          textAlign: 'center',
        }}
      >
        <motion.div
          variants={itemVariants}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            border: '1px solid rgba(170,219,30,.25)',
            borderRadius: 100,
            padding: '6px 16px',
            fontSize: 11,
            fontWeight: 600,
            color: '#AADB1E',
            letterSpacing: 2,
            textTransform: 'uppercase',
            marginBottom: 32,
          }}
        >
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: '50%',
              background: '#AADB1E',
              display: 'inline-block',
              animation: 'pulse 2s infinite',
            }}
          />
          Your Client Portal
        </motion.div>

        <motion.h1
          variants={itemVariants}
          style={{
            fontFamily: "'Syne', sans-serif",
            fontWeight: 800,
            fontSize: 'clamp(36px, 6vw, 68px)',
            lineHeight: 1.05,
            margin: '0 0 24px',
            color: '#fff',
          }}
        >
          Your Projects.
          <br />
          <span style={{ color: '#AADB1E' }}>Your Dashboard.</span>
        </motion.h1>

        <motion.p
          variants={itemVariants}
          style={{
            fontSize: 17,
            color: 'rgba(232,237,245,.6)',
            lineHeight: 1.7,
            maxWidth: 520,
            margin: '0 auto 48px',
          }}
        >
          Submit service requests, review quotes, track active jobs and manage invoices — all from one place, built for Mr. H Digital clients.
        </motion.p>

        <motion.div
          variants={itemVariants}
          style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}
        >
          <motion.button
            whileHover={{ scale: 1.04, background: '#9BC919' }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/signup')}
            style={{
              background: '#AADB1E',
              border: 'none',
              color: '#0F1013',
              padding: '14px 32px',
              borderRadius: 10,
              fontSize: 15,
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: "'DM Sans', sans-serif",
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            Create an Account <ArrowRight size={16} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.04, borderColor: 'rgba(170,219,30,.6)' }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/login')}
            style={{
              background: 'transparent',
              border: '1.5px solid rgba(170,219,30,.25)',
              color: '#E8EDF5',
              padding: '14px 32px',
              borderRadius: 10,
              fontSize: 15,
              fontWeight: 500,
              cursor: 'pointer',
              fontFamily: "'DM Sans', sans-serif",
            }}
          >
            I already have an account
          </motion.button>
        </motion.div>
      </motion.div>

      {/* Feature cards */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        style={{
          position: 'relative',
          zIndex: 1,
          maxWidth: 960,
          margin: '0 auto',
          padding: '0 24px 80px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 16,
        }}
      >
        {features.map(({ icon: Icon, title, desc }) => (
          <motion.div
            key={title}
            variants={itemVariants}
            whileHover={{ y: -4, borderColor: 'rgba(170,219,30,.3)' }}
            style={{
              background: 'rgba(22,24,29,0.8)',
              border: '1px solid rgba(170,219,30,.1)',
              borderRadius: 14,
              padding: '28px 24px',
              backdropFilter: 'blur(8px)',
              transition: 'border-color 0.2s',
            }}
          >
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 10,
                background: 'rgba(170,219,30,.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 16,
              }}
            >
              <Icon size={22} color="#AADB1E" />
            </div>
            <div
              style={{
                fontFamily: "'Syne', sans-serif",
                fontWeight: 700,
                fontSize: 15,
                color: '#E8EDF5',
                marginBottom: 8,
              }}
            >
              {title}
            </div>
            <div style={{ fontSize: 13, color: 'rgba(232,237,245,.5)', lineHeight: 1.6 }}>{desc}</div>
          </motion.div>
        ))}
      </motion.div>

      {/* Footer strip */}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          borderTop: '1px solid rgba(170,219,30,.08)',
          padding: '20px 32px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 12, color: '#5A6478' }}>Not a client yet?</span>
          <a
            href="https://www.mrhdigital.co.za/#contact"
            style={{ fontSize: 12, color: '#AADB1E', textDecoration: 'none', fontWeight: 600 }}
          >
            Get in touch →
          </a>
        </div>
        <span
          onClick={() => navigate('/admin')}
          title="Operations Hub"
          style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer', opacity: 0.25, transition: 'opacity 0.2s' }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.opacity = '0.7'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.opacity = '0.25'; }}
        >
          <Lock size={11} color="#5A6478" />
          <span style={{ fontSize: 11, color: '#5A6478', fontFamily: "'Space Mono', monospace", letterSpacing: 1 }}>admin</span>
        </span>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }
      `}</style>
    </div>
  );
}
