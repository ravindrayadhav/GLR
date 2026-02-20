import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditRouterComponent } from './edit-router.component';

describe('EditRouterComponent', () => {
  let component: EditRouterComponent;
  let fixture: ComponentFixture<EditRouterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditRouterComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditRouterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
