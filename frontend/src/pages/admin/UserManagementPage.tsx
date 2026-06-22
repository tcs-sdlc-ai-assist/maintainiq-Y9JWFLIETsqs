import { useState, useEffect, useCallback } from 'react';
import { DataTable } from '@/components/common/DataTable';
import { Button } from '@/components/common/Button';
import { Alert } from '@/components/common/Alert';
import { Modal } from '@/components/common/Modal';
import { FormField } from '@/components/common/FormField';
import { StatusBadge } from '@/components/common/StatusBadge';
import { LoadingSpinner } from '@/components/common/LoadingSpinner';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/common/ToastProvider';
import { useNavigate } from 'react-router-dom';
import apiClient from '@/api/client';
import type { User, UserRole } from '@/types';

// ── Helpers ─────────────────────────────────────────────────────────────────

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

// ── Form state ──────────────────────────────────────────────────────────────

interface CreateUserForm {
  username: string;
  email: string;
  password: string;
  role: UserRole | '';
}

interface FormErrors {
  username?: string;
  email?: string;
  password?: string;
  role?: string;
}

const ROLE_OPTIONS = [
  { value: 'ADMIN', label: 'Admin' },
  { value: 'DISPATCHER', label: 'Dispatcher' },
  { value: 'TECHNICIAN', label: 'Technician' },
  { value: 'REQUESTER', label: 'Requester' },
];

const enabledBadgeMap: Record<string, string> = {
  true: 'bg-success-100 text-success-800',
  false: 'bg-danger-100 text-danger-800',
};

// ── Extended user type for DataTable ────────────────────────────────────────

interface UserRow extends User {
  createdAt?: string;
  [key: string]: unknown;
}

// ── Main Page ───────────────────────────────────────────────────────────────

export default function UserManagementPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState<CreateUserForm>({
    username: '',
    email: '',
    password: '',
    role: '',
  });
  const [formErrors, setFormErrors] = useState<FormErrors>({});

  // Redirect non-admin
  useEffect(() => {
    if (user && user.role !== 'ADMIN') {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.get<User[]>('/users');
      setUsers(response.data as UserRow[]);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load users';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // ── Form handlers ───────────────────────────────────────────────────────

  const handleFieldChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFormErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validateForm = (): boolean => {
    const errors: FormErrors = {};

    if (!form.username.trim()) {
      errors.username = 'Username is required';
    } else if (form.username.trim().length < 3) {
      errors.username = 'Username must be at least 3 characters';
    }

    if (!form.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errors.email = 'Enter a valid email address';
    }

    if (!form.password) {
      errors.password = 'Password is required';
    } else if (form.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }

    if (!form.role) {
      errors.role = 'Role is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      await apiClient.post('/auth/register', {
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });
      addToast('success', `User "${form.username.trim()}" created successfully.`);
      setModalOpen(false);
      setForm({ username: '', email: '', password: '', role: '' });
      setFormErrors({});
      fetchUsers();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to create user';
      addToast('error', message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setForm({ username: '', email: '', password: '', role: '' });
    setFormErrors({});
  };

  // ── Table columns ───────────────────────────────────────────────────────

  const columns = [
    {
      key: 'username',
      label: 'Username',
      sortable: true,
      render: (row: UserRow) => (
        <span className="font-medium text-secondary-900">{row.username}</span>
      ),
    },
    {
      key: 'email',
      label: 'Email',
      sortable: true,
    },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (row: UserRow) => <StatusBadge status={row.role} />,
    },
    {
      key: 'enabled',
      label: 'Enabled',
      render: (row: UserRow) => (
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${enabledBadgeMap[String(row.enabled)] ?? 'bg-secondary-100 text-secondary-700'}`}
          role="status"
        >
          {row.enabled ? 'Active' : 'Disabled'}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Created',
      sortable: true,
      render: (row: UserRow) =>
        row.createdAt ? formatDate(row.createdAt) : '—',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">User Management</h1>
          <p className="mt-1 text-sm text-secondary-500">
            Manage system users and their roles.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <svg
            className="h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth={2}
            stroke="currentColor"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          Add User
        </Button>
      </div>

      {error && <Alert variant="error" title="Error" message={error} />}

      <DataTable<UserRow>
        columns={columns}
        data={users}
        loading={loading}
        emptyMessage="No users found."
      />

      {/* Add User Modal */}
      <Modal isOpen={modalOpen} onClose={handleCloseModal} title="Add User" size="md">
        <form onSubmit={handleSubmit} className="space-y-1">
          <FormField
            label="Username"
            name="username"
            value={form.username}
            onChange={handleFieldChange}
            error={formErrors.username}
            required
            placeholder="Enter username"
          />
          <FormField
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleFieldChange}
            error={formErrors.email}
            required
            placeholder="user@example.com"
          />
          <FormField
            label="Password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleFieldChange}
            error={formErrors.password}
            required
            placeholder="Minimum 6 characters"
          />
          <FormField
            label="Role"
            name="role"
            as="select"
            value={form.role}
            onChange={handleFieldChange}
            error={formErrors.role}
            required
            placeholder="Select a role"
            options={ROLE_OPTIONS}
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-secondary-200">
            <Button type="button" variant="outline" onClick={handleCloseModal} disabled={submitting}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting} disabled={submitting}>
              Create User
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
