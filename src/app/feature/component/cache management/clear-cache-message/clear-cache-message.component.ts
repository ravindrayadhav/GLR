import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

type ClearCacheMessageData = {
  message: string;
};

@Component({
  standalone: true,
  selector: 'app-clear-cache-message',
  imports: [CommonModule, MatDialogModule],
  templateUrl: './clear-cache-message.component.html',
  styleUrl: './clear-cache-message.component.scss',
})
export class ClearCacheMessageComponent {
  constructor(
    private dialogRef: MatDialogRef<ClearCacheMessageComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ClearCacheMessageData
  ) {}

  close(): void {
    this.dialogRef.close();
  }
}
