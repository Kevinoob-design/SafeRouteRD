import { Component, ViewChildren, QueryList, ElementRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { PillButtonComponent } from '../../shared/ui/pill-button/pill-button.component';
import { HeaderBarComponent } from '../../shared/ui/header-bar/header-bar.component';
import { AuthService } from '../../shared/services/auth.service';
import { LoggerService } from '../../shared/services/logger.service';

@Component({
  selector: 'app-otp',
  standalone: true,
  imports: [CommonModule, PillButtonComponent, HeaderBarComponent],
  template: `
    <div class="otp">
      <app-header-bar title="Verify OTP"></app-header-bar>
      <div class="otp__body">
        <div class="otp__modal">
          <h2 class="otp__title">Enter OTP</h2>
          <p class="otp__subtitle">We sent a 4-digit code to your email/phone</p>
          <div class="otp__inputs">
            @for (d of digits; track $index) {
              <input
                #otpInput
                type="text"
                maxlength="1"
                inputmode="numeric"
                pattern="[0-9]*"
                class="otp__digit"
                [class.otp__digit--error]="errorMsg"
                [class.otp__digit--filled]="digits[$index]"
                (input)="onDigitInput($event, $index)"
                (keydown)="onKeyDown($event, $index)"
                (paste)="onPaste($event)"
              />
            }
          </div>
          <p class="otp__error" *ngIf="errorMsg">{{ errorMsg }}</p>
          <app-pill-button variant="primary" [block]="true" [disabled]="loading" (click)="onConfirm()">
            {{ loading ? 'Verifying...' : 'Confirm' }}
          </app-pill-button>
        </div>
      </div>
    </div>
  `,
  styleUrl: './otp.component.scss',
})
export class OtpComponent implements AfterViewInit {
  digits: string[] = ['', '', '', ''];
  loading = false;
  errorMsg = '';

  @ViewChildren('otpInput') inputs!: QueryList<ElementRef<HTMLInputElement>>;

  constructor(
    private auth: AuthService,
    private router: Router,
    private logger: LoggerService,
  ) {}

  ngAfterViewInit(): void {
    // Auto-focus first input on load
    const firstInput = this.inputs.first;
    if (firstInput) {
      firstInput.nativeElement.focus();
    }
  }

  onDigitInput(event: Event, index: number): void {
    const input = event.target as HTMLInputElement;
    const val = input.value.replace(/\D/g, '').slice(0, 1);
    input.value = val;
    this.digits[index] = val;
    this.errorMsg = '';
    if (val && index < 3) {
      this.inputs.toArray()[index + 1].nativeElement.focus();
    }
  }

  onKeyDown(event: KeyboardEvent, index: number): void {
    if (event.key === 'Backspace') {
      if (!this.digits[index] && index > 0) {
        this.digits[index - 1] = '';
        const prevInput = this.inputs.toArray()[index - 1].nativeElement;
        prevInput.value = '';
        prevInput.focus();
      } else {
        this.digits[index] = '';
        (event.target as HTMLInputElement).value = '';
      }
    }
  }

  onPaste(event: ClipboardEvent): void {
    event.preventDefault();
    const pasted = (event.clipboardData?.getData('text') ?? '').replace(/\D/g, '').slice(0, 4);
    const inputArr = this.inputs.toArray();
    for (let i = 0; i < 4; i++) {
      this.digits[i] = pasted[i] ?? '';
      inputArr[i].nativeElement.value = this.digits[i];
    }
    const focusIdx = Math.min(pasted.length, 3);
    inputArr[focusIdx].nativeElement.focus();
    this.errorMsg = '';
  }

  onConfirm(): void {
    const code = this.digits.join('');
    if (code.length < 4) {
      this.errorMsg = 'Please enter all 4 digits';
      this.logger.warn('OTP.incomplete', { code });
      return;
    }
    this.loading = true;
    this.auth.verifyOtp(code).subscribe({
      next: (valid) => {
        this.loading = false;
        if (valid) {
          this.logger.info('OTP.verified');
          this.router.navigate(['/auth/login']);
        } else {
          this.errorMsg = 'Invalid code. Please try again.';
          this.logger.warn('OTP.invalid');
        }
      },
      error: (err) => {
        this.loading = false;
        this.errorMsg = 'Verification failed. Please try again.';
        this.logger.error('OTP.error', err);
      },
    });
  }
}
