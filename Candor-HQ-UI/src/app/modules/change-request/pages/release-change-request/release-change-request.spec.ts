import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReleaseChangeRequest } from './release-change-request';

describe('ReleaseChangeRequest', () => {
  let component: ReleaseChangeRequest;
  let fixture: ComponentFixture<ReleaseChangeRequest>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ReleaseChangeRequest]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReleaseChangeRequest);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
