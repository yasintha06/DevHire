import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule, DOCUMENT } from '@angular/common';
import { Router, RouterModule } from '@angular/router'; // 👈 Added Router
import { AuthService } from '@auth0/auth0-angular';
import { DataService } from '../../services/data';
import { take } from 'rxjs'; // 👈 Added for clean subscriptions

/** 
 * Global navigation bridge with reactive login/logout handlers. 
 */
@Component({
  selector: 'app-navigation',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './navigation.html',
  styleUrls: ['./navigation.css']
})
export class NavigationComponent implements OnInit {
  
  /** Injects auth, data, and routing services needed for nav state management. */
  constructor(
    /** Auth0 service for social login state. */
    public auth: AuthService,
    private ds: DataService,
    private router: Router,
    /** Reference to the browser document object. */
    @Inject(DOCUMENT) public document: Document
  ) {}

  /** Lifecycle hook — reserved for future nav state initialisation. */
  ngOnInit(): void {}

  // 🔥 1. Replaced static Observable with reactive getters
  // Angular will check this automatically when you route between pages
  /** Returns true if a manual JWT session is active. */
  get isManualLoggedIn(): boolean {
    // Falls back to checking localStorage if ds.isLoggedIn() fails
    return this.ds.isLoggedIn() || !!localStorage.getItem('token');
  }

  // Determine if the current user is an Admin
  /** Returns true if the current session belongs to an admin user. */
  get isAdmin(): boolean {
    return localStorage.getItem('role') === 'admin';
  }

  // Get username from either Auth0 profile or Local Storage
  /** Returns the display name from Auth0 profile or localStorage. */
  getUsername(auth0User: any): string {
    const name = auth0User ? (auth0User.nickname || auth0User.name) : (localStorage.getItem('username') || 'Member');
    const role = localStorage.getItem('role');
    return role === 'admin' ? `${name} (Admin)` : name;
  }

  // 🔥 2. Unified, Safe Logout Handler
  /** Clears session data and redirects — handles both Auth0 and manual sessions. */
  onLogout() {
    // A. Always clear the manual JWT local storage first
    localStorage.clear();

    // B. Check Auth0 state safely using 'take(1)' so it doesn't cause memory leaks
    this.auth.isAuthenticated$.pipe(take(1)).subscribe((isAuth0User: boolean) => {
      if (isAuth0User) {
        // If they logged in via Google/Auth0, trigger the official Auth0 logout
        this.auth.logout({ 
          logoutParams: { 
            returnTo: this.document.location.origin 
          } 
        });
      } else {
        // If they only used the manual login, instantly route them back to the login page
        this.router.navigate(['/login']);
      }
    });
  }
}