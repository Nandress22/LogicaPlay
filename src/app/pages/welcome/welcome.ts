import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { Icon } from '../../shared/icon/icon';

@Component({
  selector: 'app-welcome',
  imports: [RouterLink, Icon],
  templateUrl: './welcome.html',
  styleUrl: './welcome.css',
})
export class Welcome {
  private auth = inject(AuthService);

  readonly autenticado = this.auth.autenticado;
  readonly usuario = this.auth.usuario;

  readonly modulos = [
    {
      icono: 'puzzle-piece',
      nombre: 'Módulo 1',
      titulo: 'Sintaxis y lógica básica',
      descripcion: 'Variables, tipos de datos, operadores y expresiones.',
      pantallas: 'Pantallas 10 a 13',
      color: '#6c5ce7',
    },
    {
      icono: 'shuffle',
      nombre: 'Módulo 2',
      titulo: 'Estructuras condicionales',
      descripcion: 'if / else, operadores lógicos y evaluación de expresiones.',
      pantallas: 'Pantallas 14 a 17',
      color: '#0984e3',
    },
    {
      icono: 'rotate',
      nombre: 'Módulo 3',
      titulo: 'Ciclos y colecciones',
      descripcion: 'Bucles while, for, arreglos y recorrido de datos.',
      pantallas: 'Pantallas 18 a 22',
      color: '#00b894',
    },
    {
      icono: 'cubes',
      nombre: 'Módulo 4',
      titulo: 'Componentes y eventos',
      descripcion: 'Componentes, interpolación, eventos y two-way binding.',
      pantallas: 'Pantallas 23 a 27',
      color: '#e17055',
    },
  ];

  readonly bloques = [
    {
      rango: '1 – 6',
      titulo: 'Entrada y diagnóstico con IA',
      detalle: 'Bienvenida, registro, test adaptativo, resultados y perfil.',
      icono: 'brain',
    },
    {
      rango: '7 – 9',
      titulo: 'Navegación y gamificación',
      detalle: 'Dashboard, glosario interactivo y tabla de clasificación.',
      icono: 'trophy',
    },
    {
      rango: '10 – 27',
      titulo: 'Lecciones y desafíos de código',
      detalle: '18 pantallas interactivas distribuidas en 4 módulos.',
      icono: 'laptop-code',
    },
    {
      rango: '28 – 30',
      titulo: 'Evaluación, cierre y certificación',
      detalle: 'Feedback, pantalla de victoria y certificado interno.',
      icono: 'graduation-cap',
    },
  ];
}
