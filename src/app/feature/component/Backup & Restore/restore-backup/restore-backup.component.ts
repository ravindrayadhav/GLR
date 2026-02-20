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

type RestoreBackupDialogData = {
  title: string;
  backup: BackupRow;
};

@Component({
  standalone: true,
  selector: 'app-restore-backup',
  imports: [CommonModule,NgxSpinnerModule],
  templateUrl: './restore-backup.component.html',
  styleUrl: './restore-backup.component.scss',
})
export class RestoreBackupComponent {
  title = '';
  restoring = false;

  constructor(
    private spinner: NgxSpinnerService,
    private dialogRef: MatDialogRef<RestoreBackupComponent>,
    @Inject(MAT_DIALOG_DATA) public data: RestoreBackupDialogData
  ) {
    this.title = data.title;
  }

  cancel(): void {
    this.dialogRef.close(false);
  }

  confirmRestore(): void {
    this.spinner.show();
    this.restoring = true;

    // simulate restore delay
    setTimeout(() => {
    
      this.restoring = false;
      this.dialogRef.close(true);
      this.spinner.hide();
    }, 1500);
  }
}
