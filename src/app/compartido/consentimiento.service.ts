import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';

/**
 * PostHog (servidores de la UE): visitas, mapas de clics y grabaciones de sesión para ver qué falla.
 * Es la clave pública del proyecto (está pensada para ir en la web). Vacía = PostHog apagado.
 */
export const POSTHOG_KEY = '';
export const POSTHOG_HOST = 'https://eu.i.posthog.com';

export const GA_ID = 'G-EXMK571DY8';

type Decision = 'aceptada' | 'rechazada';

/** Guarda la decisión del visitante; es técnico, así que no necesita consentimiento. */
const CLAVE = 'armamuebles-cookies';
/** Pasado este plazo se vuelve a preguntar (la AEPD recomienda un máximo de 24 meses). */
const VALIDEZ_MS = 730 * 24 * 60 * 60 * 1000;

/**
 * Google Analytics no se carga hasta que el visitante lo acepta: antes de eso no sale
 * ninguna petición a Google ni se crea ninguna cookie.
 */
@Injectable({ providedIn: 'root' })
export class ConsentimientoService {
  private readonly doc = inject(DOCUMENT);
  private origenFoco: HTMLElement | null = null;
  private analiticaCargada = false;

  readonly avisoVisible = signal(false);
  /** Hay permiso para medir: solo entonces se envían eventos. */
  readonly analiticaActiva = signal(false);
  /** El visitante ha vuelto a abrir el aviso para cambiar su decisión. */
  readonly reabierto = signal(false);

  /** Se llama solo en el navegador, tras hidratar, para no alterar el HTML prerenderizado. */
  iniciar(): void {
    const decision = this.leerDecision();
    if (decision === 'aceptada') this.activarAnalitica();
    this.avisoVisible.set(decision === null);
  }

  aceptar(): void {
    this.guardarDecision('aceptada');
    this.activarAnalitica();
    this.cerrarAviso();
  }

  rechazar(): void {
    this.guardarDecision('rechazada');
    this.desactivarAnalitica();
    this.cerrarAviso();
  }

  reabrir(): void {
    const activo = this.doc.activeElement;
    this.origenFoco = activo instanceof HTMLElement ? activo : null;
    this.reabierto.set(true);
    this.avisoVisible.set(true);
  }

  private cerrarAviso(): void {
    this.avisoVisible.set(false);
    this.reabierto.set(false);
    this.origenFoco?.focus();
    this.origenFoco = null;
  }

  private activarAnalitica(): void {
    const ventana = this.doc.defaultView as (Window & Record<string, any>) | null;
    if (!ventana) return;

    ventana[`ga-disable-${GA_ID}`] = false;
    this.analiticaActiva.set(true);
    void this.posthog().then((ph) => ph?.opt_in_capturing());
    if (this.analiticaCargada) return;
    this.analiticaCargada = true;

    ventana['dataLayer'] = ventana['dataLayer'] || [];
    ventana['gtag'] = function () {
      // gtag.js exige recibir el objeto arguments, no un array.
      ventana['dataLayer'].push(arguments);
    };
    ventana['gtag']('js', new Date());
    ventana['gtag']('config', GA_ID);

    const script = this.doc.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_ID}`;
    this.doc.head.appendChild(script);
  }

  private posthogListo: Promise<import('posthog-js').PostHog | null> | null = null;

  /** Carga PostHog solo con consentimiento y solo en el navegador. Las grabaciones tapan todo lo que se escribe. */
  posthog(): Promise<import('posthog-js').PostHog | null> {
    if (!POSTHOG_KEY || !this.doc.defaultView) return Promise.resolve(null);
    this.posthogListo ??= import('posthog-js')
      .then(({ default: ph }) => {
        ph.init(POSTHOG_KEY, {
          api_host: POSTHOG_HOST,
          person_profiles: 'identified_only',
          capture_pageview: 'history_change',
          capture_pageleave: true,
          capture_exceptions: true,
          session_recording: { maskAllInputs: true, maskTextSelector: '[data-privado]' },
        });
        return ph;
      })
      .catch(() => null);
    return this.posthogListo;
  }

  private desactivarAnalitica(): void {
    this.analiticaActiva.set(false);
    if (this.posthogListo) void this.posthogListo.then((ph) => { ph?.stopSessionRecording(); ph?.opt_out_capturing(); });
    const ventana = this.doc.defaultView as (Window & Record<string, any>) | null;
    if (ventana) ventana[`ga-disable-${GA_ID}`] = true;

    const host = this.doc.location.hostname;
    const dominios = ['', `;domain=${host}`, `;domain=.${host.replace(/^www\./, '')}`];
    const nombres = this.doc.cookie
      .split(';')
      .map((cookie) => cookie.split('=')[0].trim())
      .filter((nombre) => /^(_ga|_gid|_gat|ph_)/.test(nombre));

    for (const nombre of nombres) {
      for (const dominio of dominios) {
        this.doc.cookie = `${nombre}=;path=/;expires=Thu, 01 Jan 1970 00:00:00 GMT${dominio}`;
      }
    }
  }

  private leerDecision(): Decision | null {
    try {
      const guardado = JSON.parse(this.doc.defaultView?.localStorage.getItem(CLAVE) ?? 'null');
      const vigente = typeof guardado?.fecha === 'number' && Date.now() - guardado.fecha < VALIDEZ_MS;
      return vigente && (guardado.decision === 'aceptada' || guardado.decision === 'rechazada')
        ? guardado.decision
        : null;
    } catch {
      return null;
    }
  }

  private guardarDecision(decision: Decision): void {
    try {
      this.doc.defaultView?.localStorage.setItem(CLAVE, JSON.stringify({ decision, fecha: Date.now() }));
    } catch {
      // Con el almacenamiento bloqueado, la decisión vale solo hasta que se recargue la página.
    }
  }
}
