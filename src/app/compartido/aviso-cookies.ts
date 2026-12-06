import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';

import { ConsentimientoService } from './consentimiento.service';

/**
 * Cuadro centrado sobre el fondo oscurecido: no se puede pasar por alto, pero denegar es
 * igual de fácil que aceptar (mismo aspecto, mismo tamaño, un clic), como pide la AEPD.
 * No es un muro de cookies: denegando se ve la web entera igual.
 * Solo se pinta en el navegador, así que no cambia el HTML prerenderizado que lee Google.
 */
@Component({
  selector: 'app-aviso-cookies',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (visible()) {
      <div class="fondo">
        <section
          #caja
          class="aviso"
          role="dialog"
          aria-modal="true"
          aria-labelledby="aviso-cookies-titulo"
          aria-describedby="aviso-cookies-texto"
          tabindex="-1"
        >
          <div class="aviso-cabeza">
            <span class="aviso-icono" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              >
                <path d="M12 3l7 3v5c0 4.5-3 8.3-7 9.5-4-1.2-7-5-7-9.5V6z" />
                <path d="M9 12l2 2 4-4" />
              </svg>
            </span>
            <h2 id="aviso-cookies-titulo">Tus preferencias de privacidad</h2>
          </div>

          <p id="aviso-cookies-texto">
            Usamos cookies analíticas para saber cómo se usa la web y poder mejorarla. Solo se
            activan si pulsas «Aceptar». Si pulsas «Denegar», usaremos únicamente las
            imprescindibles para que la web funcione.
          </p>

          <button
            type="button"
            class="aviso-mas"
            [attr.aria-expanded]="detalles()"
            aria-controls="aviso-cookies-detalles"
            (click)="detalles.set(!detalles())"
          >
            Más información
            <span class="aviso-flecha" [class.abierta]="detalles()" aria-hidden="true">›</span>
          </button>

          @if (detalles()) {
            <div id="aviso-cookies-detalles" class="aviso-detalles">
              <div class="aviso-tipo">
                <div>
                  <strong>Imprescindibles</strong>
                  <span>Recuerdan tu elección sobre las cookies.</span>
                </div>
                <em>Siempre activas</em>
              </div>
              <div class="aviso-tipo">
                <div>
                  <strong>Analíticas</strong>
                  <span
                    >Google Analytics y PostHog: qué páginas se visitan, cómo se llega a la web y
                    qué falla. Lo que escribes en los formularios nunca se graba.</span
                  >
                </div>
                <em>Con tu permiso</em>
              </div>
              <a routerLink="/politica-cookies">Leer la política de cookies</a>
            </div>
          }

          <div class="aviso-botones">
            <button type="button" class="aviso-boton" (click)="consentimiento.rechazar()">
              Denegar
            </button>
            <button type="button" class="aviso-boton" (click)="consentimiento.aceptar()">
              Aceptar
            </button>
          </div>

          <p class="aviso-pie">
            Puedes cambiarlo cuando quieras en «Configurar cookies», al pie de la página.
          </p>
        </section>
      </div>
    }
  `,
  styles: `
    .fondo {
      position: fixed;
      inset: 0;
      z-index: 200;
      display: grid;
      place-items: center;
      padding: 16px;
      background: rgba(7, 20, 38, 0.6);
      backdrop-filter: blur(3px);
      overscroll-behavior: contain;
      animation: aparecer 0.25s ease-out;
    }
    .aviso {
      width: min(32rem, 100%);
      max-height: calc(100dvh - 32px);
      overflow-y: auto;
      padding: 26px 26px 20px;
      border-radius: 20px;
      background: #fff;
      box-shadow: 0 30px 80px -20px rgba(7, 20, 38, 0.65);
      color: var(--ink-3);
      font-size: 15.5px;
      line-height: 1.6;
      animation: subir 0.3s ease-out;
    }
    .aviso:focus {
      outline: none;
    }
    .aviso-cabeza {
      display: flex;
      align-items: center;
      gap: 14px;
      margin-bottom: 12px;
    }
    .aviso-icono {
      display: grid;
      flex: none;
      place-items: center;
      width: 48px;
      height: 48px;
      border-radius: 14px;
      background: #e8f5ee;
      color: var(--ink);
    }
    .aviso-icono svg {
      width: 26px;
      height: 26px;
    }
    h2 {
      margin: 0;
      color: var(--ink);
      font-size: 21px;
      line-height: 1.25;
    }
    p {
      margin: 0;
    }
    .aviso-mas {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      margin-top: 10px;
      padding: 4px 0;
      border: 0;
      background: none;
      color: var(--green-d);
      font-size: 15px;
      font-weight: 700;
      cursor: pointer;
    }
    .aviso-flecha {
      display: inline-block;
      font-size: 20px;
      line-height: 1;
      transition: transform 0.2s;
    }
    .aviso-flecha.abierta {
      transform: rotate(90deg);
    }
    .aviso-detalles {
      display: grid;
      gap: 10px;
      margin-top: 8px;
      padding: 14px;
      border-radius: 12px;
      background: #f5f8fc;
      font-size: 14px;
    }
    .aviso-tipo {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 12px;
    }
    .aviso-tipo strong {
      display: block;
      color: var(--ink);
    }
    .aviso-tipo em {
      flex: none;
      padding: 2px 10px;
      border-radius: 999px;
      background: #fff;
      color: var(--ink);
      font-size: 12.5px;
      font-style: normal;
      font-weight: 700;
    }
    .aviso-detalles a {
      color: var(--green-d);
      font-weight: 700;
      text-decoration: underline;
      text-underline-offset: 2px;
    }
    .aviso-botones {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
      margin-top: 20px;
    }
    .aviso-boton {
      min-height: 52px;
      padding: 0 16px;
      border: 0;
      border-radius: 12px;
      background: var(--ink);
      color: #fff;
      font-size: 17px;
      font-weight: 700;
      cursor: pointer;
      transition: filter 0.2s;
    }
    .aviso-boton:hover {
      filter: brightness(1.15);
    }
    button:focus-visible,
    a:focus-visible {
      outline: 3px solid var(--green-d);
      outline-offset: 2px;
    }
    .aviso-pie {
      margin-top: 14px;
      color: #7a8799;
      font-size: 12.5px;
      text-align: center;
    }
    @media (max-width: 480px) {
      .aviso {
        padding: 22px 18px 16px;
      }
      h2 {
        font-size: 19px;
      }
    }
    @keyframes aparecer {
      from {
        opacity: 0;
      }
    }
    @keyframes subir {
      from {
        transform: translateY(16px) scale(0.98);
        opacity: 0;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .fondo,
      .aviso {
        animation: none;
      }
    }
  `,
})
export class AvisoCookies {
  readonly consentimiento = inject(ConsentimientoService);
  private readonly router = inject(Router);
  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );
  /** En la política de cookies se aparta para que se pueda leer; vuelve al salir de ella. */
  readonly visible = computed(
    () => this.consentimiento.avisoVisible() && !this.url().startsWith('/politica-cookies'),
  );
  /** «Más información» desplegado. */
  readonly detalles = signal(false);
  private readonly caja = viewChild<ElementRef<HTMLElement>>('caja');

  constructor() {
    // Al abrirse, el foco entra en el cuadro para que el teclado y los lectores de pantalla lo encuentren.
    effect(() => {
      if (this.visible()) {
        this.caja()?.nativeElement.focus({ preventScroll: true });
      }
    });
  }
}
