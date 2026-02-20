import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

type ClearCacheDialogData = {
  title: string;
  message: string;
};

@Component({
  standalone: true,
  selector: 'app-clear-cache',
  imports: [CommonModule, MatDialogModule],
  templateUrl: './clear-cache.component.html',
  styleUrl: './clear-cache.component.scss',
})
export class ClearCacheComponent {
  title = '';
  message = '';
  busy = false;

  constructor(
    private dialogRef: MatDialogRef<ClearCacheComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ClearCacheDialogData
  ) {
    this.title = data.title;
    this.message = data.message;
  }

  cancel(): void {
    this.dialogRef.close(false);
  }

  confirm(): void {
    this.busy = true;

    // simulate API delay
    setTimeout(() => {
      this.busy = false;
      this.dialogRef.close(true);
    }, 800);
  }
}
