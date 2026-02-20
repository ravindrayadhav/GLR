import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteRouterComponent } from './delete-router.component';

describe('DeleteRouterComponent', () => {
  let component: DeleteRouterComponent;
  let fixture: ComponentFixture<DeleteRouterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteRouterComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeleteRouterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
