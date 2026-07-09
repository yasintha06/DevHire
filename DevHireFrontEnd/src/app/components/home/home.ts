import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

/** 
 * Landing page featuring the high-impact search interface. 
 */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class HomeComponent implements OnInit {
  /** Model for the high-impact search input on the landing page. */
  homeSearch: string = '';

  /** Injects the Router for programmatic navigation to the jobs page. */
  constructor(private router: Router) {}

  /** Lifecycle hook — reserved for future home page state logic. */
  ngOnInit(): void {}

  /** Routes the user to the browse page, passing the search term as a query param. */
  goToJobs() {
    if (this.homeSearch) {
      this.router.navigate(['/jobs'], { queryParams: { q: this.homeSearch } });
    } else {
      this.router.navigate(['/jobs']);
    }
  }
}