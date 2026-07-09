import { Component, Inject } from '@angular/core';
import { CommonModule, DOCUMENT } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '@auth0/auth0-angular';
import { DataService } from '../../services/data';

/** 
 * Dual-role authentication hub for both regular users and staff. 
 */
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css'],
})
export class Login {
  // UI State for the Dual Tabs
  /** Flag to toggle between User and Admin login modes. */
  isAdmin: boolean = false;
  /** Stores authentication error messages for the UI. */
  errorMessage: string = '';

  // Manual Login Data
  /** Local model for the manual credentials form. */
  creds = { username: '', password: '' };

  /** Injects auth, data, routing, and document services for the login flow. */
  constructor(
    /** Auth0 service for social login. */
    public auth: AuthService,
    private ds: DataService,
    private router: Router,
    /** Reference to the browser document object. */
    @Inject(DOCUMENT) public document: Document,
  ) {}

  /** 
   * Manual Login Function (Handles both User and Admin database logins)
   */
  onLogin(event?: Event) {
    if (event) event.preventDefault();
    this.errorMessage = '';

    this.ds.login(this.creds).subscribe({
      next: (res: any) => {
        // SECURITY CHECK: Verify they actually have admin rights if using the Admin tab
        if (this.isAdmin && res.role !== 'admin') {
          this.errorMessage = 'Access Denied: You do not have Admin privileges.';
          return;
        }
        
        // STRICT ROLE CHECK: Prevent admins from logging in as regular users if requested
        if (!this.isAdmin && res.role === 'admin') {
          this.errorMessage = 'Administrative accounts must use the Admin portal login.';
          return;
        }

        // Store credentials securely in LocalStorage
        localStorage.setItem('token', res.token);
        localStorage.setItem('role', res.role);
        localStorage.setItem('username', this.creds.username);

        // Route them to the correct dashboard based on their backend role
        if (res.role === 'admin') {
          this.router.navigate(['/admin']);
        } else {
          this.router.navigate(['/']);
        }
      },
      error: (err: any) => {
        // Catch invalid passwords or missing accounts
        this.errorMessage = err.error?.message || 'Invalid credentials. Please try again.';
      },
    });
  }

  // Trigger Auth0 for Users (Triggered by the "Continue with Google" button)
  /** Initiates the Auth0 social login (Google) redirect flow. */
  loginWithSocial() {
    this.auth.loginWithRedirect();
  }
}
