import { Routes } from '@angular/router';
import { JobList } from './components/job-list/job-list'; 
import { Login } from './components/login/login';
import { AdminDashboard } from './components/admin-dashboard/admin-dashboard';
import { HomeComponent } from './components/home/home';
import { Register } from './components/register/register';
import { JobDetails } from './components/job-details/job-details';
import { UserApplications } from './components/user-applications/user-applications';

/** Main navigation map including protected admin and user dashboard paths. */
export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'jobs', component: JobList },
  { path: 'login', component: Login },
  { path: 'admin', component: AdminDashboard }, 
  { path: 'my-applications', component: UserApplications },
  { path: 'register', component: Register},
  { path: 'jobs/:id', component: JobDetails},
  { path: '**', redirectTo: '' } // Fallback to Home
];