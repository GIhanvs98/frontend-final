import { Injectable, signal } from '@angular/core';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info' | 'warning';
  text: string;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  public readonly toasts = signal<ToastMessage[]>([]);

  public show(text: string, type: ToastMessage['type'] = 'info', durationMs = 3500): void {
    const id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random());
    this.toasts.update((list) => [...list, { id, type, text }]);
    setTimeout(() => this.dismiss(id), durationMs);
  }

  public success(text: string): void {
    this.show(text, 'success');
  }

  public error(text: string): void {
    this.show(text, 'error', 5000);
  }

  public dismiss(id: string): void {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }
}
