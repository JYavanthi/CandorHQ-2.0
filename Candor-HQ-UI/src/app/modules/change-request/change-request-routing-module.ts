
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ReleaseChangeRequest } from './pages/release-change-request/release-change-request';
import { ChangeRequest } from './pages/change-request/change-request';
import { NewChangeRequest } from './pages/new-change-request/new-change-request';
import { ApproveChangeRequest } from './pages/approve-change-request/approve-change-request';
import { ExecuteChangeRequest } from './pages/execute-change-request/execute-change-request';
import { ChangeRequestReports } from './pages/change-request-reports/change-request-reports';
import { MyAssignedTasks } from './my-assigned-tasks/my-assigned-tasks';

const routes: Routes = [
  {
    path: '',
    component: ChangeRequest
  },
  {
    path: 'new',
    component: NewChangeRequest
  },
  {
    path: 'approve',
    component: ApproveChangeRequest
  },
  {
    path: 'execute',
    component: ExecuteChangeRequest
  },
  {
    path: 'reports',
    component: ChangeRequestReports
  },

  {
  path: 'my-assigned-tasks',
  component: MyAssignedTasks
},

{
  path: 'release',
  component: ReleaseChangeRequest
},
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ChangeRequestRoutingModule {}
