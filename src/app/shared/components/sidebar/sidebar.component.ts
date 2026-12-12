import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <aside class="sidebar" [class.collapsed]="collapsed()">
      <div class="sidebar-top">
        @if (!collapsed()) {
          <span class="sidebar-workspace">Enterprise Workspace</span>
        }
        <button (click)="collapsed.set(!collapsed())" class="collapse-btn" [title]="collapsed() ? 'Expand' : 'Collapse'">
          {{ collapsed() ? '»' : '«' }}
        </button>
      </div>

      <div class="nav-section">
        @if (!collapsed()) { <div class="section-label">WORKSPACE</div> }
        <a routerLink="/dashboard" routerLinkActive="active" class="nav-link">
          <span class="nav-icon">📊</span>
          @if (!collapsed()) { <span>Overview</span> }
        </a>
        <a routerLink="/chat" routerLinkActive="active" class="nav-link">
          <span class="nav-icon">✨</span>
          @if (!collapsed()) { <span>AI Assistant</span> }
        </a>
        <a routerLink="/conversations" routerLinkActive="active" class="nav-link">
          <span class="nav-icon">💬</span>
          @if (!collapsed()) { <span>Conversations</span> }
        </a>
        <a routerLink="/documents" routerLinkActive="active" class="nav-link">
          <span class="nav-icon">📚</span>
          @if (!collapsed()) { <span>Knowledge Base</span> }
        </a>
      </div>

      @if (authService.role() === 'ROLE_ADMIN') {
        <div class="nav-section">
          @if (!collapsed()) { <div class="section-label">ADMINISTRATION</div> }
          <a routerLink="/documents" routerLinkActive="active" class="nav-link">
            <span class="nav-icon">📄</span>
            @if (!collapsed()) { <span>Documents</span> }
          </a>
          <a routerLink="/users" routerLinkActive="active" class="nav-link">
            <span class="nav-icon">👥</span>
            @if (!collapsed()) { <span>User Management</span> }
          </a>
          <a routerLink="/agent-tools" routerLinkActive="active" class="nav-link">
            <span class="nav-icon">🛠️</span>
            @if (!collapsed()) { <span>Agent Tools</span> }
          </a>
          <a routerLink="/evaluations" routerLinkActive="active" class="nav-link">
            <span class="nav-icon">📈</span>
            @if (!collapsed()) { <span>RAG Evaluation</span> }
          </a>
        </div>
      }

      <div class="nav-section">
        @if (!collapsed()) { <div class="section-label">SYSTEM</div> }
        <a routerLink="/activity-logs" routerLinkActive="active" class="nav-link">
          <span class="nav-icon">🧾</span>
          @if (!collapsed()) { <span>Activity Logs</span> }
        </a>
        <a routerLink="/settings" routerLinkActive="active" class="nav-link">
          <span class="nav-icon">⚙️</span>
          @if (!collapsed()) { <span>Settings</span> }
        </a>
      </div>
    </aside>
  `,
  styles: [`
    .sidebar {
      width: 240px;
      background: #ffffff;
      border-right: 1px solid #e4e4e7;
      min-height: calc(100vh - 64px);
      padding: 1rem 0.75rem;
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
      transition: width 0.2s ease;
    }
    .sidebar.collapsed {
      width: 68px;
      align-items: center;
    }
    .sidebar-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 0.5rem;
    }
    .sidebar-workspace {
      font-size: 0.78rem;
      font-weight: 600;
      color: #52525b;
    }
    .collapse-btn {
      background: #f4f4f5;
      border: 1px solid #e4e4e7;
      border-radius: 6px;
      width: 26px;
      height: 26px;
      cursor: pointer;
      color: #52525b;
      font-size: 0.85rem;
    }
    .nav-section {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      width: 100%;
    }
    .section-label {
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: #71717a;
      padding: 0 0.6rem 0.25rem;
    }
    .nav-link {
      display: flex;
      align-items: center;
      gap: 0.65rem;
      padding: 0.5rem 0.65rem;
      border-radius: 8px;
      text-decoration: none;
      color: #3f3f46;
      font-size: 0.875rem;
      font-weight: 500;
      transition: background 0.15s ease, color 0.15s ease;
    }
    .nav-link:hover {
      background: #f4f4f5;
      color: #18181b;
    }
    .nav-link.active {
      background: #eff6ff;
      color: #1d4ed8;
      font-weight: 600;
    }
    .nav-icon {
      font-size: 1rem;
      width: 20px;
      text-align: center;
    }
  `]
})
export class SidebarComponent {
  public readonly authService = inject(AuthService);
  public readonly collapsed = signal(false);
}
