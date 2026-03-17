import { useState, useEffect } from 'react'

const SNS = [
  { name: 'Instagram', url: 'https://www.instagram.com/',  icon: 'https://logo.clearbit.com/instagram.com' },
  { name: 'TikTok',    url: 'https://www.tiktok.com/',     icon: 'https://logo.clearbit.com/tiktok.com' },
  { name: 'LINE',      url: 'https://line.me/',            icon: 'https://logo.clearbit.com/line.me' },
]

export default function ProfileCard() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 600)
    return () => clearTimeout(t)
  }, [])

  return (
    <div style={{
      opacity: visible ? 1 : 0,
      transform: visible ? 'scale(1)' : 'scale(0.94)',
      transition: 'opacity 1.2s ease, transform 1.2s ease',
      width: 'clamp(260px, 88vw, 316px)',
      flexShrink: 0,
    }}>
      <div style={styles.card}>
        {/* Avatar */}
        <div style={styles.avatarWrapper}>
          <div style={styles.avatarRing} />
          <div style={styles.avatarBg} />
          <div style={styles.avatar}>
            <img
              src="/images/profile.jpg"
              alt="山本 真大"
              style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }}
            />
          </div>
        </div>

        <div style={styles.company}>YAMAMOTO CREATE</div>
        <div style={styles.nameJp}>山本 真大</div>
        <div style={styles.nameEn}>Masahiro Yamamoto</div>
        <div style={styles.role}>Web Creator / Designer</div>

        <div style={styles.divider} />

        {/* SNS row */}
        <div style={styles.snsRow}>
          {SNS.map(s => (
            <a
              key={s.name}
              href={s.url}
              target="_blank"
              rel="noreferrer"
              title={s.name}
              style={{ ...styles.snsBtn, pointerEvents: 'all' }}
            >
              <img
                src={s.icon}
                alt={s.name}
                style={styles.snsIcon}
                onError={e => { e.target.style.opacity = '0' }}
              />
            </a>
          ))}
        </div>

        <div style={styles.divider} />

        <a href="tel:080-5273-8522" style={{ ...styles.phone, pointerEvents: 'all' }}>
          <span style={{ fontSize: 13, opacity: 0.6 }}>📞</span>
          080-5273-8522
        </a>
      </div>
    </div>
  )
}

const styles = {
  card: {
    background: 'rgba(8, 8, 28, 0.72)',
    backdropFilter: 'blur(28px)',
    WebkitBackdropFilter: 'blur(28px)',
    border: '1px solid rgba(255,255,255,0.09)',
    borderRadius: 24,
    padding: 'clamp(20px, 4vw, 32px) clamp(20px, 5vw, 32px) clamp(16px, 3vw, 24px)',
    textAlign: 'center',
    boxShadow: [
      '0 0 80px rgba(99,102,241,0.14)',
      '0 0 200px rgba(99,102,241,0.06)',
      'inset 0 1px 0 rgba(255,255,255,0.07)',
    ].join(', '),
  },
  avatarWrapper: {
    position: 'relative',
    width: 'clamp(88px, 18vw, 110px)',
    height: 'clamp(88px, 18vw, 110px)',
    margin: '0 auto clamp(14px, 3vw, 20px)',
  },
  avatarRing: {
    position: 'absolute', inset: -4, borderRadius: '50%',
    background: 'conic-gradient(from 0deg, #8b5cf6, #6366f1, #3b82f6, #06b6d4, #8b5cf6)',
    animation: 'spin 4s linear infinite',
  },
  avatarBg: {
    position: 'absolute', inset: 2, borderRadius: '50%',
    background: '#000820',
  },
  avatar: {
    position: 'absolute', inset: 5, borderRadius: '50%',
    overflow: 'hidden',
    background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
  },
  company: {
    fontSize: 'clamp(9px, 1.8vw, 10px)', letterSpacing: '0.45em',
    color: 'rgba(255,255,255,0.28)', textTransform: 'uppercase',
    fontWeight: 300, marginBottom: 8,
  },
  nameJp: {
    fontSize: 'clamp(18px, 4.5vw, 24px)', fontWeight: 700,
    color: '#fff', letterSpacing: '0.18em', marginBottom: 3,
    textShadow: '0 0 40px rgba(139,92,246,0.7)',
  },
  nameEn: {
    fontSize: 'clamp(9px, 2vw, 11px)', letterSpacing: '0.28em',
    color: 'rgba(255,255,255,0.26)', textTransform: 'uppercase',
    fontWeight: 300, marginBottom: 6,
  },
  role: {
    fontSize: 'clamp(10px, 2vw, 12px)', letterSpacing: '0.08em',
    color: 'rgba(139,92,246,0.9)',
  },
  divider: {
    width: '60%', height: 1,
    background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.45), transparent)',
    margin: 'clamp(10px, 2vw, 16px) auto',
  },
  snsRow: {
    display: 'flex', justifyContent: 'center', gap: 'clamp(8px, 2vw, 12px)',
  },
  snsBtn: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    width: 'clamp(38px, 8vw, 44px)', height: 'clamp(38px, 8vw, 44px)',
    borderRadius: 12,
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.09)',
    textDecoration: 'none',
    cursor: 'pointer',
  },
  snsIcon: {
    width: 'clamp(20px, 4.5vw, 24px)',
    height: 'clamp(20px, 4.5vw, 24px)',
    borderRadius: 5, objectFit: 'contain',
  },
  phone: {
    display: 'inline-flex', alignItems: 'center', gap: 7,
    fontSize: 'clamp(12px, 2.5vw, 14px)',
    color: 'rgba(255,255,255,0.58)', textDecoration: 'none',
    letterSpacing: '0.08em',
  },
}
