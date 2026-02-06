import { Component } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-signup-component',
  standalone: false,
  templateUrl: './signup-component.html',
  styleUrl: './signup-component.css',
})
export class SignupComponent {

  signupForm!: FormGroup;
  loading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.signupForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [
        Validators.required,
        Validators.minLength(6),
        Validators.pattern(/^(?=.*[A-Z])(?=.*[a-z])(?=.*\d).+$/)
      ]]
    });
  }

  submit(): void {
    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    const start = Date.now(); // ⏱ start time

    this.authService.signup(this.signupForm.value).subscribe({
      next: () => {
        const delay = Math.max(0, 200 - (Date.now() - start));

        setTimeout(() => {
          this.loading = false;
          this.router.navigate(['/login']);
        }, delay);
      },
      error: (err) => {
        const delay = Math.max(0, 5000 - (Date.now() - start));

        setTimeout(() => {
          this.loading = false;

          if (err.status === 409) {
            this.errorMessage = err.error?.message || 'User already exists';
            this.signupForm.setErrors({ conflict: true });
          } else {
            this.errorMessage = 'Signup failed. Try again.';
          }
        }, delay);
      }
    });
  }
}