import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DocumentService } from '../../core/services/document.service';
import { AiService } from '../../core/services/ai.service';
import { ToastService } from '../../core/services/toast.service';
import { DocumentChunkDto, DocumentDto } from '../../core/models/document.model';

@Component({
  selector: 'app-documents',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="docs-page">
      <!-- Top Header -->
      <div class="docs-header">
        <div>
          <h1>Documents</h1>
          <p class="breadcrumb">Knowledge Assistant / Documents</p>
        </div>
        <span class="status-pill online">System online</span>
      </div>

      <!-- Sub-header -->
      <div class="sub-header">
        <h2>Document library</h2>
        <span class="type-pill">PDF / TXT</span>
      </div>

      <!-- Upload Card (Drag & Drop + Browse) -->
      <div
        class="upload-card"
        [class.dragging]="isDragging()"
        (dragover)="onDragOver($event)"
        (dragleave)="isDragging.set(false)"
        (drop)="onDrop($event)"
      >
        <div class="upload-icon">
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="17 8 12 3 7 8"/>
            <line x1="12" y1="3" x2="12" y2="15"/>
          </svg>
        </div>
        <h3>Upload documents</h3>
        <p class="upload-sub">Drag and drop or browse files. Maximum 25 MB per file.</p>
        <span class="format-pill">PDF and plain text only</span>

        <input
          #fileInput
          type="file"
          accept=".pdf,.txt,.md,.csv,.docx"
          (change)="onFileSelected($event)"
          hidden
        />

        <button (click)="fileInput.click()" [disabled]="uploading()" class="choose-btn">
          {{ uploading() ? 'Uploading & Chunking...' : '+ Choose files' }}
        </button>
      </div>

      <!-- Search Pill -->
      <input
        type="text"
        [(ngModel)]="searchQuery"
        placeholder="Search by document name"
        class="search-pill"
      />

      <!-- Filter Tabs -->
      <div class="filter-tabs">
        <button (click)="activeFilter.set('ALL')" [class.active]="activeFilter() === 'ALL'">All</button>
        <button (click)="activeFilter.set('PDF')" [class.active]="activeFilter() === 'PDF'">PDF</button>
        <button (click)="activeFilter.set('TXT')" [class.active]="activeFilter() === 'TXT'">TXT</button>
      </div>

      <!-- Document Cards List -->
      @if (loading()) {
        <div class="empty-state">Loading documents...</div>
      } @else if (filteredDocuments().length === 0) {
        <div class="empty-state">No documents found. Upload your first PDF or TXT document above.</div>
      } @else {
        <div class="doc-list">
          @for (doc of filteredDocuments(); track doc.id) {
            <div class="doc-card">
              <div class="doc-left">
                <div class="doc-icon" [class.pdf]="doc.fileName?.toLowerCase()?.endsWith('.pdf')">
                  {{ doc.fileName?.toLowerCase()?.endsWith('.pdf') ? 'PDF' : 'TXT' }}
                </div>
                <div>
                  <div class="doc-title">{{ doc.title }}</div>
                  <div class="doc-meta">{{ formatSize(doc.fileSize) }} · {{ doc.chunkCount }} chunks</div>
                </div>
              </div>

              <div class="doc-right">
                <span class="status-pill" [class.online]="doc.chunkCount > 0" [class.processing]="doc.chunkCount === 0">
                  {{ doc.chunkCount > 0 ? 'Indexed' : 'Processing' }}
                </span>
                <button (click)="viewChunks(doc)" class="act-btn">Chunks</button>
                <button (click)="syncToVectorStore(doc)" [disabled]="syncing() === doc.id" class="act-btn primary">
                  {{ syncing() === doc.id ? 'Syncing...' : 'Sync AI' }}
                </button>
                <button (click)="download(doc)" class="act-btn">Download</button>
                <button (click)="deleteDocument(doc)" class="act-btn danger">Delete</button>
              </div>
            </div>
          }
        </div>
      }

      <!-- Chunk Inspector Modal -->
      @if (selectedDocForChunks()) {
        <div class="modal-backdrop" (click)="closeChunks()">
          <div class="modal-card" (click)="$event.stopPropagation()">
            <div class="modal-head">
              <h3>Chunks: {{ selectedDocForChunks()?.title }}</h3>
              <button (click)="closeChunks()" class="close-btn">×</button>
            </div>
            <div class="modal-body">
              @if (loadingChunks()) {
                <p>Loading chunks...</p>
              } @else if (chunks().length === 0) {
                <p>No chunks found for this document.</p>
              } @else {
                @for (chunk of chunks(); track chunk.id) {
                  <div class="chunk-item">
                    <div class="chunk-idx">Chunk #{{ chunk.chunkIndex + 1 }}</div>
                    <div class="chunk-text">{{ chunk.content }}</div>
                  </div>
                }
              }
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .docs-page {
      background: #f4f4f5;
      min-height: calc(100vh - 64px);
      padding: 1.5rem 2rem;
      color: #18181b;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .docs-header { display: flex; justify-content: space-between; align-items: flex-start; }
    .docs-header h1 { margin: 0; font-size: 1.4rem; font-weight: 700; }
    .breadcrumb { margin: 0.2rem 0 0; font-size: 0.85rem; color: #71717a; }

    .sub-header { display: flex; justify-content: space-between; align-items: center; }
    .sub-header h2 { margin: 0; font-size: 1.05rem; font-weight: 700; }
    .type-pill { background: #e4e4e7; color: #3f3f46; font-size: 0.78rem; font-weight: 600; padding: 0.25rem 0.7rem; border-radius: 9999px; }

    .status-pill {
      font-size: 0.78rem;
      font-weight: 600;
      padding: 0.25rem 0.7rem;
      border-radius: 9999px;
      background: #e4e4e7;
      color: #3f3f46;
    }
    .status-pill.online { background: #dcfce7; color: #166534; }
    .status-pill.processing { background: #ffedd5; color: #9a3412; }

    .upload-card {
      background: #fafafa;
      border: 1px solid #d4d4d8;
      border-radius: 12px;
      padding: 1.25rem;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      transition: border-color 0.15s ease;
    }
    .upload-card.dragging { border-color: #2563eb; background: #eff6ff; }
    .upload-icon { color: #52525b; }
    .upload-card h3 { margin: 0; font-size: 1.05rem; font-weight: 700; }
    .upload-sub { margin: 0; font-size: 0.85rem; color: #71717a; }
    .format-pill { align-self: flex-start; background: #e4e4e7; color: #18181b; font-size: 0.76rem; font-weight: 600; padding: 0.2rem 0.6rem; border-radius: 9999px; }

    .choose-btn {
      margin-top: 0.5rem;
      width: 100%;
      background: #ffffff;
      border: 1px solid #d4d4d8;
      border-radius: 9999px;
      padding: 0.65rem 1rem;
      font-size: 0.9rem;
      font-weight: 500;
      color: #3f3f46;
      cursor: pointer;
    }
    .choose-btn:hover:not(:disabled) { background: #f4f4f5; color: #18181b; }

    .search-pill {
      width: 100%;
      background: #ffffff;
      border: 1px solid #d4d4d8;
      border-radius: 9999px;
      padding: 0.65rem 1.1rem;
      font-size: 0.9rem;
      outline: none;
      box-sizing: border-box;
    }

    .filter-tabs {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      border-bottom: 1px solid #e4e4e7;
    }
    .filter-tabs button {
      background: none;
      border: none;
      padding: 0.65rem;
      font-size: 0.88rem;
      font-weight: 500;
      color: #71717a;
      cursor: pointer;
      border-bottom: 2px solid transparent;
    }
    .filter-tabs button.active { color: #18181b; font-weight: 700; border-bottom-color: #18181b; }

    .doc-list { display: flex; flex-direction: column; gap: 0.65rem; }
    .doc-card {
      background: #ffffff;
      border: 1px solid #e4e4e7;
      border-radius: 12px;
      padding: 0.9rem 1.1rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
    }
    .doc-left { display: flex; align-items: center; gap: 0.85rem; }
    .doc-icon {
      width: 34px;
      height: 34px;
      border-radius: 8px;
      background: #2563eb;
      color: #ffffff;
      font-size: 0.68rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .doc-icon.pdf { background: #dc2626; }
    .doc-title { font-weight: 600; font-size: 0.92rem; color: #18181b; }
    .doc-meta { font-size: 0.78rem; color: #71717a; margin-top: 0.15rem; }

    .doc-right { display: flex; align-items: center; gap: 0.45rem; flex-wrap: wrap; }
    .act-btn {
      background: #ffffff;
      border: 1px solid #d4d4d8;
      border-radius: 6px;
      padding: 0.3rem 0.6rem;
      font-size: 0.78rem;
      cursor: pointer;
      color: #3f3f46;
    }
    .act-btn.primary { background: #eff6ff; color: #1d4ed8; border-color: #bfdbfe; font-weight: 600; }
    .act-btn.danger { color: #dc2626; border-color: #fecaca; }

    .empty-state { text-align: center; padding: 2.5rem; color: #71717a; font-size: 0.9rem; }

    .modal-backdrop { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.45); display: flex; align-items: center; justify-content: center; z-index: 100; }
    .modal-card { background: #ffffff; border-radius: 12px; width: 90%; max-width: 720px; max-height: 80vh; display: flex; flex-direction: column; overflow: hidden; }
    .modal-head { display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.25rem; border-bottom: 1px solid #e4e4e7; }
    .modal-head h3 { margin: 0; font-size: 1rem; }
    .close-btn { background: none; border: none; font-size: 1.4rem; cursor: pointer; color: #71717a; }
    .modal-body { padding: 1rem 1.25rem; overflow-y: auto; display: flex; flex-direction: column; gap: 0.75rem; }
    .chunk-item { background: #f4f4f5; border-radius: 8px; padding: 0.75rem; font-size: 0.85rem; }
    .chunk-idx { font-weight: 700; font-size: 0.78rem; color: #52525b; margin-bottom: 0.25rem; }
    .chunk-text { white-space: pre-wrap; color: #18181b; line-height: 1.45; }
  `]
})
export class DocumentsComponent implements OnInit {
  private readonly documentService = inject(DocumentService);
  private readonly aiService = inject(AiService);
  private readonly toast = inject(ToastService);

  public searchQuery = '';
  public readonly activeFilter = signal<'ALL' | 'PDF' | 'TXT'>('ALL');
  public readonly documents = signal<DocumentDto[]>([]);
  public readonly loading = signal(false);
  public readonly uploading = signal(false);
  public readonly syncing = signal<string | null>(null);
  public readonly isDragging = signal(false);

  public readonly selectedDocForChunks = signal<DocumentDto | null>(null);
  public readonly chunks = signal<DocumentChunkDto[]>([]);
  public readonly loadingChunks = signal(false);

  public readonly filteredDocuments = computed(() => {
    const q = this.searchQuery.toLowerCase();
    const filter = this.activeFilter();
    return this.documents().filter((doc) => {
      const matchesQuery = !q || doc.title.toLowerCase().includes(q) || (doc.fileName || '').toLowerCase().includes(q);
      const isPdf = (doc.fileName || '').toLowerCase().endsWith('.pdf');
      const matchesType = filter === 'ALL' || (filter === 'PDF' && isPdf) || (filter === 'TXT' && !isPdf);
      return matchesQuery && matchesType;
    });
  });

  public ngOnInit(): void {
    this.loadDocuments();
  }

  public loadDocuments(): void {
    this.loading.set(true);
    this.documentService.getDocuments().subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.success && res.data) {
          const list = Array.isArray(res.data) ? res.data : (res.data as any).content || [];
          this.documents.set(list);
        }
      },
      error: () => this.loading.set(false)
    });
  }

  public onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(true);
  }

  public onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) this.uploadFile(file);
  }

  public onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      this.uploadFile(file);
      input.value = '';
    }
  }

  private uploadFile(file: File): void {
    if (file.size > 25 * 1024 * 1024) {
      this.toast.error('File exceeds maximum size of 25 MB.');
      return;
    }
    const title = file.name.replace(/\.[^/.]+$/, '');
    this.uploading.set(true);
    this.documentService.uploadDocument(file, title).subscribe({
      next: (res) => {
        this.uploading.set(false);
        this.toast.success(`Uploaded '${title}' (${res.data?.chunkCount || 0} chunks).`);
        this.loadDocuments();
      },
      error: (err) => {
        this.uploading.set(false);
        this.toast.error(err.error?.message || 'Document upload failed.');
      }
    });
  }

  public viewChunks(doc: DocumentDto): void {
    this.selectedDocForChunks.set(doc);
    this.loadingChunks.set(true);
    this.documentService.getDocumentChunks(doc.id).subscribe({
      next: (res) => {
        this.loadingChunks.set(false);
        this.chunks.set(res.data || []);
      },
      error: () => this.loadingChunks.set(false)
    });
  }

  public closeChunks(): void {
    this.selectedDocForChunks.set(null);
    this.chunks.set([]);
  }

  public syncToVectorStore(doc: DocumentDto): void {
    this.syncing.set(doc.id);
    this.documentService.getDocumentChunks(doc.id).subscribe({
      next: (res) => {
        const docChunks = res.data || [];
        if (docChunks.length === 0) {
          this.syncing.set(null);
          this.toast.error('No chunks to sync.');
          return;
        }
        let completed = 0;
        for (const chunk of docChunks) {
          this.aiService.ingestChunk({
            chunkId: chunk.id,
            documentId: doc.id,
            documentTitle: doc.title,
            chunkIndex: chunk.chunkIndex,
            content: chunk.content
          }).subscribe({
            next: () => {
              completed++;
              if (completed === docChunks.length) {
                this.syncing.set(null);
                this.toast.success(`Synced ${docChunks.length} chunks for '${doc.title}' to AI Vector Store.`);
              }
            },
            error: () => this.syncing.set(null)
          });
        }
      },
      error: () => this.syncing.set(null)
    });
  }

  public download(doc: DocumentDto): void {
    this.documentService.downloadDocument(doc.id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = doc.fileName || doc.title;
        a.click();
        window.URL.revokeObjectURL(url);
      }
    });
  }

  public deleteDocument(doc: DocumentDto): void {
    if (!confirm(`Delete "${doc.title}"?`)) return;
    this.documentService.deleteDocument(doc.id).subscribe({
      next: () => {
        this.toast.success(`Deleted '${doc.title}'.`);
        this.loadDocuments();
      },
      error: (err) => this.toast.error(err.error?.message || 'Failed to delete document.')
    });
  }

  public formatSize(bytes: number): string {
    if (!bytes) return '0 KB';
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }
}
