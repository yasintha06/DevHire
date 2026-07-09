import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NavigationComponent } from './navigation';
import { AuthService } from '@auth0/auth0-angular';
import { DataService } from '../../services/data';
import { Router, provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { of } from 'rxjs';

describe('NavigationComponent', () => {
  let component: NavigationComponent;
  let fixture: ComponentFixture<NavigationComponent>;
  let mockAuthService: any;
  let mockDataService: any;
  let router: Router;
  let navigateSpy: any;

  beforeEach(async () => {
    mockAuthService = {
      logout: vi.fn(),
      isAuthenticated$: of(false),
      user$: of(null)
    };
    mockDataService = { isLoggedIn: vi.fn().mockReturnValue(false) };

    await TestBed.configureTestingModule({
      imports: [NavigationComponent],
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: mockAuthService },
        { provide: DataService, useValue: mockDataService }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
    // Mock navigate to prevent actual navigation crashing the test worker
    navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(NavigationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('isManualLoggedIn returns true when DataService says logged in', () => {
    mockDataService.isLoggedIn.mockReturnValue(true);
    expect(component.isManualLoggedIn).toBe(true);
  });

  it('isManualLoggedIn returns true when token in localStorage', () => {
    mockDataService.isLoggedIn.mockReturnValue(false);
    localStorage.setItem('token', 'fake-jwt-token');
    expect(component.isManualLoggedIn).toBe(true);
  });

  it('isManualLoggedIn returns false when neither condition is met', () => {
    mockDataService.isLoggedIn.mockReturnValue(false);
    expect(component.isManualLoggedIn).toBe(false);
  });

  it('isAdmin returns true when role is admin', () => {
    localStorage.setItem('role', 'admin');
    expect(component.isAdmin).toBe(true);
  });

  it('isAdmin returns false when role is user', () => {
    localStorage.setItem('role', 'user');
    expect(component.isAdmin).toBe(false);
  });

  it('getUsername returns Auth0 nickname when available', () => {
    expect(component.getUsername({ nickname: 'Auth0Pro', name: 'Auth0 Name' })).toContain('Auth0Pro');
  });

  it('getUsername falls back to localStorage username when no Auth0 user', () => {
    localStorage.setItem('username', 'DatabaseUser');
    expect(component.getUsername(null)).toContain('DatabaseUser');
  });

  it('should clear localStorage on logout', () => {
    localStorage.setItem('token', '123');
    component.onLogout();
    expect(localStorage.getItem('token')).toBeNull();
  });

  it('should navigate to /login on manual logout', () => {
    mockAuthService.isAuthenticated$ = of(false);
    component.onLogout();
    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
  });
});