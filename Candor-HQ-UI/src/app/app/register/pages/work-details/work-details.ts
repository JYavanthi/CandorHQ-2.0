
import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators
} from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
  selector: 'app-work-details',
  standalone: false,
  templateUrl: './work-details.html',
  styleUrl: './work-details.scss'
})
export class WorkDetails implements OnInit {

  private apiUrl = 'https://localhost:7188/api/UserWorkDetail/Save';

  isSaving = false;
  private userId = 0;

  workDetailsForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router
  ) {

    // Initialize Work Details form
    this.workDetailsForm = this.fb.group({
      companyName: ['', Validators.required],
      employeeId: [''],
      department: ['', Validators.required],
      designation: ['', Validators.required],
      managerName: [''],
      workEmail: ['', [Validators.required, Validators.email]],
      userRole: ['', Validators.required],
      accessLevel: ['', Validators.required],
      projectAssignment: [[]]
    });

  }

  // Get registered User ID
  ngOnInit(): void {

    const storedUserId = sessionStorage.getItem('registrationUserId');

    if (!storedUserId || Number(storedUserId) <= 0) {

      alert('Registration ID not found. Please complete Basic Information first.');

      this.router.navigate(['/registration/basic-information']);

      return;
    }

    this.userId = Number(storedUserId);

    console.log('Registration User ID:', this.userId);
  }

  // Save Work Details API
  saveWorkDetails(): void {

    if (this.workDetailsForm.invalid) {

      this.workDetailsForm.markAllAsTouched();

      return;
    }

    if (!this.userId) {

      alert('User ID is missing. Please complete Basic Information first.');

      return;
    }

    const value = this.workDetailsForm.getRawValue();

    // Get address saved from Basic Information page
    const savedAddress = sessionStorage.getItem('registrationAddress');

    const addressDetails = savedAddress
      ? JSON.parse(savedAddress)
      : {};

    const currentDate = new Date().toISOString();

    // API request payload
    const payload = {
      workDetailId: 0,
      userId: this.userId,

      companyName: value.companyName,
      employeeId: value.employeeId || '',
      department: value.department,
      designation: value.designation,
      managerName: value.managerName || '',

      businessNumber: '',
      workEmail: value.workEmail,
      userRole: value.userRole,
      accessLevel: value.accessLevel,

      projectAssignment: (value.projectAssignment || []).join(','),

      address: addressDetails.addressLine || '',
      country: addressDetails.country || '',
      state: addressDetails.state || '',
      city: addressDetails.city || '',
      zipCode: addressDetails.zipCode || '',

      profilePhoto: '',

      isActive: true,
      isDeleted: false,

      createdBy: this.userId,
      createdDate: currentDate,
      modifiedBy: this.userId,
      modifiedDate: currentDate
    };

    console.log('Work Details API Payload:', payload);

    this.isSaving = true;

    this.http.post(this.apiUrl, payload).subscribe({

      next: (response: any) => {

        this.isSaving = false;

        console.log('Work Details saved successfully:', response);

        // Navigate to Security page after successful save
        this.router.navigate(['/registration/security']);

      },

      error: (error) => {

        this.isSaving = false;

        console.error('Work Details API Error:', error);

        alert(
          error.error?.message ||
          error.error?.title ||
          'Unable to save Work Details. Please try again.'
        );

      }

    });

  }

  // Back to Basic Information
  goBack(): void {

    this.router.navigate(['/registration/basic-information']);

  }

}
