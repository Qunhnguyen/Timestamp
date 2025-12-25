import client from './client';
import {
  DateToTimestampRequest,
  DateToTimestampResponse,
  TimeUnit,
  TimestampToDateResponse
} from '../types/conversion';

export async function convertTimestampToDate(
  value: number,
  unit: TimeUnit,
  timezone?: string
): Promise<TimestampToDateResponse> {
  const response = await client.get<TimestampToDateResponse>('/convert/timestamp-to-date', {
    params: { value, unit, timezone }
  });
  return response.data;
}

export async function convertDateToTimestamp(
  payload: DateToTimestampRequest
): Promise<DateToTimestampResponse> {
  const response = await client.post<DateToTimestampResponse>('/convert/date-to-timestamp', payload);
  return response.data;
}
