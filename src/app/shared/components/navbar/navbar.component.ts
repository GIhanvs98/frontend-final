import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="workspace-nav">
      <!-- Top Brand & Status Row -->
      <div class="nav-top-row">
        <a routerLink="/dashboard" class="brand-link">
          <div class="brand-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2a4 4 0 0 0-4 4v2H6a2 2 0 0 0-2 2v2a4 4 0 0 0 4 4h1v4h6v-4h1a4 4 0 0 0 4-4v-2a2 2 0 0 0-2-2h-2V6a4 4 0 0 0-4-4z"/>
            </svg>
          </div>
          <div class="brand-text">
            <span class="brand-title">KNOWLEDGE AI</span>
            <span class="brand-subtitle">Enterprise Knowledge Assistant</span>
          </div>
        </a>

        <div class="nav-right">
          <span class="demo-pill">Demo</span>
          @if (authService.isAuthenticated()) {
            <span class="user-badge">{{ authService.username() }}</span>
            <button (click)="logout()" class="btn-logout" title="Sign Out">Logout</button>
          } @else {
            <a routerLink="/login" class="btn-login">Sign In</a>
          }
        </div>
      </div>

      @if (authService.isAuthenticated()) {
        <!-- Workspace Selector Row -->
        <div class="workspace-selector-row">
          <span class="selector-label">Workspace</span>
          <div class="selector-pill">
            <span>{{ authService.role() === 'ROLE_ADMIN' ? 'Admin' : 'Employee' }}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="6 9 12 15 18 9"/>
            </svg>
          </div>
        </div>

        <!-- WORKSPACE 3x2 Pill Tabs -->
        <div class="workspace-tabs-section">
          <div class="tabs-heading">WORKSPACE</div>
          <nav class="tabs-grid">
            <a routerLink="/dashboard" routerLinkActive="active" class="tab-pill">Overview</a>
            <a routerLink="/chat" routerLinkActive="active" class="tab-pill">Chat</a>
            <a routerLink="/chat" class="tab-pill">Conversations</a>
            <a routerLink="/documents" routerLinkActive="active" class="tab-pill">Documents</a>
            <a routerLink="/documents" class="tab-pill">Ingestion</a>
            <a routerLink="/chat" class="tab-pill">Actions</a>
          </nav>
        </div>
      }
    </header>
  `,
  styles: [`
    .workspace-nav {
      background: #0b1120;
      color: #f8fafc;
      padding: 1rem 1.5rem 1.25rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }

    .nav-top-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 0.9rem;
    }

    .brand-link {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      text-decoration: none;
      color: #ffffff;
    }

    .brand-icon {
      width: 38px;
      height: 38px;
      border-radius: 10px;
      background: #2563eb;
      display: flex;
      align-items: center;
      justify-content: center;
      color: #ffffff;
    }

    .brand-text {
      display: flex;
      flex-direction: column;
    }

    .brand-title {
      font-size: 0.95rem;
      font-weight: 700;
      letter-spacing: 0.03em;
    }

    .brand-subtitle {
      font-size: 0.75rem;
      color: #94a3b8;
    }

    .nav-right {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .demo-pill {
      background: rgba(16, 185, 129, 0.15);
      color: #34d399;
      border: 1px solid rgba(16, 185, 129, 0.35);
      font-size: 0.75rem;
      font-weight: 600;
      padding: 0.2rem 0.65rem;
      border-radius: 9999px;
    }

    .user-badge {
      font-size: 0.8rem;
      color: #cbd5e1;
    }

    .btn-logout, .btn-login {
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.14);
      color: #e2e8f0;
      font-size: 0.78rem;
      padding: 0.3rem 0.75rem;
      border-radius: 9999px;
      cursor: pointer;
      text-decoration: none;
    }

    .btn-logout:hover, .btn-login:hover {
      background: rgba(255, 255, 255, 0.15);
    }

    .workspace-selector-row {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1rem;
    }

    .selector-label {
      font-size: 0.78rem;
      color: #94a3b8;
    }

    .selector-pill {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border: 1px solid rgba(255, 255, 255, 0.14);
      border-radius: 9999px;
      padding: 0.38rem 0.9rem;
      font-size: 0.82rem;
      color: #e2e8f0;
      background: rgba(255, 255, 255, 0.03);
    }

    .tabs-heading {
      font-size: 0.7rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      color: #94a3b8;
      margin-bottom: 0.5rem;
    }

    .tabs-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 0.45rem;
    }

    .tab-pill {
      text-align: center;
      padding: 0.48rem 0.75rem;
      border-radius: 9999px;
      font-size: 0.84rem;
      font-weight: 500;
      color: #e2e8f0;
      text-decoration: none;
      transition: all 0.15s ease;
    }

    .tab-pill:hover {
      background: rgba(255, 255, 255, 0.08);
      color: #ffffff;
    }

    .tab-pill.active {
      background: #f8fafc;
      color: #0b1120;
      font-weight: 600;
    }
  `]
})
export class NavbarComponent {
  public readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  public logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
