import type { ToolId } from './tool';

/** Standard API response envelope */
export interface ApiResponse<T = unknown> {
  readonly success: boolean;
  readonly data?: T;
  readonly error?: string;
}

/** Paginated API response */
export interface PaginatedResponse<T> extends ApiResponse<T> {
  readonly meta?: {
    readonly total: number;
    readonly page: number;
    readonly limit: number;
    readonly totalPages: number;
  };
}

/** Generate request body (sent from frontend) */
export interface GenerateRequest {
  readonly userImages?: readonly string[];
  readonly settings: Record<string, unknown>;
  readonly testMode?: boolean;
}

/** Generate response (taskId for polling) */
export interface GenerateResponse {
  readonly taskId: string;
}

/** Task status values */
export type TaskStatus = 'PENDING' | 'PROCESSING' | 'SUCCESS' | 'FAILED';

/** Task poll response */
export interface TaskPollResponse {
  readonly id: string;
  readonly status: TaskStatus;
  readonly progress: number;
  readonly message?: string;
  readonly result?: TaskResult;
  readonly error?: string;
}

/** Task result data */
export interface TaskResult {
  readonly imageUrl?: string;
  readonly thumbnailUrl?: string;
  readonly gifUrl?: string;
  readonly images?: readonly string[];
  readonly data?: Record<string, unknown>;
}

/** Task summary for history page */
export interface TaskSummary {
  readonly id: string;
  readonly toolType: ToolId;
  readonly status: TaskStatus;
  readonly creditsCost: number;
  readonly createdAt: string;
  readonly completedAt?: string;
  readonly result?: TaskResult;
}

/** Credit balance */
export interface CreditBalance {
  readonly credits: number;
}

/** Transaction type */
export type TransactionType = 'PURCHASE' | 'CONSUMPTION' | 'REFUND' | 'BONUS';

/** Transaction record */
export interface Transaction {
  readonly id: string;
  readonly type: TransactionType;
  readonly amount: number;
  readonly balance: number;
  readonly description?: string;
  readonly toolType?: ToolId;
  readonly taskId?: string;
  readonly createdAt: string;
}

/** Community share item */
export interface CommunityShare {
  readonly id: string;
  readonly toolType: ToolId;
  readonly imageUrl: string;
  readonly thumbnailUrl?: string;
  readonly gifUrl?: string;
  readonly userPrompt?: string;
  readonly tags: readonly string[];
  readonly viewCount: number;
  readonly useCount: number;
  readonly createdAt: string;
  readonly user?: {
    readonly name?: string;
    readonly avatarUrl?: string;
  };
}

/** Tool status (public endpoint) */
export interface ToolStatus {
  readonly id: ToolId;
  readonly isEnabled: boolean;
  readonly estimatedWaitTime?: number;
}

/** Announcement */
export interface Announcement {
  readonly id: string;
  readonly title: string;
  readonly content: string;
  readonly type: string;
  readonly startAt?: string;
  readonly endAt?: string;
}

/** Outline (xiaohongshu, wechat) */
export interface OutlineItem {
  readonly pageIndex: number;
  readonly title: string;
  readonly subtitle?: string;
  readonly keywords?: readonly string[];
  readonly colorScheme?: string;
  readonly layout?: string;
}

/** Enhance response (ecommerce) */
export interface EnhanceResponse {
  readonly enhancedText: string;
}

/** Prompt analysis result (prompt-master) */
export interface PromptAnalysis {
  readonly segments: readonly PromptSegment[];
  readonly fixedParts: string;
  readonly variableParts: string;
}

/** Single prompt segment */
export interface PromptSegment {
  readonly text: string;
  readonly category: 'subject' | 'scene' | 'style' | 'action' | 'detail' | 'technical';
  readonly isFixed: boolean;
}
