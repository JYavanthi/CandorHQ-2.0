
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { HelpDesk } from './pages/help-desk/help-desk';
import { IssueDetails } from './pages/issue-details/issue-details';
import { NewIssue } from './pages/new-issue/new-issue';

const routes: Routes = [
  {
    path: '',
    component: HelpDesk,
  },


{
  path: 'issue-details/:id',
  component: IssueDetails
},

{ path: 'new-issue', component: NewIssue }
];



@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class HelpDeskRoutingModule {}