import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteRouterMessageSuccessfullyComponent } from './delete-router-message-successfully.component';

describe('DeleteRouterMessageSuccessfullyComponent', () => {
  let component: DeleteRouterMessageSuccessfullyComponent;
  let fixture: ComponentFixture<DeleteRouterMessageSuccessfullyComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteRouterMessageSuccessfullyComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeleteRouterMessageSuccessfullyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
