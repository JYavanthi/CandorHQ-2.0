
import { Component, ChangeDetectorRef, OnInit, OnDestroy } from '@angular/core';
import { NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { HttpServiceService } from '../../../../../shared/services/http-service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';

interface SystemLandscape {
  sysLandscapeId: number;
  sysLandscapeName?: string;
  sysLandscape?: string;
  sysLandscape1?: string;
  supportId: number;
  categoryId: number;
  classificationId: number;
  plantId?: number;
  isActive?: boolean;
}

@Component({
  selector: 'app-new-change-request',
  standalone: false,
  templateUrl: './new-change-request.html',
  styleUrl: './new-change-request.scss'
})
export class NewChangeRequest implements OnInit, OnDestroy {

  isSaving = false;
  isEditMode = false;
  isLoadingRequest = false;
userOptions: any[] = [];
isLoadingUsers = false;
  isLoadingLandscapes = false;
  isLoadingCategories = false;
  isLoadingSubCategories = false;

  errorMessage = '';
  successMessage = '';

  supportOptions: any[] = [];
  plantOptions: any[] = [];
  classificationOptions: any[] = [];
  categoryOptions: any[] = [];
  subCategoryOptions: any[] = [];

  landscapes: SystemLandscape[] = [];
  filteredLandscapes: SystemLandscape[] = [];

  changeRequestForm: any = {};

  private editRequestId = 0;
  private lastLoadedRequestId = 0;
  private routeSubscription?: Subscription;

  constructor(
    private httpService: HttpServiceService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.resetForm();
  }

  // ==========================================
  // INITIALIZE
  // ==========================================

ngOnInit(): void {

  console.log('New Change Request component initialized');

  this.loadSupports();
  this.loadPlants();
  this.loadClassifications();
  this.loadSystemLandscapes();
this.loadActiveUsers();
  // Check the current URL immediately.
  this.checkCurrentRoute();

  // Detect subsequent Angular navigations.
  this.routeSubscription = this.router.events
    .pipe(
      filter(event => event instanceof NavigationEnd)
    )
    .subscribe(() => {

      this.checkCurrentRoute();

    });

    const loggedInUserId = Number(sessionStorage.getItem('userId'));

this.changeRequestForm.crrequestedBy =
  loggedInUserId > 0 ? loggedInUserId : null;

}

  ngOnDestroy(): void {
    this.routeSubscription?.unsubscribe();
  }

  // ==========================================
  // COMMON RESPONSE HANDLERS
  // ==========================================

  private checkCurrentRoute(): void {

  const urlTree = this.router.parseUrl(this.router.url);
  const params = urlTree.queryParams;

  const id = Number(params['id']);
  const mode = String(params['mode'] || '');

  console.log('Current URL:', this.router.url);
  console.log('Request ID:', id);
  console.log('Mode:', mode);

  if (id > 0 && mode === 'edit') {

    this.isEditMode = true;
    this.editRequestId = id;

    if (this.lastLoadedRequestId !== id) {

      this.lastLoadedRequestId = id;

      console.log('Calling GET API for request:', id);

      this.loadDraft(id);
    }

  } else {

    this.isEditMode = false;
    this.editRequestId = 0;
    this.lastLoadedRequestId = 0;

    this.resetForm();
  }

  this.cdr.markForCheck();
}
  private getRecords(response: any): any[] {

    if (Array.isArray(response)) {
      return response;
    }

    if (Array.isArray(response?.data)) {
      return response.data;
    }

    if (Array.isArray(response?.data?.data)) {
      return response.data.data;
    }

    if (Array.isArray(response?.result)) {
      return response.result;
    }

    return [];
  }

  private getRecord(response: any): any {

    if (response?.data && !Array.isArray(response.data)) {
      return response.data;
    }

    if (response?.result && !Array.isArray(response.result)) {
      return response.result;
    }

    return response;
  }

  private getErrorMessage(error: any, fallback: string): string {
    return (
      error?.error?.message ||
      error?.error?.title ||
      error?.message ||
      fallback
    );
  }

  // ==========================================
  // LOAD EXISTING CHANGE REQUEST FOR EDIT
  // ==========================================

  loadDraft(id: number): void {

    this.isLoadingRequest = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.httpService.httpGet(
      `/api/ChangeRequest/${id}`
    ).subscribe({

      next: (response: any) => {

        console.log('Change Request API response:', response);

        const record = this.getRecord(response);

        if (!record || !record.itcrid) {

          this.isLoadingRequest = false;
          this.errorMessage = 'Change Request record not found.';

          console.error('Invalid Change Request response:', response);

          this.cdr.markForCheck();
          return;
        }

        // Populate all saved form values.
        this.changeRequestForm = {
          ...this.changeRequestForm,
          ...record
        };

        // Ensure numeric dropdown IDs are numbers.
        this.changeRequestForm.itcrid = Number(record.itcrid);
        this.changeRequestForm.supportId =
          record.supportId != null ? Number(record.supportId) : null;

        this.changeRequestForm.plantId =
          record.plantId != null ? Number(record.plantId) : null;

        this.changeRequestForm.classificationId =
          record.classificationId != null
            ? Number(record.classificationId)
            : null;

        this.changeRequestForm.categoryId =
          record.categoryId != null ? Number(record.categoryId) : null;

        this.changeRequestForm.categoryTypeId =
          record.categoryTypeId != null
            ? Number(record.categoryTypeId)
            : null;

        this.changeRequestForm.sysLandscapeId =
          record.sysLandscapeId != null
            ? Number(record.sysLandscapeId)
            : null;

        // Convert dates for HTML date/datetime-local inputs.
        this.changeRequestForm.crdate =
          this.toDateInput(record.crdate);

        this.changeRequestForm.crrequestedDt =
          this.toDateTimeInput(record.crrequestedDt);

        this.changeRequestForm.changeControlDt =
          this.toDateInput(record.changeControlDt);

        this.changeRequestForm.estimatedDateCompletion =
          this.toDateInput(record.estimatedDateCompletion);

        this.changeRequestForm.downTimeFromDate =
          this.toDateTimeInput(record.downTimeFromDate);

        this.changeRequestForm.downTimeToDate =
          this.toDateTimeInput(record.downTimeToDate);

        // Load dependent dropdowns.
        const supportId = Number(record.supportId);
        const categoryId = Number(record.categoryId);

        if (supportId > 0) {
          this.loadCategoriesForEdit(supportId, categoryId);
        } else {
          this.filterSystemLandscapes();
        }

        this.isLoadingRequest = false;

        console.log(
          'Loaded Change Request for editing:',
          this.changeRequestForm
        );

        this.cdr.markForCheck();
      },

      error: (error: any) => {

        console.error('Change Request loading error:', error);

        this.isLoadingRequest = false;

        this.errorMessage = this.getErrorMessage(
          error,
          'Unable to load Change Request details.'
        );

        this.cdr.markForCheck();
      }

    });
  }

  // ==========================================
  // LOAD CATEGORY OPTIONS FOR EDIT
  // ==========================================

  private loadCategoriesForEdit(
    supportId: number,
    selectedCategoryId: number
  ): void {

    this.isLoadingCategories = true;

    this.httpService.httpGet(
      '/api/Category',
      { supportId: supportId }
    ).subscribe({

      next: (response: any) => {

        this.categoryOptions = this.getRecords(response);
        this.isLoadingCategories = false;

        this.changeRequestForm.categoryId =
          selectedCategoryId > 0 ? selectedCategoryId : null;

        if (selectedCategoryId > 0) {
          this.loadSubCategoriesForEdit(selectedCategoryId);
        } else {
          this.filterSystemLandscapes();
        }

        this.cdr.markForCheck();
      },

      error: (error: any) => {

        console.error('Category loading error:', error);

        this.isLoadingCategories = false;
        this.errorMessage = 'Unable to load Categories.';

        this.cdr.markForCheck();
      }

    });
  }

  // ==========================================
  // LOAD SUBCATEGORY OPTIONS FOR EDIT
  // ==========================================

  private loadSubCategoriesForEdit(categoryId: number): void {

    this.isLoadingSubCategories = true;

    this.httpService.httpGet(
      '/api/SubCategory',
      { categoryId: categoryId }
    ).subscribe({

      next: (response: any) => {

        this.subCategoryOptions = this.getRecords(response);
        this.isLoadingSubCategories = false;

        this.filterSystemLandscapes();

        this.cdr.markForCheck();
      },

      error: (error: any) => {

        console.error('Sub Category loading error:', error);

        this.isLoadingSubCategories = false;
        this.errorMessage = 'Unable to load Sub Categories.';

        this.cdr.markForCheck();
      }

    });
  }

  // ==========================================
  // DATE FORMATTING
  // ==========================================

  private toDateInput(value: any): string | null {

    if (!value) {
      return null;
    }

    return String(value).substring(0, 10);
  }

  private toDateTimeInput(value: any): string | null {

    if (!value) {
      return null;
    }

    return String(value).substring(0, 16);
  }

  // ==========================================
  // LOAD SUPPORT
  // ==========================================

  loadSupports(): void {

    this.httpService.httpGet('/api/Support').subscribe({

      next: (response: any) => {

        this.supportOptions = this.getRecords(response);
        this.cdr.markForCheck();
      },

      error: (error: any) => {

        console.error('Support loading error:', error);

        this.errorMessage = 'Unable to load Support records.';
        this.cdr.markForCheck();
      }

    });
  }

  // ==========================================
  // LOAD PLANTS
  // ==========================================

  loadPlants(): void {

    this.httpService.httpGet('/api/Plant').subscribe({

      next: (response: any) => {

        this.plantOptions = this.getRecords(response);
        this.cdr.markForCheck();
      },

      error: (error: any) => {

        console.error('Plant loading error:', error);

        this.errorMessage = 'Unable to load Plant records.';
        this.cdr.markForCheck();
      }

    });
  }

  // ==========================================
  // LOAD CLASSIFICATIONS
  // ==========================================

  loadClassifications(): void {

    this.httpService.httpGet('/api/Classification').subscribe({

      next: (response: any) => {

        this.classificationOptions = this.getRecords(response);
        this.cdr.markForCheck();
      },

      error: (error: any) => {

        console.error('Classification loading error:', error);

        this.errorMessage = 'Unable to load Classification records.';
        this.cdr.markForCheck();
      }

    });
  }

  // ==========================================
  // LOAD CATEGORIES
  // ==========================================

  loadCategories(supportId: number): void {

    this.isLoadingCategories = true;
    this.categoryOptions = [];
    this.subCategoryOptions = [];

    this.httpService.httpGet(
      '/api/Category',
      { supportId: supportId }
    ).subscribe({

      next: (response: any) => {

        this.categoryOptions = this.getRecords(response);
        this.isLoadingCategories = false;

        this.cdr.markForCheck();
      },

      error: (error: any) => {

        console.error('Category loading error:', error);

        this.errorMessage = 'Unable to load Categories.';
        this.isLoadingCategories = false;

        this.cdr.markForCheck();
      }

    });
  }

  // ==========================================
  // LOAD SUB CATEGORIES
  // ==========================================

  loadSubCategories(categoryId: number): void {

    this.isLoadingSubCategories = true;
    this.subCategoryOptions = [];

    this.httpService.httpGet(
      '/api/SubCategory',
      { categoryId: categoryId }
    ).subscribe({

      next: (response: any) => {

        this.subCategoryOptions = this.getRecords(response);
        this.isLoadingSubCategories = false;

        this.cdr.markForCheck();
      },

      error: (error: any) => {

        console.error('Sub Category loading error:', error);

        this.errorMessage = 'Unable to load Sub Categories.';
        this.isLoadingSubCategories = false;

        this.cdr.markForCheck();
      }

    });
  }

  // ==========================================
  // LOAD SYSTEM LANDSCAPES
  // ==========================================

  loadSystemLandscapes(): void {

    this.isLoadingLandscapes = true;

    this.httpService.httpGet('/api/SysLandscape').subscribe({

      next: (response: any) => {

        const records = this.getRecords(response);

        this.landscapes = records.filter(
          (item: SystemLandscape) => item.isActive !== false
        );

        this.isLoadingLandscapes = false;

        this.filterSystemLandscapes();

        this.cdr.markForCheck();
      },

      error: (error: any) => {

        console.error('System Landscape loading error:', error);

        this.errorMessage = 'Unable to load System Landscapes.';
        this.isLoadingLandscapes = false;

        this.cdr.markForCheck();
      }

    });
  }

  // ==========================================
  // SUPPORT SELECTION CHANGE
  // ==========================================

  onSupportChange(): void {

    const supportId = Number(this.changeRequestForm.supportId);

    this.changeRequestForm.categoryId = null;
    this.changeRequestForm.categoryTypeId = null;
    this.changeRequestForm.sysLandscapeId = null;

    this.categoryOptions = [];
    this.subCategoryOptions = [];

    if (supportId > 0) {
      this.loadCategories(supportId);
    }

    this.filterSystemLandscapes();
  }

  // ==========================================
  // CATEGORY SELECTION CHANGE
  // ==========================================

  onCategoryChange(): void {

    const categoryId = Number(this.changeRequestForm.categoryId);

    this.changeRequestForm.categoryTypeId = null;
    this.changeRequestForm.sysLandscapeId = null;

    this.subCategoryOptions = [];

    if (categoryId > 0) {
      this.loadSubCategories(categoryId);
    }

    this.filterSystemLandscapes();
  }

  // ==========================================
  // CLASSIFICATION / PLANT CHANGE
  // ==========================================

  onMasterSelectionChanged(): void {

    this.changeRequestForm.sysLandscapeId = null;
    this.filterSystemLandscapes();
  }

  // ==========================================
  // FILTER SYSTEM LANDSCAPES
  // ==========================================

  filterSystemLandscapes(): void {

    const form = this.changeRequestForm;

    this.filteredLandscapes = this.landscapes.filter(item => {

      const supportMatches =
        !form.supportId ||
        Number(item.supportId) === Number(form.supportId);

      const categoryMatches =
        !form.categoryId ||
        Number(item.categoryId) === Number(form.categoryId);

      const classificationMatches =
        !form.classificationId ||
        Number(item.classificationId) === Number(form.classificationId);

      const plantMatches =
        !item.plantId ||
        !form.plantId ||
        Number(item.plantId) === Number(form.plantId);

      return supportMatches &&
        categoryMatches &&
        classificationMatches &&
        plantMatches;
    });

    // Keep the saved System Landscape selection while
    // the landscape master list is loading.
    if (this.isLoadingLandscapes) {
      return;
    }

    const selectedId = String(form.sysLandscapeId || '');

    if (
      selectedId &&
      !this.filteredLandscapes.some(
        item => String(item.sysLandscapeId) === selectedId
      )
    ) {
      form.sysLandscapeId = null;
    }
  }

  // ==========================================
  // VALIDATE FORM
  // ==========================================

  private validateForm(): boolean {

    const form = this.changeRequestForm;

    if (!form.supportId || Number(form.supportId) <= 0) {
      this.errorMessage = 'Please select a valid Support.';
      return false;
    }

    if (!form.plantId || Number(form.plantId) <= 0) {
      this.errorMessage = 'Please select a valid Plant.';
      return false;
    }

    if (!form.classificationId || Number(form.classificationId) <= 0) {
      this.errorMessage = 'Please select a valid Classification.';
      return false;
    }

    if (!form.categoryId || Number(form.categoryId) <= 0) {
      this.errorMessage = 'Please select a valid Category.';
      return false;
    }

    if (!form.sysLandscapeId || Number(form.sysLandscapeId) <= 0) {
      this.errorMessage = 'Please select a valid System Landscape.';
      return false;
    }

    if (!form.changeDesc?.trim()) {
      this.errorMessage = 'Please enter Change Description.';
      return false;
    }

    if (!form.reasonForChange?.trim()) {
      this.errorMessage = 'Please enter Reason for Change.';
      return false;
    }

    if (form.downTimeRequired) {

      if (!form.downTimeFromDate || !form.downTimeToDate) {
        this.errorMessage = 'Please enter both downtime dates.';
        return false;
      }

      const start = new Date(form.downTimeFromDate);
      const end = new Date(form.downTimeToDate);

      if (
        Number.isNaN(start.getTime()) ||
        Number.isNaN(end.getTime()) ||
        end <= start
      ) {
        this.errorMessage =
          'Downtime end date and time must be after start date and time.';
        return false;
      }
    }

    return true;
  }

  // ==========================================
  // SAVE DRAFT
  // ==========================================


saveDraft(): void {

  if (this.isSaving || this.isLoadingRequest) {
    return;
  }

  this.errorMessage = '';
  this.successMessage = '';

  if (!this.validateForm()) {
    this.cdr.markForCheck();
    return;
  }

  this.changeRequestForm.stage = 'Draft';
  this.changeRequestForm.status = 'Draft';
  this.changeRequestForm.isSubmitted = false;

  // Prepare API payload
  const payload = {
    ...this.changeRequestForm,

    // C# model expects SysLandscapeId as string
    sysLandscapeId:
      this.changeRequestForm.sysLandscapeId != null
        ? String(this.changeRequestForm.sysLandscapeId)
        : null
  };

  this.isSaving = true;

  // ==========================================
  // UPDATE EXISTING DRAFT
  // ==========================================

  if (Number(payload.itcrid) > 0) {

    this.httpService.httpPut(
      `/api/ChangeRequest/${payload.itcrid}`,
      payload
    ).subscribe({

      next: (response: any) => {

        this.isSaving = false;

        this.successMessage =
          response?.message || 'Change Request updated successfully.';

        console.log('Updated Change Request:', response);

        this.cdr.markForCheck();
      },

      error: (error: any) => {

        console.error('Change Request update error:', error);

        this.isSaving = false;

        this.errorMessage = this.getErrorMessage(
          error,
          'Unable to update Change Request.'
        );

        this.cdr.markForCheck();
      }

    });

    return;
  }

  // ==========================================
  // CREATE NEW DRAFT
  // ==========================================

  this.httpService.httpPost(
    '/api/ChangeRequest',
    payload
  ).subscribe({

    next: (response: any) => {

      const savedRequest = this.getRecord(response);
      const newId = Number(savedRequest?.itcrid);

      if (newId > 0) {
        this.changeRequestForm.itcrid = newId;
      }

      this.isSaving = false;

      this.successMessage =
        response?.message || 'Change Request saved successfully.';

      console.log('Saved Change Request:', response);

      this.cdr.markForCheck();
    },

    error: (error: any) => {

      console.error('Change Request save error:', error);

      this.isSaving = false;

      this.errorMessage = this.getErrorMessage(
        error,
        'Unable to save Change Request.'
      );

      this.cdr.markForCheck();
    }

  });
}


  // ==========================================
  // SUBMIT FOR APPROVAL
  // ==========================================

  submitForApproval(): void {

    if (this.isSaving || this.isLoadingRequest) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    if (!this.validateForm()) {
      this.cdr.markForCheck();
      return;
    }

const payload = {
  ...this.changeRequestForm,

  sysLandscapeId:
    this.changeRequestForm.sysLandscapeId != null
      ? String(this.changeRequestForm.sysLandscapeId)
      : null,

  stage: 'Initiated',
  status: 'Pending Approval',
  isSubmitted: true,
  isApproved: false,
  isImplemented: false,
  isReleased: false
};

    this.isSaving = true;

    // Existing draft: submit the same record.
    if (Number(payload.itcrid) > 0) {
      this.submitExistingDraft(payload);
      return;
    }

    // New request: save it first as a draft.
    const draftPayload = {
      ...payload,
      itcrid: 0,
      stage: 'Draft',
      status: 'Draft',
      isSubmitted: false
    };

    this.httpService.httpPost(
      '/api/ChangeRequest',
      draftPayload
    ).subscribe({

      next: (response: any) => {

        const savedRequest = this.getRecord(response);
        const newId = Number(savedRequest?.itcrid);

        if (!newId) {

          this.isSaving = false;

          this.errorMessage =
            'Draft was saved, but the Change Request ID was not returned. Please check the API response.';

          this.cdr.markForCheck();
          return;
        }

        const submitPayload = {
          ...payload,
          itcrid: newId
        };

        this.changeRequestForm.itcrid = newId;

        this.submitExistingDraft(submitPayload);
      },

      error: (error: any) => {

        console.error('Draft creation error:', error);

        this.isSaving = false;

        this.errorMessage = this.getErrorMessage(
          error,
          'Unable to save the Change Request before submission.'
        );

        this.cdr.markForCheck();
      }

    });
  }

  // ==========================================
  // SUBMIT EXISTING DRAFT
  // ==========================================

  private submitExistingDraft(payload: any): void {

    this.httpService.httpPost(
      '/api/ChangeRequest/submit?approverStage=N',
      payload
    ).subscribe({

      next: (response: any) => {

        this.isSaving = false;

        this.successMessage =
          response?.message ||
          'Change Request submitted successfully for approval.';

        console.log('Submitted Change Request:', response);

        this.cdr.markForCheck();

        this.router.navigate(['/dashboard/change-request']);
      },

      error: (error: any) => {

        console.error('Submit Change Request error:', error);

        this.isSaving = false;

        this.errorMessage = this.getErrorMessage(
          error,
          'Unable to submit Change Request.'
        );

        this.cdr.markForCheck();
      }

    });
  }

  loadActiveUsers(): void {
  this.isLoadingUsers = true;

  this.httpService.httpGet(
    '/api/Registration/GetActiveUsers'
  ).subscribe({
    next: (response: any) => {
      this.userOptions = this.getRecords(response);
      this.isLoadingUsers = false;
      this.cdr.markForCheck();
    },
    error: (error: any) => {
      console.error('Active users loading error:', error);
      this.isLoadingUsers = false;
      this.errorMessage = 'Unable to load registered users.';
      this.cdr.markForCheck();
    }
  });
}
  // ==========================================
  // RESET FORM
  // ==========================================

  resetForm(): void {

    this.changeRequestForm = {

      itcrid: 0,
      crcode: '',

      supportId: null,
      classificationId: null,
      categoryId: null,

      crowner: null,
      crdate: new Date().toISOString().substring(0, 10),

      crrequestedBy: null,
      crrequestedDt: null,
      crinitiatedFor: null,
      crremailNotification: false,

      stage: 'Draft',
      status: 'Draft',

      referenceId: null,
      referenceTyp: null,
      categoryTypeId: null,
      natureOfChange: null,
      priorityType: null,
      plantId: null,
      sysLandscapeId: null,

      gxpclassification: false,
      gxpplantId: null,
      changeControlNo: '',
      changeControlDt: null,
      changeControlAttach: false,

      changeDesc: '',
      reasonForChange: '',
      alternateConsidetation: '',
      impactNotDoing: '',
      businessImpact: '',
      triggeredBy: '',
      benefits: '',

      estimatedCost: null,
      estimatedCostCurr: 'INR',
      estimatedEffort: null,
      estimatedEffortUnit: 'Days',
      estimatedDateCompletion: null,

      rollbackPlan: '',
      backoutPlan: '',

      downTimeRequired: false,
      downTimeFromDate: null,
      downTimeToDate: null,

      impactedLocation: '',
      impactedDept: '',
      imactedFunc: '',

      isSubmitted: false,
      isApproved: false,
      isImplemented: false,
      isReleased: false,

      remarks: '',
      attachment: ''
    };

    this.filteredLandscapes = [];
  }

  // ==========================================
  // CLEAR FORM
  // ==========================================

  clearForm(): void {

    if (this.isSaving || this.isLoadingRequest) {
      return;
    }

    this.resetForm();

    this.errorMessage = '';
    this.successMessage = '';

    this.filterSystemLandscapes();

    this.cdr.markForCheck();
  }

  // ==========================================
  // BACK
  // ==========================================

  goBack(): void {

    this.router.navigate(['/dashboard/change-request']);
  }

}
