import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { DataService } from '../../services/data';
import { CommonModule, DatePipe, NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';

/** 
 * Recruiter dashboard for job lifecycle and applicant tracking. 
 */
@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NgClass, DatePipe],
  templateUrl: './admin-dashboard.html',
  styleUrls: ['./admin-dashboard.css']
})
export class AdminDashboard implements OnInit {
  /** Array of all jobs currently in the system. */
  jobs: any[] = [];
  /** Statistics and analytics data for the dashboard. */
  stats: any[] = [];
  /** UI flag to show/hide the job creation form. */
  showAddForm = false;
  /** Global loading state for the dashboard data. */
  isLoading = true;
  /** Reactive search term for local job filtering. */
  searchQuery: string = '';

  // Pagination
  /** Current active page in the table. */
  currentPage: number = 1;
  /** Number of records to display per page. */
  pageSize: number = 10;

  /** Logic for the real-time search filter. */
  get filteredJobs(): any[] {
    if (!this.searchQuery) return this.jobs;
    const query = this.searchQuery.toLowerCase();
    return this.jobs.filter(j => 
      j.title.toLowerCase().includes(query) || 
      j.location.toLowerCase().includes(query) || 
      j.job_id.toLowerCase().includes(query)
    );
  }

  /** Total number of pages based on filtered results. */
  get totalPages(): number {
    return Math.ceil(this.filteredJobs.length / this.pageSize);
  }

  /** Subset of jobs to display for the current page. */
  get pagedJobs(): any[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredJobs.slice(start, start + this.pageSize);
  }

  /** Navigate to the previous results page. */
  prevPage() {
    if (this.currentPage > 1) this.currentPage--;
  }

  /** Navigate to the next results page. */
  nextPage() {
    if (this.currentPage < this.totalPages) this.currentPage++;
  }

  
  /** Temporary object for the 'New Job' form data. */
  newJob = { 
    job_id: '', 
    title: '',
    description: '',
    start_date: '',
    end_date: '',
    location: '', 
    salary: 0, 
    status: 'Open' 
  };

  /** Injects DataService for backend calls and ChangeDetectorRef for manual UI updates. */
  constructor(private ds: DataService, private cdr: ChangeDetectorRef) {}

  /** Pulls fresh recruitment analytics and full vacancy list on load. */
  ngOnInit() {
    this.refresh(); 
  }
  
  /** Full refresh of all dashboard data and analytics. */
  refresh() { 
  this.isLoading = true;
  
  this.ds.getAdminJobs().subscribe({
    next: (data: any) => {
      setTimeout(() => {
        this.jobs = data;
        this.currentPage = 1;
        this.isLoading = false;
        this.cdr.detectChanges();
      }, 0);
    }, 
    error: (err: any) => {
      setTimeout(() => {
        this.isLoading = false;
        this.cdr.detectChanges(); 
      }, 0);
    }
  });

    this.loadAnalytics();
  }

  /** Fetches and updates the recruitment charts data. */
  loadAnalytics() {
    this.ds.getAnalytics().subscribe({
      next: (data: any) => {
        this.stats = data;
        this.cdr.detectChanges();
      }
    });
  }

  /** Triggers the API call to save a new vacancy listing. */
  onAddJob() {
  console.log("Sending to Backend:", this.newJob); 
  this.ds.PostJob(this.newJob).subscribe({
    next: (res: any) => {
      // Use the newly created job returned by the backend which contains the generated job_id
      const addedJob = res.job || { ...this.newJob, job_id: `DEV-${Math.floor(Math.random() * 9000) + 1000}` };
      this.jobs.unshift(addedJob);
      this.showAddForm = false;

      this.newJob = { 
        job_id: '',  
        title: '',
        description: '',
        start_date: '',
        end_date: '',
        location: '', 
        salary: 0, 
        status: 'Open' 
      };
      
      this.loadAnalytics();
      this.cdr.detectChanges(); // Force immediate UI update
      alert("Job posted successfully!");
    },
    error: (err) => {
      console.error("Post Error:", err);
      alert("Failed to post job");
    }
  });
}

  /** Deletes a vacancy record from the system. */
  onDelete(jobId: string) {
    if (confirm(`Delete ${jobId}?`)) {
      this.ds.deleteJob(jobId).subscribe({
        next: () => {
          this.jobs = this.jobs.filter(j => j.job_id !== jobId);
          this.loadAnalytics();
          this.cdr.detectChanges(); // Force immediate UI update
          alert("Job deleted successfully!");
        },
        error: (err: any) => alert("Error deleting job")
      });
    }
  }

  /** Cycles through predefined vacancy status levels. */
  onUpdateStatus(job: any) {
    const nextStatus = job.status === 'Open' ? 'Interviewing' : (job.status === 'Interviewing' ? 'Closed' : 'Open');
    
    this.ds.updateJobStatus(job.job_id, { status: nextStatus }).subscribe({
      next: () => {
        job.status = nextStatus;
      },
      error: (err: any) => console.error(err)
    });
  }
  /** Saves inline edits to an existing vacancy record. */
  onUpdateJob(job: any) {
  this.ds.updateJob(job.job_id, job).subscribe({
    next: (res: any) => {
      alert("Job updated successfully!");
      this.refresh(); 
    },
    error: (err: any) => alert("Update failed")
  });
}
  /** Toggles the visibility of a job listing. */
toggleStatus(job: any) {
  const newStatus = job.status === 'Open' ? 'Closed' : 'Open';
  
  this.ds.updateJob(job.job_id, { status: newStatus }).subscribe({
    next: (res: any) => {
      job.status = newStatus; // Update UI immediately
      this.cdr.detectChanges(); // Force immediate UI update
      alert("Status updated!");
    },
    error: (err: any) => alert("Update failed")
  });
}

  /** UI State for the applicant review modal. */
showApplicantsModal: boolean = false;
/** List of applicants for the currently selected job. */
selectedJobApplicants: any[] = [];
/** Title of the job currently being reviewed. */
selectedJobTitle: string = '';

  /** Opens the modal and loads candidate submissions for a job. */
viewApps(job: any) {
  if (job.applications && job.applications.length > 0) {
    this.editId = job.job_id; // Store current job ID for responding
    this.selectedJobApplicants = job.applications;
    this.selectedJobTitle = job.title;
    this.showApplicantsModal = true;
    this.cdr.detectChanges();
  } else {
    alert("No applications yet for this position.");
  }
}

/** Resets modal state. */
closeApplicantsModal() {
  this.showApplicantsModal = false;
  this.selectedJobApplicants = [];
  this.cdr.detectChanges();
}

  /** Handles the transition of an application status via the backend. */
  updateApplicationStatus(applicant: any, status: string) {
    if (!this.editId) return;
    
    this.ds.respondToApplication(this.editId, applicant.user_id, status).subscribe({
      next: (res: any) => {
        applicant.status = status; // Update UI immediately
        this.cdr.detectChanges();
        alert(`Application ${status}!`);
      },
      error: (err: any) => alert("Failed to update status")
    });
  }
/** Tracks the ID of the vacancy currently being edited. */
editId: string | null = null; 

/** Enables edit mode for a table row. */
startEdit(job: any) {
    this.editId = job.job_id;
  }

  /** Reverts changes and exits edit mode. */
  cancelEdit() {
    this.editId = null;
    this.refresh();
  }

  /** Sends updated vacancy details to the backend. */
  saveUpdate(job: any) {
    this.ds.updateJob(job.job_id, job).subscribe({
      next: () => {
        this.editId = null;
        this.loadAnalytics();
        this.cdr.detectChanges(); // Force UI update
        alert("Job updated successfully!");
      },
      error: (err: any) => alert("Update failed")
    });
  }

  /** Returns CSS classes based on application status. */
  getStatusClass(status: string): string {
    switch (status) {
      case 'Accepted': return 'status-accepted';
      case 'Rejected': return 'status-rejected';
      default: return 'status-pending';
    }
  }
}