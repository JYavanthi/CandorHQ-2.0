import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CheckListTempAdd } from './check-list-temp-add';

describe('CheckListTempAdd', () => {
  let component: CheckListTempAdd;
  let fixture: ComponentFixture<CheckListTempAdd>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CheckListTempAdd]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CheckListTempAdd);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
