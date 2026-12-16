
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  standalone: false,
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar implements OnInit {

  userRole = '';
  isAdmin = false;

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.loadUserRole();
  }

  loadUserRole(): void {
    this.userRole = (
      sessionStorage.getItem('userRole') || ''
    ).trim().toLowerCase();

    this.isAdmin =
      this.userRole === 'admin' ||
      this.userRole === 'super admin';
  }

  logout(): void {
    sessionStorage.clear();
    this.router.navigate(['/']);
  }
}
