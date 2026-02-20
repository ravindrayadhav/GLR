import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddRouterComponent } from './add-router.component';

describe('AddRouterComponent', () => {
  let component: AddRouterComponent;
  let fixture: ComponentFixture<AddRouterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddRouterComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddRouterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
