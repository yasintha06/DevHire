import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuthButtonComponent } from './auth-button';
import { AuthService } from '@auth0/auth0-angular';
import { DOCUMENT } from '@angular/common';
import { vi } from 'vitest';
import { of } from 'rxjs';

describe('AuthButtonComponent', () => {
  let component: AuthButtonComponent;
  let fixture: ComponentFixture<AuthButtonComponent>;
  let mockAuthService: any;

  beforeEach(async () => {
    mockAuthService = {
      loginWithRedirect: vi.fn(),
      logout: vi.fn(),
      isAuthenticated$: of(false),
      user$: of(null)
    };

    await TestBed.configureTestingModule({
      imports: [AuthButtonComponent],
      providers: [
        { provide: AuthService, useValue: mockAuthService },
        { provide: DOCUMENT, useValue: document }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AuthButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call loginWithRedirect when login() is called', () => {
    component.login();
    expect(mockAuthService.loginWithRedirect).toHaveBeenCalled();
  });
});
