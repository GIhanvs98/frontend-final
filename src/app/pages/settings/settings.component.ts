import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page-shell">
      <div class="page-header">
        <div>
          <h1>Settings</h1>
          <p class="subtitle">Profile, AI assistant preferences, and document ingestion configuration.</p>
        </div>
      </div>

      <div class="settings-grid">
        <div class="card">
          <h3>User Profile</h3>
          <div class="field"><label>Username</label><input type="text" [value]="authService.username()" disabled /></div>
          <div class="field"><label>Role</label><input type="text" [value]="authService.role()" disabled /></div>
        </div>

        <div class="card">
          <h3>AI Assistant Preferences</h3>
          <div class="field"><label>LLM Synthesis Model</label><input type="text" value="gemini-3.5-flash-lite" disabled /></div>
          <div class="field"><label>Embedding Model</label><input type="text" value="local-dense (128-dim)" disabled /></div>
          <div class="field"><label>Default Top-K</label><input type="number" [(ngModel)]="topK" /></div>
          <button (click)="save()" class="btn-primary">Save Preferences</button>
        </div>

        @if (authService.role() === 'ROLE_ADMIN') {
          <div class="card">
            <h3>Document Processing (Admin)</h3>
            <div class="field"><label>Supported Formats</label><input type="text" value="PDF, TXT, MD, CSV, DOCX" disabled /></div>
            <div class="field"><label>Max Upload Size</label><input type="text" value="25 MB" disabled /></div>
            <div class="field"><label>Chunk Size / Overlap</label><input type="text" value="500 chars / 50 chars" disabled /></div>
          </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .page-shell { padding: 1.75rem 2rem; background: #f4f4f5; min-height: calc(100vh - 64px); color: #18181b; }
    .page-header { margin-bottom: 1.25rem; }
    .page-header h1 { margin: 0; font-size: 1.4rem; font-weight: 700; }
    .subtitle { margin: 0.25rem 0 0; color: #71717a; font-size: 0.9rem; }
    .settings-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1rem; }
    .card { background: #fff; border: 1px solid #e4e4e7; border-radius: 12px; padding: 1.25rem; display: flex; flex-direction: column; gap: 0.85rem; }
    .card h3 { margin: 0; font-size: 1rem; font-weight: 600; }
    .field { display: flex; flex-direction: column; gap: 0.3rem; }
    .field label { font-size: 0.8rem; font-weight: 500; color: #52525b; }
    .field input { padding: 0.5rem 0.75rem; border: 1px solid #d4d4d8; border-radius: 8px; font-size: 0.875rem; background: #fafafa; color: #18181b; }
    .btn-primary { align-self: flex-start; background: #2563eb; color: #fff; border: none; padding: 0.5rem 1rem; border-radius: 8px; font-size: 0.85rem; font-weight: 600; cursor: pointer; }
  `]
})
export class SettingsComponent {
  public readonly authService = inject(AuthService);
  private readonly toast = inject(ToastService);
  public topK = 5;

  public save(): void {
    this.toast.success('AI preferences saved.');
  }
}
