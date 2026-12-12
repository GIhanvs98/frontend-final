import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { DocumentService } from '../../core/services/document.service';
import { AiService } from '../../core/services/ai.service';

interface ActivityItem {
  id: string;
  title: string;
  timeLabel: string;
  status: 'Answered' | 'Processing' | 'Completed';
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="overview-page">
      <!-- Top Header Row -->
      <div class="overview-header">
        <div>
          <h1>Overview</h1>
          <p class="breadcrumb">Knowledge Assistant / Overview</p>
        </div>
        <span class="status-pill online">System online</span>
      </div>

      <!-- Greeting -->
      <div class="greeting-section">
        <h2>Welcome back, {{ authService.username() || 'User' }}</h2>
        <p>Your organisation's knowledge, in one place.</p>
      </div>

      <!-- 2x2 KPI Grid -->
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
            </svg>
          </div>
          <div class="kpi-value">{{ totalDocuments() }}</div>
          <div class="kpi-label">Documents indexed</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
              <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
            </svg>
          </div>
          <div class="kpi-value">{{ activeUsers() }}</div>
          <div class="kpi-label">Active users</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
          </div>
          <div class="kpi-value">{{ totalChunks() }}</div>
          <div class="kpi-label">Vector chunks ready</div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
          </div>
          <div class="kpi-value">1.8s</div>
          <div class="kpi-label">Avg. response time</div>
        </div>
      </div>

      <!-- Quick Actions (2x2 Pill Buttons) -->
      <div class="section-block">
        <h3>Quick actions</h3>
        <div class="quick-actions-grid">
          <a routerLink="/chat" class="pill-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
            <span>Ask AI</span>
          </a>

          <a routerLink="/documents" class="pill-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/>
              <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
            <span>Documents</span>
          </a>

          <a routerLink="/chat" class="pill-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <rect x="3" y="3" width="7" height="7"/>
              <rect x="14" y="14" width="7" height="7"/>
              <path d="M10 6.5h4a2 2 0 0 1 2 2V14"/>
            </svg>
            <span>Agent actions</span>
          </a>

          <a routerLink="/chat" class="pill-btn">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <circle cx="12" cy="12" r="10"/>
              <polyline points="12 6 12 12 16 14"/>
            </svg>
            <span>History</span>
          </a>
        </div>
      </div>

      <!-- Recent Activity -->
      <div class="section-block">
        <h3>Recent activity</h3>
        <div class="activity-list">
          @for (item of recentActivity(); track item.id) {
            <div class="activity-row">
              <div class="activity-left">
                <div class="activity-icon">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                    <polyline points="9 11 12 14 22 4"/>
                    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
                  </svg>
                </div>
                <div>
                  <div class="activity-title">{{ item.title }}</div>
                  <div class="activity-time">{{ item.timeLabel }}</div>
                </div>
              </div>
              <span class="activity-badge" [class]="item.status.toLowerCase()">
                {{ item.status }}
              </span>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .overview-page {
      background: #f4f4f5;
      min-height: calc(100vh - 64px);
      padding: 1.75rem 2rem;
      color: #18181b;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    .overview-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1.5rem;
    }

    .overview-header h1 {
      margin: 0;
      font-size: 1.5rem;
      font-weight: 700;
      color: #18181b;
    }

    .breadcrumb {
      margin: 0.25rem 0 0;
      font-size: 0.85rem;
      color: #71717a;
    }

    .status-pill.online {
      background: #dcfce7;
      color: #166534;
      font-size: 0.8rem;
      font-weight: 600;
      padding: 0.3rem 0.75rem;
      border-radius: 9999px;
    }

    .greeting-section {
      margin-bottom: 1.5rem;
    }

    .greeting-section h2 {
      margin: 0;
      font-size: 1.35rem;
      font-weight: 700;
      color: #18181b;
    }

    .greeting-section p {
      margin: 0.35rem 0 0;
      font-size: 0.95rem;
      color: #71717a;
    }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1rem;
      margin-bottom: 1.75rem;
    }

    .kpi-card {
      background: #fafafa;
      border: 1px solid #e4e4e7;
      border-radius: 12px;
      padding: 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .kpi-icon {
      color: #71717a;
      display: flex;
      align-items: center;
    }

    .kpi-value {
      font-size: 1.75rem;
      font-weight: 700;
      color: #18181b;
      line-height: 1.2;
    }

    .kpi-label {
      font-size: 0.875rem;
      color: #71717a;
    }

    .section-block {
      margin-bottom: 1.75rem;
    }

    .section-block h3 {
      margin: 0 0 0.85rem;
      font-size: 1.05rem;
      font-weight: 700;
      color: #18181b;
    }

    .quick-actions-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 0.75rem;
    }

    .pill-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      background: #fafafa;
      border: 1px solid #d4d4d8;
      border-radius: 9999px;
      padding: 0.65rem 1.25rem;
      color: #3f3f46;
      font-size: 0.9rem;
      font-weight: 500;
      text-decoration: none;
      transition: all 0.15s ease;
    }

    .pill-btn:hover {
      background: #ffffff;
      border-color: #a1a1aa;
      color: #18181b;
    }

    .activity-list {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .activity-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.5rem 0;
    }

    .activity-left {
      display: flex;
      align-items: center;
      gap: 0.85rem;
    }

    .activity-icon {
      color: #71717a;
      display: flex;
      align-items: center;
    }

    .activity-title {
      font-size: 0.925rem;
      font-weight: 500;
      color: #18181b;
    }

    .activity-time {
      font-size: 0.8rem;
      color: #71717a;
      margin-top: 0.1rem;
    }

    .activity-badge {
      font-size: 0.78rem;
      font-weight: 500;
      padding: 0.25rem 0.65rem;
      border-radius: 9999px;
    }

    .activity-badge.answered {
      background: #e4e4e7;
      color: #18181b;
    }

    .activity-badge.processing {
      background: #fef9c3;
      color: #854d0e;
    }

    .activity-badge.completed {
      background: #e4e4e7;
      color: #3f3f46;
    }

    @media (max-width: 768px) {
      .kpi-grid, .quick-actions-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class DashboardComponent implements OnInit {
  public readonly authService = inject(AuthService);
  private readonly documentService = inject(DocumentService);
  private readonly aiService = inject(AiService);

  public readonly totalDocuments = signal(0);
  public readonly totalChunks = signal(0);
  public readonly activeUsers = signal(1);
  public readonly recentActivity = signal<ActivityItem[]>([
    { id: '1', title: 'Enterprise Knowledge Assistant ready', timeLabel: 'Just now', status: 'Answered' }
  ]);

  public ngOnInit(): void {
    this.documentService.getDocuments().subscribe({
      next: (res) => {
        if (res.success && res.data) {
          const docs = Array.isArray(res.data) ? res.data : (res.data as any).content || [];
          this.totalDocuments.set(docs.length);
          const chunks = docs.reduce((acc: number, d: any) => acc + (d.chunkCount || 0), 0);
          this.totalChunks.set(chunks);

          const docActivities: ActivityItem[] = docs.slice(0, 3).map((d: any) => ({
            id: d.id,
            title: `${d.title} uploaded`,
            timeLabel: new Date(d.createdAt).toLocaleString(),
            status: d.status === 'INDEXED' ? 'Completed' : 'Processing'
          }));
          if (docActivities.length > 0) {
            this.recentActivity.set(docActivities);
          }
        }
      }
    });

    this.aiService.getToolLogs().subscribe({
      next: (res) => {
        if (res.success && res.data && res.data.length > 0) {
          const toolActivities: ActivityItem[] = res.data.slice(0, 3).map((t) => ({
            id: t.id,
            title: `Tool invoked: ${t.toolName}`,
            timeLabel: new Date(t.createdAt).toLocaleString(),
            status: 'Completed'
          }));
          this.recentActivity.update((prev) => [...toolActivities, ...prev].slice(0, 5));
        }
      }
    });
  }
}
