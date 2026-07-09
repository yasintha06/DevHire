import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JobList } from './job-list';
import { DataService } from '../../services/data';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { of } from 'rxjs';
import { AuthService } from '@auth0/auth0-angular';

describe('JobList', () => {
  let component!: JobList;
  let fixture!: ComponentFixture<JobList>;
  let mockDataService: any;
  let mockAuthService: any;

  beforeEach(async () => {
    mockDataService = {
      getJobs: vi.fn().mockReturnValue(of([
        { job_id: '1', title: 'Developer', location: 'London', salary: 50000, status: 'Open' }
      ])),
      searchJobs: vi.fn().mockReturnValue(of([])),
      applyForJob: vi.fn().mockReturnValue(of({}))
    };

    mockAuthService = {
      isAuthenticated$: of(false) // Mocking the observable
    };

    await TestBed.configureTestingModule({
      imports: [JobList],
      providers: [
        provideRouter([]),  // Provides Router + ActivatedRoute for RouterModule
        { provide: DataService, useValue: mockDataService },
        { provide: AuthService, useValue: mockAuthService }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(JobList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should fetch jobs on initialization', () => {
    expect(mockDataService.getJobs).toHaveBeenCalled();
    expect(component.jobs.length).toBe(1);
    expect(component.jobs[0].title).toBe('Developer');
  });

  it('should call searchJobs when search terms are provided', () => {
    mockDataService.searchJobs.mockReturnValue(of([]));
    component.searchLocation = 'London';
    component.searchTag = 'Python';
    component.onSearch();
    expect(mockDataService.searchJobs).toHaveBeenCalledWith('London', 'Python');
  });
});