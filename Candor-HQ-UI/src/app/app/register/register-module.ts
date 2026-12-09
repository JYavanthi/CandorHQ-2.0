
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { RegisterRoutingModule } from './register-routing-module';

/* Layout */
import { RegisterLayout } from './layout/register-layout/register-layout';
import { LeftSidebar } from './components/left-sidebar/left-sidebar';
import { RegisterHeader } from './components/register-header/register-header';

/* Pages */
import { BasicInformation } from './pages/basic-information/basic-information';
import { WorkDetails } from './pages/work-details/work-details';
import { Security } from './pages/security/security';
import { Confirmation } from './pages/confirmation/confirmation';

/* Angular Material */
import { MatStepperModule } from '@angular/material/stepper';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatToolbarModule } from '@angular/material/toolbar';

@NgModule({
  declarations: [
    RegisterLayout,
    LeftSidebar,
    RegisterHeader,
    BasicInformation,
    WorkDetails,
    Security,
    Confirmation
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,

    // Routing
    RegisterRoutingModule,

    // Angular Material
    MatStepperModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatButtonModule,
    MatCheckboxModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatCardModule,
    MatDividerModule,
    MatToolbarModule
  ]
})
export class RegisterModule {}
