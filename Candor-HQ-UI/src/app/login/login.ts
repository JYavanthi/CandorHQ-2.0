
import { Component } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators
} from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {

  loginForm: FormGroup;

  showPassword = false;
  isLoading = false;

  private apiUrl = 'https://localhost:7188/api/Auth/Login';

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router
  ) {

    this.loginForm = this.fb.group({
      email: ['', [
        Validators.required,
        Validators.email
      ]],

      password: ['', [
        Validators.required
      ]],

      rememberMe: [true]
    });

  }

  // Login API
  onLogin(): void {

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    const payload = {
      emailAddress: this.loginForm.value.email.trim(),
      password: this.loginForm.value.password
    };

    this.http.post<any>(this.apiUrl, payload).subscribe({

      next: (response) => {

        this.isLoading = false;

        if (response.success) {

          // Store login details
          sessionStorage.setItem('token', response.token);
          sessionStorage.setItem('userId', response.userId.toString());
          sessionStorage.setItem('emailAddress', response.emailAddress);

          // Navigate to dashboard
          this.router.navigate(['/dashboard/home']);

        } else {
          alert(response.message || 'Login failed.');
        }

      },

      error: (error) => {

        this.isLoading = false;

        console.error('Login API Error:', error);

        alert(
          error.error?.message ||
          'Invalid email address or password.'
        );

      }

    });

  }

  // Toggle Password Visibility
  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

}
