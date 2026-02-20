import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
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

type ProtocolOption = { value: string; label: string };

type EditHlrDialogData = {
  title: string;
  hlr: ConnectedHlr;
  protocols?: ProtocolOption[];
};

@Component({
  standalone: true,
  selector: 'app-edit-hlr',
  imports: [CommonModule, FormsModule, MatDialogModule,NgxSpinnerModule],
  templateUrl: './edit-hlr.component.html',
  styleUrl: './edit-hlr.component.scss',
})
export class EditHlrComponent {
  title = '';
  form!: ConnectedHlr;
  protocols: ProtocolOption[] = [
    { value: 'M3UA/SCTP', label: 'M3UA/SCTP' },
    { value: 'M3UA/TCP', label: 'M3UA/TCP' },
    { value: 'SCCP', label: 'SCCP' },
  ];

  constructor(
    private spinner: NgxSpinnerService,
    private dialogRef: MatDialogRef<EditHlrComponent>,
    @Inject(MAT_DIALOG_DATA) public data: EditHlrDialogData
  ) {
    this.title = data.title;
    this.form = { ...data.hlr }; // ✅ clone for editing
    if (data.protocols?.length) this.protocols = data.protocols;
  }

  cancel(): void {
    this.dialogRef.close(); // undefined
  }

  save(): void {
    this.spinner.show();
    if (!this.form.name || !this.form.gtAddress || !this.form.ip || !this.form.port) return;
    this.dialogRef.close(this.form); // ✅ return updated object
    setTimeout(() => {
      this.spinner.hide();
    }, 1000)
  }
}
