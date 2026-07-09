import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Login } from './login';
import { DataService } from '../../services/data';
import { Router, provideRouter } from '@angular/router';
import { AuthService } from '@auth0/auth0-angular';
import { vi } from 'vitest';
import { of, throwError } from 'rxjs';

describe('Login Component', () => {
  let component!: Login;
  let fixture!: ComponentFixture<Login>;
  let mockDataService: any;
  let mockAuthService: any;
  let router: Router;
  let navigateSpy: any;

  beforeEach(async () => {
    mockDataService = { login: vi.fn() };
    mockAuthService = {
      loginWithRedirect: vi.fn(),
      logout: vi.fn(),
      isAuthenticated$: of(false),
      user$: of(null)
    };

    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        provideRouter([]),
        { provide: DataService, useValue: mockDataService },
        { provide: AuthService, useValue: mockAuthService }
      ]
    }).compileComponents();

    router = TestBed.inject(Router);
    // Mock navigate to prevent actual navigation crashing the test worker
    navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should save token and navigate to / on successful user login', () => {
    mockDataService.login.mockReturnValue(of({ token: 'mock-token', role: 'user' }));
    component.creds = { username: 'testuser', password: 'password' };
    component.isAdmin = false;
    component.onLogin();
    expect(localStorage.getItem('token')).toBe('mock-token');
    expect(navigateSpy).toHaveBeenCalledWith(['/']);
  });

  it('should navigate to /admin on successful admin login', () => {
    mockDataService.login.mockReturnValue(of({ token: 'admin-token', role: 'admin' }));
    component.creds = { username: 'admin', password: 'admin123' };
    component.isAdmin = true;
    component.onLogin();
    expect(navigateSpy).toHaveBeenCalledWith(['/admin']);
  });

  it('should set errorMessage on failed login', () => {
    mockDataService.login.mockReturnValue(throwError(() => ({
      error: { message: 'Invalid credentials. Please try again.' }
    })));
    component.onLogin();
    expect(component.errorMessage).toBeTruthy();
    expect(navigateSpy).not.toHaveBeenCalled();
  });
});