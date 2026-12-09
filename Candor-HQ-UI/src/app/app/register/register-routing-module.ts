import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RegisterLayout } from './layout/register-layout/register-layout';
import { BasicInformation } from './pages/basic-information/basic-information';
import { WorkDetails } from './pages/work-details/work-details';
import { Security } from './pages/security/security';
import { Confirmation } from './pages/confirmation/confirmation';


const routes: Routes = [
  {
    path: '',
    component: RegisterLayout,
    children: [
      {
        path: '',
        redirectTo: 'basic-information',
        pathMatch: 'full'
      },
      {
        path: 'basic-information',
        component: BasicInformation
      },
      {
        path: 'work-details',
        component: WorkDetails
      },
      {
        path: 'security',
        component: Security
      },
      {
        path: 'confirmation',
        component: Confirmation
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RegisterRoutingModule { }