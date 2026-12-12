import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { AiService } from '../../core/services/ai.service';
import { ToolCallLog } from '../../core/models/ai.model';
import { ToastService } from '../../core/services/toast.service';

interface ToolRegistryItem {
  name: string;
  category: string;
  description: string;
  requiresApproval: boolean;
  enabled: boolean;
}

@Component({
  selector: 'app-agent-tools',
  standalone: true,
  imports: [DatePipe],
  template: `
    <div class="page-shell">
      <div class="page-header">
        <div>
          <h1>Agentic Workflows & Tool Registry</h1>
          <p class="subtitle">Bounded 3-tool registry with approval-gated execution and audit logging.</p>
        </div>
      </div>

      <!-- Tool Registry Cards -->
      <div class="tools-grid">
        @for (tool of registry(); track tool.name) {
          <div class="tool-card">
            <div class="tool-top">
              <span class="tool-name">{{ tool.name }}</span>
              <button (click)="toggleTool(tool)" class="status-toggle" [class.enabled]="tool.enabled">
                {{ tool.enabled ? 'Enabled' : 'Disabled' }}
              </button>
            </div>
            <p class="tool-desc">{{ tool.description }}</p>
            <div class="tool-meta">
              <span>Category: <strong>{{ tool.category }}</strong></span>
              <span>Approval: <strong>{{ tool.requiresApproval ? 'Required' : 'Auto' }}</strong></span>
            </div>
          </div>
        }
      </div>

      <!-- Live Execution Audit Log -->
      <div class="card">
        <div class="card-header">
          <h3>Recent Tool Executions ({{ logs().length }})</h3>
          <button (click)="loadLogs()" class="btn-sm">Refresh</button>
        </div>
        <table class="data-table">
          <thead>
            <tr>
              <th>Tool Name</th>
              <th>Arguments</th>
              <th>Result Summary</th>
              <th>Status</th>
              <th>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            @for (log of logs(); track log.id) {
              <tr>
                <td><span class="tool-badge">{{ log.toolName }}</span></td>
                <td class="mono">{{ log.arguments }}</td>
                <td>{{ log.resultSummary }}</td>
                <td><span class="status-pill">{{ log.resultStatus }}</span></td>
                <td>{{ log.createdAt | date:'short' }}</td>
              </tr>
            }
            @if (logs().length === 0) {
              <tr>
                <td colspan="5" class="empty-cell">No tool executions recorded yet. Try running an agentic prompt in AI Assistant.</td>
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
    .tools-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-bottom: 1.5rem; }
    .tool-card { background: #fff; border: 1px solid #e4e4e7; border-radius: 12px; padding: 1.15rem; display: flex; flex-direction: column; gap: 0.65rem; }
    .tool-top { display: flex; justify-content: space-between; align-items: center; }
    .tool-name { font-weight: 700; font-size: 0.95rem; color: #18181b; }
    .status-toggle { padding: 0.22rem 0.65rem; border-radius: 9999px; border: 1px solid #d4d4d8; background: #f4f4f5; font-size: 0.75rem; font-weight: 600; cursor: pointer; }
    .status-toggle.enabled { background: #dcfce7; color: #166534; border-color: #bbf7d0; }
    .tool-desc { margin: 0; font-size: 0.85rem; color: #52525b; line-height: 1.4; }
    .tool-meta { display: flex; justify-content: space-between; font-size: 0.78rem; color: #71717a; border-top: 1px solid #f4f4f5; padding-top: 0.6rem; }
    .card { background: #fff; border: 1px solid #e4e4e7; border-radius: 12px; overflow: hidden; }
    .card-header { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.25rem; border-bottom: 1px solid #e4e4e7; }
    .card-header h3 { margin: 0; font-size: 1rem; font-weight: 600; }
    .btn-sm { padding: 0.35rem 0.75rem; border: 1px solid #d4d4d8; background: #fff; border-radius: 6px; font-size: 0.8rem; cursor: pointer; }
    .data-table { width: 100%; border-collapse: collapse; font-size: 0.85rem; }
    .data-table th { text-align: left; padding: 0.75rem 1rem; background: #fafafa; border-bottom: 1px solid #e4e4e7; color: #52525b; }
    .data-table td { padding: 0.8rem 1rem; border-bottom: 1px solid #f4f4f5; }
    .mono { font-family: monospace; font-size: 0.78rem; color: #52525b; }
    .tool-badge { background: #eff6ff; color: #1d4ed8; padding: 0.2rem 0.55rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 600; }
    .status-pill { background: #dcfce7; color: #166534; padding: 0.15rem 0.5rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 600; }
    .empty-cell { text-align: center; color: #71717a; padding: 2rem; }
    @media (max-width: 900px) { .tools-grid { grid-template-columns: 1fr; } }
  `]
})
export class AgentToolsComponent implements OnInit {
  private readonly aiService = inject(AiService);
  private readonly toast = inject(ToastService);

  public readonly logs = signal<ToolCallLog[]>([]);
  public readonly registry = signal<ToolRegistryItem[]>([
    { name: 'createTicket', category: 'Ticketing', description: 'Creates a support ticket with title, description, and priority in the sandboxed ticketing store.', requiresApproval: true, enabled: true },
    { name: 'createSummaryEmail', category: 'Communication', description: 'Drafts and queues a grounded summary email to the designated recipient.', requiresApproval: true, enabled: true },
    { name: 'queryDatabaseStats', category: 'Analytics (Read-Only)', description: 'Executes a restricted read-only query for indexed chunks, tickets, and email counts.', requiresApproval: false, enabled: true }
  ]);

  public ngOnInit(): void {
    this.loadLogs();
  }

  public loadLogs(): void {
    this.aiService.getToolLogs().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          this.logs.set(res.data);
        }
      }
    });
  }

  public toggleTool(tool: ToolRegistryItem): void {
    this.registry.update((list) => list.map((t) => t.name === tool.name ? { ...t, enabled: !t.enabled } : t));
    this.toast.success(`${tool.name} ${tool.enabled ? 'disabled' : 'enabled'}.`);
  }
}
