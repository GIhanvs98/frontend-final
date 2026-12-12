import { Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  template: `
    <div class="toast-stack">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast-item" [class]="toast.type">
          <span class="toast-text">{{ toast.text }}</span>
          <button (click)="toastService.dismiss(toast.id)" class="toast-close" aria-label="Close">×</button>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-stack {
      position: fixed;
      bottom: 1.25rem;
      right: 1.25rem;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      max-width: 360px;
    }
    .toast-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      padding: 0.75rem 1rem;
      border-radius: 10px;
      font-size: 0.85rem;
      font-weight: 500;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.12);
      border: 1px solid #e4e4e7;
      background: #ffffff;
      color: #18181b;
    }
    .toast-item.success { border-left: 4px solid #16a34a; }
    .toast-item.error { border-left: 4px solid #dc2626; }
    .toast-item.warning { border-left: 4px solid #d97706; }
    .toast-item.info { border-left: 4px solid #2563eb; }
    .toast-close {
      background: none;
      border: none;
      font-size: 1.1rem;
      cursor: pointer;
      color: #71717a;
      line-height: 1;
    }
  `]
})
export class ToastContainerComponent {
  public readonly toastService = inject(ToastService);
}
