import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ToastService } from '../../core/services/toast.service';

interface UserRecord {
  id: string;
  username: string;
  email: string;
  role: 'ROLE_ADMIN' | 'ROLE_EMPLOYEE';
  active: boolean;
}

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page-shell">
      <div class="page-header">
        <div>
          <h1>User Management</h1>
          <p class="subtitle">Manage enterprise accounts, role assignments (ADMIN / EMPLOYEE), and access status.</p>
        </div>
        <button (click)="addUser()" class="btn-primary">+ Add User</button>
      </div>

      <div class="toolbar">
        <input type="text" [(ngModel)]="search" placeholder="Search users by name or email..." class="search-input" />
      </div>

      <div class="card">
        <table class="data-table">
          <thead>
            <tr>
              <th>Username</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (u of filtered(); track u.id) {
              <tr>
                <td class="bold">{{ u.username }}</td>
                <td>{{ u.email }}</td>
                <td>
                  <span class="role-badge" [class.admin]="u.role === 'ROLE_ADMIN'">
                    {{ u.role === 'ROLE_ADMIN' ? 'ADMIN' : 'EMPLOYEE' }}
                  </span>
                </td>
                <td>
                  <span class="status-pill" [class.active]="u.active">
                    {{ u.active ? 'Active' : 'Inactive' }}
                  </span>
                </td>
                <td class="actions-cell">
                  <button (click)="toggleRole(u)" class="btn-sm">Switch Role</button>
                  <button (click)="toggleStatus(u)" class="btn-sm" [class.danger]="u.active">
                    {{ u.active ? 'Deactivate' : 'Activate' }}
                  </button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .page-shell { padding: 1.75rem 2rem; background: #f4f4f5; min-height: calc(100vh - 64px); color: #18181b; }
    .page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1.25rem; }
    .page-header h1 { margin: 0; font-size: 1.4rem; font-weight: 700; }
    .subtitle { margin: 0.25rem 0 0; color: #71717a; font-size: 0.9rem; }
    .btn-primary { background: #2563eb; color: #fff; border: none; padding: 0.55rem 1rem; border-radius: 8px; font-size: 0.875rem; font-weight: 600; cursor: pointer; }
    .toolbar { margin-bottom: 1rem; }
    .search-input { width: 100%; max-width: 340px; padding: 0.55rem 0.85rem; border: 1px solid #d4d4d8; border-radius: 8px; background: #fff; font-size: 0.875rem; }
    .card { background: #fff; border: 1px solid #e4e4e7; border-radius: 12px; overflow: hidden; }
    .data-table { width: 100%; border-collapse: collapse; font-size: 0.875rem; }
    .data-table th { text-align: left; padding: 0.75rem 1rem; background: #fafafa; border-bottom: 1px solid #e4e4e7; color: #52525b; }
    .data-table td { padding: 0.8rem 1rem; border-bottom: 1px solid #f4f4f5; }
    .bold { font-weight: 600; }
    .role-badge { background: #f4f4f5; color: #3f3f46; padding: 0.2rem 0.55rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 600; }
    .role-badge.admin { background: #eff6ff; color: #1d4ed8; }
    .status-pill { background: #fee2e2; color: #991b1b; padding: 0.2rem 0.55rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 600; }
    .status-pill.active { background: #dcfce7; color: #166534; }
    .actions-cell { display: flex; gap: 0.4rem; }
    .btn-sm { padding: 0.3rem 0.65rem; border: 1px solid #d4d4d8; background: #fff; border-radius: 6px; font-size: 0.78rem; cursor: pointer; }
    .btn-sm.danger { color: #dc2626; border-color: #fecaca; }
  `]
})
export class UsersComponent {
  private readonly toast = inject(ToastService);
  public search = '';

  public readonly users = signal<UserRecord[]>([
    { id: '1', username: 'admin', email: 'admin@example.com', role: 'ROLE_ADMIN', active: true },
    { id: '2', username: 'gihanvs98', email: 'gihan@example.com', role: 'ROLE_ADMIN', active: true },
    { id: '3', username: 'amara.chen', email: 'amara.chen@company.com', role: 'ROLE_EMPLOYEE', active: true },
    { id: '4', username: 'diego.ruiz', email: 'diego.ruiz@company.com', role: 'ROLE_EMPLOYEE', active: true }
  ]);

  public readonly filtered = computed(() => {
    const q = this.search.toLowerCase();
    return this.users().filter((u) => !q || u.username.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
  });

  public addUser(): void {
    const email = prompt('Enter new user email:');
    if (!email || !email.includes('@')) return;
    const username = email.split('@')[0];
    this.users.update((list) => [...list, { id: String(Date.now()), username, email, role: 'ROLE_EMPLOYEE', active: true }]);
    this.toast.success(`User ${username} added.`);
  }

  public toggleRole(u: UserRecord): void {
    const nextRole = u.role === 'ROLE_ADMIN' ? 'ROLE_EMPLOYEE' : 'ROLE_ADMIN';
    this.users.update((list) => list.map((item) => item.id === u.id ? { ...item, role: nextRole } : item));
    this.toast.success(`Updated ${u.username} role to ${nextRole === 'ROLE_ADMIN' ? 'ADMIN' : 'EMPLOYEE'}.`);
  }

  public toggleStatus(u: UserRecord): void {
    if (u.active && !confirm(`Deactivate ${u.username}?`)) return;
    this.users.update((list) => list.map((item) => item.id === u.id ? { ...item, active: !item.active } : item));
    this.toast.success(`${u.username} ${u.active ? 'deactivated' : 'activated'}.`);
  }
}
