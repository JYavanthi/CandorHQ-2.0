import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CheckListTemplate } from './check-list-template';

describe('CheckListTemplate', () => {
  let component: CheckListTemplate;
  let fixture: ComponentFixture<CheckListTemplate>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CheckListTemplate]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CheckListTemplate);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
