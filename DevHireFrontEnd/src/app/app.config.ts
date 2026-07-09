import { ApplicationConfig, provideBrowserGlobalErrorListeners,importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { authInterceptor } from './services/auth.interceptor';
import * as core from '@angular/core';  
import { FormsModule } from '@angular/forms';
import { provideAuth0 } from '@auth0/auth0-angular';
/**Routes for the endpoints 
 * test 123
 * test 1
*/

export const appConfig: ApplicationConfig = {
  providers: [
    (core as any).provideBrowserGlobalErrorListeners?.() || [], 
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
    importProvidersFrom(FormsModule),
/**Routes for the endpoints 
 * test 123
 * test 1
*/
provideAuth0({
      domain: 'dev-zg6r5lr820c6kfz7.uk.auth0.com',     
      clientId: '0ClF8Sg5Hj7OHiF6MOEtV6pIapI7dRAl',
      useRefreshTokens: true,        
      cacheLocation: 'localstorage',     
      authorizationParams: {
        redirect_uri: window.location.origin,
      }
    }),
  ]
  
};
