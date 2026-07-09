import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule, DatePipe, NgClass } from '@angular/common';
import { DataService } from '../../services/data';
import { Title } from '@angular/platform-browser';
import { RouterModule, RouterLink } from '@angular/router';
import { AuthService } from '@auth0/auth0-angular';
import { take } from 'rxjs/operators';

/** 
 * Personal dashboard showing the current status of a user's submissions. 
 */
@Component({
  selector: 'app-user-applications',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterLink, NgClass, DatePipe],
  templateUrl: './user-applications.html',
  styleUrls: ['./user-applications.css']
})
export class UserApplications implements OnInit {
  /** List of job applications associated with the user. */
  applications: any[] = [];
  /** State of the data loading process. */
  isLoading: boolean = true;

  /** Injects services for data fetching, title management, and auth state. */
  constructor(
    private ds: DataService,
    private titleService: Title,
    private cdr: ChangeDetectorRef,
    /** Auth0 service for social login state. */
    public auth: AuthService
  ) {}

  /** Sets the page title and loads the user's application history. */
  ngOnInit() {
    this.titleService.setTitle("My Applications | DevHire");
    this.loadApplications();
  }

  /** Handles both Auth0 and manual sessions to load the correct applications. */
  loadApplications() {
    this.isLoading = true;
    
    this.auth.isAuthenticated$.pipe(take(1)).subscribe((isAuth0: boolean) => {
      const isManual = this.ds.isLoggedIn();

      if (isAuth0 && !isManual) {
        this.auth.user$.pipe(take(1)).subscribe((user: any) => {
          this.ds.getGuestApplications(user.email).subscribe({
            next: (data: any) => {
              this.applications = data;
              this.isLoading = false;
              this.cdr.detectChanges();
            },
            error: (err: any) => {
              this.isLoading = false;
              this.cdr.detectChanges();
            }
          });
        });
        return;
      }

      this.ds.getUserApplications().subscribe({
        next: (data: any) => {
          this.applications = data;
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err: any) => {
          console.error("Failed to load applications", err);
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      });
    });
  }

  /** Returns a CSS class string based on the application status. */
  getStatusClass(status: string): string {
    switch (status) {
      case 'Accepted': return 'status-accepted';
      case 'Rejected': return 'status-rejected';
      default: return 'status-pending';
    }
  }
}
