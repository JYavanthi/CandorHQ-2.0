
import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators
} from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-security',
  standalone: false,
  templateUrl: './security.html',
  styleUrl: './security.scss'
})
export class Security implements OnInit {

  private apiUrl = 'https://localhost:7188/api/UserSecurity/Save';

  securityForm: FormGroup;

  isSaving = false;
  private userId = 0;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router
  ) {
    this.securityForm = this.fb.group({

      securityQuestion1: ['', Validators.required],
      securityAnswer1: ['', Validators.required],

      emailOtp: ['', [
        Validators.required,
        Validators.pattern(/^[0-9]{6}$/)
      ]],

      mobileOtp: ['', [
        Validators.required,
        Validators.pattern(/^[0-9]{6}$/)
      ]],

      preferredLanguage: [''],
      timeZone: [''],
      notificationPreference: [''],

      acceptedTerms: [false, Validators.requiredTrue]

    });
  }

  ngOnInit(): void {

    const storedUserId =
      sessionStorage.getItem('registrationUserId');

    if (!storedUserId || Number(storedUserId) <= 0) {

      alert(
        'Registration ID not found. Please complete Basic Information first.'
      );

      this.router.navigate(['/registration/basic-information']);
      return;
    }

    this.userId = Number(storedUserId);

    console.log('Registration User ID:', this.userId);

  }

  // Email and mobile OTP buttons
  // Actual OTP APIs need to be connected separately.
  sendOtpNotice(type: 'email' | 'mobile'): void {

    alert(
      `${type === 'email' ? 'Email' : 'Mobile'} OTP API is not connected yet.`
    );

  }

  // Final account creation
  createAccount(): void {

    if (this.isSaving) {
      return;
    }

    if (this.securityForm.invalid) {

      this.securityForm.markAllAsTouched();

      alert(
        'Please complete the security details, enter both OTPs and accept Terms & Conditions.'
      );

      return;
    }

    if (!this.userId) {

      alert('Registration User ID is missing.');

      this.router.navigate(['/registration/basic-information']);
      return;
    }

    const value = this.securityForm.getRawValue();

    // Retrieve Basic Information details
    const userName =
      sessionStorage.getItem('registrationUsername') || '';

    const emailAddress =
      sessionStorage.getItem('registrationEmail') || '';

    const mobileNumber =
      sessionStorage.getItem('registrationMobile') || '';

    const password =
      sessionStorage.getItem('registrationPassword') || '';

    // Check required registration details
    if (!userName || !emailAddress || !mobileNumber || !password) {

      console.error('Missing registration session values:', {
        userName: !!userName,
        emailAddress: !!emailAddress,
        mobileNumber: !!mobileNumber,
        password: !!password
      });

      alert(
        'Basic Information details are missing. Please complete registration details first.'
      );

      return;
    }

    const currentDate = new Date().toISOString();

    // Payload matching your Swagger request
    const payload = {

      securityPreferenceId: 0,

      userId: this.userId,

      securityQuestion1: value.securityQuestion1,
      securityAnswer1: value.securityAnswer1,

      securityQuestion2: '',
      securityAnswer2: '',

      emailOtp: value.emailOtp,
      mobileOtp: value.mobileOtp,

      userName: userName,
      emailAddress: emailAddress,
      mobileNumber: mobileNumber,
      password: password,

      isActive: true,
      isDeleted: false,

      createdBy: this.userId,
      createdDate: currentDate,

      modifiedBy: this.userId,
      modifiedDate: currentDate

    };

    console.log('Security API Payload:', {
      ...payload,
      password: '********',
      emailOtp: '******',
      mobileOtp: '******'
    });

    this.isSaving = true;

    this.http.post<any>(this.apiUrl, payload).subscribe({

      next: (response) => {

        this.isSaving = false;

        if (response?.success === false) {

          alert(response.message || 'Unable to create your account.');
          return;
        }

        console.log('Account created successfully:', response);

        alert(
          'Your CandorHQ account has been created successfully!'
        );

        // Clear registration data after successful account creation
        sessionStorage.removeItem('registrationUserId');
        sessionStorage.removeItem('registrationAddress');
        sessionStorage.removeItem('registrationEmail');
        sessionStorage.removeItem('registrationMobile');
        sessionStorage.removeItem('registrationUsername');
        sessionStorage.removeItem('registrationPassword');

        // Navigate to Login
        this.router.navigate(['/login']);

      },

      error: (error) => {

        this.isSaving = false;

        console.error('Security API Error:', error);

        alert(
          error.error?.message ||
          error.error?.title ||
          'Unable to create your account. Please try again.'
        );

      }

    });

  }

  // Back to Work Details
  goBack(): void {

    this.router.navigate(['/registration/work-details']);

  }

}
