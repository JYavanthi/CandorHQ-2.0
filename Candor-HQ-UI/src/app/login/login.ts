
import { Component } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators
} from '@angular/forms';
import { HttpClient, HttpHeaders } from '@angular/common/http';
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
  private profileUrl = 'https://localhost:7188/api/Auth/GetLoggedInUser';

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

        if (!response.success) {
          this.isLoading = false;
          alert(response.message || 'Login failed.');
          return;
        }

        // Store login details
        sessionStorage.setItem('token', response.token);
        sessionStorage.setItem('userId', response.userId.toString());
        sessionStorage.setItem('emailAddress', response.emailAddress);

        // Get logged-in user details using JWT
        const headers = new HttpHeaders({
          Authorization: `Bearer ${response.token}`
        });

        this.http.get<any>(this.profileUrl, { headers }).subscribe({

          next: (profileResponse) => {

            const user = profileResponse.data ?? profileResponse;

            if (profileResponse.success !== true) {
              this.isLoading = false;
              alert('Unable to retrieve user details.');
              return;
            }

            // Store database user details
            const role = user.isAdmin === true ? 'Admin' : 'User';

            sessionStorage.setItem('userRole', role);
            sessionStorage.setItem(
              'userName',
              user.fullName || user.firstName || ''
            );

            this.isLoading = false;

            console.log('Logged-in User:', user);
            console.log('User ID:', user.userId);
            console.log('User Role:', role);
            console.log('Designation:', user.designation);

            // Role-based navigation
            if (user.isAdmin === true) {

              this.router.navigate([
                '/dashboard/home'
              ]);

            } else {

              this.router.navigate([
                '/dashboard/change-request/my-assigned-tasks'
              ]);

            }

          },

          error: (error) => {

            this.isLoading = false;

            console.error('Get Logged In User Error:', error);

            // Clear invalid login session
            sessionStorage.clear();

            alert(
              'Login successful, but unable to retrieve user details.'
            );

          }

        });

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
