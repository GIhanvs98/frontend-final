import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ToastService } from '../../core/services/toast.service';

interface ConversationRecord {
  id: string;
  title: string;
  user: string;
  messageCount: number;
  lastUpdated: string;
  toolsUsed: string[];
  preview: string;
}

@Component({
  selector: 'app-conversations',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="page-shell">
      <div class="page-header">
        <div>
          <h1>Conversations</h1>
          <p class="subtitle">Browse, search, rename, or revisit past RAG assistant discussions.</p>
        </div>
        <a routerLink="/chat" class="btn-primary">+ New Chat</a>
      </div>

      <div class="toolbar">
        <input type="text" [(ngModel)]="searchQuery" placeholder="Search conversations..." class="search-input" />
      </div>

      <div class="card">
        <table class="data-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>User</th>
              <th>Messages</th>
              <th>Tools Invoked</th>
              <th>Last Updated</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (conv of filtered(); track conv.id) {
              <tr>
                <td>
                  <div class="conv-title">{{ conv.title }}</div>
                  <div class="conv-preview">{{ conv.preview }}</div>
                </td>
                <td>{{ conv.user }}</td>
                <td>{{ conv.messageCount }}</td>
                <td>
                  @for (tool of conv.toolsUsed; track tool) {
                    <span class="tool-badge">{{ tool }}</span>
                  }
                  @if (conv.toolsUsed.length === 0) {
                    <span class="muted">—</span>
                  }
                </td>
                <td>{{ conv.lastUpdated }}</td>
                <td class="actions-cell">
                  <a routerLink="/chat" class="btn-sm">Open</a>
                  <button (click)="rename(conv)" class="btn-sm">Rename</button>
                  <button (click)="remove(conv)" class="btn-sm danger">Delete</button>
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
    .btn-primary { background: #2563eb; color: #fff; padding: 0.55rem 1rem; border-radius: 8px; text-decoration: none; font-size: 0.875rem; font-weight: 600; }
    .toolbar { margin-bottom: 1rem; }
    .search-input { width: 100%; max-width: 360px; padding: 0.55rem 0.85rem; border: 1px solid #d4d4d8; border-radius: 8px; background: #fff; font-size: 0.875rem; }
    .card { background: #fff; border: 1px solid #e4e4e7; border-radius: 12px; overflow: hidden; }
    .data-table { width: 100%; border-collapse: collapse; font-size: 0.875rem; }
    .data-table th { text-align: left; padding: 0.75rem 1rem; background: #fafafa; border-bottom: 1px solid #e4e4e7; color: #52525b; font-weight: 600; }
    .data-table td { padding: 0.85rem 1rem; border-bottom: 1px solid #f4f4f5; vertical-align: middle; }
    .conv-title { font-weight: 600; color: #18181b; }
    .conv-preview { font-size: 0.78rem; color: #71717a; margin-top: 0.15rem; }
    .tool-badge { background: #eff6ff; color: #1d4ed8; padding: 0.15rem 0.5rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 500; margin-right: 0.25rem; }
    .muted { color: #a1a1aa; }
    .actions-cell { display: flex; gap: 0.4rem; }
    .btn-sm { padding: 0.3rem 0.65rem; border: 1px solid #d4d4d8; background: #fff; border-radius: 6px; font-size: 0.78rem; cursor: pointer; text-decoration: none; color: #18181b; }
    .btn-sm.danger { color: #dc2626; border-color: #fecaca; }
  `]
})
export class ConversationsComponent {
  private readonly toast = inject(ToastService);
  public searchQuery = '';

  public readonly conversations = signal<ConversationRecord[]>([
    { id: 'c1', title: 'CPP401 Report Formatting Guidelines', user: 'gihanvs98', messageCount: 6, lastUpdated: '2 mins ago', toolsUsed: [], preview: '11pt Arial font, 1.5 line spacing, black comb binding...' },
    { id: 'c2', title: 'Login Issue Support Ticket', user: 'admin', messageCount: 4, lastUpdated: '41 mins ago', toolsUsed: ['createTicket'], preview: 'Created Support Ticket for login issue reported by user X.' },
    { id: 'c3', title: 'Server Maintenance Summary Email', user: 'gihanvs98', messageCount: 3, lastUpdated: '2 hours ago', toolsUsed: ['createSummaryEmail'], preview: 'Drafted summary email to project-manager@company.com.' }
  ]);

  public readonly filtered = computed(() => {
    const q = this.searchQuery.toLowerCase();
    return this.conversations().filter((c) => !q || c.title.toLowerCase().includes(q) || c.preview.toLowerCase().includes(q));
  });

  public rename(conv: ConversationRecord): void {
    const next = prompt('Rename conversation:', conv.title);
    if (next && next.trim()) {
      this.conversations.update((list) => list.map((c) => c.id === conv.id ? { ...c, title: next.trim() } : c));
      this.toast.success('Conversation renamed.');
    }
  }

  public remove(conv: ConversationRecord): void {
    if (confirm(`Delete "${conv.title}"?`)) {
      this.conversations.update((list) => list.filter((c) => c.id !== conv.id));
      this.toast.success('Conversation deleted.');
    }
  }
}
