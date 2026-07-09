import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; // 1. Import this
import { DataService } from '../../services/data';
import { Router, RouterModule } from '@angular/router';

/** 
 * Account creation hub for new candidates and staff members. 
 */
@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule], 
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class Register {
  /** Model for the user registration form. */
  user = { username: '', password: '', isAdmin: false, adminSecret: '' };
  /** Toggle for the success message UI. */
  showSuccess = false;
  /** Feedback message for the registration process. */
  message = '';

  /** Injects DataService for API calls and Router for post-registration redirect. */
  constructor(private ds: DataService, private router: Router) {}

  /** Builds FormData from the registration model and submits to the backend. */
  onRegister() {
    this.message = '';
    const fd = new FormData();
    fd.append('username', this.user.username);
    fd.append('password', this.user.password);
    fd.append('admin', this.user.isAdmin ? 'true' : 'false');
    if (this.user.isAdmin) {
      fd.append('admin_secret', this.user.adminSecret);
    }

    this.ds.registerUser(fd).subscribe({
      next: (res: any) => {
        this.showSuccess = true;
        if (this.user.isAdmin) {
          this.message = `Staff account created successfully! Welcome to the DevHire Admin team, ${this.user.username}. Redirecting to login...`;
        } else {
          this.message = `Account created successfully! Welcome to DevHire, ${this.user.username}. Redirecting to login...`;
        }
        setTimeout(() => {
          this.showSuccess = false;
          this.router.navigate(['/login']);
        }, 3000);
      },
      error: (err: any) => {
        this.message = err.error?.message || 'Registration failed. Please try again.';
      }
    });
  }
}