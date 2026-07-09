import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { DataService } from '../../services/data';
import { AuthService } from '@auth0/auth0-angular';
import { take } from 'rxjs/operators';

/** 
 * Detailed view for specific vacancies including the application form. 
 */
@Component({
  selector: 'app-job-details',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './job-details.html',
  styleUrls: ['./job-details.css']
})
export class JobDetails implements OnInit {
  /** Detailed vacancy object retrieved from the API. */
  job: any = null;
  /** Stores API error messages for the UI. */
  errorMessage: string = '';
  /** Flag to toggle the application form visibility. */
  showApplyForm: boolean = false;
  /** Form model for the candidate application data. */
  applicationForm = { name: '', email: '', portfolio: '', coverLetter: '' };

  /** Injects routing, data, and auth services needed for the vacancy detail view. */
  constructor(
    private route: ActivatedRoute, 
    private ds: DataService,
    private router: Router,
    private cdr: ChangeDetectorRef,
    /** Auth0 service for verifying social login state before applying. */
    public auth: AuthService
  ) {}

  /** Fetches the full vacancy details using the ID from the URL param. */
  ngOnInit() {
    // Get the ID from the URL (/jobs/DEV-101)
    const jobId = this.route.snapshot.paramMap.get('id');
    
    if (jobId) {
      console.log(`Fetching job details for: ${jobId}`);
      this.ds.getJobById(jobId).subscribe({
        next: (data) => {
          console.log("Job data received:", data);
          this.job = data;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error("Job details fetch failed:", err);
          this.errorMessage = "Unable to load job details. Please try again later.";
        }
      });
    }
  }

  /** Validates auth state before showing the application form. */
  onApply() {
    this.auth.isAuthenticated$.pipe(take(1)).subscribe((isAuth0User: boolean) => {
      const isManualUser = this.ds.isLoggedIn();

      if (!isManualUser && !isAuth0User) {
        alert("Please log in to apply for this position.");
        this.router.navigate(['/login']);
        return;
      }
      
      this.showApplyForm = true;
      // Pre-fill name if available
      this.applicationForm.name = localStorage.getItem('username') || '';
      this.cdr.detectChanges();
    });
  }

  /** Routes the submission to either the JWT or guest application endpoint. */
  submitApplication() {
    if (!this.applicationForm.name || !this.applicationForm.email) {
      alert("Please provide at least your Name and Email.");
      return;
    }

    this.auth.isAuthenticated$.pipe(take(1)).subscribe((isAuth0User: boolean) => {
      const isManualUser = this.ds.isLoggedIn();

      if (isAuth0User && !isManualUser) {
        // Auth0 User - Use guest route with their email
        this.auth.user$.pipe(take(1)).subscribe((user: any) => {
          const guestData = { ...this.applicationForm, email: user.email };
          this.ds.applyAsGuest(this.job.job_id, guestData).subscribe({
            next: (res: any) => {
              alert("Application submitted successfully!");
              this.showApplyForm = false;
              this.cdr.detectChanges();
            },
            error: (err: any) => alert("Failed to submit application")
          });
        });
        return;
      }

      // Manual User - Send to backend
      this.ds.applyForJob(this.job.job_id, this.applicationForm).subscribe({
        next: (res: any) => {
          alert(res.message || "Application submitted successfully!");
          this.showApplyForm = false;
          this.cdr.detectChanges();
        },
        error: (err: any) => alert(err.error?.Error || "Application failed. Please try again.")
      });
    });
  }

  /** Returns true if the current session has admin role. */
  get isAdmin(): boolean {
    return localStorage.getItem('role') === 'admin';
  }
}