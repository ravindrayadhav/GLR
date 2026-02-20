
import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NgMultiSelectDropDownModule } from 'ng-multiselect-dropdown';
import { UserManagementApiService } from '../../../../core/services/user-management-api.service';
import { NgxSpinnerModule,NgxSpinnerService } from 'ngx-spinner';
@Component({
  selector: 'app-edit-user',
  standalone: true,
  imports: [NgMultiSelectDropDownModule, CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './edit-user.component.html',
  styleUrl: './edit-user.component.scss',
})
export class EditUserComponent implements OnInit {
  editUserForm!: FormGroup;
  submitted = false;
  showPassword = false;
  isLoading = false;

  row: any;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<EditUserComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private userApi: UserManagementApiService,
    private spinner: NgxSpinnerService
  ) {}

  ngOnInit(): void {
    // ✅ supports both: data:{row} OR data:row
    this.row = this.data?.row ?? this.data;
    console.log('Edit row:', this.row);

    this.createForm();

    // ✅ patch AFTER form exists (safe in dialogs)
    setTimeout(() => {
      if (!this.row) return;

      const startConverted = this.apiDateToDatetimeLocal(this.row.creationDate);
      const endConverted = this.apiDateToDatetimeLocal(this.row.modifyDate);

      this.editUserForm.patchValue({
        name: this.row.userName ?? '',
        email: this.row.emailId ?? '',
        phonenumber: this.row.phone ?? '',
        password: this.row.password ?? '',
        startDateTime: startConverted,
        endDateTime: endConverted,
      });

      console.log('Converted start:', startConverted);
      console.log('Converted end:', endConverted);
      console.log('Patched form value:', this.editUserForm.value);
    }, 0);
  }

  private createForm(): void {
    this.editUserForm = this.fb.group({
      name: ['', [Validators.required, Validators.maxLength(50)]],
      email: ['', [Validators.required, Validators.email]],
      phonenumber: ['', [Validators.required, Validators.maxLength(15)]],
      password: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(20)]],
      startDateTime: ['', [Validators.required]],
      endDateTime: ['', [Validators.required]],
    });
  }

  get f() {
    return this.editUserForm.controls;
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onClose(): void {
    this.dialogRef.close(false);
  }

  // ✅ API format: "2026-01-06 06:00:26.0"
  // ✅ Needed for <input type="datetime-local">: "2026-01-06T06:00"
  private apiDateToDatetimeLocal(value: any): string {
    if (!value) return '';

    let s = String(value).trim();

    // remove trailing ".0"
    s = s.replace(/\.0$/, '');

    // space -> T
    s = s.replace(' ', 'T');

    // "YYYY-MM-DDTHH:mm:ss" -> "YYYY-MM-DDTHH:mm"
    if (s.length >= 16) s = s.substring(0, 16);

    // validate final format
    return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(s) ? s : '';
  }

  // ✅ datetime-local -> API format "YYYY-MM-DD HH:mm:ss.0"
  private datetimeLocalToApi(value: string): string {
    if (!value) return '';
    return value.replace('T', ' ') + ':00.0';
  }
onAdd(): void {
  this.spinner.show();
    this.submitted = true;
    if (this.editUserForm.invalid) return;

    this.isLoading = true;

    // ✅ roles should come from row
    const rolesValue = String(this.row?.roles ?? '-1008315750');

    const payload = {
      userId: String(this.row?.userId ?? ''),
      username: String(this.editUserForm.value.name ?? ''),
      password: String(this.editUserForm.value.password ?? ''),
      emailId: String(this.editUserForm.value.email ?? ''),
      phone: String(this.editUserForm.value.phonenumber ?? ''),
      type: '',                 // ✅ type=&
      roles: rolesValue,        // ✅ roles=...
    };

    console.log('Calling updateUser payload:', payload);

    this.userApi.updateUser(payload).subscribe({
      next: (res: string) => {
        console.log('updateUser API response:', res);
        alert('User Updated Successfully');
        this.isLoading = false;

        // ✅ return true to refresh table in parent
        this.dialogRef.close(true);
      },
      error: (err) => {
        console.error('updateUser API error:', err);
        alert('Update failed');
        this.isLoading = false;
      },
    });
    setTimeout(() => {
      this.spinner.hide();
    }, 1000)
  }
  // onAdd(): void {
  //   this.submitted = true;
  //   if (this.editUserForm.invalid) return;

  //   this.isLoading = true;

  //   const payload = {
  //     userId: String(this.row.userId),
  //     username: String(this.editUserForm.get('name')?.value),
  //     password: String(this.editUserForm.get('password')?.value),
  //     emailId: String(this.editUserForm.get('email')?.value),
  //     phone: String(this.editUserForm.get('phonenumber')?.value),
  //     startDate: this.datetimeLocalToApi(this.editUserForm.get('startDateTime')?.value),
  //     endDate: this.datetimeLocalToApi(this.editUserForm.get('endDateTime')?.value),
  //   };

  //   console.log('Edit payload:', payload);

  //   this.userApi.editUser(payload).subscribe({
  //     next: (res: string) => {
  //       console.log('Edit API response:', res);
  //       alert('User Updated Successfully');
  //       this.isLoading = false;

  //       // ✅ send "true" back so parent can refresh table
  //       this.dialogRef.close(true);
  //     },
  //     error: (err) => {
  //       console.error('Edit API error:', err);
  //       alert('Update failed');
  //       this.isLoading = false;
  //     },
  //   });
  // }
}
