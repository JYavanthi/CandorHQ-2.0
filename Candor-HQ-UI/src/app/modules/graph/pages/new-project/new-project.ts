
import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import {
  FormBuilder,
  FormGroup,
  Validators,
  AbstractControl,
  ValidationErrors,
  ValidatorFn
} from '@angular/forms';

import { Router } from '@angular/router';
import { HttpServiceService } from '../../../../../shared/services/http-service';

interface ProjectLocation {
  id: number;
  code: string;
  name: string;
}

interface ProjectGroup {
  projectGroupId: number;
  projectGroupName: string;
}

@Component({
  selector: 'app-new-project',
  standalone: false,
  templateUrl: './new-project.html',
  styleUrl: './new-project.scss'
})
export class NewProject implements OnInit {

  private cdr = inject(ChangeDetectorRef);

  projectForm: FormGroup;

  selectedFile: File | null = null;

  submitted = false;
  isLoading = false;
  isLocationsLoading = false;
  isProjectGroupsLoading = false;

  locations: ProjectLocation[] = [];
  projectGroups: ProjectGroup[] = [];

  // Validate project start and end dates
  dateRangeValidator: ValidatorFn = (
    control: AbstractControl
  ): ValidationErrors | null => {

    const startDate = control.get('startDt')?.value;
    const endDate = control.get('endDt')?.value;

    if (!startDate || !endDate) {
      return null;
    }

    const start = new Date(startDate + 'T00:00:00');
    const end = new Date(endDate + 'T00:00:00');

    if (end < start) {
      return { endDateBeforeStartDate: true };
    }

    return null;
  };

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private httpService: HttpServiceService
  ) {

    this.projectForm = this.fb.group({

      projectLocation: ['', Validators.required],
      projectName: ['', Validators.required],
      projectOwner: ['', Validators.required],

      startDt: ['', Validators.required],
      endDt: ['', Validators.required],
      projectGroupId: ['', Validators.required],

      estimateHrs: ['', Validators.required],
      actualCost: [null],
      actualHrs: [null],

      deliverables: [''],

      projectDesc: ['', Validators.required],
      additionalNotes: ['']

    }, {
      validators: this.dateRangeValidator
    });

  }

  ngOnInit(): void {
    this.getLocations();
    this.getProjectGroups();
  }

  // =====================================
  // GENERATE PROJECT CODE
  // =====================================

  generateProjectCode(): string {
    return `PRJ-${Date.now()}`;
  }

  // =====================================
  // GET ACTIVE PROJECT LOCATIONS
  // =====================================

  getLocations(): void {

    this.isLocationsLoading = true;

    this.httpService.httpGet('/api/Project/GetLocations').subscribe({

      next: (response: ProjectLocation[]) => {

        console.log('Locations API Response:', response);

        this.locations = response || [];

        this.isLocationsLoading = false;

        this.cdr.markForCheck();

      },

      error: (error) => {

        console.error('Error loading project locations:', error);

        this.locations = [];

        this.isLocationsLoading = false;

        this.cdr.markForCheck();

      }

    });

  }

  // =====================================
  // GET ACTIVE PROJECT GROUPS
  // =====================================

  getProjectGroups(): void {

    this.isProjectGroupsLoading = true;

    this.httpService.httpGet('/api/Project/GetProjectGroups').subscribe({

      next: (response: ProjectGroup[]) => {

        console.log('Project Groups API Response:', response);

        this.projectGroups = response || [];

        this.isProjectGroupsLoading = false;

        this.cdr.markForCheck();

      },

      error: (error) => {

        console.error('Error loading project groups:', error);

        this.projectGroups = [];

        this.isProjectGroupsLoading = false;

        this.cdr.markForCheck();

      }

    });

  }

  // =====================================
  // FILE SELECTION
  // =====================================

  onFileSelected(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {

      const file = input.files[0];

      const allowedTypes = [
        'image/jpeg',
        'image/png',
        'application/pdf'
      ];

      if (!allowedTypes.includes(file.type)) {

        alert('Only JPG, PNG and PDF files are allowed.');

        input.value = '';

        this.selectedFile = null;

        return;

      }

      this.selectedFile = file;

    }

  }

  removeFile(): void {
    this.selectedFile = null;
  }

  // =====================================
  // CREATE PROJECT
  // =====================================

  onSubmit(): void {

    this.submitted = true;

    if (this.projectForm.invalid) {

      this.projectForm.markAllAsTouched();

      return;

    }

    const formValue = this.projectForm.value;

    // Generate unique project code
    const projectCode = this.generateProjectCode();

    // Project payload
    const projectPayload = {

      projectMgmtId: 0,
      supportId: 0,

      projectCode: projectCode,

      projectName: formValue.projectName,
      projectDesc: formValue.projectDesc,

      projectOwner: Number(formValue.projectOwner),

      startDt: formValue.startDt,
      endDt: formValue.endDt,

      actualStartDt: null,
      actualEndDt: null,

      isActive: true,

      estimateHrs: Number(formValue.estimateHrs),
      estimateCost: null,

      actualHrs: formValue.actualHrs
        ? Number(formValue.actualHrs)
        : null,

      actualCost: formValue.actualCost
        ? Number(formValue.actualCost)
        : null,

      plantId: Number(formValue.projectLocation),

      sponser: null,

      projectGroupId: Number(formValue.projectGroupId),

      projectAccess: null,

      deliverables: formValue.deliverables,

      additionalNotes: formValue.additionalNotes,

      activity: 'Project Created',

      approver1: null,
      approver1Remark: null,

      approver2: null,
      approver2Remark: null,

      status: 'Pending Approval',

      createdBy: 7,
      createdDt: null,

      modifiedBy: null,
      modifiedDt: null

    };

    console.log('Project Payload:', projectPayload);

    this.isLoading = true;

    this.httpService.httpPost(
      '/api/Project/Create',
      projectPayload
    ).subscribe({

      next: (response: any) => {

        console.log('Project Created Successfully:', response);

        alert('Project created successfully!');

        this.isLoading = false;

        this.cdr.markForCheck();

        this.router.navigate(['/dashboard/graph']);

      },

      error: (error) => {

        console.error('Project Creation Error:', error);

        console.error('Backend Validation Errors:', error.error?.errors);

        alert(
          error.error?.message ||
          error.error?.title ||
          'Unable to create project. Please try again.'
        );

        this.isLoading = false;

        this.cdr.markForCheck();

      }

    });

  }

  // =====================================
  // CLEAR FORM
  // =====================================

  clearForm(): void {

    this.projectForm.reset();

    this.selectedFile = null;

    this.submitted = false;

  }

  // =====================================
  // GO BACK
  // =====================================

  goBack(): void {

    this.router.navigate(['/dashboard/graph']);

  }

}
