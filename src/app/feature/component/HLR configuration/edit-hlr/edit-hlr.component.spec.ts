import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EditHlrComponent } from './edit-hlr.component';

describe('EditHlrComponent', () => {
  let component: EditHlrComponent;
  let fixture: ComponentFixture<EditHlrComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EditHlrComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EditHlrComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
