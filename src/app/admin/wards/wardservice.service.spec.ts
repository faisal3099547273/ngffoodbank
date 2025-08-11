import { TestBed } from '@angular/core/testing';

import { WardserviceService } from './wardservice.service';

describe('WardserviceService', () => {
  beforeEach(() => TestBed.configureTestingModule({}));

  it('should be created', () => {
    const service: WardserviceService = TestBed.get(WardserviceService);
    expect(service).toBeTruthy();
  });
});
