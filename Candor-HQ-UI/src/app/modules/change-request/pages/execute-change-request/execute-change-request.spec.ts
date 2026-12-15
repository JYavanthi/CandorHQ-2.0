import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExecuteChangeRequest } from './execute-change-request';

describe('ExecuteChangeRequest', () => {
  let component: ExecuteChangeRequest;
  let fixture: ComponentFixture<ExecuteChangeRequest>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ExecuteChangeRequest]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExecuteChangeRequest);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
