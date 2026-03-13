import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PillButtonComponent } from '../../shared/ui/pill-button/pill-button.component';
import { IconInputComponent } from '../../shared/ui/icon-input/icon-input.component';
import { AuthService } from '../../shared/services/auth.service';
import { LoggerService } from '../../shared/services/logger.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, PillButtonComponent, IconInputComponent],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss',
})
export class ForgotPasswordComponent {
  form: FormGroup;
  loading = false;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private logger: LoggerService,
  ) {
    this.form = this.fb.group({
      emailOrPhone: ['', Validators.required],
    });
  }

  onSend(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading = true;
    this.auth.forgotPassword(this.form.value.emailOrPhone).subscribe({
      next: () => {
        this.loading = false;
        this.logger.info('ForgotPassword.sent');
        this.router.navigate(['/auth/verify-account']);
      },
      error: (err) => {
        this.loading = false;
        this.logger.error('ForgotPassword.error', err);
      },
    });
  }
}
