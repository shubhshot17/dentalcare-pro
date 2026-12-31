import { apiClient } from './apiClient';

export interface AppointmentRequest {
  fullName: string;
  email: string;
  phone: string;
  serviceSlug: string;
  doctorSlug: string;
  preferredDate: string;
  preferredTime: string;
}

export async function submitAppointmentRequest(
  request: AppointmentRequest,
): Promise<void> {
  await apiClient.post('/appointments', request);
}
