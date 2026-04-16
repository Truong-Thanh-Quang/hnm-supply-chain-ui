import { useNavigate } from 'react-router-dom';
import { ShieldAlert, Search, AlertTriangle } from 'lucide-react';
import { ROUTES } from '@/lib/routes';

const PAGE_BG = `radial-gradient(ellipse at 20% 50%, rgba(0,74,198,0.06) 0%, transparent 50%), radial-gradient(ellipse at 80% 20%, rgba(0,74,198,0.04) 0%, transparent 50%), var(--surface)`;

function ErrorCard({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        minHeight: '100vh',
        background: PAGE_BG,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 480,
          background: 'var(--surface-container-lowest)',
          borderRadius: 12,
          padding: 40,
          boxShadow: 'var(--shadow-cloud-lg)',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 0,
        }}
      >
        {children}
      </div>
    </div>
  );
}

export function ForbiddenPage() {
  const navigate = useNavigate();
  return (
    <ErrorCard>
      <ShieldAlert
        size={48}
        style={{ color: 'var(--error)', marginBottom: 20 }}
      />
      <h1
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 28,
          fontWeight: 700,
          color: 'var(--on-surface)',
          margin: '0 0 12px 0',
        }}
      >
        Không có quyền truy cập
      </h1>
      <p
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: 14,
          color: 'var(--on-surface-muted)',
          lineHeight: 1.6,
          margin: '0 0 32px 0',
        }}
      >
        Tài khoản của bạn không được phép xem trang này.
      </p>
      <button
        onClick={() => navigate(ROUTES.home)}
        style={{
          background: 'linear-gradient(135deg, var(--primary), var(--primary-container))',
          color: 'var(--on-primary)',
          border: 'none',
          borderRadius: 8,
          padding: '10px 24px',
          fontFamily: 'var(--font-body)',
          fontSize: 14,
          fontWeight: 500,
          cursor: 'pointer',
        }}
      >
        Về trang chủ
      </button>
    </ErrorCard>
  );
}

export function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <ErrorCard>
      <Search
        size={48}
        style={{ color: 'var(--on-surface-muted)', marginBottom: 20 }}
      />
      <h1
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 28,
          fontWeight: 700,
          color: 'var(--on-surface)',
          margin: '0 0 12px 0',
        }}
      >
        Không tìm thấy trang
      </h1>
      <p
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: 14,
          color: 'var(--on-surface-muted)',
          lineHeight: 1.6,
          margin: '0 0 32px 0',
        }}
      >
        Trang bạn tìm không tồn tại hoặc đã bị di chuyển.
      </p>
      <button
        onClick={() => navigate(ROUTES.home)}
        style={{
          background: 'linear-gradient(135deg, var(--primary), var(--primary-container))',
          color: 'var(--on-primary)',
          border: 'none',
          borderRadius: 8,
          padding: '10px 24px',
          fontFamily: 'var(--font-body)',
          fontSize: 14,
          fontWeight: 500,
          cursor: 'pointer',
        }}
      >
        Về trang chủ
      </button>
    </ErrorCard>
  );
}

export function ServerErrorPage() {
  const navigate = useNavigate();
  return (
    <ErrorCard>
      <AlertTriangle
        size={48}
        style={{ color: 'var(--error)', marginBottom: 20 }}
      />
      <h1
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 28,
          fontWeight: 700,
          color: 'var(--on-surface)',
          margin: '0 0 12px 0',
        }}
      >
        Lỗi hệ thống
      </h1>
      <p
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: 14,
          color: 'var(--on-surface-muted)',
          lineHeight: 1.6,
          margin: '0 0 32px 0',
        }}
      >
        Đã xảy ra lỗi. Vui lòng thử lại sau hoặc liên hệ IT Admin.
      </p>
      <div style={{ display: 'flex', gap: 12 }}>
        <button
          onClick={() => window.location.reload()}
          style={{
            background: 'linear-gradient(135deg, var(--primary), var(--primary-container))',
            color: 'var(--on-primary)',
            border: 'none',
            borderRadius: 8,
            padding: '10px 24px',
            fontFamily: 'var(--font-body)',
            fontSize: 14,
            fontWeight: 500,
            cursor: 'pointer',
          }}
        >
          Thử lại
        </button>
        <button
          onClick={() => navigate(ROUTES.home)}
          style={{
            background: 'var(--secondary-container)',
            color: 'var(--on-secondary-container)',
            border: 'none',
            borderRadius: 8,
            padding: '10px 24px',
            fontFamily: 'var(--font-body)',
            fontSize: 14,
            fontWeight: 500,
            cursor: 'pointer',
          }}
        >
          Về trang chủ
        </button>
      </div>
    </ErrorCard>
  );
}
