import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { HeaderBarComponent } from '../../shared/ui/header-bar/header-bar.component';
import { IconInputComponent } from '../../shared/ui/icon-input/icon-input.component';
import { PillButtonComponent } from '../../shared/ui/pill-button/pill-button.component';

@Component({
  selector: 'app-set-destination',
  standalone: true,
  imports: [HeaderBarComponent, IconInputComponent, PillButtonComponent],
  template: `
    <div class="dest">
      <app-header-bar title="Set Destination"></app-header-bar>
      <div class="dest__form">
        <app-icon-input icon="geo-alt" placeholder="Your Current location" [clearable]="true"></app-icon-input>
        <app-icon-input icon="geo-alt-fill" placeholder="Enter destination" [clearable]="true"></app-icon-input>
        <app-pill-button variant="primary" [block]="true" (click)="onNext()">Next</app-pill-button>
      </div>
      <div class="dest__map"><p>Map placeholder</p></div>
    </div>
  `,
  styles: [`
    .dest { min-height: 100dvh; display: flex; flex-direction: column; }
    .dest__form { padding: 16px; display: flex; flex-direction: column; gap: 12px; background: #fff; }
    .dest__map { flex: 1; background: #e8f0e8; display: flex; align-items: center; justify-content: center; color: #6c757d; }
  `],
})
export class SetDestinationComponent {
  constructor(private router: Router) {}
  onNext(): void { this.router.navigate(['/map/search']); }
}
