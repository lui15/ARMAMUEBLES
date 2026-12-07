import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';

import { Servicio, formatearPrecio } from '../datos/catalogo';
import { IconoMueble } from './icono-mueble';
import { srcsetDe } from './imagenes';
import { PresupuestoService } from '../presupuesto/presupuesto.service';

@Component({
  selector: 'app-tarjeta-servicio',
  standalone: true,
  imports: [IconoMueble],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="tarjeta">
      <div class="tarjeta-foto">
        <img
          [src]="servicio().foto"
          [attr.srcset]="srcset(servicio().foto)"
          sizes="(max-width: 560px) calc(100vw - 40px), (max-width: 1080px) 45vw, 30vw"
          [alt]="'Montaje: ' + servicio().nombre"
          width="640"
          height="480"
          loading="lazy"
          decoding="async"
        />
        <app-icono-mueble [id]="servicio().id" />
        @if (servicio().etiqueta) {
          <span class="tarjeta-sello">{{ servicio().etiqueta }}</span>
        }
      </div>
      <div class="tarjeta-cuerpo">
        <span class="tarjeta-cat">{{ servicio().categoria }}</span>
        <h3>{{ servicio().nombre }}</h3>
        <p>{{ servicio().descripcion }}</p>
        <ul>
          @for (detalle of servicio().resumen; track detalle) {
            <li>{{ detalle }}</li>
          }
        </ul>
        <div class="tarjeta-pie">
          <span class="tarjeta-precio">
            <small>Desde</small>
            {{ precio(servicio().precioDesde) }}
          </span>
          <button
            type="button"
            class="btn btn-ink btn-sm"
            [attr.aria-label]="'Pedir presupuesto: ' + servicio().nombre"
            (click)="presupuesto.abrir(servicio())"
          >
            Pedir
          </button>
        </div>
      </div>
    </article>
  `,
  styles: `
    :host {
      display: block;
      height: 100%;
    }
    .tarjeta {
      display: flex;
      flex-direction: column;
      height: 100%;
      overflow: hidden;
      border: 1px solid var(--line);
      border-radius: var(--r-md);
      background: var(--surface);
      box-shadow: 0 4px 16px -10px rgba(20, 20, 20, 0.08);
      transition:
        border-color 0.25s var(--ease),
        box-shadow 0.4s var(--ease),
        transform 0.4s var(--ease);
    }
    :host-context(.section-alt) .tarjeta {
      background: #ffffff;
    }
    .tarjeta-foto {
      position: relative;
      aspect-ratio: 4 / 3;
      overflow: hidden;
      background: var(--bg-2);
    }
    .tarjeta-foto img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 1.1s var(--ease);
    }
    app-icono-mueble {
      position: absolute;
      left: 12px;
      bottom: 12px;
      --icono: 38px;
    }
    .tarjeta-sello {
      position: absolute;
      top: 12px;
      left: 12px;
      padding: 5px 12px;
      border-radius: 999px;
      background: rgba(250, 248, 245, 0.94);
      backdrop-filter: blur(6px);
      color: #876445;
      border: 1px solid rgba(158, 120, 86, 0.35);
      font-size: 0.72rem;
      font-weight: 600;
      letter-spacing: 0.02em;
    }
    .tarjeta-cuerpo {
      display: flex;
      flex: 1;
      flex-direction: column;
      padding: 20px 20px 18px;
    }
    .tarjeta-cat {
      color: var(--green);
      font-size: 0.72rem;
      font-weight: 600;
      letter-spacing: 0.05em;
      text-transform: uppercase;
    }
    h3 {
      margin-top: 6px;
      font-size: 1.08rem;
      font-weight: 600;
    }
    p {
      margin-top: 8px;
      color: var(--muted);
      font-size: 0.88rem;
      line-height: 1.55;
    }
    ul {
      margin-top: 12px;
      color: var(--ink-3);
      font-size: 0.84rem;
    }
    li {
      position: relative;
      padding: 3px 0 3px 18px;
      line-height: 1.4;
    }
    li::before {
      content: '';
      position: absolute;
      top: 0.68em;
      left: 2px;
      width: 8px;
      height: 1px;
      background: var(--green-d);
    }
    .tarjeta-pie {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 12px;
      margin-top: auto;
      padding-top: 14px;
      border-top: 1px solid var(--line);
    }
    .tarjeta-precio {
      color: var(--ink);
      font-family: var(--display);
      font-size: 1.35rem;
      font-weight: 600;
      letter-spacing: -0.025em;
      line-height: 1.15;
    }
    .tarjeta-precio small {
      display: block;
      margin-bottom: 4px;
      color: var(--muted);
      font-size: 0.72rem;
      font-weight: 500;
      letter-spacing: 0.04em;
      text-transform: uppercase;
    }
    .tarjeta-pie .btn-ink {
      min-height: 40px;
      padding: 6px 18px;
      font-size: 0.84rem;
    }
    @media (hover: hover) {
      .tarjeta:hover {
        border-color: #d6cfc3;
        box-shadow: 0 18px 36px -20px rgba(20, 20, 20, 0.16);
        transform: translateY(-4px);
      }
      .tarjeta:hover img {
        transform: scale(1.05);
      }
    }
  `,
})
export class TarjetaServicio {
  readonly servicio = input.required<Servicio>();
  readonly presupuesto = inject(PresupuestoService);
  readonly precio = formatearPrecio;
  readonly srcset = srcsetDe;
}
