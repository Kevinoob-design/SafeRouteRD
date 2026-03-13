import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LoggerService } from '../../shared/services/logger.service';

@Component({
  selector: 'app-splash',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './splash.component.html',
  styleUrl: './splash.component.scss',
})
export class SplashComponent implements OnInit, OnDestroy {
  currentSlide = 0;
  totalSlides = 3;
  private timer?: ReturnType<typeof setTimeout>;
  private interval?: ReturnType<typeof setInterval>;

  constructor(
    private router: Router,
    private logger: LoggerService,
  ) {}

  ngOnInit(): void {
    this.logger.info('SplashComponent.init');
    this.interval = setInterval(() => {
      this.currentSlide = (this.currentSlide + 1) % this.totalSlides;
    }, 1500);

    this.timer = setTimeout(() => {
      this.logger.info('SplashComponent.autoRedirect');
      this.router.navigate(['/auth/login']);
    }, 4500);
  }

  ngOnDestroy(): void {
    if (this.timer) clearTimeout(this.timer);
    if (this.interval) clearInterval(this.interval);
  }

  skip(): void {
    this.logger.info('SplashComponent.skip');
    this.router.navigate(['/auth/login']);
  }
}
