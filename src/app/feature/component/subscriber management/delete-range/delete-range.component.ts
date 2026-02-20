import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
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

type DeleteRangeDialogData = {
  title: string;
  range: SubscriberRange;
};

@Component({
  standalone: true,
  selector: 'app-delete-range',
  imports: [CommonModule, MatDialogModule,NgxSpinnerModule],
  templateUrl: './delete-range.component.html',
  styleUrl: './delete-range.component.scss',
})
export class DeleteRangeComponent {
  title = '';
  range!: SubscriberRange;

  constructor(
    private spinner: NgxSpinnerService,
    private dialogRef: MatDialogRef<DeleteRangeComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DeleteRangeDialogData
  ) {
    this.title = data.title;
    this.range = data.range;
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

  formatRange(): string {
    return `${this.range.rangeStart} - ${this.range.rangeEnd}`;
  }
}
