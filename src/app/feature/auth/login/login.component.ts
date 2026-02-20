import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormGroup,
  FormControl,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router } from '@angular/router';

import { LoginAuthService, LoginResponse } from '../../../core/services/login-auth.service';
import { ToastService } from '../../../core/services/toast.service';
import { MATERIAL_IMPORTS } from '../../../shared/material/material.imports';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MATERIAL_IMPORTS],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  hide = true;
  isLoading = false;

  loginForm = new FormGroup({
    username: new FormControl('', Validators.required),
    password: new FormControl('', Validators.required),
  });

  constructor(
    private auth: LoginAuthService,
    private router: Router,
    private toast: ToastService
  ) {}

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      this.toast.warning('Please enter username and password');
      return;
    }

    const username = this.loginForm.value.username!;
    const password = this.loginForm.value.password!;

    this.isLoading = true;

    this.auth.login(username, password).subscribe({
      next: (res: LoginResponse) => {   // ✅ FIX HERE
        this.isLoading = false;

        if (res.status === 'true') {
          this.toast.success(res.msg || 'Login Success');
          const landingUrl = res.landingUrl || '/dashboard';
          this.router.navigateByUrl(landingUrl);
        } else {
          this.toast.error(res.msg || 'Invalid username or password');
        }
      },
      error: () => {
        this.isLoading = false;
        this.toast.error('Server error. Please try again.');
      },
    });
  }
}
