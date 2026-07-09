import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavigationComponent } from './components/navigation/navigation';
import { inject } from '@angular/core';
import { AuthService } from '@auth0/auth0-angular';
import { CommonModule } from '@angular/common';

/** 
 * Root application container managing the primary shell and layout. 
 */
@Component({
  selector: 'app-root',
  standalone: true,
  
  imports: [RouterOutlet, NavigationComponent,CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  
  /** Reactive application title. */
  public title = signal('DevHire Admin Portal');
  /** Local reference to the global window object. */
   protected readonly window = window;
  /** Injected Auth0 service for social login management. */
  protected auth = inject(AuthService);
}