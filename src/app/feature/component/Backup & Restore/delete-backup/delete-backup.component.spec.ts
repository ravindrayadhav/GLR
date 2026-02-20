import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeleteBackupComponent } from './delete-backup.component';

describe('DeleteBackupComponent', () => {
  let component: DeleteBackupComponent;
  let fixture: ComponentFixture<DeleteBackupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeleteBackupComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeleteBackupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
