import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ApproveChangeRequest } from './approve-change-request';

describe('ApproveChangeRequest', () => {
  let component: ApproveChangeRequest;
  let fixture: ComponentFixture<ApproveChangeRequest>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ApproveChangeRequest]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ApproveChangeRequest);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
