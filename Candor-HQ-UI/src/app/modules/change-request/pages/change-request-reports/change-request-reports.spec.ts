import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ChangeRequestReports } from './change-request-reports';

describe('ChangeRequestReports', () => {
  let component: ChangeRequestReports;
  let fixture: ComponentFixture<ChangeRequestReports>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ChangeRequestReports]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ChangeRequestReports);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
