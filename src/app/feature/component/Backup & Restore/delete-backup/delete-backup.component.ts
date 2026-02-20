import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';

type BackupRow = {
  timestamp: string;
  description: string;
  size: string;
  components: string;
};

type DeleteBackupDialogData = {
  title: string;
  backup: BackupRow;
};

@Component({
  standalone: true,
  selector: 'app-delete-backup',
  imports: [CommonModule,NgxSpinnerModule],
  templateUrl: './delete-backup.component.html',
  styleUrl: './delete-backup.component.scss',
})
export class DeleteBackupComponent {
  title = '';

  constructor(
    private spinner: NgxSpinnerService,
    private dialogRef: MatDialogRef<DeleteBackupComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DeleteBackupDialogData
  ) {
    this.title = data.title;
  }

  cancel(): void {
    this.dialogRef.close(false);
  }

  confirmDelete(): void {
    this.spinner.show();
    this.dialogRef.close(true); // ✅ return confirmation
     setTimeout(() => {
      this.spinner.hide();
    }, 1000)
  }
}
