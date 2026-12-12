import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { AiService } from '../../core/services/ai.service';
import { ChatMessage } from '../../core/models/ai.model';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [FormsModule, DatePipe],
  template: `
    <div class="chat-page">
      <!-- Top Header -->
      <div class="chat-header">
        <div>
          <h1>Chat</h1>
          <p class="breadcrumb">Knowledge Assistant / Chat</p>
        </div>
        <span class="status-pill online">System online</span>
      </div>

      <!-- Conversation Bar -->
      <div class="conv-bar">
        <h2>New conversation</h2>
        <button (click)="clearChat()" class="clear-btn">Clear chat</button>
      </div>

      <!-- Welcome Card -->
      <div class="welcome-card">
        <div class="welcome-top">
          <div class="welcome-title">
            <span class="sparkle">✨</span>
            <span>AI Knowledge Assistant</span>
          </div>
          <span class="status-pill online">RAG enabled</span>
        </div>
        <p class="welcome-desc">
          Hello! I can answer questions using your organisation's uploaded PDF and TXT documents. I can also help with registered actions.
        </p>
      </div>

      <!-- Suggested Questions (shown when no user messages yet) -->
      @if (messages().length === 0) {
        <div class="suggested-section">
          <h3>Suggested questions</h3>
          <div class="suggested-list">
            <button (click)="usePrompt('What is our refund policy?')" class="suggested-pill">
              What is our refund policy?
            </button>
            <button (click)="usePrompt('Summarise the onboarding handbook.')" class="suggested-pill">
              Summarise the onboarding handbook.
            </button>
            <button (click)="usePrompt('What are our API rate limits?')" class="suggested-pill">
              What are our API rate limits?
            </button>
            <button (click)="usePrompt('What is the capital of France?')" class="suggested-pill">
              What is the capital of France?
            </button>
          </div>
        </div>
      }

      <!-- Messages Thread -->
      @if (messages().length > 0) {
        <div class="messages-thread">
          @for (msg of messages(); track msg.id) {
            <div class="msg-row" [class.user]="msg.sender === 'user'">
              <div class="msg-bubble" [class.user]="msg.sender === 'user'">
                <div class="msg-meta">
                  <span class="msg-sender">{{ msg.sender === 'user' ? 'You' : 'AI Knowledge Assistant' }}</span>
                  <span class="msg-time">{{ msg.timestamp | date:'shortTime' }}</span>
                </div>

                @if (msg.loading) {
                  <div class="typing">Thinking...</div>
                } @else {
                  <div class="msg-content">{{ msg.content }}</div>

                  @if (showCitations && msg.citations && msg.citations.length > 0) {
                    <div class="citations-box">
                      <div class="citations-title">Source References ({{ msg.citations.length }})</div>
                      @for (c of msg.citations; track c.chunkId) {
                        <div class="citation-item">
                          <div class="citation-head">
                            <strong>{{ c.documentTitle }}</strong>
                            <span>Chunk #{{ c.chunkIndex + 1 }} • {{ (c.similarityScore * 100).toFixed(1) }}%</span>
                          </div>
                          <div class="citation-excerpt">"{{ c.excerpt || c.content }}"</div>
                        </div>
                      }
                    </div>
                  }
                }
              </div>
            </div>
          }
        </div>
      }

      <!-- Composer -->
      <div class="composer-card">
        <textarea
          [(ngModel)]="userInput"
          (keydown.enter)="onEnter($event)"
          placeholder="Ask anything about your organisation's documents..."
          rows="3"
          [disabled]="isSending()"
        ></textarea>
        <div class="composer-footer">
          <span class="stream-hint">Responses will be streamed by the backend.</span>
          <button (click)="sendMessage()" [disabled]="!userInput.trim() || isSending()" class="send-btn">
            <span>{{ isSending() ? 'Sending...' : 'Send' }}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="22" y1="2" x2="11" y2="13"/>
              <polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          </button>
        </div>
      </div>

      <!-- Display Preference -->
      <label class="pref-row">
        <input type="checkbox" [(ngModel)]="showCitations" />
        <span>Show source references (display preference)</span>
      </label>
    </div>
  `,
  styles: [`
    .chat-page {
      background: #f4f4f5;
      min-height: calc(100vh - 64px);
      padding: 1.5rem 2rem;
      color: #18181b;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .chat-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }

    .chat-header h1 { margin: 0; font-size: 1.4rem; font-weight: 700; }
    .breadcrumb { margin: 0.2rem 0 0; font-size: 0.85rem; color: #71717a; }

    .status-pill.online {
      background: #dcfce7;
      color: #166534;
      font-size: 0.78rem;
      font-weight: 600;
      padding: 0.25rem 0.7rem;
      border-radius: 9999px;
    }

    .conv-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .conv-bar h2 { margin: 0; font-size: 1.05rem; font-weight: 700; }

    .clear-btn {
      background: #ffffff;
      border: 1px solid #d4d4d8;
      border-radius: 9999px;
      padding: 0.35rem 0.9rem;
      font-size: 0.82rem;
      color: #3f3f46;
      cursor: pointer;
    }

    .clear-btn:hover { background: #fafafa; }

    .welcome-card {
      background: #ffffff;
      border: 1px solid #e4e4e7;
      border-radius: 12px;
      padding: 1.15rem 1.25rem;
    }

    .welcome-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.5rem;
    }

    .welcome-title {
      display: flex;
      align-items: center;
      gap: 0.45rem;
      font-weight: 700;
      font-size: 1rem;
    }

    .sparkle { color: #2563eb; }
    .welcome-desc { margin: 0; font-size: 0.9rem; color: #3f3f46; line-height: 1.5; }

    .suggested-section h3 { margin: 0 0 0.65rem; font-size: 1rem; font-weight: 700; }
    .suggested-list { display: flex; flex-direction: column; gap: 0.55rem; }

    .suggested-pill {
      width: 100%;
      background: #fafafa;
      border: 1px solid #d4d4d8;
      border-radius: 9999px;
      padding: 0.65rem 1rem;
      font-size: 0.88rem;
      color: #3f3f46;
      cursor: pointer;
      text-align: center;
      transition: all 0.15s ease;
    }

    .suggested-pill:hover { background: #ffffff; border-color: #a1a1aa; color: #18181b; }

    .messages-thread { display: flex; flex-direction: column; gap: 0.85rem; }
    .msg-row { display: flex; }
    .msg-row.user { justify-content: flex-end; }

    .msg-bubble {
      max-width: 82%;
      background: #ffffff;
      border: 1px solid #e4e4e7;
      border-radius: 12px;
      padding: 0.9rem 1.1rem;
    }

    .msg-bubble.user {
      background: #18181b;
      color: #ffffff;
      border-color: #18181b;
    }

    .msg-meta {
      display: flex;
      justify-content: space-between;
      gap: 1rem;
      font-size: 0.75rem;
      opacity: 0.75;
      margin-bottom: 0.35rem;
    }

    .msg-content { white-space: pre-wrap; font-size: 0.9rem; line-height: 1.5; }
    .typing { font-size: 0.85rem; color: #71717a; font-style: italic; }

    .citations-box {
      margin-top: 0.75rem;
      padding-top: 0.65rem;
      border-top: 1px solid #e4e4e7;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .citations-title { font-size: 0.78rem; font-weight: 600; color: #52525b; }
    .citation-item { background: #f4f4f5; border-radius: 8px; padding: 0.55rem 0.75rem; font-size: 0.8rem; }
    .citation-head { display: flex; justify-content: space-between; color: #18181b; margin-bottom: 0.2rem; }
    .citation-excerpt { color: #52525b; font-style: italic; }

    .composer-card {
      background: #ffffff;
      border: 1px solid #d4d4d8;
      border-radius: 12px;
      padding: 0.85rem 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
      margin-top: auto;
    }

    .composer-card textarea {
      width: 100%;
      border: none;
      outline: none;
      resize: none;
      font-family: inherit;
      font-size: 0.92rem;
      color: #18181b;
      background: transparent;
    }

    .composer-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .stream-hint { font-size: 0.78rem; color: #71717a; }

    .send-btn {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      background: #e4e4e7;
      color: #18181b;
      border: none;
      border-radius: 9999px;
      padding: 0.45rem 1rem;
      font-size: 0.85rem;
      font-weight: 600;
      cursor: pointer;
    }

    .send-btn:not(:disabled) {
      background: #18181b;
      color: #ffffff;
    }

    .send-btn:disabled { opacity: 0.6; cursor: not-allowed; }

    .pref-row {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.85rem;
      color: #3f3f46;
      cursor: pointer;
    }
  `]
})
export class ChatComponent {
  private readonly aiService = inject(AiService);

  public userInput = '';
  public showCitations = true;
  public readonly isSending = signal(false);
  public readonly messages = signal<ChatMessage[]>([]);

  public usePrompt(prompt: string): void {
    this.userInput = prompt;
    this.sendMessage();
  }

  public clearChat(): void {
    this.messages.set([]);
  }

  public onEnter(event: Event): void {
    const kbEvent = event as KeyboardEvent;
    if (!kbEvent.shiftKey) {
      kbEvent.preventDefault();
      this.sendMessage();
    }
  }

  public sendMessage(): void {
    const query = this.userInput.trim();
    if (!query || this.isSending()) return;

    const userMsg: ChatMessage = {
      id: String(Date.now()),
      sender: 'user',
      content: query,
      timestamp: new Date()
    };

    const loadingId = String(Date.now() + 1);
    const loadingMsg: ChatMessage = {
      id: loadingId,
      sender: 'assistant',
      content: '',
      timestamp: new Date(),
      loading: true
    };

    this.messages.update((list) => [...list, userMsg, loadingMsg]);
    this.userInput = '';
    this.isSending.set(true);

    this.aiService.queryRag({ query, question: query, topK: 5, minScore: 0.1 }).subscribe({
      next: (res) => {
        this.isSending.set(false);
        const data = res.data;
        this.messages.update((list) =>
          list.map((m) =>
            m.id === loadingId
              ? {
                  ...m,
                  loading: false,
                  content: data?.answer || 'No response received.',
                  citations: data?.citations || []
                }
              : m
          )
        );
      },
      error: (err) => {
        this.isSending.set(false);
        this.messages.update((list) =>
          list.map((m) =>
            m.id === loadingId
              ? {
                  ...m,
                  loading: false,
                  content: err.error?.message || 'Error: Could not retrieve answer from AI Service.'
                }
              : m
          )
        );
      }
    });
  }
}
