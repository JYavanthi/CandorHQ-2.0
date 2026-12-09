import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddFilePopUP } from './add-file-pop-up';

describe('AddFilePopUP', () => {
  let component: AddFilePopUP;
  let fixture: ComponentFixture<AddFilePopUP>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AddFilePopUP]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddFilePopUP);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
