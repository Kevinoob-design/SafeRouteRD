import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { PillButtonComponent } from '../../shared/ui/pill-button/pill-button.component';
import { AuthService } from '../../shared/services/auth.service';
import { LoggerService } from '../../shared/services/logger.service';

@Component({
  selector: 'app-vehicle-selection',
  standalone: true,
  imports: [CommonModule, RouterLink, PillButtonComponent],
  template: `
    <div class="vehicle">
      <div class="vehicle__top">
        <img src="assets/logo-color.svg" alt="SafeRoutes Guardian" class="vehicle__logo" />
        <a routerLink="/profile/edit" class="vehicle__edit">Editar Perfil</a>
      </div>

      <h1 class="vehicle__title">Selecciona tu tipo de vehículo</h1>
      <p class="vehicle__subtitle">Selecciona tu tipo de vehículo para recomendarte rutas más seguras</p>

      <div class="vehicle__options">
        <button
          class="vehicle__option"
          [class.vehicle__option--selected]="selected === 'sedan'"
          (click)="selected = 'sedan'">
          <i class="bi bi-car-front"></i>
          Sedán
        </button>
        <button
          class="vehicle__option"
          [class.vehicle__option--selected]="selected === 'suv'"
          (click)="selected = 'suv'">
          <i class="bi bi-truck"></i>
          SUV
        </button>
      </div>

      <app-pill-button variant="primary" [block]="true" [disabled]="!selected" (click)="onContinue()">
        Continuar
      </app-pill-button>
    </div>
  `,
  styleUrl: './vehicle-selection.component.scss',
})
export class VehicleSelectionComponent {
  selected: 'sedan' | 'suv' | null = null;

  constructor(
    private auth: AuthService,
    private router: Router,
    private logger: LoggerService,
  ) {}

  onContinue(): void {
    if (!this.selected) return;
    this.auth.updateUser({ vehicleType: this.selected });
    this.logger.info('VehicleSelection.selected', { vehicleType: this.selected });
    this.router.navigate(['/map']);
  }
}
