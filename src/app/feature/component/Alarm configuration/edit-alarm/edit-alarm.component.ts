import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';

export type Severity = 'Major' | 'Critical';

export type AlarmThreshold = {
  alarmType: string;
  severity: Severity;
  threshold: string;
  duration: string;
  enabled: boolean;
};

type EditAlarmDialogData = {
  title: string;
  alarm: AlarmThreshold;
};

@Component({
  standalone: true,
  selector: 'app-edit-alarm',
  imports: [CommonModule, FormsModule, MatDialogModule,NgxSpinnerModule],
  templateUrl: './edit-alarm.component.html',
  styleUrl: './edit-alarm.component.scss',
})
export class EditAlarmComponent {
  title = '';
  form!: AlarmThreshold;

  constructor(
    private spinner: NgxSpinnerService,
    private dialogRef: MatDialogRef<EditAlarmComponent>,
    @Inject(MAT_DIALOG_DATA) public data: EditAlarmDialogData
  ) {
    this.title = data.title;
    this.form = { ...data.alarm }; // ✅ clone for edit
  }

  cancel(): void {
    this.dialogRef.close();
  }

  save(): void {
    this.spinner.show();
    if (!this.form.alarmType || !this.form.threshold || !this.form.duration) return;
    this.dialogRef.close(this.form);
    setTimeout(() => {
      this.spinner.hide();
    }, 1000)
  }
}
