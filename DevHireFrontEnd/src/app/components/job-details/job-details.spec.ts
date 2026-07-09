import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JobDetails } from './job-details';
import { DataService } from '../../services/data';
import { ActivatedRoute, Router } from '@angular/router';
import { vi } from 'vitest';
import { of, throwError } from 'rxjs';
import { AuthService } from '@auth0/auth0-angular';

describe('JobDetails', () => {
  let component: JobDetails;
  let fixture: ComponentFixture<JobDetails>;
  let mockDataService: any;
  let mockRouter: any;
  let mockAuthService: any;

  beforeEach(async () => {
    mockDataService = {
      getJobById: vi.fn().mockReturnValue(of({ job_id: 'DEV-101', title: 'Test Job', status: 'Open' })),
      isLoggedIn: vi.fn().mockReturnValue(false),
      applyForJob: vi.fn().mockReturnValue(of({ message: 'Applied!' }))
    };
    mockRouter = { navigate: vi.fn() };
    mockAuthService = {
      isAuthenticated$: of(false)
    };

    await TestBed.configureTestingModule({
      imports: [JobDetails],
      providers: [
        { provide: DataService, useValue: mockDataService },
        { provide: AuthService, useValue: mockAuthService },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: { get: () => 'DEV-101' } } }
        },
        { provide: Router, useValue: mockRouter }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(JobDetails);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should fetch job details on init', () => {
    expect(mockDataService.getJobById).toHaveBeenCalledWith('DEV-101');
    expect(component.job.title).toBe('Test Job');
  });

  it('should set errorMessage if fetch fails', () => {
    mockDataService.getJobById.mockReturnValue(throwError(() => new Error('Not Found')));
    component.ngOnInit();
    expect(component.errorMessage).toContain('Unable to load job details');
  });

  it('should redirect to login if not logged in when applying', () => {
    vi.spyOn(window, 'alert').mockImplementation(() => {});
    mockDataService.isLoggedIn.mockReturnValue(false);
    component.onApply();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/login']);
  });
});
