
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { HttpServiceService } from '../../../../../shared/services/http-service';

interface Plant {
  plantId: number;
  name: string;
}

interface Category {
  itcategoryId: number;
  categoryName: string;
}

interface Classification {
  itclassificationId: number;
  classificationName: string;
}

@Component({
  selector: 'app-change-request',
  standalone: false,
  templateUrl: './change-request.html',
  styleUrl: './change-request.scss'
})
export class ChangeRequest implements OnInit {

  searchText = '';
  assignedToMe = false;

  changeRequests: any[] = [];
  filteredChangeRequests: any[] = [];

  isLoading = false;
  errorMessage = '';

  plants: Plant[] = [];
  categories: Category[] = [];
  classifications: Classification[] = [];
  priorities: number[] = [];

  filters = {
    plant: '',
    category: '',
    classification: '',
    priority: ''
  };

  constructor(
    private httpService: HttpServiceService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadMasterData();
    this.getChangeRequests();
  }

  // LOAD MASTER DROPDOWN DATA
  loadMasterData(): void {

    this.httpService.httpGet('/api/Plant').subscribe({
      next: (response: any) => {
        this.plants = Array.isArray(response) ? response : [];
        this.cdr.markForCheck();
      },
      error: (error: any) => {
        console.error('Error loading plants:', error);
      }
    });

    this.httpService.httpGet('/api/Category').subscribe({
      next: (response: any) => {
        this.categories = Array.isArray(response) ? response : [];
        this.cdr.markForCheck();
      },
      error: (error: any) => {
        console.error('Error loading categories:', error);
      }
    });

    this.httpService.httpGet('/api/Classification').subscribe({
      next: (response: any) => {
        this.classifications = Array.isArray(response) ? response : [];
        this.cdr.markForCheck();
      },
      error: (error: any) => {
        console.error('Error loading classifications:', error);
      }
    });

  }

  // GET ALL CHANGE REQUESTS
  getChangeRequests(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.httpService.httpGet('/api/ChangeRequest').subscribe({

      next: (response: any) => {

        this.changeRequests = Array.isArray(response)
          ? response
          : [];

        this.priorities = [
          ...new Set(
            this.changeRequests
              .map(item => Number(item.priorityType))
              .filter(value => Number.isFinite(value) && value > 0)
          )
        ].sort((a, b) => a - b);

        this.applyFilters();

        this.isLoading = false;
        this.cdr.markForCheck();

      },

      error: (error: any) => {

        console.error('Error loading Change Requests:', error);

        this.errorMessage =
          'Unable to load Change Requests. Please try again.';

        this.isLoading = false;
        this.cdr.markForCheck();

      }

    });

  }

  // CHECK WHETHER REQUEST IS A DRAFT
  isDraft(item: any): boolean {
    return String(item?.status || '').trim().toLowerCase() === 'draft' &&
           item?.isSubmitted !== true;
  }

  // CHECK WHETHER RFC IS IMPLEMENTED
  isImplemented(item: any): boolean {
    return item?.isImplemented === true ||
           item?.isImplemented === 1 ||
           String(item?.isImplemented).toLowerCase() === 'true' ||
           String(item?.status || '').trim().toLowerCase() === 'implemented';
  }

  // EDIT EXISTING DRAFT
  editDraft(item: any): void {

    if (!item?.itcrid) {
      console.error('Change Request ID is missing:', item);
      return;
    }

    if (!this.isDraft(item)) {
      console.warn('Only Draft Change Requests can be edited.');
      return;
    }

    const requestId = Number(item.itcrid);

    this.router.navigate(
      ['/dashboard/change-request/new'],
      {
        queryParams: {
          id: requestId,
          mode: 'edit'
        }
      }
    ).then(navigated => {

      if (navigated) {
        console.log('Opening Draft for editing:', requestId);
      } else {
        console.error('Navigation to Edit Draft failed.');
      }

    }).catch(error => {
      console.error('Edit Draft navigation error:', error);
    });

  }

  // GET PLANT NAME
  getPlantName(plantId: number | null): string {
    if (!plantId) return '-';

    const plant = this.plants.find(
      item => Number(item.plantId) === Number(plantId)
    );

    return plant?.name || `Plant ${plantId}`;
  }

  // GET CATEGORY NAME
  getCategoryName(categoryId: number | null): string {
    if (!categoryId) return '-';

    const category = this.categories.find(
      item => Number(item.itcategoryId) === Number(categoryId)
    );

    return category?.categoryName || `Category ${categoryId}`;
  }

  // GET CLASSIFICATION NAME
  getClassificationName(classificationId: number | null): string {
    if (!classificationId) return '-';

    const classification = this.classifications.find(
      item => Number(item.itclassificationId) === Number(classificationId)
    );

    return classification?.classificationName ||
      `Classification ${classificationId}`;
  }

  // OPEN APPROVAL PAGE
  openApproval(item: any): void {

    if (!item?.itcrid) {
      console.error('Change Request ID is missing:', item);
      return;
    }

    this.router.navigate(
      ['/dashboard/change-request/approve'],
      {
        queryParams: {
          id: item.itcrid
        }
      }
    );

  }

  // OPEN EXECUTION PAGE
  openExecution(item: any): void {

    if (!item?.itcrid) {
      console.error('Change Request ID is missing:', item);
      return;
    }

    this.router.navigate(
      ['/dashboard/change-request/execute'],
      {
        queryParams: {
          id: item.itcrid
        }
      }
    );

  }

  // OPEN RELEASE PAGE
  openRelease(item: any): void {

    if (!item?.itcrid) {
      console.error('Change Request ID is missing:', item);
      return;
    }

    if (!this.isImplemented(item)) {
      console.warn('Only Implemented Change Requests can be released.');
      return;
    }

    this.router.navigate(
      ['/dashboard/change-request/release'],
      {
        queryParams: {
          id: Number(item.itcrid)
        }
      }
    ).then(navigated => {

      if (navigated) {
        console.log('Opening Release page for RFC:', item.itcrid);
      } else {
        console.error('Navigation to Release page failed.');
      }

    }).catch(error => {
      console.error('Release navigation error:', error);
    });

  }

  // APPLY SEARCH AND FILTERS
  applyFilters(): void {

    let data = [...this.changeRequests];

    if (this.searchText.trim()) {

      const search = this.searchText.toLowerCase();

      data = data.filter(item =>
        String(item.crcode || '').toLowerCase().includes(search) ||
        String(item.changeDesc || '').toLowerCase().includes(search) ||
        String(item.status || '').toLowerCase().includes(search) ||
        String(item.itcrid || '').toLowerCase().includes(search)
      );

    }

    if (this.filters.plant) {
      data = data.filter(item =>
        String(item.plantId) === this.filters.plant
      );
    }

    if (this.filters.category) {
      data = data.filter(item =>
        String(item.categoryId) === this.filters.category
      );
    }

    if (this.filters.classification) {
      data = data.filter(item =>
        String(item.classificationId) === this.filters.classification
      );
    }

    if (this.filters.priority) {
      data = data.filter(item =>
        String(item.priorityType) === this.filters.priority
      );
    }

    this.filteredChangeRequests = data;

    this.cdr.markForCheck();

  }

  // FILTER NAVIGATION
  moveFilter(direction: number): void {
    console.log('Filter navigation:', direction);
  }

  // RESET FILTERS
  resetFilters(): void {

    this.filters = {
      plant: '',
      category: '',
      classification: '',
      priority: ''
    };

    this.searchText = '';
    this.assignedToMe = false;

    this.applyFilters();

  }

  // ASSIGNED TO ME
  toggleAssignedToMe(): void {

    this.assignedToMe = !this.assignedToMe;

    // Employee-specific filtering will be implemented
    // after connecting the logged-in employee ID.

    this.applyFilters();

  }

}
