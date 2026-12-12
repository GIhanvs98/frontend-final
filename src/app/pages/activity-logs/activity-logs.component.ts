import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DocumentService } from '../../core/services/document.service';
import { AiService } from '../../core/services/ai.service';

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
export class ActivityLogsComponent implements OnInit {
  private readonly documentService = inject(DocumentService);
  private readonly aiService = inject(AiService);
  public search = '';
  public readonly logs = signal<ActivityLogEntry[]>([]);

  public ngOnInit(): void {
    this.documentService.getDocuments().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          const docs = Array.isArray(res.data) ? res.data : (res.data as any).content || [];
          const docLogs: ActivityLogEntry[] = docs.map((d: any) => ({
            id: `doc-${d.id}`,
            user: d.uploadedBy || 'user',
            type: 'DOCUMENT',
            description: `Uploaded ${d.title} (${d.chunkCount || 0} chunks)`,
            timestamp: new Date(d.createdAt).toLocaleString(),
            status: 'SUCCESS'
          }));
          this.logs.update((prev) => [...docLogs, ...prev]);
        }
      }
    });

    this.aiService.getToolLogs().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          const toolLogs: ActivityLogEntry[] = res.data.map((t) => ({
            id: `tool-${t.id}`,
            user: 'assistant',
            type: 'TOOL',
            description: `${t.toolName}: ${t.resultSummary}`,
            timestamp: new Date(t.createdAt).toLocaleString(),
            status: 'SUCCESS'
          }));
          this.logs.update((prev) => [...toolLogs, ...prev]);
        }
      }
    });
  }

  public readonly filtered = computed(() => {
    const q = this.search.toLowerCase();
    return this.logs().filter((l) => !q || l.user.toLowerCase().includes(q) || l.description.toLowerCase().includes(q));
  });
}
