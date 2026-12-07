import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';

import { FaqLista, ProcesoPasos } from '../compartido/bloques';
import { CatalogoServicios } from '../compartido/catalogo-servicios';
import { WhatsappLink } from '../compartido/enlaces-contacto';
import { srcsetDe } from '../compartido/imagenes';
import { Opiniones } from '../compartido/opiniones';
import { eurMinimo } from '../datos/catalogo';
import { crearJsonLd, urlDePagina } from '../landing/esquema';
import { PAGINAS_HUB } from '../landing/paginas-hub';
import { PresupuestoService } from '../presupuesto/presupuesto.service';
import { SeoService } from '../seo.service';

interface HeroSlide {
  readonly src: string;
  readonly etiqueta: string;
  readonly alt: string;
  readonly ariaLabel: string;
}

interface EspacioDestacado {
  readonly ruta: string;
  readonly titulo: string;
  readonly descripcion: string;
  readonly foto: string;
  readonly alt: string;
  readonly destacado?: boolean;
}

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [
    RouterLink,
    Opiniones,
    WhatsappLink,
    CatalogoServicios,
    ProcesoPasos,
    FaqLista,
  ],
  templateUrl: './inicio-page.html',
  styleUrl: './inicio-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InicioPage {
  readonly presupuesto = inject(PresupuestoService);
  readonly pagina = PAGINAS_HUB.find((p) => p.path === '')!;
  readonly minimo = eurMinimo();
  readonly srcset = srcsetDe;

  readonly heroSlides: readonly HeroSlide[] = [
    {
      src: '/images/hero-cocina-hd.webp',
      etiqueta: 'Cocina',
      alt: 'Montaje de cocina integral con isla y electrodomésticos en Madrid',
      ariaLabel: 'Ver foto de cocina completa',
    },
    {
      src: '/images/cocina-isla.webp',
      etiqueta: 'Isla',
      alt: 'Montaje profesional de cocina con isla a domicilio en Madrid',
      ariaLabel: 'Cambiar a foto de cocina con isla',
    },
    {
      src: '/images/vestidor.webp',
      etiqueta: 'Vestidor',
      alt: 'Montaje de vestidor a medida y armarios en Madrid',
      ariaLabel: 'Cambiar a foto de vestidor',
    },
  ];

  readonly heroIndex = signal(0);
  readonly heroActual = computed(
    () => this.heroSlides[this.heroIndex()] ?? this.heroSlides[0],
  );

  readonly espacios: readonly EspacioDestacado[] = [
    {
      ruta: '/montaje-cocinas-madrid',
      titulo: 'Cocinas completas',
      descripcion:
        'Módulos bajos y altos, columnas, islas y nivelación láser con ajuste fino de puertas y cajones.',
      foto: '/images/cocina-mediana.webp',
      alt: 'Montaje de cocinas completas de IKEA, Leroy Merlin y Obramat en Madrid',
    },
    {
      ruta: '/montaje-armarios-madrid',
      titulo: 'Armarios PAX y vestidores',
      descripcion:
        'Puertas correderas o abatibles, cajoneras interiores, iluminación y anclaje seguro a pared.',
      foto: '/images/armario-correderas.webp',
      alt: 'Montaje de armarios PAX con puertas correderas y anclaje a pared en Madrid',
      destacado: true,
    },
    {
      ruta: '/montaje-dormitorios-madrid',
      titulo: 'Dormitorios y salón',
      descripcion:
        'Camas canapé, cómodas, mesillas, librerías y muebles de TV suspendidos listos para usar.',
      foto: '/images/cama.webp',
      alt: 'Montaje de dormitorios, camas canapé y muebles de salón en Madrid',
    },
  ];

  constructor() {
    inject(SeoService).update({
      title: this.pagina.title,
      description: this.pagina.description,
      path: urlDePagina(this.pagina),
      imagen: this.pagina.imagen,
      jsonLd: crearJsonLd(this.pagina),
    });
  }

  seleccionarHero(indice: number): void {
    this.heroIndex.set(indice);
  }
}
