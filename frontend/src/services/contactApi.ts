import { apiClient } from './apiClient';

export interface ContactEnquiry {
  name: string;
  email: string;
  phone: string;
  message: string;
}

export async function submitContactEnquiry(enquiry: ContactEnquiry): Promise<void> {
  await apiClient.post('/contact', enquiry);
}
