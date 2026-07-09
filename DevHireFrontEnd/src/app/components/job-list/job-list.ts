import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe, NgClass } from '@angular/common';
import { DataService } from '../../services/data';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '@auth0/auth0-angular';

/** 
 * Public-facing board for browsing and searching vacancies. 
 */
@Component({
  selector: 'app-job-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, NgClass],
  templateUrl: './job-list.html',
  styleUrls: ['./job-list.css']
})
export class JobList implements OnInit {
  /** Array of vacancies currently being displayed. */
  jobs: any[] = [];
  /** Global loading state for the list. */
  isLoading: boolean = true;
  
  /** Search filter for the location field. */
  searchLocation: string = '';
  /** Search filter for specific skill tags. */
  searchTag: string = '';

  // Pagination
  /** Current page index for the results table. */
  currentPage: number = 1;
  /** Maximum number of vacancies per page. */
  pageSize: number = 6;

  /** Total page count based on current filtered results. */
  get totalPages(): number {
    return Math.ceil(this.jobs.length / this.pageSize);
  }

  /** Slice of jobs to render for the current page. */
  get pagedJobs(): any[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.jobs.slice(start, start + this.pageSize);
  }

  /** Moves back one page and scrolls the user to the top. */
  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  /** Moves forward one page and scrolls the user to the top. */
  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  /** Injects data, title, auth, and routing services for the vacancies board. */
  constructor(
    private ds: DataService, 
    private titleService: Title,
    private cdr: ChangeDetectorRef,
    /** Auth0 service for checking social login state. */
    public auth: AuthService,
    private route: ActivatedRoute
  ) {}

  /** Sets the page title and checks for a pre-filled search term from the URL. */
  ngOnInit() { 
    this.titleService.setTitle("Browse Jobs | DevHire");
    
    this.route.queryParams.subscribe(params => {
      if (params['q']) {
        this.searchTag = params['q'];
        this.onSearch();
      } else {
        this.refresh(); 
      }
    });
  }

  /** Reloads all jobs from the API and resets to the first page. */
  refresh() { 
    this.isLoading = true;
    this.ds.getJobs().subscribe({
      next: (data: any) => {
        this.jobs = data;
        this.currentPage = 1;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        console.error("Error fetching jobs:", err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    }); 
  }

  /** Fires the filtered search against the backend based on current inputs. */
  onSearch() {
    this.isLoading = true;
    if (!this.searchLocation && !this.searchTag) {
      this.refresh();
      return;
    }
    this.ds.searchJobs(this.searchLocation, this.searchTag).subscribe({
      next: (data: any) => {
        this.jobs = data;
        this.currentPage = 1;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  /** Returns true if a JWT token exists in localStorage. */
  isLoggedIn(): boolean {
    return !!localStorage.getItem('token');
  }

  /** Returns true if the active session has the admin role. */
  get isAdmin(): boolean {
    return localStorage.getItem('role') === 'admin';
  }
}