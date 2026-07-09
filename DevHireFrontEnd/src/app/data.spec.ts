import { TestBed } from '@angular/core/testing';
import { HttpClient } from '@angular/common/http';
import { vi } from 'vitest';
import { of } from 'rxjs';
import { DataService } from './services/data';

describe('DataService (root)', () => {
  let service: DataService;
  let mockHttp: any;

  beforeEach(() => {
    mockHttp = { get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() };
    TestBed.configureTestingModule({
      providers: [
        DataService,
        { provide: HttpClient, useValue: mockHttp }
      ]
    });
    service = TestBed.inject(DataService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
