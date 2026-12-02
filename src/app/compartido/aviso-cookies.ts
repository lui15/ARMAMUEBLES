import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  inject,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map } from 'rxjs';

import { ConsentimientoService } from './consentimiento.service';

/**
 * Ventana centrada sobre el fondo oscurecido: no se puede pasar por alto, pero rechazar es
 * igual de fácil que aceptar (mismo aspecto, mismo tamaño, un clic), como pide la AEPD.
 * No es un muro de cookies: rechazando se ve la web entera igual.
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
          <span class="aviso-icono" aria-hidden="true">🍪</span>
          <h2 id="aviso-cookies-titulo">¿Nos dejas medir las visitas?</h2>
          <p id="aviso-cookies-texto">
            Usamos cookies de Google Analytics para saber qué páginas interesan más y mejorar la
            web. Solo se activan si las aceptas, y puedes cambiar de opinión cuando quieras desde
            el pie de página.
          </p>
          <div class="aviso-botones">
            <button type="button" (click)="consentimiento.rechazar()">Rechazar</button>
            <button type="button" (click)="consentimiento.aceptar()">Aceptar</button>
          </div>
          <a routerLink="/politica-cookies">Leer la política de cookies</a>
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
      padding: 20px;
      background: rgba(7, 20, 38, 0.62);
      overscroll-behavior: contain;
      animation: aparecer 0.25s ease-out;
    }
    .aviso {
      width: min(30rem, 100%);
      max-height: calc(100dvh - 40px);
      overflow-y: auto;
      padding: 28px 26px 22px;
      border-radius: 18px;
      background: #fff;
      box-shadow: 0 30px 80px -20px rgba(7, 20, 38, 0.6);
      color: var(--ink-3);
      font-size: 16px;
      line-height: 1.55;
      text-align: center;
      animation: subir 0.3s ease-out;
    }
    .aviso:focus {
      outline: none;
    }
    .aviso-icono {
      display: block;
      font-size: 40px;
      line-height: 1;
    }
    h2 {
      margin: 12px 0 8px;
      color: var(--ink);
      font-size: 22px;
      line-height: 1.25;
    }
    p {
      margin: 0;
    }
    .aviso-botones {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
      margin-top: 22px;
    }
    button {
      min-height: 54px;
      padding: 0 16px;
      border: 0;
      border-radius: 10px;
      background: var(--ink);
      color: #fff;
      font-size: 17px;
      font-weight: 700;
      cursor: pointer;
      transition: filter 0.2s;
    }
    button:hover {
      filter: brightness(1.15);
    }
    button:focus-visible,
    a:focus-visible {
      outline: 3px solid var(--green-d);
      outline-offset: 2px;
    }
    a {
      display: inline-block;
      margin-top: 16px;
      color: var(--green-d);
      font-size: 14px;
      font-weight: 700;
      text-decoration: underline;
      text-underline-offset: 2px;
    }
    /* En el móvil sube desde abajo, a todo el ancho y con los botones al alcance del pulgar. */
    @media (max-width: 600px) {
      .fondo {
        place-items: end stretch;
        padding: 0;
      }
      .aviso {
        width: 100%;
        max-height: 90dvh;
        padding: 26px 20px calc(20px + env(safe-area-inset-bottom));
        border-radius: 20px 20px 0 0;
      }
    }
    @keyframes aparecer {
      from {
        opacity: 0;
      }
    }
    @keyframes subir {
      from {
        transform: translateY(24px);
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
  private readonly caja = viewChild<ElementRef<HTMLElement>>('caja');

  constructor() {
    // Al abrirse, el foco entra en la ventana para que el teclado y los lectores de pantalla la encuentren.
    effect(() => {
      if (this.visible()) {
        this.caja()?.nativeElement.focus({ preventScroll: true });
      }
    });
  }
}
