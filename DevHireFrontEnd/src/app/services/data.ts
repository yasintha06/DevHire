import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

/** 
 * Central API bridge for all frontend-backend communication. 
 */
@Injectable({ providedIn: 'root' })
export class DataService {
  
  /** Base URL for the Flask backend. */
  private baseUrl = 'http://127.0.0.1:5001';

  /** Injects Angular's HttpClient for all API requests. */
  constructor(private http: HttpClient) {}

  /** Basic Auth handshake to retrieve the JWT session token. */
  login(creds: any) {
    const headers = new HttpHeaders({
      'Authorization': 'Basic ' + btoa(creds.username + ':' + creds.password)
    });
    return this.http.get(`${this.baseUrl}/auth/login`, { headers });
  }

  /** Logs the user out and clears the local session token. */
  logout() {
    const headers = new HttpHeaders().set('x-access-token', localStorage.getItem('token') || '');
    return this.http.get(`${this.baseUrl}/auth/logout`, { headers });
  }

  /** Helper to check if a valid JWT token exists in storage. */
  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  /** Fetches the full list of vacancies for the guest view. */
  getJobs() {
    return this.http.get(`${this.baseUrl}/guest/jobs`);
  }

/** Query-based job search for the main vacancies board. */
searchJobs(location: string, tag: string): Observable<any[]> {
  let params = new HttpParams();
  if (location) params = params.set('location', location);
  if (tag) params = params.set('tag', tag);

  return this.http.get<any[]>(`${this.baseUrl}/guest/search`, { params });
}

  /** Submits applicant data for registered users. Injects JWT from storage. */
  applyForJob(jobId: string, applicationData: any = {}) {
    const headers = new HttpHeaders().set('x-access-token', localStorage.getItem('token') || '');
    return this.http.post(`${this.baseUrl}/user/apply/${jobId}`, applicationData, { headers });
  }
  /** Retrieves recruitment metrics and system stats for the admin. */
  getAnalytics() {
    const headers = new HttpHeaders().set('x-access-token', localStorage.getItem('token') || '');
    return this.http.get(`${this.baseUrl}/admin/jobs/analytics`, { headers });
  }
 
  /** Submits a new user registration via FormData. */
  registerUser(formData: FormData) {
  return this.http.post(`${this.baseUrl}/auth/register`, formData);
  }

  /** Fetches application history for the logged-in candidate. */
  getUserApplications(): Observable<any[]> {
    const headers = new HttpHeaders().set('x-access-token', localStorage.getItem('token') || '');
    return this.http.get<any[]>(`${this.baseUrl}/user/my-applications`, { headers });
  }

  /** Updates the status of a specific job application record. */
  respondToApplication(jobId: string, userId: string, status: string) {
    const headers = new HttpHeaders().set('x-access-token', localStorage.getItem('token') || '');
    return this.http.post(`${this.baseUrl}/admin/applications/respond`, { job_id: jobId, user_id: userId, status: status }, { headers });
  }

  /** Admin list of all jobs including hidden/closed ones. */
  getAdminJobs() {
  const headers = new HttpHeaders().set('x-access-token', localStorage.getItem('token') || '');
  return this.http.get(`${this.baseUrl}/admin/jobs`, { headers });
  }

  /** Creates a new vacancy listing in the database. */
  PostJob(jobData: any) {
  const headers = new HttpHeaders().set('x-access-token', localStorage.getItem('token') || '');
  return this.http.post(`${this.baseUrl}/admin/jobs`, jobData, { headers });
  }

  /** Removes a vacancy and its associated applications. */
  deleteJob(jobId: string) {
  const headers = new HttpHeaders().set('x-access-token', localStorage.getItem('token') || '');
  return this.http.delete(`${this.baseUrl}/admin/jobs/${jobId}`, { headers });
  }

  /** Quick-update for the vacancy visibility status. */
  updateJobStatus(jobId: string, statusData: any) {
  const headers = new HttpHeaders().set('x-access-token', localStorage.getItem('token') || '');
  return this.http.put(`${this.baseUrl}/admin/jobs/${jobId}`, statusData, { headers });
  }

  /** Fetches raw detail object for a single vacancy by ID. */
  getJobById(id: string) {
  return this.http.get(`${this.baseUrl}/guest/jobs/${id}`);
  }

  /** Full update for an existing vacancy record. */
  updateJob(jobId: string, updatedData: any) {
  const headers = new HttpHeaders({
    'x-access-token': localStorage.getItem('token') || ''
  });
  return this.http.put(`${this.baseUrl}/admin/jobs/${jobId}`, updatedData, { headers });
  }

  /** Allows candidates to apply without a persistent account. */
  applyAsGuest(jobId: string, applicationData: any) {
    return this.http.post(`${this.baseUrl}/guest/apply/${jobId}`, applicationData);
  }

  /** Fetches guest-submitted applications via email lookup. */
  getGuestApplications(email: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/guest/my-applications/${email}`);
  }

}