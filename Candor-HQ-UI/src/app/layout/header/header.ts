
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-header',
  standalone: false,
  templateUrl: './header.html',
  styleUrl: './header.scss'
})
export class Header implements OnInit {

  userName: string = 'Loading...';
  userRole: string = 'Loading...';
  userId: number | string = '';

  private apiUrl = 'https://localhost:7188/api/Auth/GetLoggedInUser';

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.getLoggedInUser();
  }

  getLoggedInUser(): void {

    const token = sessionStorage.getItem('token');

    console.log('JWT Token:', token);

    if (!token) {
      console.error('JWT token not found.');
      this.userName = 'Not logged in';
      this.userRole = '';
      return;
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`
    });

    this.http.get<any>(this.apiUrl, { headers }).subscribe({

      next: (response) => {

        console.log('Complete API Response:', response);

        if (response?.success && response?.data) {

          const user = response.data;

          this.userName = user.fullName || '';
          this.userId = user.userId ?? '';
          this.userRole = user.designation || 'User';

          console.log('Assigned Header Values:', {
            userName: this.userName,
            userRole: this.userRole,
            userId: this.userId
          });

          this.cdr.detectChanges();

        } else {
          console.error('User data is missing in API response.');
        }

      },

      error: (error) => {
        console.error('Get Logged In User API Error:', error);
        this.userName = 'Unable to load';
        this.cdr.detectChanges();
      }

    });
  }
}
