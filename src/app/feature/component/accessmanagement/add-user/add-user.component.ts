// =====================================================
// 2) add-user.component.ts
// =====================================================
import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { UserManagementApiService } from '../../../../core/services/user-management-api.service';
import { NgxSpinnerModule,NgxSpinnerService } from 'ngx-spinner';
@Component({
  selector: 'app-add-user',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatIconModule,
    MatButtonModule,
    NgMultiSelectDropDownModule,
  ],
  templateUrl: './add-user.component.html',
  styleUrl: './add-user.component.scss',
})
export class AddUserComponent implements OnInit {
  addUserFormGroup!: FormGroup;
  submitted = false;
  isSaving = false;

  constructor(
    private fb: FormBuilder,
    private spinner: NgxSpinnerService,
    private userApi: UserManagementApiService,
    public dialogRef: MatDialogRef<AddUserComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    this.addUserFormGroup = this.fb.group({
      userName: ['', Validators.required],
      password: ['', Validators.required],
      emailId: ['', [Validators.required, Validators.email]],
      phoneNumber: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],

      // backend example shows type=undefined
      type: ['undefined', Validators.required],
      roles: ['-1008315750', Validators.required],
    });
  }

  get f() {
    return this.addUserFormGroup.controls;
  }

  onAdd(): void {
    this.spinner.show();
    this.submitted = true;
    if (this.addUserFormGroup.invalid) return;

    const v = this.addUserFormGroup.value;

    const payload = {
      username: String(v.userName ?? '').trim(),
      password: String(v.password ?? ''),
      emailId: String(v.emailId ?? '').trim(),
      phone: String(v.phoneNumber ?? '').trim(),
      type: String(v.type ?? 'undefined'),
      roles: String(v.roles ?? '-1008315750'),
      startDate: this.datetimeLocalToApi(v.startDate),
      endDate: this.datetimeLocalToApi(v.endDate),
    };

    this.isSaving = true;

    this.userApi.createUser(payload).subscribe({
      next: (resText: string) => {
        console.log('createUser response:', resText);
        this.isSaving = false;

        alert('User Created Successfully');

        // ✅ return created + username so parent reload can retry until user appears
        this.dialogRef.close({ created: true, userName: payload.username });
      },
      error: (err) => {
        console.error('Create user failed:', err);
        this.isSaving = false;
        alert('Create user failed');
      },
    });
     setTimeout(() => {
      this.spinner.hide();
    }, 1000)
  }

  private datetimeLocalToApi(value: string): string {
    if (!value) return '';
    // "2026-01-06T06:00" -> "2026-01-06 06:00:00.0"
    return value.replace('T', ' ') + ':00.0';
  }

  onClose(): void {
    this.dialogRef.close({ created: false });
  }
}
