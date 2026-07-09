import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Register } from './register';
import { DataService } from '../../services/data';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { of } from 'rxjs';

describe('Register', () => {
  let component: Register;
  let fixture: ComponentFixture<Register>;
  let mockDataService: any;

  beforeEach(async () => {
    mockDataService = { registerUser: vi.fn().mockReturnValue(of({ message: 'Success' })) };

    await TestBed.configureTestingModule({
      imports: [Register],
      providers: [
        provideRouter([]),  // Provides Router + ActivatedRoute for RouterModule
        { provide: DataService, useValue: mockDataService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(Register);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show success message on successful registration', () => {
    component.onRegister();
    expect(component.showSuccess).toBe(true);
    expect(mockDataService.registerUser).toHaveBeenCalled();
  });
});
