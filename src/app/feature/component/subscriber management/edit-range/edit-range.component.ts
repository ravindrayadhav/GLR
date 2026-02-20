import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { NgxSpinnerModule, NgxSpinnerService } from 'ngx-spinner';

export type SubscriberRange = {
  imsiPrefix: string;
  rangeStart: string;
  rangeEnd: string;
  homePlmn: string;
  hlr: string;
  cachedSubs: number;
  status: 'Active' | 'Inactive';
};

type HlrOption = { id: string; name: string };

type EditRangeDialogData = {
  title: string;
  range: SubscriberRange;
  hlrOptions: HlrOption[];
};

@Component({
  standalone: true,
  selector: 'app-edit-range',
  imports: [CommonModule, FormsModule, MatDialogModule,NgxSpinnerModule],
  templateUrl: './edit-range.component.html',
  styleUrl: './edit-range.component.scss',
})
export class EditRangeComponent {
  title = '';
  form!: SubscriberRange;
  hlrOptions: HlrOption[] = [];

  constructor(
    private spinner: NgxSpinnerService,
    private dialogRef: MatDialogRef<EditRangeComponent>,
    @Inject(MAT_DIALOG_DATA) public data: EditRangeDialogData
  ) {
    this.title = data.title;
    this.form = { ...data.range };          // ✅ clone to edit
    this.hlrOptions = data.hlrOptions ?? [];
  }

  cancel(): void {
    this.dialogRef.close();                 // returns undefined
  }

  save(): void {
    this.spinner.show();
    // minimal validation
    if (!this.form.imsiPrefix || !this.form.rangeStart || !this.form.rangeEnd || !this.form.homePlmn) return;

    this.dialogRef.close(this.form);        // ✅ return updated row
     setTimeout(() => {
      this.spinner.hide();
    }, 1000)
  }
}
