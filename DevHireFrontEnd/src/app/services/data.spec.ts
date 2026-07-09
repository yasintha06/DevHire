import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { vi } from 'vitest';
import { DataService } from './data';

describe('DataService', () => {
  let service: DataService;
  let mockHttp: any;

  beforeEach(() => {
    mockHttp = {
      get: vi.fn(),
      post: vi.fn(),
      put: vi.fn(),
      delete: vi.fn()
    };

    TestBed.configureTestingModule({
      providers: [
        DataService,
        { provide: HttpClient, useValue: mockHttp }
      ]
    });
    service = TestBed.inject(DataService);
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should detect logged in status correctly', () => {
    expect(service.isLoggedIn()).toBe(false);
    localStorage.setItem('token', 'fake-token');
    expect(service.isLoggedIn()).toBe(true);
  });

  it('should call the correct endpoint for getJobs', () => {
    mockHttp.get.mockReturnValue(of([]));
    service.getJobs().subscribe();
    expect(mockHttp.get).toHaveBeenCalledWith('http://127.0.0.1:5001/guest/jobs');
  });

  it('should call the correct endpoint for getJobById', () => {
    mockHttp.get.mockReturnValue(of({}));
    service.getJobById('DEV-101').subscribe();
    expect(mockHttp.get).toHaveBeenCalledWith('http://127.0.0.1:5001/guest/jobs/DEV-101');
  });
});
