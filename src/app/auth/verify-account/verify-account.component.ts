import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { PillButtonComponent } from '../../shared/ui/pill-button/pill-button.component';
import { LoggerService } from '../../shared/services/logger.service';

@Component({
  selector: 'app-verify-account',
  standalone: true,
  imports: [CommonModule, PillButtonComponent],
  template: `
    <div class="verify">
      <h1 class="verify__title">Verify your account</h1>
      <div class="verify__options">
        <button class="verify__option" [class.verify__option--selected]="method === 'phone'" (click)="method = 'phone'">
          Mobile Number
        </button>
        <span class="verify__or">Or</span>
        <button class="verify__option" [class.verify__option--selected]="method === 'email'" (click)="method = 'email'">
          Email
        </button>
      </div>
      <app-pill-button variant="primary" [block]="true" (click)="onContinue()">Continue</app-pill-button>
    </div>
  `,
  styleUrl: './verify-account.component.scss',
})
export class VerifyAccountComponent {
  method: 'phone' | 'email' = 'phone';

  constructor(private router: Router, private logger: LoggerService) {}

  onContinue(): void {
    this.logger.info('VerifyAccount.continue', { method: this.method });
    this.router.navigate(['/auth/otp']);
  }
}
