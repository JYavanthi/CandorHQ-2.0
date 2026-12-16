
import { Component, ChangeDetectorRef, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpServiceService } from '../../../../../shared/services/http-service';

@Component({
  selector: 'app-approve-change-request',
  standalone: false,
  templateUrl: './approve-change-request.html',
  styleUrl: './approve-change-request.scss'
})
export class ApproveChangeRequest implements OnInit {

  isLoading = false;
  errorMessage = '';

  changeRequestId: number | null = null;

  changeRequest: any = null;
isSavingApproval = false;
  approvalRecords: any[] = [];
  approverHistory: any[] = [];

  selectedApproval: any = null;

  approvalForm: any = {
    approverName: '',
    approvalDate: new Date().toISOString().substring(0, 10),
    approvalTime: new Date().toTimeString().substring(0, 5),
    remarks: '',
    attachment: null
  };

  implementationPlan: any[] = [];

  executionPlanHistory: any[] = [];

  selectedTemplate: any = null;

  systemLandscape = '';

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private httpService: HttpServiceService,
    private cdr: ChangeDetectorRef
  ) {}

  // ==========================================
  // INITIALIZATION
  // ==========================================

  ngOnInit(): void {

    this.route.queryParams.subscribe(params => {

      const id = Number(params['id']);

      if (!id || isNaN(id)) {
        this.errorMessage = 'Change Request ID is missing or invalid.';
        this.cdr.markForCheck();
        return;
      }

      this.changeRequestId = id;
      this.errorMessage = '';

      this.loadChangeRequest();
      this.loadApprovals();
      this.loadApprovalHistory();
      this.loadImplementationPlan();
      this.loadExecutionPlanHistory();

    });

  }


  // ==========================================
  // LOAD CHANGE REQUEST DETAILS
  // ==========================================

  loadChangeRequest(): void {

    if (!this.changeRequestId) return;

    this.httpService.httpGet(
      `/api/ChangeRequest/${this.changeRequestId}`
    ).subscribe({

      next: (response: any) => {

        this.changeRequest = response;
        this.cdr.markForCheck();

      },

      error: (error: any) => {

        console.error('Error loading Change Request:', error);
        this.cdr.markForCheck();

      }

    });

  }


  // ==========================================
  // LOAD APPROVAL RECORDS
  // ==========================================

  loadApprovals(): void {

    if (!this.changeRequestId) return;

    this.isLoading = true;
    this.errorMessage = '';

    this.httpService.httpGet(
      `/api/ChangeRequest/${this.changeRequestId}/approvals`
    ).subscribe({

      next: (response: any) => {

        this.approvalRecords = Array.isArray(response)
          ? response
          : [];

        this.selectedApproval = this.approvalRecords.length > 0
          ? this.approvalRecords[0]
          : null;

        if (this.selectedApproval) {
          this.selectApproval(this.selectedApproval);
        }

        this.isLoading = false;
        this.cdr.markForCheck();

      },

      error: (error: any) => {

        console.error('Error loading approvals:', error);

        this.errorMessage =
          'Unable to load approval records. Please try again.';

        this.isLoading = false;
        this.cdr.markForCheck();

      }

    });

  }


  // ==========================================
  // LOAD APPROVAL HISTORY
  // ==========================================

  loadApprovalHistory(): void {

    if (!this.changeRequestId) return;

    this.httpService.httpGet(
      `/api/ChangeRequest/${this.changeRequestId}/approval-history`
    ).subscribe({

      next: (response: any) => {

        this.approverHistory = Array.isArray(response)
          ? response
          : [];

        this.cdr.markForCheck();

      },

      error: (error: any) => {

        console.error('Error loading approval history:', error);
        this.cdr.markForCheck();

      }

    });

  }


  // ==========================================
  // LOAD IMPLEMENTATION PLAN
  // ==========================================

  loadImplementationPlan(): void {

    if (!this.changeRequestId) return;

    this.httpService.httpGet(
      `/api/ChangeRequest/${this.changeRequestId}/execution-plans`
    ).subscribe({

      next: (response: any) => {

        this.implementationPlan = Array.isArray(response)
          ? response
          : [];

        this.cdr.markForCheck();

      },

      error: (error: any) => {

        console.error('Error loading implementation plan:', error);
        this.cdr.markForCheck();

      }

    });

  }


  // ==========================================
  // LOAD EXECUTION PLAN HISTORY
  // ==========================================

  loadExecutionPlanHistory(): void {

    if (!this.changeRequestId) return;

    this.httpService.httpGet(
      `/api/ChangeRequest/${this.changeRequestId}/execution-plan-history`
    ).subscribe({

      next: (response: any) => {

        this.executionPlanHistory = Array.isArray(response)
          ? response
          : [];

        this.cdr.markForCheck();

      },

      error: (error: any) => {

        console.error('Error loading execution plan history:', error);
        this.cdr.markForCheck();

      }

    });

  }


  // ==========================================
  // SELECT APPROVAL RECORD
  // ==========================================

  selectApproval(approval: any): void {

    this.selectedApproval = approval;

    this.approvalForm.remarks = approval.remarks || '';

    this.approvalForm.approvalDate = approval.approvedDt
      ? approval.approvedDt.substring(0, 10)
      : '';

    this.approvalForm.approvalTime = approval.approvedDt
      ? approval.approvedDt.substring(11, 16)
      : '';

    this.approvalForm.attachment = null;

    this.cdr.markForCheck();

  }

  // ==========================================
// APPROVE / REJECT CHANGE REQUEST
// ==========================================

saveApproval(status: 'Approved' | 'Rejected'): void {

  if (!this.selectedApproval) {
    alert('Please select an approval record.');
    return;
  }

  if (!this.approvalForm.remarks.trim()) {
    alert('Please enter remarks.');
    return;
  }

  const approvalId = this.selectedApproval.itcrapproverId;

  const approvedDateTime = new Date(
    `${this.approvalForm.approvalDate}T${this.approvalForm.approvalTime}:00`
  );

  if (isNaN(approvedDateTime.getTime())) {
    alert('Please enter a valid approval date and time.');
    return;
  }

  const payload = {
    ...this.selectedApproval,
    status: status,
    remarks: this.approvalForm.remarks,
    approvedDt: approvedDateTime.toISOString()
  };

  this.isSavingApproval = true;

  this.httpService.httpPut(
    `/api/ChangeRequest/approval/${approvalId}`,
    payload
  ).subscribe({

    next: (response: any) => {

      this.isSavingApproval = false;

      this.selectedApproval = response;

      this.loadApprovals();
      this.loadApprovalHistory();

      alert(`Change Request ${status} successfully.`);

      this.cdr.markForCheck();

    },

    error: (error: any) => {

      console.error('Error updating approval:', error);

      this.isSavingApproval = false;

      alert('Unable to update approval. Please try again.');

      this.cdr.markForCheck();

    }

  });

}

  // ==========================================
  // BACK TO CHANGE REQUEST DASHBOARD
  // ==========================================

  goBack(): void {
    this.router.navigate(['/dashboard/change-request']);
  }

  // NAVIGATE BETWEEN CHANGE REQUEST TABS
goToTab(tab: string): void {

  if (tab === 'RFC') {
    this.router.navigate(['/dashboard/change-request']);
  }

  else if (tab === 'APPROVAL') {
    this.router.navigate(
      ['/dashboard/change-request/approve'],
      { queryParams: { id: this.changeRequestId } }
    );
  }

  else if (tab === 'EXECUTE') {
    this.router.navigate(
      ['/dashboard/change-request/execute'],
      { queryParams: { id: this.changeRequestId } }
    );
  }

  else if (tab === 'HISTORY') {
    this.router.navigate(
      ['/dashboard/change-request/execute'],
      { queryParams: { id: this.changeRequestId, tab: 'HISTORY' } }
    );
  }

}

  // ==========================================
  // SELECT ATTACHMENT
  // ==========================================

  onFileSelected(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (input.files && input.files.length > 0) {

      this.approvalForm.attachment = input.files[0];

      this.cdr.markForCheck();

    }

  }


  // ==========================================
  // SELECT PREDEFINED TASK TEMPLATE
  // ==========================================

  onTemplateChange(template: any): void {

    this.selectedTemplate = template;

    this.cdr.markForCheck();

  }

}
