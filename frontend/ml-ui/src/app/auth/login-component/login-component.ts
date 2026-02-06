import { Component } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-login-component',
  standalone: false,
  templateUrl: './login-component.html',
  styleUrl: './login-component.css',
})
export class LoginComponent {

  loginForm!: FormGroup;
  loading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      identifier: ['', Validators.required],
      password: ['', Validators.required]
    });
  }

  submit(): void {
    // ❌ Prevent API call if form invalid
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.authService.login(this.loginForm.value).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {

  // ⏳ hold loading for 5 seconds
  setTimeout(() => {
    this.loading = false;

    if (err.status === 401) {
      this.errorMessage = 'Invalid username/email or password';
      this.loginForm.setErrors({ invalidLogin: true });
    } else {
      this.errorMessage = 'Something went wrong. Try again.';
    }

  }, 200); // ✅ 5 seconds
}

    });
  }
}