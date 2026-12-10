
import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { HttpServiceService } from '../../../../../shared/services/http-service';

interface ProjectDetailsModel {
  projectMgmtId: number;
  projectCode: string;
  projectName: string;
  projectDesc: string | null;
  projectOwner: number | null;
  startDt: string | null;
  endDt: string | null;
  actualStartDt: string | null;
  actualEndDt: string | null;
  isActive: boolean;
  estimateHrs: number | null;
  estimateCost: number | null;
  actualHrs: number | null;
  actualCost: number | null;
  plantId: number | null;
  sponser: string | null;
  projectGroupId: number | null;
  projectAccess: string | null;
  deliverables: string | null;
  additionalNotes: string | null;
  activity: string | null;
  approver1: number | null;
  approver1Remark: string | null;
  approver2: number | null;
  approver2Remark: string | null;
  status: string | null;
  createdBy: number | null;
  createdDt: string | null;
  modifiedBy: number | null;
  modifiedDt: string | null;
}

interface ProjectMemberModel {
  prMemberId: number;
  projectMgmtId: number;
  empId: number;
  role: string | null;
  type: string | null;
  responsible: boolean | null;
  accountable: boolean | null;
  consulted: boolean | null;
  informed: boolean | null;
  createdBy: number | null;
  createdDt: string | null;
}

@Component({
  selector: 'app-project-details',
  standalone: false,
  templateUrl: './project-details.html',
  styleUrl: './project-details.scss'
})
export class ProjectDetails implements OnInit {

  private cdr = inject(ChangeDetectorRef);

  project: ProjectDetailsModel | null = null;

  // Project Members
  members: ProjectMemberModel[] = [];
  isMembersLoading = false;
  membersErrorMessage = '';
  membersLoaded = false;

  // Add / Edit Member
  showAddMemberForm = false;
  isSavingMember = false;
  isEditMode = false;
  editingMemberId: number | null = null;

  memberSuccessMessage = '';
  addMemberErrorMessage = '';

  memberForm!: FormGroup;

  // Delete
  deletingMemberId: number | null = null;

  // Tabs
activeTab:
  | 'details'
  | 'members'
  | 'milestones'
  | 'tasks'
  | 'issue-tracker'
  | 'checklist' = 'details';
  isLoading = false;
  errorMessage = '';

  private projectId = 0;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private httpService: HttpServiceService,
    private fb: FormBuilder
  ) {
    this.memberForm = this.fb.group({
      empId: ['', [Validators.required, Validators.min(1)]],
      role: ['', Validators.required],
      type: ['', Validators.required],
      responsible: [false],
      accountable: [false],
      consulted: [false],
      informed: [false]
    });
  }

  ngOnInit(): void {
    this.projectId = Number(this.route.snapshot.paramMap.get('id'));

    if (!this.projectId || isNaN(this.projectId)) {
      this.errorMessage = 'Invalid project ID.';
      return;
    }

    this.getProjectDetails(this.projectId);
  }

  // ==========================================
  // PROJECT DETAILS
  // ==========================================

  getProjectDetails(id: number): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.markForCheck();

    this.httpService.httpGet(`/api/Project/GetById/${id}`).subscribe({
      next: (response: any) => {
        this.project = response?.data ?? response;
        this.isLoading = false;

        console.log('Project Details:', this.project);
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Project Details API Error:', error);

        this.project = null;
        this.errorMessage = 'Unable to load project details.';
        this.isLoading = false;

        this.cdr.markForCheck();
      }
    });
  }

  // ==========================================
  // TAB SELECTION
  // ==========================================

// Tabs

selectTab(
  tab: 'details' | 'members' | 'milestones' | 'tasks' | 'issue-tracker' | 'checklist'
): void {

  this.activeTab = tab;
  this.memberSuccessMessage = '';

  // Load members when Members tab is selected
  if (
    tab === 'members' &&
    !this.membersLoaded &&
    !this.isMembersLoading
  ) {
    this.getProjectMembers();
  }

  this.cdr.markForCheck();
}  // ==========================================
  // VIEW MEMBERS
  // ==========================================

  getProjectMembers(): void {
    if (!this.projectId) return;

    this.isMembersLoading = true;
    this.membersErrorMessage = '';
    this.cdr.markForCheck();

    this.httpService
      .httpGet(`/api/Project/GetMembersByProjectId/${this.projectId}`)
      .subscribe({
        next: (response: any) => {
          this.members = response?.data ?? response ?? [];
          this.membersLoaded = true;
          this.isMembersLoading = false;

          console.log('Project Members:', this.members);
          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Project Members API Error:', error);

          this.members = [];
          this.membersLoaded = false;
          this.membersErrorMessage = 'Unable to load project members.';
          this.isMembersLoading = false;

          this.cdr.markForCheck();
        }
      });
  }

  // ==========================================
  // OPEN ADD MEMBER FORM
  // ==========================================

  openAddMemberForm(): void {
    this.isEditMode = false;
    this.editingMemberId = null;

    this.memberForm.reset({
      empId: '',
      role: '',
      type: '',
      responsible: false,
      accountable: false,
      consulted: false,
      informed: false
    });

    this.addMemberErrorMessage = '';
    this.showAddMemberForm = true;

    this.cdr.markForCheck();
  }

  // ==========================================
  // OPEN EDIT MEMBER FORM
  // ==========================================

  editProjectMember(member: ProjectMemberModel): void {
    this.isEditMode = true;
    this.editingMemberId = member.prMemberId;

    this.addMemberErrorMessage = '';

    this.memberForm.reset({
      empId: member.empId,
      role: member.role || '',
      type: member.type || '',
      responsible: member.responsible ?? false,
      accountable: member.accountable ?? false,
      consulted: member.consulted ?? false,
      informed: member.informed ?? false
    });

    this.showAddMemberForm = true;

    this.cdr.markForCheck();
  }

  // ==========================================
  // CLOSE ADD / EDIT FORM
  // ==========================================

  closeAddMemberForm(): void {
    if (this.isSavingMember) return;

    this.showAddMemberForm = false;
    this.addMemberErrorMessage = '';
    this.isEditMode = false;
    this.editingMemberId = null;

    this.cdr.markForCheck();
  }

  // ==========================================
  // ADD / UPDATE MEMBER
  // ==========================================

  addProjectMember(): void {

    if (this.memberForm.invalid || this.isSavingMember) {
      this.memberForm.markAllAsTouched();
      return;
    }

    const formValue = this.memberForm.value;

    const memberPayload = {
      projectMgmtId: this.projectId,
      empId: Number(formValue.empId),
      role: formValue.role,
      type: formValue.type,
      responsible: formValue.responsible,
      accountable: formValue.accountable,
      consulted: formValue.consulted,
      informed: formValue.informed
    };

    this.isSavingMember = true;
    this.addMemberErrorMessage = '';
    this.memberSuccessMessage = '';

    this.cdr.markForCheck();

    // UPDATE MEMBER
    if (this.isEditMode && this.editingMemberId !== null) {

      const memberId = this.editingMemberId;

      this.httpService
        .httpPut(
          `/api/Project/UpdateMember/${memberId}`,
          {
            ...memberPayload,
            prMemberId: memberId
          }
        )
        .subscribe({
          next: (response: any) => {
            console.log('Member Updated:', response);

            this.isSavingMember = false;
            this.showAddMemberForm = false;
            this.isEditMode = false;
            this.editingMemberId = null;

            this.memberSuccessMessage =
              response?.message || 'Project member updated successfully.';

            this.refreshMembers();

            this.cdr.markForCheck();
          },
          error: (error) => {
            console.error('Update Member API Error:', error);

            this.isSavingMember = false;
            this.addMemberErrorMessage =
              error?.error?.message || 'Unable to update project member.';

            this.cdr.markForCheck();
          }
        });

    } else {

      // ADD MEMBER
      this.httpService
        .httpPost('/api/Project/AddMember', memberPayload)
        .subscribe({
          next: (response: any) => {
            console.log('Member Added:', response);

            this.isSavingMember = false;
            this.showAddMemberForm = false;

            this.memberSuccessMessage =
              response?.message || 'Project member added successfully.';

            this.refreshMembers();

            this.cdr.markForCheck();
          },
          error: (error) => {
            console.error('Add Member API Error:', error);

            this.isSavingMember = false;
            this.addMemberErrorMessage =
              error?.error?.message || 'Unable to add project member.';

            this.cdr.markForCheck();
          }
        });
    }
  }

  // ==========================================
  // DELETE MEMBER
  // ==========================================

  deleteProjectMember(member: ProjectMemberModel): void {

    const confirmed = window.confirm(
      `Are you sure you want to remove Employee ID ${member.empId} from this project?`
    );

    if (!confirmed) return;

    this.deletingMemberId = member.prMemberId;
    this.memberSuccessMessage = '';
    this.membersErrorMessage = '';

    this.cdr.markForCheck();

    this.httpService
      .httpDelete(`/api/Project/DeleteMember/${member.prMemberId}`)
      .subscribe({
        next: (response: any) => {
          console.log('Member Deleted:', response);

          this.deletingMemberId = null;

          this.memberSuccessMessage =
            response?.message || 'Project member deleted successfully.';

          this.refreshMembers();

          this.cdr.markForCheck();
        },
        error: (error) => {
          console.error('Delete Member API Error:', error);

          this.deletingMemberId = null;
          this.membersErrorMessage =
            error?.error?.message || 'Unable to delete project member.';

          this.cdr.markForCheck();
        }
      });
  }

  // ==========================================
  // REFRESH MEMBERS
  // ==========================================

  refreshMembers(): void {
    this.membersLoaded = false;
    this.getProjectMembers();
  }

  // ==========================================
  // NAVIGATION
  // ==========================================

  goBack(): void {
    this.router.navigate(['/dashboard/graph']);
  }

  // ==========================================
  // PROJECT STATUS
  // ==========================================

  getStatusClass(status: string | null): string {
    switch (status?.toLowerCase()) {
      case 'completed':
        return 'completed';

      case 'in progress':
        return 'progress';

      case 'approved':
        return 'approved';

      case 'cancel':
      case 'cancelled':
      case 'discontinue':
        return 'cancel';

      case 'pending approval':
        return 'pending';

      default:
        return 'pending';
    }
  }

  
}
