import { Component, inject, viewChild } from '@angular/core';
import { App } from '@capacitor/app';
import { IonApp, IonRouterOutlet, Platform } from '@ionic/angular';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  imports: [IonApp, IonRouterOutlet],
})
export class AppComponent {
  private readonly outlet = viewChild.required(IonRouterOutlet);

  constructor() {
    // Botón atrás de Android: si no hay una pantalla anterior (por ejemplo en el
    // login o en la lista de gastos), se cierra la aplicación como en una app nativa.
    inject(Platform).backButton.subscribeWithPriority(-1, () => {
      if (!this.outlet().canGoBack()) {
        void App.exitApp();
      }
    });
  }
}
