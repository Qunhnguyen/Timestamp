export type TimeUnit = 'seconds' | 'milliseconds';

export interface TimestampToDateResponse {
  inputTimestamp: number;
  unit: TimeUnit;
  timezone: string;
  humanDate: string;
}

export interface DateToTimestampRequest {
  dateTime: string;
  pattern: string;
  unit: TimeUnit;
  timezone?: string;
}

export interface DateToTimestampResponse {
  timestamp: number;
  unit: TimeUnit;
}
