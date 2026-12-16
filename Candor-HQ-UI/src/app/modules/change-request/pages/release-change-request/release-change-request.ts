
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpServiceService } from '../../../../../shared/services/http-service';

interface SystemLandscape {
  sysLandscapeId: number;
  sysLandscapeName: string;
  supportId: number;
  categoryId: number;
  classificationId: number;
}

@Component({
  selector: 'app-release-change-request',
  standalone: false,
  templateUrl: './release-change-request.html',
  styleUrl: './release-change-request.scss'
})
export class ReleaseChangeRequest implements OnInit {

  changeRequestId: number | null = null;

  systemLandscapes: SystemLandscape[] = [];
  releases: any[] = [];

  isLoading = false;
  isSaving = false;
  isLandscapeLoading = false;
  approvingReleaseId: number | null = null;

  errorMessage = '';
  successMessage = '';

  releaseForm = {
    sysLandscape: null as number | null,
    releaseComments: '',
    releaseDt: ''
  };

  constructor(
    private httpService: HttpServiceService,
    private route: ActivatedRoute,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {

    this.route.queryParams.subscribe(params => {

      const id = Number(params['id']);

      if (!id || id <= 0) {
        this.errorMessage = 'Invalid Change Request ID.';
        return;
      }

      this.changeRequestId = id;

      this.loadSystemLandscapes();
      this.loadReleases();

    });

  }

  // LOAD SYSTEM LANDSCAPES
  loadSystemLandscapes(): void {

    this.isLandscapeLoading = true;

    this.httpService.httpGet('/api/SysLandscape').subscribe({

      next: (response: any) => {

        this.systemLandscapes = Array.isArray(response)
          ? response
          : [];

        this.isLandscapeLoading = false;
        this.cdr.markForCheck();

      },

      error: (error: any) => {

        console.error('Error loading System Landscapes:', error);

        this.isLandscapeLoading = false;
        this.errorMessage = 'Unable to load System Landscapes.';

        this.cdr.markForCheck();

      }

    });

  }

  // LOAD EXISTING RELEASES
  loadReleases(): void {

    if (!this.changeRequestId) {
      return;
    }

    this.isLoading = true;

    this.httpService.httpGet(
      `/api/Crrelease/change-request/${this.changeRequestId}`
    ).subscribe({

      next: (response: any) => {

        this.releases = Array.isArray(response)
          ? response
          : Array.isArray(response?.data)
            ? response.data
            : [];

        this.isLoading = false;
        this.cdr.markForCheck();

      },

      error: (error: any) => {

        console.error('Error loading releases:', error);

        this.isLoading = false;
        this.errorMessage = 'Unable to load existing releases.';

        this.cdr.markForCheck();

      }

    });

  }

  // CREATE RELEASE
  saveRelease(): void {

    this.errorMessage = '';
    this.successMessage = '';

    if (!this.changeRequestId) {
      this.errorMessage = 'Change Request ID is missing.';
      return;
    }

    if (!this.releaseForm.sysLandscape) {
      this.errorMessage = 'Please select a System Landscape.';
      return;
    }

    if (!this.releaseForm.releaseComments.trim()) {
      this.errorMessage = 'Please enter Release Comments.';
      return;
    }

    const payload = {
      itcrid: this.changeRequestId,
      sysLandscape: Number(this.releaseForm.sysLandscape),
      releaseComments: this.releaseForm.releaseComments.trim(),
      releaseDt: this.releaseForm.releaseDt || null,
      createdBy: Number(sessionStorage.getItem('userId')) || null
    };

    this.isSaving = true;

    this.httpService.httpPost('/api/Crrelease', payload).subscribe({

      next: (response: any) => {

        if (response?.success === false) {
          this.errorMessage =
            response.message || 'Unable to create release.';
          this.isSaving = false;
          this.cdr.markForCheck();
          return;
        }

        this.isSaving = false;
        this.successMessage = 'Release created successfully.';

        this.releaseForm = {
          sysLandscape: null,
          releaseComments: '',
          releaseDt: ''
        };

        this.loadReleases();

        this.cdr.markForCheck();

      },

      error: (error: any) => {

        console.error('Error creating release:', error);

        this.isSaving = false;

        this.errorMessage =
          error?.error?.message || 'Unable to create release.';

        this.cdr.markForCheck();

      }

    });

  }

  // APPROVE RELEASE

  // APPROVE RELEASE
  approveRelease(release: any): void {

    // Prevent duplicate API requests
    if (this.approvingReleaseId !== null) {
      return;
    }

    const releaseId = Number(release?.crreleaseId);
    const approvedBy = Number(sessionStorage.getItem('userId'));

    this.errorMessage = '';
    this.successMessage = '';

    if (!releaseId || releaseId <= 0) {
      this.errorMessage = 'Invalid Release ID.';
      return;
    }

    if (!approvedBy || approvedBy <= 0) {
      this.errorMessage = 'Unable to identify the logged-in user.';
      return;
    }

    if (!this.isPending(release)) {
      this.errorMessage = 'Only Pending releases can be approved.';
      return;
    }

    // Set immediately before making the API request
    this.approvingReleaseId = releaseId;
    this.cdr.markForCheck();

    this.httpService.httpPut(
      `/api/Crrelease/${releaseId}/approve`,
      approvedBy
    ).subscribe({

      next: (response: any) => {

        this.approvingReleaseId = null;

        if (response?.success === false) {
          this.errorMessage =
            response.message || 'Unable to approve release.';

          this.loadReleases();
          this.cdr.markForCheck();
          return;
        }

        // Update the UI immediately
        release.status = 'Approved';

        this.successMessage =
          response?.message || 'Release approved successfully.';

        this.cdr.markForCheck();

        // Fetch the latest status from backend
        this.loadReleases();

      },

      error: (error: any) => {

        console.error('Error approving release:', error);

        this.approvingReleaseId = null;

        // Refresh to check the actual database status
        this.httpService.httpGet(
          `/api/Crrelease/change-request/${this.changeRequestId}`
        ).subscribe({

          next: (response: any) => {

            const latestReleases = Array.isArray(response)
              ? response
              : Array.isArray(response?.data)
                ? response.data
                : [];

            this.releases = latestReleases;

            const latestRelease = latestReleases.find(
              (item: any) =>
                Number(item.crreleaseId) === releaseId
            );

            if (
              latestRelease?.status?.toLowerCase() === 'approved'
            ) {
              this.successMessage = 'Release has already been approved.';
              this.errorMessage = '';
            } else {
              this.errorMessage =
                error?.error?.message || 'Unable to approve release.';
            }

            this.cdr.markForCheck();

          },

          error: () => {

            this.errorMessage =
              error?.error?.message || 'Unable to approve release.';

            this.cdr.markForCheck();

          }

        });

      }

    });

  }


  // CHECK PENDING STATUS
  isPending(release: any): boolean {

    return String(release?.status || '').toLowerCase() === 'pending';

  }

  // GET LANDSCAPE NAME
  getLandscapeName(landscapeId: number): string {

    const landscape = this.systemLandscapes.find(
      item => Number(item.sysLandscapeId) === Number(landscapeId)
    );

    return landscape?.sysLandscapeName || `Landscape ${landscapeId}`;

  }

  // BACK TO CHANGE REQUEST LIST
  goBack(): void {

    this.router.navigate(['/dashboard/change-request']);

  }

}
