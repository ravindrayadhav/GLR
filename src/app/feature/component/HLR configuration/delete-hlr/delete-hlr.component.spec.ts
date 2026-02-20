import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteHlrComponent } from './delete-hlr.component';

describe('DeleteHlrComponent', () => {
  let component: DeleteHlrComponent;
  let fixture: ComponentFixture<DeleteHlrComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteHlrComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeleteHlrComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
