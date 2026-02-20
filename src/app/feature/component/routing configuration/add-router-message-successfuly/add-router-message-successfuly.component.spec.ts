import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddRouterMessageSuccessfulyComponent } from './add-router-message-successfuly.component';

describe('AddRouterMessageSuccessfulyComponent', () => {
  let component: AddRouterMessageSuccessfulyComponent;
  let fixture: ComponentFixture<AddRouterMessageSuccessfulyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddRouterMessageSuccessfulyComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddRouterMessageSuccessfulyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
