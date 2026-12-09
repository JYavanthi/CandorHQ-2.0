
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-register-layout',
  standalone: false,
  templateUrl: './register-layout.html',
  styleUrl: './register-layout.scss'
})
export class RegisterLayout implements OnInit {

  currentStep = 1;

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute
  ) {}

  ngOnInit(): void {

    this.updateCurrentStep();

    this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd)
      )
      .subscribe(() => {
        this.updateCurrentStep();
      });

  }

  updateCurrentStep(): void {

    const url = this.router.url;

    if (url.includes('work-details')) {
      this.currentStep = 2;
    }
    else if (url.includes('security')) {
      this.currentStep = 3;
    }
    else {
      this.currentStep = 1;
    }

  }

}
