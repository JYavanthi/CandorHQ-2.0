import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyAssignedTasks } from './my-assigned-tasks';

describe('MyAssignedTasks', () => {
  let component: MyAssignedTasks;
  let fixture: ComponentFixture<MyAssignedTasks>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MyAssignedTasks]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MyAssignedTasks);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
