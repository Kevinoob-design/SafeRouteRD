import { Component, AfterViewInit, OnDestroy, ElementRef, ViewChild, ViewEncapsulation } from '@angular/core';
import { Router } from '@angular/router';
import { PillButtonComponent } from '../../shared/ui/pill-button/pill-button.component';
import { LoggerService } from '../../shared/services/logger.service';
import * as L from 'leaflet';

// Fix Leaflet default marker icon paths broken by Angular bundling
const iconDefault = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});
L.Marker.prototype.options.icon = iconDefault;

@Component({
  selector: 'app-map-home',
  standalone: true,
  imports: [PillButtonComponent],
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="map-home">
      <button class="map-home__menu" aria-label="Menu">
        <i class="bi bi-list"></i>
      </button>
      <div id="leaflet-map" class="map-home__map"></div>
      <div class="map-home__bottom">
        <app-pill-button variant="primary" [block]="true" (click)="goToDestination()">
          Search Your Destination
        </app-pill-button>
      </div>
    </div>
  `,
  styles: [`
    app-map-home { display: block; width: 100%; height: 100dvh; }
    .map-home { position: relative; width: 100%; height: 100%; }
    .map-home__menu { position: absolute; top: 16px; left: 16px; z-index: 1000; background: #fff; border: none; border-radius: 50%; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 8px rgba(0,0,0,.12); cursor: pointer; font-size: 1.25rem; }
    .map-home__map { position: absolute; top: 0; left: 0; right: 0; bottom: 0; z-index: 1; }
    .map-home__bottom { position: absolute; bottom: 0; left: 0; right: 0; padding: 16px; z-index: 1000; background: linear-gradient(transparent, rgba(255,255,255,0.95) 30%); }
  `],
})
export class MapHomeComponent implements AfterViewInit, OnDestroy {
  private map!: L.Map;

  // Santo Domingo, Dominican Republic
  private readonly defaultCenter: L.LatLngExpression = [18.4861, -69.9312];
  private readonly defaultZoom = 13;

  constructor(
    private router: Router,
    private logger: LoggerService,
  ) {}

  ngAfterViewInit(): void {
    this.initMap();
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
  }

  goToDestination(): void {
    this.router.navigate(['/map/destination']);
  }

  private initMap(): void {
    const container = document.getElementById('leaflet-map');
    if (!container) return;

    this.map = L.map(container, {
      center: this.defaultCenter,
      zoom: this.defaultZoom,
      zoomControl: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(this.map);

    L.control.zoom({ position: 'topright' }).addTo(this.map);

    // Leaflet needs to recalculate after the DOM fully settles
    setTimeout(() => this.map.invalidateSize(), 0);
    setTimeout(() => this.map.invalidateSize(), 300);

    this.logger.info('MapHome.mapInitialized', { center: this.defaultCenter });

    // Try to use browser geolocation
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          this.map.setView([latitude, longitude], 15);
          L.marker([latitude, longitude]).addTo(this.map)
            .bindPopup('You are here')
            .openPopup();
          this.map.invalidateSize();
          this.logger.info('MapHome.geolocation', { latitude, longitude });
        },
        () => {
          this.logger.warn('MapHome.geolocation.denied', '[no data]');
        },
      );
    }
  }
}
