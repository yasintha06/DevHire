import { Component, Inject } from '@angular/core';
import { AuthService } from '@auth0/auth0-angular';
import { CommonModule, DOCUMENT } from '@angular/common';

/** 
 * Auth0-specific trigger button for social login flows. 
 */
@Component({
  selector: 'app-auth-button',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './auth-button.html', 
  styleUrls: ['./auth-button.css']    
})
export class AuthButtonComponent {
  /** Injects the document token and Auth0 service. */
  constructor(
    /** Reference to the browser document object. */
    @Inject(DOCUMENT) public document: Document, 
    /** Auth0 service instance for social login. */
    public auth: AuthService
  ) {}

  /** Triggers the Auth0 redirect login flow. */
  login() {
    this.auth.loginWithRedirect();
  }

  /** Ends the Auth0 session and returns to the app root. */
  logout() {
    this.auth.logout({ 
      logoutParams: { returnTo: this.document.location.origin } 
    });
  }
}