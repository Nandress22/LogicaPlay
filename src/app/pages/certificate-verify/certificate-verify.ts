import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PlatformService } from '../../core/services/platform.service';
import { Icon } from '../../shared/icon/icon';

@Component({
  selector: 'app-certificate-verify',
  imports: [DatePipe, RouterLink, Icon],
  templateUrl: './certificate-verify.html',
  styleUrl: './certificate-verify.css',
})
export class CertificateVerify {
  private route = inject(ActivatedRoute);
  private platform = inject(PlatformService);

  readonly cargando = signal(true);
  readonly valido = signal(false);
  readonly certificado = signal<any>(null);
  readonly codigo = signal('');

  ngOnInit(): void {
    const codigo = this.route.snapshot.paramMap.get('codigo') || '';
    this.codigo.set(codigo);

    this.platform.verificarCertificado(codigo).subscribe({
      next: (respuesta) => {
        this.cargando.set(false);
        this.valido.set(respuesta.valido);
        this.certificado.set(respuesta.certificado);
      },
      error: () => {
        this.cargando.set(false);
        this.valido.set(false);
      },
    });
  }
}
