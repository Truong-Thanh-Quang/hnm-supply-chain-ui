import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Breadcrumb, type BreadcrumbItem } from '@/components/shared/Breadcrumb';
import { PageHeader } from '@/components/shared/PageHeader';
import { FormSection } from '@/components/shared/FormSection';
import { UnderlineInput } from '@/components/shared/UnderlineInput';
import { ConfirmDialog } from '@/components/shared/ConfirmDialog';
import { StateDisplay } from '@/components/shared/StateDisplay';
import { Button } from '@/components/ui/Button';
import { Switch } from '@/components/ui/Switch';
import { useToast } from '@/components/shared/ToastStack';
import { useSupplier } from '@/hooks/useSuppliers';
import { ROUTES } from '@/lib/routes';
import type { EntityStatus, SupplierDto } from '@/types/batch1';

type Mode = 'create' | 'edit';

interface FormState {
  supplier_code: string;
  supplier_name: string;
  contact_person: string;
  phone: string;
  email: string;
  tax_code: string;
  note: string;
  status: EntityStatus;
}

const EMPTY_FORM: FormState = {
  supplier_code: '',
  supplier_name: '',
  contact_person: '',
  phone: '',
  email: '',
  tax_code: '',
  note: '',
  status: 'Active',
};

function toForm(s: SupplierDto): FormState {
  return {
    supplier_code: s.supplier_code,
    supplier_name: s.supplier_name,
    contact_person: s.contact_person ?? '',
    phone: s.phone ?? '',
    email: s.email ?? '',
    tax_code: s.tax_code ?? '',
    note: s.note ?? '',
    status: s.status,
  };
}

export interface SupplierCreateEditPageProps {
  mode: Mode;
}

export function SupplierCreateEditPage({ mode }: SupplierCreateEditPageProps) {
  const navigate = useNavigate();
  const { push } = useToast();
  const { code } = useParams<{ code: string }>();
  const { data, isLoading, isError } = useSupplier(mode === 'edit' ? code : undefined);

  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [initialForm, setInitialForm] = useState<FormState>(EMPTY_FORM);
  const [cancelConfirm, setCancelConfirm] = useState(false);

  useEffect(() => {
    if (mode === 'edit' && data) {
      const f = toForm(data);
      setForm(f);
      setInitialForm(f);
    }
  }, [mode, data]);

  const dirty = useMemo(() => JSON.stringify(form) !== JSON.stringify(initialForm), [form, initialForm]);

  const breadcrumbs: BreadcrumbItem[] = [
    { label: 'Trang chủ', href: '/' },
    { label: 'Nhà cung cấp', href: ROUTES.suppliers },
    ...(mode === 'create'
      ? [{ label: 'Tạo mới' }]
      : [
          { label: data?.supplier_name ?? code ?? '', href: ROUTES.supplierDetail.replace(':code', code!) },
          { label: 'Sửa' },
        ]),
  ];

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const handleCancel = () => {
    if (dirty) {
      setCancelConfirm(true);
    } else {
      navigate(ROUTES.suppliers);
    }
  };

  const handleSave = () => {
    if (!form.supplier_code.trim() || !form.supplier_name.trim()) {
      push({
        variant: 'error',
        title: 'Thiếu trường bắt buộc',
        description: 'Vui lòng điền Mã NCC và Tên NCC.',
      });
      return;
    }
    push({ variant: 'success', title: 'Lưu thành công' });
    navigate(ROUTES.supplierDetail.replace(':code', form.supplier_code));
  };

  if (mode === 'edit' && isLoading) return <StateDisplay kind="loading" />;
  if (mode === 'edit' && (isError || !data)) return <StateDisplay kind="error" />;

  return (
    <div className="flex flex-col gap-4">
      <Breadcrumb items={breadcrumbs} />
      <PageHeader title={mode === 'create' ? 'Tạo nhà cung cấp' : 'Sửa nhà cung cấp'} />

      <FormSection>
        <div className="grid grid-cols-2 gap-6">
          <div className="flex flex-col gap-4">
            <UnderlineInput
              label="Mã NCC"
              required
              value={form.supplier_code}
              onChange={(e) => set('supplier_code', e.target.value.toUpperCase())}
              placeholder="VD: NCC06"
              disabled={mode === 'edit'}
            />
            <UnderlineInput
              label="Tên NCC"
              required
              value={form.supplier_name}
              onChange={(e) => set('supplier_name', e.target.value)}
              placeholder="VD: Công ty ABC"
            />
            <UnderlineInput
              label="Người liên hệ"
              value={form.contact_person}
              onChange={(e) => set('contact_person', e.target.value)}
            />
            <UnderlineInput
              label="Số điện thoại"
              value={form.phone}
              onChange={(e) => set('phone', e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-4">
            <UnderlineInput
              label="Email"
              type="email"
              value={form.email}
              onChange={(e) => set('email', e.target.value)}
              placeholder="VD: contact@abc.vn"
            />
            <UnderlineInput
              label="Mã số thuế"
              value={form.tax_code}
              onChange={(e) => set('tax_code', e.target.value)}
            />
            <div className="flex flex-col gap-1.5">
              <label
                className="text-base font-medium"
                style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}
              >
                Ghi chú
              </label>
              <textarea
                rows={3}
                value={form.note}
                onChange={(e) => set('note', e.target.value)}
                className="w-full px-3 py-2 text-sm outline-none"
                style={{
                  background: 'var(--surface-container-highest)',
                  color: 'var(--on-surface)',
                  border: 'none',
                  borderBottom: '1px solid var(--outline-variant)',
                  borderRadius: '8px 8px 0 0',
                  fontFamily: 'var(--font-body)',
                  lineHeight: 1.6,
                  resize: 'vertical',
                }}
                onFocus={(e) => {
                  e.currentTarget.style.borderBottomColor = 'var(--primary)';
                  e.currentTarget.style.borderBottomWidth = '2px';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.borderBottomColor = 'var(--outline-variant)';
                  e.currentTarget.style.borderBottomWidth = '1px';
                }}
              />
            </div>
            {mode === 'edit' && (
              <div className="flex items-center justify-between py-1">
                <span
                  className="text-base font-medium"
                  style={{ color: 'var(--on-surface)', fontFamily: 'var(--font-body)' }}
                >
                  Trạng thái
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-sm" style={{ color: 'var(--on-surface-muted)' }}>
                    {form.status === 'Active' ? 'Hoạt động' : 'Ngừng HĐ'}
                  </span>
                  <Switch
                    checked={form.status === 'Active'}
                    onCheckedChange={(next) => set('status', next ? 'Active' : 'Inactive')}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </FormSection>

      <div
        className="sticky bottom-0 flex justify-end gap-2 py-3"
        style={{
          background: 'var(--surface-container-lowest)',
          marginLeft: 'calc(var(--content-padding-x) * -1)',
          marginRight: 'calc(var(--content-padding-x) * -1)',
          paddingLeft: 'var(--content-padding-x)',
          paddingRight: 'var(--content-padding-x)',
          boxShadow: 'var(--shadow-cloud-sm)',
        }}
      >
        <Button variant="secondary" onClick={handleCancel}>
          Huỷ
        </Button>
        <Button variant="primary" onClick={handleSave}>
          Lưu
        </Button>
      </div>

      {cancelConfirm && (
        <ConfirmDialog
          open
          variant="simple"
          onClose={() => setCancelConfirm(false)}
          onConfirm={() => navigate(ROUTES.suppliers)}
          title="Xác nhận huỷ"
          description="Bạn có thay đổi chưa lưu. Thoát?"
          confirmLabel="Thoát"
          cancelLabel="Ở lại"
        />
      )}
    </div>
  );
}
