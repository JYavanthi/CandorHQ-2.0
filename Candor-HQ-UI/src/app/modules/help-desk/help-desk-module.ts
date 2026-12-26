
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { HelpDeskRoutingModule } from './help-desk-routing-module';
import { HelpDesk } from './pages/help-desk/help-desk';
import { IssueDetails } from './pages/issue-details/issue-details';
import { NewIssue } from './pages/new-issue/new-issue';

@NgModule({
  declarations: [
    HelpDesk,
    IssueDetails,
    NewIssue
  ],
  imports: [
    CommonModule,
    FormsModule,
    HelpDeskRoutingModule
  ]
})
export class HelpDeskModule { }
