import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NewChangeRequest } from './new-change-request';

describe('NewChangeRequest', () => {
  let component: NewChangeRequest;
  let fixture: ComponentFixture<NewChangeRequest>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NewChangeRequest]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NewChangeRequest);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
