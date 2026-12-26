
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpServiceService } from '../../../../shared/services/http-service';

@Injectable({
  providedIn: 'root'
})
export class IssueService {

  private readonly baseUrl = '/api/Issue';

  constructor(private httpService: HttpServiceService) {}

  // Get all issues
  getAllIssues(): Observable<any> {
    return this.httpService.httpGet(this.baseUrl);
  }

  // Get issue by ID
  getIssueById(issueId: number): Observable<any> {
    return this.httpService.httpGet(`${this.baseUrl}/${issueId}`);
  }

  // Create issue
  createIssue(issue: any): Observable<any> {
    return this.httpService.httpPost(this.baseUrl, issue);
  }

  // Update issue
  updateIssue(issueId: number, issue: any): Observable<any> {
    return this.httpService.httpPut(
      `${this.baseUrl}/${issueId}`,
      issue
    );
  }

  // Assign or reassign issue
  assignIssue(
    issueId: number,
    assignedTo: number,
    assignedBy: number
  ): Observable<any> {
    return this.httpService.httpPut(
      `${this.baseUrl}/${issueId}/assign`,
      { assignedTo, assignedBy }
    );
  }

  // Get issue history
  getIssueHistory(issueId: number): Observable<any> {
    return this.httpService.httpGet(
      `${this.baseUrl}/${issueId}/history`
    );
  }

  // Get issue comments
  getIssueComments(issueId: number): Observable<any> {
    return this.httpService.httpGet(
      `${this.baseUrl}/${issueId}/comments`
    );
  }

  // Add issue comment
  addIssueComment(comment: any): Observable<any> {
    return this.httpService.httpPost(
      `${this.baseUrl}/comments`,
      comment
    );
  }

  // Get on-hold reasons
  getOnHoldReasons(
    categoryId?: number,
    categoryTypeId?: number
  ): Observable<any> {

    const params: any = {};

    if (categoryId != null) {
      params.categoryId = categoryId;
    }

    if (categoryTypeId != null) {
      params.categoryTypeId = categoryTypeId;
    }

    return this.httpService.httpGet(
      `${this.baseUrl}/on-hold-reasons`,
      params
    );
  }

  // Put issue on hold
  putIssueOnHold(
    issueId: number,
    reasonId: number,
    modifiedBy: number
  ): Observable<any> {
    return this.httpService.httpPut(
      `${this.baseUrl}/${issueId}/on-hold`,
      { reasonId, modifiedBy }
    );
  }

  // Resolve issue
  resolveIssue(
    issueId: number,
    resolutionRemarks: string,
    modifiedBy: number
  ): Observable<any> {
    return this.httpService.httpPut(
      `${this.baseUrl}/${issueId}/resolve`,
      { resolutionRemarks, modifiedBy }
    );
  }

  // Close issue
  closeIssue(
    issueId: number,
    remarks: string,
    modifiedBy: number
  ): Observable<any> {
    return this.httpService.httpPut(
      `${this.baseUrl}/${issueId}/close`,
      { remarks, modifiedBy }
    );
  }

  // Mark issue as not resolved
  markNotResolved(
    issueId: number,
    remarks: string,
    modifiedBy: number
  ): Observable<any> {
    return this.httpService.httpPut(
      `${this.baseUrl}/${issueId}/not-resolved`,
      { remarks, modifiedBy }
    );
  }

  // Get SLA history
  getSlaHistory(issueId: number): Observable<any> {
    return this.httpService.httpGet(
      `${this.baseUrl}/${issueId}/sla-history`
    );
  }

  // ==========================================
// NEW ISSUE DROPDOWN APIs
// ==========================================

// Get Categories
getIssueCategories(): Observable<any> {
  return this.httpService.httpGet(`${this.baseUrl}/categories`);
}

// Get Category Types by Category ID
getIssueCategoryTypes(categoryId: number): Observable<any> {
  return this.httpService.httpGet(
    `${this.baseUrl}/category-types/${categoryId}`
  );
}

// Get Priorities
getIssuePriorities(): Observable<any> {
  return this.httpService.httpGet(`${this.baseUrl}/priorities`);
}

// Get Plants
getIssuePlants(): Observable<any> {
  return this.httpService.httpGet(`${this.baseUrl}/plants`);
}

// Get Employees
getIssueEmployees(): Observable<any> {
  return this.httpService.httpGet(`${this.baseUrl}/employees`);
}

getIssueAssets(): Observable<any> {
  return this.httpService.httpGet(`${this.baseUrl}/assets`);
}

getLoggedInUser(): Observable<any> {
  return this.httpService.httpGet('/api/Auth/GetLoggedInUser');
}

getAllActiveUsers(): Observable<any> {
  return this.httpService.httpGet('/api/Auth/GetAllActiveUsers');
}
}
