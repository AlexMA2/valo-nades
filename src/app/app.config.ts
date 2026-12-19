import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import {
  FilterOutline,
  MenuOutline,
  StarFill,
  StarOutline,
  EnvironmentOutline,
  AimOutline,
  CameraOutline,
  ArrowLeftOutline,
} from '@ant-design/icons-angular/icons';

import { routes } from './app.routes';
import { provideNadeProvider } from './shared/data-access/supabase/nade.provider';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideAnimations(),
    provideNzIcons([
      FilterOutline,
      MenuOutline,
      StarFill,
      StarOutline,
      EnvironmentOutline,
      AimOutline,
      CameraOutline,
      ArrowLeftOutline,
    ]),
    provideNadeProvider(),
  ],
};
