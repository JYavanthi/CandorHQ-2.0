
import { Component, OnInit } from '@angular/core';

import {
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors
} from '@angular/forms';

import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-basic-information',
  standalone: false,
  templateUrl: './basic-information.html',
  styleUrl: './basic-information.scss',
})
export class BasicInformation implements OnInit {

  basicInfoForm!: FormGroup;

  selectedProfilePhoto: File | null = null;

  isSaving = false;
  errorMessage = '';

  private readonly apiUrl =
    'https://localhost:7188/api/Registration/Register';

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  // INITIALIZE FORM

  initializeForm(): void {

    this.basicInfoForm = this.fb.group({

      fullName: ['', [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(100),
        Validators.pattern(/^\s*\S+(?:\s+\S+)+\s*$/)
      ]],

      username: ['', Validators.required],

      email: ['', [
        Validators.required,
        Validators.email
      ]],

      mobileNumber: ['', [
        Validators.required,
        Validators.pattern(/^[0-9]{10}$/)
      ]],

      password: ['', [
        Validators.required,
        Validators.minLength(8)
      ]],

      confirmPassword: ['', Validators.required],

      dateOfBirth: ['', Validators.required],

      gender: ['', Validators.required],

      country: ['', Validators.required],

      state: ['', Validators.required],

      city: ['', Validators.required],

      zipCode: ['', [
        Validators.required,
        Validators.pattern(/^[0-9]{5,10}$/)
      ]]

    }, {
      validators: this.passwordMatchValidator
    });

  }

  // PASSWORD VALIDATION

  passwordMatchValidator(
    control: AbstractControl
  ): ValidationErrors | null {

    const password = control.get('password')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;

    if (!password || !confirmPassword) {
      return null;
    }

    return password === confirmPassword
      ? null
      : { passwordMismatch: true };

  }

  // FORM CONTROLS

  get f() {
    return this.basicInfoForm.controls;
  }

  // VALIDATION CHECK

  isInvalid(controlName: string): boolean {

    const control = this.basicInfoForm.get(controlName);

    return !!control &&
      control.invalid &&
      (control.touched || control.dirty);

  }

  // PROFILE PHOTO

  onProfilePhotoSelected(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      this.selectedProfilePhoto = null;
      return;
    }

    const file = input.files[0];

    if (!file.type.startsWith('image/')) {
      this.errorMessage = 'Please select a valid image.';
      input.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      this.errorMessage = 'Profile photo must be less than 5 MB.';
      input.value = '';
      return;
    }

    this.errorMessage = '';
    this.selectedProfilePhoto = file;

  }

  // REGISTER API

  onNext(): void {

    this.errorMessage = '';

    if (this.basicInfoForm.invalid) {
      this.basicInfoForm.markAllAsTouched();

      if (this.basicInfoForm.get('fullName')?.hasError('pattern')) {
        this.errorMessage = 'Please enter your first name and last name.';
      }

      return;
    }

    if (this.basicInfoForm.hasError('passwordMismatch')) {
      this.errorMessage = 'Password and Confirm Password do not match.';
      return;
    }

    if (this.isSaving) {
      return;
    }

    const value = this.basicInfoForm.value;

    // SPLIT FULL NAME

    const nameParts = value.fullName.trim().split(/\s+/);

    const firstName = nameParts[0] || '';

    const lastName = nameParts.length > 1
      ? nameParts[nameParts.length - 1]
      : '';

    const middleName = nameParts.length > 2
      ? nameParts.slice(1, -1).join(' ')
      : '';

    // API REQUEST BODY

    const payload = {

      userId: 0,

      firstName: firstName,
      middleName: middleName,
      lastName: lastName,

      phoneNumber: value.mobileNumber,
      emailAddress: value.email,
      password: value.password,

      dateOfBirth: value.dateOfBirth,
      gender: value.gender,

      empId: '',
      designation: '',
      addressLine: '',
      isSameAsBusinessAddress: true,
      isActive: true,
      isDeleted: false,
      createdDt: new Date().toISOString(),
      modifiedDt: new Date().toISOString(),
      createdBy: 0,
      modifiedBy: 0

    };

    console.log('Registration Request:', payload);

    this.isSaving = true;

    this.http.post<any>(
      this.apiUrl,
      payload
    ).subscribe({

      next: (response: any) => {

        this.isSaving = false;

        console.log('Registration Response:', response);

        // CHECK API VALIDATION RESPONSE

        if (response?.success === false) {
          this.errorMessage =
            response?.message || 'Registration failed.';
          return;
        }

        // GET USER ID

        const userId =
          response?.userId ??
          response?.data?.userId ??
          response?.result?.userId;

        if (userId == null) {
          this.errorMessage =
            response?.message || 'UserId not found in API response.';
          return;
        }

        // STORE USER ID

        sessionStorage.setItem(
          'registrationUserId',
          String(userId)
        );

        // STORE ADDRESS FOR NEXT PAGE

        const addressDetails = {
          country: value.country,
          state: value.state,
          city: value.city,
          zipCode: value.zipCode
        };

        sessionStorage.setItem(
          'registrationAddress',
          JSON.stringify(addressDetails)
        );

        console.log('User ID:', userId);
        console.log('Address:', addressDetails);

        // NAVIGATE TO WORK DETAILS

this.router.navigate(['/registration/work-details']);
      },

      error: (err: any) => {

        this.isSaving = false;

        console.error('Registration API Error:', err);

        this.errorMessage =
          err?.error?.message ||
          err?.error?.title ||
          'Registration failed. Please try again.';

      }

    });

  }

}
