import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/lib/routes';

function GoogleIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

export function LoginPage() {
  const navigate = useNavigate();

  function handleGoogleLogin() {
    console.log('Google SSO login');
    navigate(ROUTES.home);
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        background:
          'radial-gradient(ellipse at 20% 50%, rgba(0,74,198,0.06) 0%, transparent 50%), radial-gradient(ellipse at 80% 20%, rgba(0,74,198,0.04) 0%, transparent 50%), var(--surface)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 400,
          background: 'var(--surface-container-lowest)',
          borderRadius: 12,
          padding: 32,
          boxShadow: 'var(--shadow-cloud-lg)',
        }}
      >
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 36,
              fontWeight: 700,
              color: 'var(--primary)',
              letterSpacing: '-0.02em',
              lineHeight: 1,
              marginBottom: 8,
            }}
          >
            HNM
          </div>
          <div
            style={{
              fontFamily: 'var(--font-body)',
              fontSize: 14,
              color: 'var(--on-surface-muted)',
            }}
          >
            Chuỗi cung ứng
          </div>
        </div>

        {/* Google SSO button */}
        <button
          onClick={handleGoogleLogin}
          style={{
            width: '100%',
            background: 'var(--surface-container-lowest)',
            border: '1px solid var(--outline-variant)',
            borderRadius: 8,
            padding: '12px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            cursor: 'pointer',
            fontFamily: 'var(--font-body)',
            fontSize: 14,
            fontWeight: 500,
            color: 'var(--on-surface)',
            transition: 'background 0.15s',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.background = 'var(--surface-container-high)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.background = 'var(--surface-container-lowest)';
          }}
        >
          <GoogleIcon />
          Đăng nhập bằng Google
        </button>

        {/* Caption */}
        <div
          style={{
            marginTop: 24,
            textAlign: 'center',
            fontFamily: 'var(--font-body)',
            fontSize: 12,
            color: 'var(--on-surface-muted)',
            lineHeight: 1.6,
          }}
        >
          Sử dụng tài khoản Google Workspace (@hnm.vn)
        </div>

        {/* Footer */}
        <div
          style={{
            marginTop: 40,
            textAlign: 'center',
            fontFamily: 'var(--font-body)',
            fontSize: 11,
            color: 'var(--on-surface-muted)',
          }}
        >
          © 2026 Hanoimilk · Supply Chain Digital Foundation v1.0
        </div>
      </div>
    </div>
  );
}
