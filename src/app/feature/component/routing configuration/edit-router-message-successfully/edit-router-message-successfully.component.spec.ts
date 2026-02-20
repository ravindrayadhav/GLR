import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditRouterMessageSuccessfullyComponent } from './edit-router-message-successfully.component';

describe('EditRouterMessageSuccessfullyComponent', () => {
  let component: EditRouterMessageSuccessfullyComponent;
  let fixture: ComponentFixture<EditRouterMessageSuccessfullyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditRouterMessageSuccessfullyComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditRouterMessageSuccessfullyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
