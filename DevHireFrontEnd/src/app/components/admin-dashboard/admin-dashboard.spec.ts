import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AdminDashboard } from './admin-dashboard';
import { DataService } from '../../services/data';
import { vi } from 'vitest';
import { of } from 'rxjs';

describe('AdminDashboard', () => {
  let component!: AdminDashboard;
  let fixture!: ComponentFixture<AdminDashboard>;
  let mockDataService: any;

  beforeEach(async () => {
    mockDataService = {
      getAdminJobs: vi.fn().mockReturnValue(of([{ job_id: 'DEV-100', title: 'Dev Role', status: 'Open' }])),
      getAnalytics: vi.fn().mockReturnValue(of([{ _id: 'Python', average_salary: 50000 }])),
      deleteJob: vi.fn().mockReturnValue(of({})),
      updateJob: vi.fn().mockReturnValue(of({})),
      PostJob: vi.fn().mockReturnValue(of({}))
    };

    await TestBed.configureTestingModule({
      imports: [AdminDashboard],
      providers: [{ provide: DataService, useValue: mockDataService }]
    }).compileComponents();

    fixture = TestBed.createComponent(AdminDashboard);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should load jobs on init', () => {
    expect(mockDataService.getAdminJobs).toHaveBeenCalled();
  });

  it('should trigger deletion when confirmed', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    component.onDelete('DEV-100');
    expect(mockDataService.deleteJob).toHaveBeenCalledWith('DEV-100');
  });

  it('should NOT delete if user cancels confirmation', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    component.onDelete('DEV-100');
    expect(mockDataService.deleteJob).not.toHaveBeenCalled();
  });
});