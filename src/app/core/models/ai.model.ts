export interface IngestChunkRequest {
  chunkId: string;
  documentId: string;
  documentTitle: string;
  chunkIndex: number;
  content: string;
}

export interface IngestChunkResponse {
  chunkId?: string;
  documentId?: string;
  documentTitle?: string;
  chunkIndex?: number;
  dimension?: number;
  createdAt?: string;
}

export interface SimilaritySearchRequest {
  query: string;
  topK?: number;
  minScore?: number;
}

export interface SimilarChunk {
  chunkId: string;
  documentId: string;
  documentTitle: string;
  chunkIndex: number;
  content: string;
  similarityScore: number;
}

export interface RagQueryRequest {
  query: string;
  question?: string;
  topK?: number;
  minScore?: number;
}

export interface Citation {
  chunkId: string;
  documentId: string;
  documentTitle: string;
  chunkIndex: number;
  content?: string;
  excerpt?: string;
  similarityScore: number;
}

export interface RagQueryResponse {
  query?: string;
  question?: string;
  answer: string;
  citations: Citation[];
  processingTimeMs?: number;
  confidenceScore?: number;
  retrievedChunksCount?: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  citations?: Citation[];
  confidenceScore?: number;
  loading?: boolean;
}

export interface ToolCallLog {
  id: string;
  toolName: string;
  arguments: string;
  resultStatus: string;
  resultSummary: string;
  createdAt: string;
}
