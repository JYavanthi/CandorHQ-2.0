// // import { NgModule } from '@angular/core';
// // import { RouterModule, Routes } from '@angular/router';

// // const routes: Routes = [];

// // @NgModule({
// //   imports: [RouterModule.forRoot(routes)],
// //   exports: [RouterModule]
// // })
// // export class AppRoutingModule { }

// import { NgModule } from '@angular/core';
// import { RouterModule, Routes } from '@angular/router';

// import { DashboardLayout } from './layout/dashboard-layout/dashboard-layout';
// import { Register } from './register/register';
// import { Login } from './login/login';
// const routes: Routes = [
//   {
//     path: '',
//     component: Login,
//     children: [
//       {
//         path: 'home',
//         loadChildren: () =>
//           import('./modules/home/home-module').then(
//             (m) => m.HomeModule
//           ),
//       },

//       {
//         path: 'project-management',
//         loadChildren: () =>
//           import('./modules/project-management/project-management-module').then(
//             (m) => m.ProjectManagementModule
//           ),
//       },

//       {
//         path: 'change-request',
//         loadChildren: () =>
//           import('./modules/change-request/change-request-module').then(
//             (m) => m.ChangeRequestModule
//           ),
//       },

//       {
//         path: 'help-desk',
//         loadChildren: () =>
//           import('./modules/help-desk/help-desk-module').then(
//             (m) => m.HelpDeskModule
//           ),
//       },

//       {
//         path: 'graph',
//         loadChildren: () =>
//           import('./modules/graph/graph-module').then(
//             (m) => m.GraphModule
//           ),
//       },

//       {
//         path: 'master',
//         loadChildren: () =>
//           import('./modules/master/master-module').then(
//             (m) => m.MasterModule
//           ),
//       },

//       {
//         path: '',
//         redirectTo: 'home',
//         pathMatch: 'full',
//       },
//     ],
//   },
// {
//   path: 'registration',
//   loadChildren: () =>
//     import('./app/register/register-module').then(
//       (m) => m.RegisterModule
//     ),
// },

// {
//     path: 'dashboard',
//     component: DashboardLayout,
//   },

//   {
//     path: '**',
//     redirectTo: 'home',
//   },
// ];

// @NgModule({
//   imports: [RouterModule.forRoot(routes)],
//   exports: [RouterModule],
// })
// export class AppRoutingModule {}



import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { DashboardLayout } from './layout/dashboard-layout/dashboard-layout';
import { Register } from './register/register';
import { Login } from './login/login';

const routes: Routes = [

  // Login and existing routes
  {
    path: '',
    component: Login,
    children: [
      {
        path: 'home',
        loadChildren: () =>
          import('./modules/home/home-module').then(
            (m) => m.HomeModule
          ),
      },

      {
        path: 'project-management',
        loadChildren: () =>
          import('./modules/project-management/project-management-module').then(
            (m) => m.ProjectManagementModule
          ),
      },

      {
        path: 'change-request',
        loadChildren: () =>
          import('./modules/change-request/change-request-module').then(
            (m) => m.ChangeRequestModule
          ),
      },

      {
        path: 'help-desk',
        loadChildren: () =>
          import('./modules/help-desk/help-desk-module').then(
            (m) => m.HelpDeskModule
          ),
      },

      {
        path: 'graph',
        loadChildren: () =>
          import('./modules/graph/graph-module').then(
            (m) => m.GraphModule
          ),
      },

      {
        path: 'master',
        loadChildren: () =>
          import('./modules/master/master-module').then(
            (m) => m.MasterModule
          ),
      },

      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full',
      },
    ],
  },

  // Registration
  {
    path: 'registration',
    loadChildren: () =>
      import('./app/register/register-module').then(
        (m) => m.RegisterModule
      ),
  },

  // Separate Dashboard Layout
  {
    path: 'dashboard',
    component: DashboardLayout,
    children: [
      {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full',
      },

      {
        path: 'home',
        loadChildren: () =>
          import('./modules/home/home-module').then(
            (m) => m.HomeModule
          ),
      },

      {
        path: 'project-management',
        loadChildren: () =>
          import('./modules/project-management/project-management-module').then(
            (m) => m.ProjectManagementModule
          ),
      },

      {
        path: 'change-request',
        loadChildren: () =>
          import('./modules/change-request/change-request-module').then(
            (m) => m.ChangeRequestModule
          ),
      },

      {
        path: 'help-desk',
        loadChildren: () =>
          import('./modules/help-desk/help-desk-module').then(
            (m) => m.HelpDeskModule
          ),
      },

      {
        path: 'graph',
        loadChildren: () =>
          import('./modules/graph/graph-module').then(
            (m) => m.GraphModule
          ),
      },

      {
        path: 'master',
        loadChildren: () =>
          import('./modules/master/master-module').then(
            (m) => m.MasterModule
          ),
      },
    ],
  },

  // Wildcard route
  {
    path: '**',
    redirectTo: 'home',
  },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
