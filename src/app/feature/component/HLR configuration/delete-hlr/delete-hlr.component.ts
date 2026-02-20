import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';

export type ConnectedHlr = {
  name: string;
  gtAddress: string;
  ip: string;
  port: number;
  protocol: string;
  linkStatus: 'Up' | 'Down';
  txPerHour: number;
};

type DeleteHlrDialogData = {
  title: string;
  hlr: ConnectedHlr;
};

@Component({
  standalone: true,
  selector: 'app-delete-hlr',
  imports: [CommonModule, MatDialogModule,NgxSpinnerModule],
  templateUrl: './delete-hlr.component.html',
  styleUrl: './delete-hlr.component.scss',
})
export class DeleteHlrComponent {
  title = '';
  hlr!: ConnectedHlr;

  constructor(
    private spinner: NgxSpinnerService,
    private dialogRef: MatDialogRef<DeleteHlrComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DeleteHlrDialogData
  ) {
    this.title = data.title;
    this.hlr = data.hlr;
  }

  cancel(): void {
    this.dialogRef.close(false);
  }

  confirmDelete(): void {
    this.spinner.show();
    this.dialogRef.close(true);
     setTimeout(() => {
      this.spinner.hide();
    }, 1000)
  }

  ipPort(): string {
    return `${this.hlr.ip}:${this.hlr.port}`;
  }
}
