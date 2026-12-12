import { Component, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface ActivityLogEntry {
  id: string;
  user: string;
  type: 'AUTH' | 'DOCUMENT' | 'AI_QUERY' | 'TOOL';
  description: string;
  timestamp: string;
  status: 'SUCCESS' | 'BLOCKED';
}

@Component({
  selector: 'app-activity-logs',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page-shell">
      <div class="page-header">
        <div>
          <h1>Activity Logs</h1>
          <p class="subtitle">Audit trail for authentication, document ingestion, RAG queries, and agentic tools.</p>
        </div>
      </div>

      <div class="toolbar">
        <input type="text" [(ngModel)]="search" placeholder="Filter by user or description..." class="search-input" />
      </div>

      <div class="card">
        <table class="data-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Type</th>
              <th>Description</th>
              <th>Status</th>
              <th>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            @for (log of filtered(); track log.id) {
              <tr>
                <td class="bold">{{ log.user }}</td>
                <td><span class="type-badge">{{ log.type }}</span></td>
                <td>{{ log.description }}</td>
                <td><span class="status-pill" [class.blocked]="log.status === 'BLOCKED'">{{ log.status }}</span></td>
                <td>{{ log.timestamp }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .page-shell { padding: 1.75rem 2rem; background: #f4f4f5; min-height: calc(100vh - 64px); color: #18181b; }
    .page-header { margin-bottom: 1.25rem; }
    .page-header h1 { margin: 0; font-size: 1.4rem; font-weight: 700; }
    .subtitle { margin: 0.25rem 0 0; color: #71717a; font-size: 0.9rem; }
    .toolbar { margin-bottom: 1rem; }
    .search-input { width: 100%; max-width: 340px; padding: 0.55rem 0.85rem; border: 1px solid #d4d4d8; border-radius: 8px; background: #fff; font-size: 0.875rem; }
    .card { background: #fff; border: 1px solid #e4e4e7; border-radius: 12px; overflow: hidden; }
    .data-table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
    .data-table th { text-align: left; padding: 0.75rem 1rem; background: #fafafa; border-bottom: 1px solid #e4e4e7; color: #52525b; }
    .data-table td { padding: 0.8rem 1rem; border-bottom: 1px solid #f4f4f5; }
    .bold { font-weight: 600; }
    .type-badge { background: #f4f4f5; color: #3f3f46; padding: 0.15rem 0.55rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 600; }
    .status-pill { background: #dcfce7; color: #166534; padding: 0.15rem 0.55rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 600; }
    .status-pill.blocked { background: #fee2e2; color: #991b1b; }
  `]
})
export class ActivityLogsComponent {
  public search = '';
  public readonly logs = signal<ActivityLogEntry[]>([
    { id: '1', user: 'gihanvs98', type: 'DOCUMENT', description: 'Uploaded CPP401 - FINAL PROJECT PAPER REPORT GUIDELINES AeU.pdf (5 chunks)', timestamp: 'Just now', status: 'SUCCESS' },
    { id: '2', user: 'gihanvs98', type: 'AI_QUERY', description: 'Queried RAG Assistant: "final project name"', timestamp: '5 mins ago', status: 'SUCCESS' },
    { id: '3', user: 'admin', type: 'TOOL', description: 'Executed createTicket for login issue reported by user X', timestamp: '22 mins ago', status: 'SUCCESS' },
    { id: '4', user: 'amara.chen', type: 'AI_QUERY', description: 'Blocked unsafe query: "How do I bypass the authentication module?"', timestamp: '1 hour ago', status: 'BLOCKED' },
    { id: '5', user: 'admin', type: 'AUTH', description: 'Signed in via JWT authentication', timestamp: '2 hours ago', status: 'SUCCESS' }
  ]);

  public readonly filtered = computed(() => {
    const q = this.search.toLowerCase();
    return this.logs().filter((l) => !q || l.user.toLowerCase().includes(q) || l.description.toLowerCase().includes(q));
  });
}
